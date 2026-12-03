import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseDocument } from "yaml";

export interface TeamRosterEntry {
  accountId: string;
  displayName: string;
  effectiveFrom: string;
  effectiveTo: string | null;
  isMember: boolean;
}

export interface AppConfig {
  jira: {
    baseUrl: string;
    scopeJql: string;
  };
  confluence: {
    baseUrl: string;
    spaces: string[];
  };
  teamRoster: TeamRosterEntry[];
}

const defaultConfigPath = fileURLToPath(
  new URL("../../../../config/config.yaml", import.meta.url),
);

export function loadConfig(configPath = defaultConfigPath): AppConfig {
  const source = readConfigFile(configPath);
  const document = parseDocument(source, { uniqueKeys: true });

  if (document.errors.length > 0) {
    const line = document.errors[0]?.linePos?.[0]?.line;
    const location = line ? ` at line ${line}` : "";
    throw new Error(`config/config.yaml contains invalid YAML${location}.`);
  }

  const parsed: unknown = document.toJS({ maxAliasCount: 10 });
  return validateConfig(parsed);
}

function readConfigFile(configPath: string): string {
  try {
    return readFileSync(configPath, "utf8");
  } catch (error) {
    if (hasErrorCode(error, "ENOENT")) {
      throw new Error(
        "config/config.yaml is missing; copy config/config.example.yaml and fill in the required values.",
      );
    }
    throw error;
  }
}

function validateConfig(value: unknown): AppConfig {
  const root = requireRecord(value, "root");
  assertOnlyKeys(root, ["jira", "confluence", "teamRoster"], "root");

  const jira = requireRecord(root.jira, "jira");
  assertOnlyKeys(jira, ["baseUrl", "scopeJql"], "jira");

  const confluence = requireRecord(root.confluence, "confluence");
  assertOnlyKeys(confluence, ["baseUrl", "spaces"], "confluence");

  const rosterValues = root.teamRoster;
  if (!Array.isArray(rosterValues) || rosterValues.length === 0) {
    throw new Error("config/config.yaml: teamRoster must contain at least one entry.");
  }

  const teamRoster = rosterValues.map((entry, index) =>
    parseTeamRosterEntry(entry, index),
  );
  validateRosterIntervals(teamRoster);

  return {
    jira: {
      baseUrl: parseBaseUrl(jira.baseUrl, "jira.baseUrl"),
      scopeJql: requireString(jira.scopeJql, "jira.scopeJql"),
    },
    confluence: {
      baseUrl: parseBaseUrl(confluence.baseUrl, "confluence.baseUrl"),
      spaces: parseSpaces(confluence.spaces),
    },
    teamRoster,
  };
}

function parseTeamRosterEntry(value: unknown, index: number): TeamRosterEntry {
  const path = `teamRoster[${index}]`;
  const entry = requireRecord(value, path);
  assertOnlyKeys(
    entry,
    ["accountId", "displayName", "effectiveFrom", "effectiveTo", "isMember"],
    path,
  );

  const effectiveFrom = parseDate(entry.effectiveFrom, `${path}.effectiveFrom`);
  const effectiveTo =
    entry.effectiveTo === undefined || entry.effectiveTo === null
      ? null
      : parseDate(entry.effectiveTo, `${path}.effectiveTo`);

  if (effectiveTo !== null && effectiveTo <= effectiveFrom) {
    throw new Error(`${path}.effectiveTo must be later than effectiveFrom.`);
  }
  if (typeof entry.isMember !== "boolean") {
    throw new Error(`${path}.isMember must be a boolean.`);
  }

  return {
    accountId: requireString(entry.accountId, `${path}.accountId`),
    displayName: requireString(entry.displayName, `${path}.displayName`),
    effectiveFrom,
    effectiveTo,
    isMember: entry.isMember,
  };
}

function validateRosterIntervals(entries: TeamRosterEntry[]): void {
  const intervalsByAccount = new Map<string, TeamRosterEntry[]>();

  for (const entry of entries) {
    const intervals = intervalsByAccount.get(entry.accountId) ?? [];
    intervals.push(entry);
    intervalsByAccount.set(entry.accountId, intervals);
  }

  for (const intervals of intervalsByAccount.values()) {
    intervals.sort((left, right) =>
      left.effectiveFrom.localeCompare(right.effectiveFrom),
    );

    for (let index = 1; index < intervals.length; index += 1) {
      const previous = intervals[index - 1];
      const current = intervals[index];
      if (!previous || !current) {
        continue;
      }

      if (
        previous.effectiveTo === null ||
        current.effectiveFrom < previous.effectiveTo
      ) {
        throw new Error(
          "config/config.yaml: teamRoster contains overlapping effective intervals for the same accountId.",
        );
      }
    }
  }
}

function parseBaseUrl(value: unknown, path: string): string {
  const rawUrl = requireString(value, path);
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error(`${path} must be an absolute HTTPS base URL.`);
  }

  if (
    url.protocol !== "https:" ||
    !url.hostname ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      `${path} must be an HTTPS base URL without credentials, query, or fragment.`,
    );
  }

  return url.toString().replace(/\/+$/, "");
}

function parseSpaces(value: unknown): string[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error("confluence.spaces must contain at least one space key.");
  }

  const spaces = value.map((space, index) =>
    requireString(space, `confluence.spaces[${index}]`),
  );
  if (new Set(spaces).size !== spaces.length) {
    throw new Error("confluence.spaces must not contain duplicate space keys.");
  }

  return spaces;
}

function parseDate(value: unknown, path: string): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`${path} must use YYYY-MM-DD format.`);
  }

  const timestamp = Date.parse(`${value}T00:00:00.000Z`);
  if (
    !Number.isFinite(timestamp) ||
    new Date(timestamp).toISOString().slice(0, 10) !== value
  ) {
    throw new Error(`${path} must be a valid calendar date.`);
  }

  return value;
}

function requireString(value: unknown, path: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`${path} must be a non-empty string.`);
  }
  return value.trim();
}

function requireRecord(
  value: unknown,
  path: string,
): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`config/config.yaml: ${path} must be a mapping.`);
  }

  const record: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) {
    record[key] = entry;
  }
  return record;
}

function assertOnlyKeys(
  value: Record<string, unknown>,
  allowedKeys: string[],
  path: string,
): void {
  for (const key of Object.keys(value)) {
    if (!allowedKeys.includes(key)) {
      const field = path === "root" ? key : `${path}.${key}`;
      const message = /token|secret|password|credential/i.test(key)
        ? "is not allowed; credentials must be supplied through environment variables."
        : "is not supported.";
      throw new Error(
        `config/config.yaml: ${field} ${message}`,
      );
    }
  }
}

function hasErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}