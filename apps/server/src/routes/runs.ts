import express from "express";
import { runAgent } from "../agent/runner";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const {
      url,
      username = "reader",
      password = "books2024",
      steps = 5
    } = req.body;

    const result = await runAgent({
      url,
      username,
      password,
      steps
    });

    res.json(result);

  } catch (error: any) {
    console.error(error);
    res.status(500).json({
      message: error.message || "Execution failed"
    });
  }
});

export default router;