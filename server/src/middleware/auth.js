import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { findUserById } from "../data/store.js";

// Verifies the Bearer JWT, loads the fresh user record, attaches it to req.user.
export async function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Missing authentication token" });

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }

  const user = await findUserById(payload.sub);
  if (!user) return res.status(401).json({ error: "User no longer exists" });
  // scope object used throughout the store layer
  req.user = {
    id: user.id,
    role: user.role,
    name: user.name,
    email: user.email,
    universityId: user.universityId,
    collegeId: user.collegeId,
    departmentId: user.departmentId,
  };
  next();
}
