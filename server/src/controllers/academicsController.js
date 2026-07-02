import {
  getStudentAttendance,
  getStudentResults,
  getStudentEnrollments,
  getCourse,
  getCourseAttendance,
  getCourseResults,
  updateResult,
  findUserById,
  listCourses,
  getDb,
} from "../data/store.js";

// ---- Student's own academic record (self only) ----
export function myAttendance(req, res) {
  const rows = getStudentAttendance(req.user.id).map((a) => ({
    ...a,
    course: getCourse(a.courseId),
  }));
  res.json(rows);
}

export function myResults(req, res) {
  const rows = getStudentResults(req.user.id).map((r) => ({
    ...r,
    course: getCourse(r.courseId),
  }));
  res.json(rows);
}

export function myTimetable(req, res) {
  const enrolled = getStudentEnrollments(req.user.id).map((e) => getCourse(e.courseId)).filter(Boolean);
  res.json(enrolled);
}

// ---- HOD view: attendance & results per course in their department ----
export function courseAttendance(req, res) {
  const course = getCourse(req.params.courseId);
  if (!course) return res.status(404).json({ error: "Course not found" });
  if (!inScope(req.user, course)) return res.status(403).json({ error: "Course outside your scope" });
  const rows = getCourseAttendance(course.id).map((a) => ({
    ...a,
    student: safeStudent(a.studentId),
  }));
  res.json({ course, rows });
}

export function courseResults(req, res) {
  const course = getCourse(req.params.courseId);
  if (!course) return res.status(404).json({ error: "Course not found" });
  if (!inScope(req.user, course)) return res.status(403).json({ error: "Course outside your scope" });
  const rows = getCourseResults(course.id).map((r) => ({
    ...r,
    student: safeStudent(r.studentId),
  }));
  res.json({ course, rows });
}

// HOD updates a grade for a result in their department
export function editResult(req, res) {
  const db = getDb();
  const existing = db.results.find((r) => r.id === req.params.id);
  if (!existing) return res.status(404).json({ error: "Result not found" });
  if (req.user.role === "hod" && existing.departmentId !== req.user.departmentId) {
    return res.status(403).json({ error: "Result outside your department" });
  }
  const updated = updateResult(req.params.id, { grade: req.body.grade });
  res.json(updated);
}

function inScope(user, course) {
  if (user.role === "university") return true;
  if (user.role === "college") return course.collegeId === user.collegeId;
  if (user.role === "hod") return course.departmentId === user.departmentId;
  if (user.role === "faculty") return course.facultyId === user.id;
  return false;
}

function safeStudent(id) {
  const u = findUserById(id);
  if (!u) return null;
  const { passwordHash, ...safe } = u;
  return safe;
}
