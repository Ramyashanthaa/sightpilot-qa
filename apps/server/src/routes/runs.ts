import { Router } from "express";
import { runAgent } from "../agent/runner";

const router = Router();

router.post("/", async (_req, res) => {
  console.log("POST /runs hit");

  try {
    await runAgent();

    res.json({
      message: "Run completed"
    });
  } catch (error) {
    console.error("runAgent failed:", error);

    res.status(500).json({
      message: "Run failed"
    });
  }
});

export default router;