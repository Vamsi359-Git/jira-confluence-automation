import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { loadConfig } from "../dist/config/load-config.js";

const tempDirectory = mkdtempSync(join(tmpdir(), "jira-config-test-"));
const configPath = join(tempDirectory, "config.yaml");

after(() => {
  rmSync(tempDirectory, { recursive: true, force: true });
});

function writeConfig(source) {
  writeFileSync(configPath, source, "utf8");
  return loadConfig(configPath);
}

test("loads the non-secret source and effective-dated roster configuration", () => {
  const config = writeConfig(`
jira:
  baseUrl: https://example.atlassian.net
  scopeJql: project = EXAMPLE
confluence:
  baseUrl: https://example.atlassian.net/wiki
  spaces:
    - DOCS
teamRoster:
  - accountId: account-1
    displayName: Example Member
    effectiveFrom: "2026-01-01"
    effectiveTo: null
    isMember: true
`);

  assert.deepEqual(config, {
    jira: {
      baseUrl: "https://example.atlassian.net",
      scopeJql: "project = EXAMPLE",
    },
    confluence: {
      baseUrl: "https://example.atlassian.net/wiki",
      spaces: ["DOCS"],
    },
    teamRoster: [
      {
        accountId: "account-1",
        displayName: "Example Member",
        effectiveFrom: "2026-01-01",
        effectiveTo: null,
        isMember: true,
      },
    ],
  });
});

test("rejects a non-HTTPS base URL with a field-specific error", () => {
  assert.throws(
    () =>
      writeConfig(`
jira:
  baseUrl: http://example.atlassian.net
  scopeJql: project = EXAMPLE
confluence:
  baseUrl: https://example.atlassian.net/wiki
  spaces: [DOCS]
teamRoster:
  - accountId: account-1
    displayName: Example Member
    effectiveFrom: "2026-01-01"
    isMember: true
`),
    /jira\.baseUrl must be an HTTPS base URL/,
  );
});

test("rejects overlapping effective-dated roster intervals", () => {
  assert.throws(
    () =>
      writeConfig(`
jira:
  baseUrl: https://example.atlassian.net
  scopeJql: project = EXAMPLE
confluence:
  baseUrl: https://example.atlassian.net/wiki
  spaces: [DOCS]
teamRoster:
  - accountId: account-1
    displayName: Example Member
    effectiveFrom: "2026-01-01"
    effectiveTo: "2026-06-01"
    isMember: true
  - accountId: account-1
    displayName: Example Member
    effectiveFrom: "2026-05-01"
    effectiveTo: null
    isMember: true
`),
    /teamRoster contains overlapping effective intervals/,
  );
});

test("allows adjacent start-inclusive and end-exclusive roster intervals", () => {
  const config = writeConfig(`
jira:
  baseUrl: https://example.atlassian.net
  scopeJql: project = EXAMPLE
confluence:
  baseUrl: https://example.atlassian.net/wiki
  spaces: [DOCS]
teamRoster:
  - accountId: account-1
    displayName: Example Member
    effectiveFrom: "2026-01-01"
    effectiveTo: "2026-06-01"
    isMember: true
  - accountId: account-1
    displayName: Renamed Member
    effectiveFrom: "2026-06-01"
    effectiveTo: null
    isMember: true
`);

  assert.equal(config.teamRoster.length, 2);
});

test("rejects credentials placed in the non-secret YAML configuration", () => {
  assert.throws(
    () =>
      writeConfig(`
jira:
  baseUrl: https://example.atlassian.net
  scopeJql: project = EXAMPLE
  apiToken: not-a-real-token
confluence:
  baseUrl: https://example.atlassian.net/wiki
  spaces: [DOCS]
teamRoster:
  - accountId: account-1
    displayName: Example Member
    effectiveFrom: "2026-01-01"
    isMember: true
`),
    (error) => {
      assert.match(
        error.message,
        /jira\.apiToken is not allowed; credentials must be supplied through environment variables/,
      );
      assert.equal(error.message.includes("not-a-real-token"), false);
      return true;
    },
  );
});
