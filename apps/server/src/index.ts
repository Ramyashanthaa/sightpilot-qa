import express from "express";
import path from "path";
import dotenv from "dotenv";
import runsRouter from "./routes/runs";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

console.log("Starting server...");

app.use(express.json());

const publicPath = path.resolve(__dirname, "../public");
console.log("Serving static files from:", publicPath);

app.use(express.static(publicPath));

app.get("/", (_req, res) => {
  res.sendFile(path.join(publicPath, "index.html"));
});

app.get("/test", (_req, res) => {
  res.send("UI working");
});

app.use("/runs", runsRouter);

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

process.on("exit", (code) => {
  console.log("exit:", code);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
});

process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
});