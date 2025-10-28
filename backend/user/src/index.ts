import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import { createClient } from "redis";
import userRoutes from "./routes/user.js";

dotenv.config();
export const redisClient = createClient({
  url: process.env.REDIS_URL!,
});

redisClient
  .connect()
  .then(() => {
    console.log("Connected to Redis");
  })
  .catch((err) => {
    console.error("Redis connection error:", err);
  });

const app = express();
const port = process.env.PORT || 5000;

// Global middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/v1/users", userRoutes);

const startServer = async () => {
  try {
    await connectDB();
    const server = app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });

    // Graceful shutdown
    process.on("SIGINT", async () => {
      console.log("Shutting down server...");
      server.close(() => {
        console.log("Server closed");
      });
      process.exit(0);
    });

    process.on("SIGTERM", async () => {
      console.log("Shutting down server...");
      server.close(() => {
        console.log("Server closed");
      });
      process.exit(0);
    });
  } catch (error) {
    console.log("Failed to start server:", error);
    process.exit(1);
  }
};
startServer();
