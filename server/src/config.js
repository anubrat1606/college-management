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
  faculty: "faculty",
  student: "student",
};

export const ROLE_RANK = {
  university: 5,
  college: 4,
  hod: 3,
  faculty: 2,
  student: 1,
};
