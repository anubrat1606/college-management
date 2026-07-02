import {
  listCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  findUserById,
  getDepartment,
} from "../data/store.js";

export function list(req, res) {
  const rows = listCourses(req.user).map((c) => ({
    ...c,
    facultyName: c.facultyId ? findUserById(c.facultyId)?.name : null,
    departmentName: getDepartment(c.departmentId)?.name,
  }));
  res.json(rows);
}

export function create(req, res) {
  const u = req.user;
  const { title, code, credits, semester, schedule, facultyId } = req.body || {};
  if (!title || !code) return res.status(400).json({ error: "title and code are required" });
  const departmentId = u.role === "hod" ? u.departmentId : req.body.departmentId;
  if (!departmentId) return res.status(400).json({ error: "departmentId is required" });
  const course = createCourse({
    title,
    code,
    credits: Number(credits) || 3,
    semester: Number(semester) || 1,
    schedule: schedule || "TBD",
    facultyId: facultyId || null,
    departmentId,
    collegeId: u.collegeId,
    universityId: u.universityId,
  });
  res.status(201).json(course);
}

export function update(req, res) {
  const updated = updateCourse(req.params.id, req.body || {});
  if (!updated) return res.status(404).json({ error: "Course not found" });
  res.json(updated);
}

export function remove(req, res) {
  const ok = deleteCourse(req.params.id);
  if (!ok) return res.status(404).json({ error: "Course not found" });
  res.status(204).end();
}
