import {
  listDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  findUserById,
  getDb,
  getCollege,
} from "../data/store.js";

export function list(req, res) {
  const rows = listDepartments(req.user).map((d) => {
    const db = getDb();
    return {
      ...d,
      hodName: d.hodId ? findUserById(d.hodId)?.name : null,
      students: db.users.filter((x) => x.role === "student" && x.departmentId === d.id).length,
      faculty: db.users.filter((x) => x.role === "faculty" && x.departmentId === d.id).length,
      courses: db.courses.filter((c) => c.departmentId === d.id).length,
      collegeName: getCollege(d.collegeId)?.name,
    };
  });
  res.json(rows);
}

export function create(req, res) {
  const u = req.user;
  const { name, code } = req.body || {};
  if (!name || !code) return res.status(400).json({ error: "name and code are required" });
  // college admin can only add to their own college
  const collegeId = u.role === "university" ? req.body.collegeId : u.collegeId;
  if (!collegeId) return res.status(400).json({ error: "collegeId is required" });
  const dept = createDepartment({ name, code, collegeId, universityId: u.universityId });
  res.status(201).json(dept);
}

export function update(req, res) {
  const updated = updateDepartment(req.params.id, req.body || {});
  if (!updated) return res.status(404).json({ error: "Department not found" });
  res.json(updated);
}

export function remove(req, res) {
  const ok = deleteDepartment(req.params.id);
  if (!ok) return res.status(404).json({ error: "Department not found" });
  res.status(204).end();
}
