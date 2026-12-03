import type { z } from "zod";
import type {
  ApiErrorCodeSchema,
  ApiErrorResponseSchema,
  DashboardFiltersSchema,
  OverviewMetricsResponseSchema,
  PeopleFiltersSchema,
  PeopleMetricsResponseSchema,
  RefreshStatusResponseSchema,
  TeamAggregatesResponseSchema,
} from "./schemas.ts";

export type DashboardFilters = z.infer<typeof DashboardFiltersSchema>;
export type PeopleFilters = z.infer<typeof PeopleFiltersSchema>;
export type OverviewMetricsResponse = z.infer<typeof OverviewMetricsResponseSchema>;
export type PeopleMetricsResponse = z.infer<typeof PeopleMetricsResponseSchema>;
export type TeamAggregatesResponse = z.infer<typeof TeamAggregatesResponseSchema>;
export type RefreshStatusResponse = z.infer<typeof RefreshStatusResponseSchema>;
export type ApiErrorCode = z.infer<typeof ApiErrorCodeSchema>;
export type ApiErrorResponse = z.infer<typeof ApiErrorResponseSchema>;