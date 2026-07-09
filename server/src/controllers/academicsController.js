import {
  getStudentAttendance,
  getStudentResults,
  getStudentEnrollments,
  getCourse,
  getCourseAttendance,
  getCourseResults,
  updateResult,
  findUserById,
  getDb,
} from "../data/store.js";

// ---- Student's own academic record (self only) ----
export async function myAttendance(req, res) {
  const list = await getStudentAttendance(req.user.id);
  const rows = await Promise.all(list.map(async (a) => ({ ...a, course: await getCourse(a.courseId) })));
  res.json(rows);
}

export async function myResults(req, res) {
  const list = await getStudentResults(req.user.id);
  const rows = await Promise.all(list.map(async (r) => ({ ...r, course: await getCourse(r.courseId) })));
  res.json(rows);
}

export async function myTimetable(req, res) {
  const enr = await getStudentEnrollments(req.user.id);
  const enrolled = (await Promise.all(enr.map((e) => getCourse(e.courseId)))).filter(Boolean);
  res.json(enrolled);
}

// ---- HOD view: attendance & results per course in their department ----
export async function courseAttendance(req, res) {
  const course = await getCourse(req.params.courseId);
  if (!course) return res.status(404).json({ error: "Course not found" });
  if (!inScope(req.user, course)) return res.status(403).json({ error: "Course outside your scope" });
  const list = await getCourseAttendance(course.id);
  const rows = await Promise.all(list.map(async (a) => ({ ...a, student: await safeStudent(a.studentId) })));
  res.json({ course, rows });
}

export async function courseResults(req, res) {
  const course = await getCourse(req.params.courseId);
  if (!course) return res.status(404).json({ error: "Course not found" });
  if (!inScope(req.user, course)) return res.status(403).json({ error: "Course outside your scope" });
  const list = await getCourseResults(course.id);
  const rows = await Promise.all(list.map(async (r) => ({ ...r, student: await safeStudent(r.studentId) })));
  res.json({ course, rows });
}

// HOD updates a grade for a result in their department
export async function editResult(req, res) {
  const db = await getDb();
  const existing = db.results.find((r) => r.id === req.params.id);
  if (!existing) return res.status(404).json({ error: "Result not found" });
  if (req.user.role === "hod" && existing.departmentId !== req.user.departmentId) {
    return res.status(403).json({ error: "Result outside your department" });
  }
  const updated = await updateResult(req.params.id, { grade: req.body.grade });
  res.json(updated);
}

function inScope(user, course) {
  if (user.role === "university") return true;
  if (user.role === "college") return course.collegeId === user.collegeId;
  if (user.role === "hod") return course.departmentId === user.departmentId;
  if (user.role === "faculty") return course.facultyId === user.id;
  return false;
}

async function safeStudent(id) {
  const u = await findUserById(id);
  if (!u) return null;
  const { passwordHash, ...safe } = u;
  return safe;
}
