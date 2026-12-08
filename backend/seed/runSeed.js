import mongoose from "mongoose";
import { config } from "../config/appConfig.js";
import { seedData } from "./seedData.js";

try {
  await mongoose.connect(config.mongoUri);
  await seedData();
  console.log("SwiftParcel demo data is ready.");
} catch (error) {
  console.error("Seeding failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
