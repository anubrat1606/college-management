import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { config } from "../config.js";
import { findUserByEmail, publicUser, getCollege, getDepartment } from "../data/store.js";

export function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });

  const user = findUserByEmail(email);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  if (!["university", "college", "hod", "faculty", "student"].includes(user.role)) {
    return res.status(403).json({ error: "This account cannot sign in to the portal" });
  }

  const token = jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });

  res.json({ token, user: enrich(publicUser(user)) });
}

export function me(req, res) {
  res.json({ user: enrich(req.user) });
}

// attach human-readable college/department names for the UI
function enrich(user) {
  const out = { ...user };
  if (user.collegeId) out.collegeName = getCollege(user.collegeId)?.name;
  if (user.departmentId) out.departmentName = getDepartment(user.departmentId)?.name;
  return out;
}
