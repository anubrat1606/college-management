import {
  listCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  findUserById,
  getDepartment,
} from "../data/store.js";

export async function list(req, res) {
  const courses = await listCourses(req.user);
  const rows = await Promise.all(courses.map(async (c) => ({
    ...c,
    facultyName: c.facultyId ? (await findUserById(c.facultyId))?.name : null,
    departmentName: (await getDepartment(c.departmentId))?.name,
  })));
  res.json(rows);
}

export async function create(req, res) {
  const u = req.user;
  const { title, code, credits, semester, schedule, facultyId } = req.body || {};
  if (!title || !code) return res.status(400).json({ error: "title and code are required" });
  const departmentId = u.role === "hod" ? u.departmentId : req.body.departmentId;
  if (!departmentId) return res.status(400).json({ error: "departmentId is required" });
  const course = await createCourse({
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

export async function update(req, res) {
  const updated = await updateCourse(req.params.id, req.body || {});
  if (!updated) return res.status(404).json({ error: "Course not found" });
  res.json(updated);
}

export async function remove(req, res) {
  const ok = await deleteCourse(req.params.id);
  if (!ok) return res.status(404).json({ error: "Course not found" });
  res.status(204).end();
}
