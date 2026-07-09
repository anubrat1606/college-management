import { listUsers, getDb, getCollege, getDepartment } from "../data/store.js";

const decorate = async (u) => ({
  ...u,
  collegeName: u.collegeId ? (await getCollege(u.collegeId))?.name : null,
  departmentName: u.departmentId ? (await getDepartment(u.departmentId))?.name : null,
});

// GET /api/users?role=student|faculty|hod  — scoped to caller
export async function list(req, res) {
  const role = req.query.role;
  const rows = await Promise.all((await listUsers(req.user, role)).map(decorate));
  res.json(rows);
}

export async function students(req, res) {
  res.json(await Promise.all((await listUsers(req.user, "student")).map(decorate)));
}

export async function faculty(req, res) {
  const db = await getDb();
  const scope = req.user;
  let rows = db.users.filter((u) => u.role === "faculty" || u.role === "hod");
  if (scope.role === "college") rows = rows.filter((u) => u.collegeId === scope.collegeId);
  if (scope.role === "hod") rows = rows.filter((u) => u.departmentId === scope.departmentId);
  res.json(await Promise.all(rows.map(({ passwordHash, ...safe }) => decorate(safe))));
}
