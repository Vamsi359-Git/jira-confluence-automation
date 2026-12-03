import { z } from "zod";

const nonNegativeIntegerSchema = z.number().int().nonnegative();
const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  });
const isoDateTimeSchema = z.iso.datetime({ offset: true });

export const DashboardFiltersSchema = z
  .object({
    startDate: isoDateSchema.optional(),
    endDate: isoDateSchema.optional(),
    priority: z.string().trim().min(1).optional(),
  })
  .strict()
  .superRefine((filters, context) => {
    if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) {
      context.addIssue({
        code: "custom",
        message: "startDate must be on or before endDate",
        path: ["startDate"],
      });
    }
  });

export const PeopleFiltersSchema = z
  .object({
    ...DashboardFiltersSchema.shape,
    personId: z.string().trim().min(1).optional(),
  })
  .strict()
  .superRefine((filters, context) => {
    if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) {
      context.addIssue({
        code: "custom",
        message: "startDate must be on or before endDate",
        path: ["startDate"],
      });
    }
  });

const ConfluenceActivityCountsSchema = z
  .object({
    pageCreatedCount: nonNegativeIntegerSchema,
    pageEditedCount: nonNegativeIntegerSchema,
    commentCount: nonNegativeIntegerSchema,
  })
  .strict();

const TicketTrendPointSchema = z
  .object({
    date: isoDateSchema,
    createdTicketCount: nonNegativeIntegerSchema,
    resolvedTicketCount: nonNegativeIntegerSchema,
  })
  .strict();

export const OverviewMetricsResponseSchema = z
  .object({
    filters: DashboardFiltersSchema,
    generatedAt: isoDateTimeSchema,
    slaCompliance: z.discriminatedUnion("state", [
      z
        .object({
          state: z.literal("available"),
          compliancePercentage: z.number().min(0).max(100),
          eligibleTicketCount: nonNegativeIntegerSchema,
          missingMeasurementCount: nonNegativeIntegerSchema,
        })
        .strict(),
      z
        .object({
          state: z.literal("unavailable"),
          missingMeasurementCount: nonNegativeIntegerSchema,
        })
        .strict(),
    ]),
    ticketTrends: z.array(TicketTrendPointSchema),
    currentOpenTicketCount: nonNegativeIntegerSchema,
  })
  .strict();

export const PeopleMetricsResponseSchema = z
  .object({
    filters: PeopleFiltersSchema,
    generatedAt: isoDateTimeSchema,
    people: z.array(
      z
        .object({
          personId: z.string().min(1),
          displayName: z.string().min(1),
          resolvedTicketCount: nonNegativeIntegerSchema,
          confluenceActivity: ConfluenceActivityCountsSchema,
        })
        .strict(),
    ),
  })
  .strict();

const metricCountCellSchema = z.discriminatedUnion("state", [
  z.object({ state: z.literal("available"), value: nonNegativeIntegerSchema }).strict(),
  z.object({ state: z.literal("suppressed") }).strict(),
  z.object({ state: z.literal("unavailable") }).strict(),
]);

const metricPercentageCellSchema = z.discriminatedUnion("state", [
  z.object({ state: z.literal("available"), value: z.number().min(0).max(100) }).strict(),
  z.object({ state: z.literal("suppressed") }).strict(),
  z.object({ state: z.literal("unavailable") }).strict(),
]);

export const TeamAggregatesResponseSchema = z
  .object({
    filters: DashboardFiltersSchema,
    generatedAt: isoDateTimeSchema,
    slaCompliance: metricPercentageCellSchema,
    ticketMetrics: z
      .object({
        createdTicketCount: metricCountCellSchema,
        resolvedTicketCount: metricCountCellSchema,
        currentOpenTicketCount: metricCountCellSchema,
        dailyTrend: z.array(
          z
            .object({
              date: isoDateSchema,
              createdTicketCount: metricCountCellSchema,
              resolvedTicketCount: metricCountCellSchema,
            })
            .strict(),
        ),
      })
      .strict(),
    confluenceActivity: z
      .object({
        pageCreatedCount: metricCountCellSchema,
        pageEditedCount: metricCountCellSchema,
        commentCount: metricCountCellSchema,
      })
      .strict(),
  })
  .strict();

export const RefreshStatusResponseSchema = z
  .object({
    dataAvailability: z.enum(["current", "stale", "unavailable"]),
    lastCompleteAt: isoDateTimeSchema.nullable(),
    latestAttempt: z
      .object({
        status: z.enum(["none", "running", "succeeded", "failed", "skipped"]),
        startedAt: isoDateTimeSchema.nullable(),
        completedAt: isoDateTimeSchema.nullable(),
      })
      .strict(),
  })
  .strict();

export const ApiErrorCodeSchema = z.enum([
  "INVALID_REQUEST",
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "NOT_FOUND",
  "DATA_UNAVAILABLE",
  "INTERNAL_SERVER_ERROR",
]);

export const ApiErrorResponseSchema = z
  .object({
    error: z
      .object({
        code: ApiErrorCodeSchema,
        message: z.string().min(1),
        requestId: z.string().min(1).optional(),
      })
      .strict(),
  })
  .strict();