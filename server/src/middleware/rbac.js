import { ROLE_RANK } from "../config.js";

// Allow only the listed roles.
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Not authenticated" });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: `Forbidden: requires role ${roles.join(" or ")}` });
    }
    next();
  };
}

// Allow roles at or above a minimum rank (university > college > hod > student).
export function requireMinRank(minRole) {
  const min = ROLE_RANK[minRole];
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: "Not authenticated" });
    if ((ROLE_RANK[req.user.role] || 0) < min) {
      return res.status(403).json({ error: "Forbidden: insufficient privileges" });
    }
    next();
  };
}

// Ensure the requested college is within the user's scope.
export function scopeToCollege(getCollegeId) {
  return (req, res, next) => {
    const targetId = getCollegeId(req);
    const u = req.user;
    if (u.role === "university") return next();
    if (u.collegeId && u.collegeId === targetId) return next();
    return res.status(403).json({ error: "Forbidden: college outside your scope" });
  };
}

// Ensure the requested department is within the user's scope.
export function scopeToDepartment(getDeptId) {
  return (req, res, next) => {
    const targetId = getDeptId(req);
    const u = req.user;
    if (u.role === "university") return next();
    if (u.role === "college") return next(); // college-level verified separately via department.collegeId
    if (u.departmentId && u.departmentId === targetId) return next();
    return res.status(403).json({ error: "Forbidden: department outside your scope" });
  };
}
