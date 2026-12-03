import express, { type ErrorRequestHandler } from "express";
import dashboardRoutes from "./routes/dashboard.routes.ts";
import healthRoutes from "./routes/health.routes.ts";
import refreshRoutes from "./routes/refresh.routes.ts";

const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));

app.use("/health", healthRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/refresh", refreshRoutes);

app.use((_request, response) => {
  response.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "Route not found",
    },
  });
});

const errorHandler: ErrorRequestHandler = (error, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  const status = getClientErrorStatus(error);

  console.error("[api] request failed");
  response.status(status ?? 500).json({
    error: status
      ? {
          code: "INVALID_REQUEST",
          message: "Invalid request",
        }
      : {
          code: "INTERNAL_SERVER_ERROR",
          message: "Unexpected server error",
        },
  });
};

app.use(errorHandler);

function getClientErrorStatus(error: unknown): number | undefined {
  if (
    typeof error !== "object" ||
    error === null ||
    !("status" in error) ||
    typeof error.status !== "number" ||
    error.status < 400 ||
    error.status >= 500
  ) {
    return undefined;
  }

  return error.status;
}

export { app };