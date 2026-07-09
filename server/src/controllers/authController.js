import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { config } from "../config.js";
import { findUserByEmail, publicUser, getCollege, getDepartment } from "../data/store.js";

export async function login(req, res) {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });

  const user = await findUserByEmail(email);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  if (!["university", "college", "hod", "faculty", "student"].includes(user.role)) {
    return res.status(403).json({ error: "This account cannot sign in to the portal" });
  }

  const token = jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });

  res.json({ token, user: await enrich(publicUser(user)) });
}

export async function me(req, res) {
  res.json({ user: await enrich(req.user) });
}

// attach human-readable college/department names for the UI
async function enrich(user) {
  const out = { ...user };
  if (user.collegeId) out.collegeName = (await getCollege(user.collegeId))?.name;
  if (user.departmentId) out.departmentName = (await getDepartment(user.departmentId))?.name;
  return out;
}
