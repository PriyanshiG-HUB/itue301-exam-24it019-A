import dotenv from "dotenv";
dotenv.config();

export const config = {
  projectName: "SwiftParcel",
  port: Number(process.env.PORT) || 5000,
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/swiftparcel",
  jwtSecret: process.env.JWT_SECRET
};
