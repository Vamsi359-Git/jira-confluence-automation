import { Router } from "express";
import { checkDatabaseConnection } from "../config/database.ts";

const router = Router();

router.get("/live", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

router.get("/ready", async (_request, response) => {
  try {
    await checkDatabaseConnection();
  } catch {
    console.error("[api] database readiness check failed");
    response.status(503).json({ status: "not_ready" });
    return;
  }

  response.status(200).json({ status: "ready" });
});

export default router;
