import {
  listColleges,
  getCollege,
  createCollege,
  updateCollege,
  deleteCollege,
  findUserById,
  getDb,
  logActivity,
} from "../data/store.js";

// University sees all colleges; a college admin sees only their own.
export function list(req, res) {
  const u = req.user;
  let rows = listColleges();
  if (u.role !== "university") rows = rows.filter((c) => c.id === u.collegeId);
  const db = getDb();
  rows = rows.map((c) => ({
    ...c,
    departments: db.departments.filter((d) => d.collegeId === c.id).length,
    students: db.users.filter((x) => x.role === "student" && x.collegeId === c.id).length,
    adminName: c.adminId ? findUserById(c.adminId)?.name : null,
  }));
  res.json(rows);
}

export function create(req, res) {
  const { name, city, code } = req.body || {};
  if (!name || !city) return res.status(400).json({ error: "name and city are required" });
  const college = createCollege({ name, city, code: code || name.slice(0, 6).toUpperCase() });
  logActivity(req.user, "added a college", college.name);
  res.status(201).json(college);
}

export function update(req, res) {
  const updated = updateCollege(req.params.id, req.body || {});
  if (!updated) return res.status(404).json({ error: "College not found" });
  res.json(updated);
}

export function remove(req, res) {
  const ok = deleteCollege(req.params.id);
  if (!ok) return res.status(404).json({ error: "College not found" });
  res.status(204).end();
}
