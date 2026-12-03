import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ApiResponseError,
  getOverview,
  getPeopleMetrics,
  getRefreshStatus,
  getTeamAggregates,
} from "./dashboard-api.ts";

const overviewResponse = {
  filters: {},
  generatedAt: "2026-12-03T12:00:00Z",
  slaCompliance: {
    state: "unavailable",
    missingMeasurementCount: 0,
  },
  ticketTrends: [],
  currentOpenTicketCount: 0,
};

const teamResponse = {
  filters: {},
  generatedAt: "2026-12-03T12:00:00Z",
  slaCompliance: { state: "suppressed" },
  ticketMetrics: {
    createdTicketCount: { state: "suppressed" },
    resolvedTicketCount: { state: "suppressed" },
    currentOpenTicketCount: { state: "suppressed" },
    dailyTrend: [],
  },
  confluenceActivity: {
    pageCreatedCount: { state: "suppressed" },
    pageEditedCount: { state: "suppressed" },
    commentCount: { state: "suppressed" },
  },
};

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("dashboard API boundary", () => {
  it("uses only the reporting API and validates successful responses", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(overviewResponse), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const result = await getOverview({
      startDate: "2026-12-01",
      endDate: "2026-12-03",
      priority: "High",
    });

    expect(result.currentOpenTicketCount).toBe(0);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/dashboard/overview?startDate=2026-12-01&endDate=2026-12-03&priority=High",
      { headers: { Accept: "application/json" } },
    );
  });

  it("surfaces API errors without returning fallback data", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          error: {
            code: "FORBIDDEN",
            message: "Access denied",
          },
        }),
        { status: 403, headers: { "Content-Type": "application/json" } },
      ),
    );

    await expect(getOverview()).rejects.toMatchObject({
      name: "ApiRequestError",
      status: 403,
      code: "FORBIDDEN",
      message: "Access denied",
    });
  });

  it("surfaces network and malformed-response failures", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    await expect(getOverview()).rejects.toMatchObject({
      name: "ApiRequestError",
      code: "NETWORK_ERROR",
    });

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ ...teamResponse, people: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(getTeamAggregates()).rejects.toBeInstanceOf(ApiResponseError);
  });

  it("uses the API boundary for team, private people, and refresh status", async () => {
    fetchMock
      .mockResolvedValueOnce(
        new Response(JSON.stringify(teamResponse), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            filters: { personId: "person-1" },
            generatedAt: "2026-12-03T12:00:00Z",
            people: [],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            dataAvailability: "current",
            lastCompleteAt: "2026-12-03T12:00:00Z",
            latestAttempt: {
              status: "succeeded",
              startedAt: "2026-12-03T11:59:00Z",
              completedAt: "2026-12-03T12:00:00Z",
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );

    await getTeamAggregates();
    await getPeopleMetrics({ personId: "person-1" });
    await getRefreshStatus();

    expect(fetchMock.mock.calls.map(([path]) => path)).toEqual([
      "/api/dashboard/team",
      "/api/dashboard/people?personId=person-1",
      "/api/refresh/status",
    ]);
  });

  it("rejects malformed successful payloads", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({}), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(getOverview()).rejects.toBeInstanceOf(ApiResponseError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects invalid date ranges before making a request", async () => {
    expect(() =>
      getOverview({ startDate: "2026-12-04", endDate: "2026-12-03" }),
    ).toThrow();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
