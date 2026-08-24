import mongoose from "mongoose";
import { config } from "./config.js";

// Opens the MongoDB connection. Call this once at startup (see index.js).
// mongoose maintains an internal connection pool, so models can be used
// anywhere after this resolves.
export async function connectDB() {
  mongoose.set("strictQuery", true);

  // Surface connection drops in the logs rather than failing silently.
  mongoose.connection.on("error", (err) => {
    console.error("MongoDB connection error:", err.message);
  });

  await mongoose.connect(config.mongoUri);
  console.log("Connected to MongoDB");
}
