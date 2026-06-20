import "./config/env";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import { env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import { authRoutes } from "./modules/auth/auth.routes";
import { projectRoutes } from "./modules/projects/project.routes";
import { standaloneTaskRoutes } from "./modules/tasks/task.routes";
import { aiRoutes } from "./modules/ai/ai.routes";
import { userRoutes } from "./modules/user/user.routes";
import { dashboardRoutes } from "./modules/dashboard/dashboard.routes";
import { prisma } from "./config/db";
import { redis } from "./config/redis";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: "*",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", standaloneTaskRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/profile", userRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use((_req, res) => {
  res.status(404).json({
    error: {
      message: "Route not found",
      code: "NOT_FOUND",
    },
  });
});

app.use(errorHandler);

app.listen(env.PORT, async () => {
  console.log(`Server running on port ${env.PORT} in ${env.NODE_ENV} mode`);

  // Run startup checks
  console.log("\n🚀 Running Startup Health Checks...");
  
  // Database check
  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log("✅ Database (Supabase) connected successfully!");
  } catch (error: any) {
    console.error("❌ Database (Supabase) connection FAILED:", error.message || error);
  }

  // Redis check
  try {
    await redis.ping();
    console.log("✅ Redis (Upstash) connected successfully!");
  } catch (error: any) {
    console.error("❌ Redis (Upstash) connection FAILED:", error.message || error);
  }
  
  console.log("------------------------------------------\n");
});

export default app;
