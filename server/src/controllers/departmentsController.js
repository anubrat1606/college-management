import {
  listDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  findUserById,
  getDb,
  getCollege,
} from "../data/store.js";

export async function list(req, res) {
  const db = await getDb();
  const depts = await listDepartments(req.user);
  const rows = await Promise.all(depts.map(async (d) => ({
    ...d,
    hodName: d.hodId ? (await findUserById(d.hodId))?.name : null,
    students: db.users.filter((x) => x.role === "student" && x.departmentId === d.id).length,
    faculty: db.users.filter((x) => x.role === "faculty" && x.departmentId === d.id).length,
    courses: db.courses.filter((c) => c.departmentId === d.id).length,
    collegeName: (await getCollege(d.collegeId))?.name,
  })));
  res.json(rows);
}

export async function create(req, res) {
  const u = req.user;
  const { name, code } = req.body || {};
  if (!name || !code) return res.status(400).json({ error: "name and code are required" });
  // college admin can only add to their own college
  const collegeId = u.role === "university" ? req.body.collegeId : u.collegeId;
  if (!collegeId) return res.status(400).json({ error: "collegeId is required" });
  const dept = await createDepartment({ name, code, collegeId, universityId: u.universityId });
  res.status(201).json(dept);
}

export async function update(req, res) {
  const updated = await updateDepartment(req.params.id, req.body || {});
  if (!updated) return res.status(404).json({ error: "Department not found" });
  res.json(updated);
}

export async function remove(req, res) {
  const ok = await deleteDepartment(req.params.id);
  if (!ok) return res.status(404).json({ error: "Department not found" });
  res.status(204).end();
}
