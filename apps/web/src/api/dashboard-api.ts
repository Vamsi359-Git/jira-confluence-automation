import { z } from "zod";
import {
  ApiErrorResponseSchema,
  DashboardFiltersSchema,
  OverviewMetricsResponseSchema,
  PeopleFiltersSchema,
  PeopleMetricsResponseSchema,
  RefreshStatusResponseSchema,
  TeamAggregatesResponseSchema,
} from "@jira-confluence/shared";
import type {
  ApiErrorCode,
  DashboardFilters,
  OverviewMetricsResponse,
  PeopleFilters,
  PeopleMetricsResponse,
  RefreshStatusResponse,
  TeamAggregatesResponse,
} from "@jira-confluence/shared";

export type ApiClientErrorCode = ApiErrorCode | "HTTP_ERROR" | "NETWORK_ERROR";

export class ApiRequestError extends Error {
  readonly status: number | undefined;
  readonly code: ApiClientErrorCode;

  constructor(
    message: string,
    status: number | undefined,
    code: ApiClientErrorCode,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
  }
}

export class ApiResponseError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "ApiResponseError";
  }
}

export function getOverview(
  filters: DashboardFilters = {},
): Promise<OverviewMetricsResponse> {
  const parsedFilters = DashboardFiltersSchema.parse(filters);
  return getJson(
    `/api/dashboard/overview${toQueryString(parsedFilters)}`,
    OverviewMetricsResponseSchema,
  );
}

export function getPeopleMetrics(
  filters: PeopleFilters = {},
): Promise<PeopleMetricsResponse> {
  const parsedFilters = PeopleFiltersSchema.parse(filters);
  return getJson(
    `/api/dashboard/people${toQueryString(parsedFilters)}`,
    PeopleMetricsResponseSchema,
  );
}

export function getTeamAggregates(
  filters: DashboardFilters = {},
): Promise<TeamAggregatesResponse> {
  const parsedFilters = DashboardFiltersSchema.parse(filters);
  return getJson(
    `/api/dashboard/team${toQueryString(parsedFilters)}`,
    TeamAggregatesResponseSchema,
  );
}

export function getRefreshStatus(): Promise<RefreshStatusResponse> {
  return getJson("/api/refresh/status", RefreshStatusResponseSchema);
}

function toQueryString(
  parameters: Record<string, string | undefined>,
): string {
  const searchParameters = new URLSearchParams();

  for (const [key, value] of Object.entries(parameters)) {
    if (value !== undefined) {
      searchParameters.set(key, value);
    }
  }

  const query = searchParameters.toString();
  return query ? `?${query}` : "";
}

async function getJson<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
): Promise<z.infer<Schema>> {
  let response: Response;

  try {
    response = await fetch(path, {
      headers: { Accept: "application/json" },
    });
  } catch (cause) {
    throw new ApiRequestError(
      "Unable to reach the reporting API.",
      undefined,
      "NETWORK_ERROR",
      { cause },
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (cause) {
    if (!response.ok) {
      throw new ApiRequestError(
        `Request failed with status ${response.status}.`,
        response.status,
        "HTTP_ERROR",
        { cause },
      );
    }

    throw new ApiResponseError("The reporting API returned invalid JSON.", {
      cause,
    });
  }

  if (!response.ok) {
    const apiError = ApiErrorResponseSchema.safeParse(payload);
    if (apiError.success) {
      throw new ApiRequestError(
        apiError.data.error.message,
        response.status,
        apiError.data.error.code,
      );
    }

    throw new ApiRequestError(
      `Request failed with status ${response.status}.`,
      response.status,
      "HTTP_ERROR",
    );
  }

  const result = schema.safeParse(payload);
  if (!result.success) {
    throw new ApiResponseError("The reporting API returned an invalid response.", {
      cause: result.error,
    });
  }

  return result.data;
}