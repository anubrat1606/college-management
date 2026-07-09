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
export async function list(req, res) {
  const u = req.user;
  let rows = await listColleges();
  if (u.role !== "university") rows = rows.filter((c) => c.id === u.collegeId);
  const db = await getDb();
  rows = await Promise.all(rows.map(async (c) => ({
    ...c,
    departments: db.departments.filter((d) => d.collegeId === c.id).length,
    students: db.users.filter((x) => x.role === "student" && x.collegeId === c.id).length,
    adminName: c.adminId ? (await findUserById(c.adminId))?.name : null,
  })));
  res.json(rows);
}

export async function create(req, res) {
  const { name, city, code } = req.body || {};
  if (!name || !city) return res.status(400).json({ error: "name and city are required" });
  const college = await createCollege({ name, city, code: code || name.slice(0, 6).toUpperCase() });
  await logActivity(req.user, "added a college", college.name);
  res.status(201).json(college);
}

export async function update(req, res) {
  const updated = await updateCollege(req.params.id, req.body || {});
  if (!updated) return res.status(404).json({ error: "College not found" });
  res.json(updated);
}

export async function remove(req, res) {
  const ok = await deleteCollege(req.params.id);
  if (!ok) return res.status(404).json({ error: "College not found" });
  res.status(204).end();
}
