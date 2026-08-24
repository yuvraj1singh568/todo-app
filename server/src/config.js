import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from server/.env regardless of the current
// working directory (so `node server/src/index.js` from the repo root works too).
dotenv.config({ path: path.join(__dirname, "..", ".env") });

export const config = {
  port: process.env.PORT || 4000,
  // In production, ALWAYS set a strong JWT_SECRET in the environment.
  // The fallback exists only so the app runs out-of-the-box in development.
  jwtSecret: process.env.JWT_SECRET || "dev-only-insecure-secret-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  // MongoDB connection string. Defaults to a local mongod; for MongoDB Atlas
  // set MONGODB_URI to your cluster's connection string in server/.env.
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/todoapp",
  // Comma-separated list of allowed origins for CORS (the Vite dev server).
  clientOrigins: (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((o) => o.trim()),
};

if (
  process.env.NODE_ENV === "production" &&
  config.jwtSecret === "dev-only-insecure-secret-change-me"
) {
  // Fail fast rather than silently running insecurely in production.
  throw new Error(
    "JWT_SECRET must be set to a strong secret in production (see server/.env.example)."
  );
}
