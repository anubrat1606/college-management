export const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

export const roleLabel = {
  university: "University Admin",
  college: "College Admin",
  hod: "Head of Department",
  student: "Student",
};

export const attendanceTone = (pct) =>
  pct >= 85 ? "accent" : pct >= 75 ? "primary" : "destructive";
