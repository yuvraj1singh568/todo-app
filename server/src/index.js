import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { connectDB } from "./db.js";
import authRoutes from "./routes/auth.js";
import todoRoutes from "./routes/todos.js";

const app = express();

app.use(
  cors({
    origin: config.clientOrigins,
  })
);
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/todos", todoRoutes);

// 404 for unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Central error handler — catches thrown/async errors passed to next(err).
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

// Connect to MongoDB first, then start accepting requests. If the database is
// unreachable we exit with a clear message instead of serving broken responses.
connectDB()
  .then(() => {
    app.listen(config.port, () => {
      console.log(`API server listening on http://localhost:${config.port}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err.message);
    console.error(
      "Is MongoDB running? Set MONGODB_URI in server/.env (a local mongod or a MongoDB Atlas URI)."
    );
    process.exit(1);
  });
