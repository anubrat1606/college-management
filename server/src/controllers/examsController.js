import {
  getCourse,
  listCourseExams,
  getExam,
  createExam,
  getExamMarks,
  upsertExamMark,
  getStudentExamMarks,
  getStudentResults,
  getCourseRoster,
  findUserById,
  getCollege,
  getDepartment,
} from "../data/store.js";
import { streamMarksheet } from "../lib/marksheet.js";

function canManageCourse(user, course) {
  if (!course) return false;
  if (user.role === "university") return true;
  if (user.role === "college") return course.collegeId === user.collegeId;
  if (user.role === "hod") return course.departmentId === user.departmentId;
  if (user.role === "faculty") return course.facultyId === user.id;
  return false;
}

// GET /api/courses/:courseId/exams
export function list(req, res) {
  const course = getCourse(req.params.courseId);
  if (!course) return res.status(404).json({ error: "Course not found" });
  if (!canManageCourse(req.user, course)) return res.status(403).json({ error: "Course outside your scope" });
  res.json(listCourseExams(course.id));
}

// POST /api/exams  (HOD schedules an exam for a dept course)
export function create(req, res) {
  const { courseId, name, type, date, maxMarks } = req.body || {};
  const course = getCourse(courseId);
  if (!course) return res.status(404).json({ error: "Course not found" });
  if (req.user.role === "hod" && course.departmentId !== req.user.departmentId)
    return res.status(403).json({ error: "Course outside your department" });
  if (!name) return res.status(400).json({ error: "name is required" });
  const exam = createExam({ courseId, departmentId: course.departmentId, name, type, date, maxMarks });
  res.status(201).json(exam);
}

// GET /api/exams/:examId/marks
export function marks(req, res) {
  const exam = getExam(req.params.examId);
  if (!exam) return res.status(404).json({ error: "Exam not found" });
  const course = getCourse(exam.courseId);
  if (!canManageCourse(req.user, course)) return res.status(403).json({ error: "Exam outside your scope" });
  res.json({ exam, course, roster: getCourseRoster(exam.courseId), marks: getExamMarks(exam.id) });
}

// POST /api/exams/:examId/marks  (faculty/HOD enter marks: [{studentId, marks}])
export function saveMarks(req, res) {
  const exam = getExam(req.params.examId);
  if (!exam) return res.status(404).json({ error: "Exam not found" });
  const course = getCourse(exam.courseId);
  if (!canManageCourse(req.user, course)) return res.status(403).json({ error: "Exam outside your scope" });
  const entries = req.body?.marks || [];
  entries.forEach((e) => {
    if (e.marks !== "" && e.marks != null) upsertExamMark(exam.id, exam.courseId, e.studentId, Number(e.marks));
  });
  res.json({ ok: true, updated: entries.length });
}

// GET /api/me/exam-marks  (student's own marks)
export function myMarks(req, res) {
  res.json(getStudentExamMarks(req.user.id));
}

// ---- PDF marksheets ----
function buildMarksheet(res, studentId) {
  const student = findUserById(studentId);
  if (!student || student.role !== "student") { res.status(404).json({ error: "Student not found" }); return; }
  const results = getStudentResults(studentId);
  const rows = results.map((r) => {
    const c = getCourse(r.courseId);
    return { code: c?.code, title: c?.title, credits: r.credits, grade: r.grade, points: r.points };
  });
  const totalCredits = results.reduce((a, r) => a + (r.credits || 0), 0);
  const cgpa = totalCredits
    ? (results.reduce((a, r) => a + r.points * r.credits, 0) / totalCredits).toFixed(2)
    : "0.00";
  streamMarksheet(res, {
    student,
    college: getCollege(student.collegeId),
    department: getDepartment(student.departmentId),
    rows,
    cgpa,
    totalCredits,
  });
}

// GET /api/me/marksheet.pdf
export function myMarksheet(req, res) {
  buildMarksheet(res, req.user.id);
}

// GET /api/students/:id/marksheet.pdf  (HOD/college/university, scoped)
export function studentMarksheet(req, res) {
  const student = findUserById(req.params.id);
  if (!student) return res.status(404).json({ error: "Student not found" });
  const u = req.user;
  const inScope =
    u.role === "university" ||
    (u.role === "college" && student.collegeId === u.collegeId) ||
    (u.role === "hod" && student.departmentId === u.departmentId);
  if (!inScope) return res.status(403).json({ error: "Student outside your scope" });
  buildMarksheet(res, student.id);
}
