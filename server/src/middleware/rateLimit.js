import rateLimit from "express-rate-limit";

const tooMany = (_req, res) => res.status(429).json({ error: "Too many requests — please try again later." });
const base = { windowMs: 15 * 60 * 1000, standardHeaders: true, legacyHeaders: false, handler: tooMany };

// login: cap brute-force attempts per IP
export const loginLimiter = rateLimit({ ...base, limit: 20 });
// password reset request/confirm: stricter
export const resetLimiter = rateLimit({ ...base, limit: 5 });
// public admission form (unauthenticated write)
export const applyLimiter = rateLimit({ ...base, windowMs: 60 * 60 * 1000, limit: 10 });
