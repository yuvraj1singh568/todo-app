import jwt from "jsonwebtoken";
import { config } from "../config.js";

// Verifies the "Authorization: Bearer <token>" header. On success it attaches
// the decoded user ({ id, email }) to req.user and calls next().
// On failure it responds 401 and stops the request.
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res
      .status(401)
      .json({ error: "Missing or malformed Authorization header" });
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    // payload.sub is the user's MongoDB _id as a string. Keep it as a string —
    // Mongoose casts string ids to ObjectId automatically in queries.
    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}
