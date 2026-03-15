import express from "express";
import runsRoute from "./routes/runs";
import { config } from "./util/env";

const app = express();

app.use(express.json());

app.use("/runs", runsRoute);

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});