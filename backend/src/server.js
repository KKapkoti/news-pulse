import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { connectDB } from "./db.js";
import clusterRoutes from "./routes/clusters.js";
import timelineRoutes from "./routes/timeline.js";
import ingestRoutes from "./routes/ingest.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());

// Ensure database connection is ready before handling any request.
app.use(async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

// Health
app.get("/health", (_req, res) => res.json({ status: "ok", time: new Date().toISOString() }));

// Routes
app.use("/clusters", clusterRoutes);
app.use("/timeline", timelineRoutes);
app.use("/ingest", ingestRoutes);

// 404
app.use((_req, res) => res.status(404).json({ error: "Not found" }));

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || "Internal server error" });
});

if (!process.env.VERCEL) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => console.log(`News Pulse API running on :${PORT}`));
    })
    .catch((err) => {
      console.error("Failed to start server", err);
      process.exit(1);
    });
} else {
  console.log("News Pulse API running on Vercel (serverless) - app exported");
}

// Export the Express app for serverless environments (Vercel)
export default app;
