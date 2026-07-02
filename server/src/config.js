export const config = {
  port: process.env.PORT || 4000,
  jwtSecret: process.env.JWT_SECRET || "campusos-dev-secret-change-in-prod",
  jwtExpiresIn: "12h",
};

// Role hierarchy — higher number = more authority
export const ROLES = {
  university: "university",
  college: "college",
  hod: "hod",
  student: "student",
};

export const ROLE_RANK = {
  university: 4,
  college: 3,
  hod: 2,
  student: 1,
};
