import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { config } from "../config.js";
import {
  findUserByEmail, publicUser, getCollege, getDepartment,
  createPasswordReset, consumePasswordReset, updatePassword,
} from "../data/store.js";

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

// POST /api/auth/forgot { email } — issues a single-use reset token (30 min).
// Always responds ok (never reveals whether the email exists). With no email
// provider wired, the reset link is returned/logged for the demo to use.
export async function forgot(req, res) {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: "Email is required" });
  const user = await findUserByEmail(email);
  const response = { ok: true, message: "If that email exists, a reset link has been sent." };
  if (user) {
    const token = await createPasswordReset(user.id);
    const link = `/reset?token=${token}`;
    console.log(`[password-reset] ${user.email} -> ${link}`);
    if (process.env.EMAIL_ENABLED !== "true") response.resetLink = link; // demo convenience
  }
  res.json(response);
}

// POST /api/auth/reset { token, password } — consumes the token, sets a new password.
export async function reset(req, res) {
  const { token, password } = req.body || {};
  if (!token || !password) return res.status(400).json({ error: "token and password are required" });
  if (password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });
  const userId = await consumePasswordReset(token);
  if (!userId) return res.status(400).json({ error: "This reset link is invalid or has expired" });
  await updatePassword(userId, bcrypt.hashSync(password, 8));
  res.json({ ok: true });
}

// attach human-readable college/department names for the UI
async function enrich(user) {
  const out = { ...user };
  if (user.collegeId) out.collegeName = (await getCollege(user.collegeId))?.name;
  if (user.departmentId) out.departmentName = (await getDepartment(user.departmentId))?.name;
  return out;
}
