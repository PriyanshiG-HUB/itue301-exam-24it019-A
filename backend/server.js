import express from "express";
import cors from "cors";
import { config } from "./config/appConfig.js";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import hubRoutes from "./routes/hubRoutes.js";
import parcelRoutes from "./routes/parcelRoutes.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { seedData } from "./seed/seedData.js";
import { registerNotificationListener } from "./listeners/notificationListener.js";

const app = express();

app.use(requestLogger);
app.use(express.json());
app.use(cors({ origin: config.clientOrigin }));

app.get("/api/v1/health", (req, res) => {
  res.json({ success: true, project: config.projectName, message: "API is running" });
});
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/hubs", hubRoutes);
app.use("/api/v1/parcels", parcelRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    if (!config.jwtSecret) throw new Error("JWT_SECRET must be configured in the environment");
    const connection = await connectDB(config.mongoUri);
    console.log(`MongoDB connected: ${connection.name}`);
    await seedData();
    registerNotificationListener();
    app.listen(config.port, () => {
      console.log(`${config.projectName} API listening on http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error("Startup failed:", error.message);
    process.exit(1);
  }
}

start();
