import { listUsers, getDb, getCollege, getDepartment } from "../data/store.js";

const decorate = (u) => ({
  ...u,
  collegeName: u.collegeId ? getCollege(u.collegeId)?.name : null,
  departmentName: u.departmentId ? getDepartment(u.departmentId)?.name : null,
});

// GET /api/users?role=student|faculty|hod  — scoped to caller
export function list(req, res) {
  const role = req.query.role;
  const rows = listUsers(req.user, role).map(decorate);
  res.json(rows);
}

export function students(req, res) {
  res.json(listUsers(req.user, "student").map(decorate));
}

export function faculty(req, res) {
  const db = getDb();
  const scope = req.user;
  let rows = db.users.filter((u) => u.role === "faculty" || u.role === "hod");
  if (scope.role === "college") rows = rows.filter((u) => u.collegeId === scope.collegeId);
  if (scope.role === "hod") rows = rows.filter((u) => u.departmentId === scope.departmentId);
  res.json(
    rows.map(({ passwordHash, ...safe }) => decorate(safe))
  );
}
