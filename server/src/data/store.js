import { db, all, get, run } from "./db.js";
import { seedIfEmpty, reseed } from "./seed.js";
import { nanoid } from "nanoid";

// Ensure data exists on first boot.
seedIfEmpty();

export const resetDb = () => reseed();

const stripSecret = (u) => {
  if (!u) return u;
  const { passwordHash, ...safe } = u;
  return safe;
};
export const publicUser = stripSecret;

// ---- users / auth ----
export const findUserByEmail = (email) =>
  get("SELECT * FROM users WHERE email = ?", String(email).toLowerCase());
export const findUserById = (id) => get("SELECT * FROM users WHERE id = ?", id);

// ---- single entity lookups ----
export const getUniversity = () => get("SELECT * FROM universities LIMIT 1");
export const getCollege = (id) => get("SELECT * FROM colleges WHERE id = ?", id);
export const getDepartment = (id) => get("SELECT * FROM departments WHERE id = ?", id);
export const getCourse = (id) => get("SELECT * FROM courses WHERE id = ?", id);

// ---- raw snapshot for controllers that filter in JS (small data sets) ----
export const getDb = () => ({
  university: getUniversity(),
  colleges: all("SELECT * FROM colleges"),
  departments: all("SELECT * FROM departments"),
  users: all("SELECT * FROM users"),
  courses: all("SELECT * FROM courses"),
  enrollments: all("SELECT * FROM enrollments"),
  results: all("SELECT * FROM results"),
});

// ---- scope-aware collections ----
export const listColleges = () => all("SELECT * FROM colleges");

export const listDepartments = (scope) => {
  if (scope.role === "college") return all("SELECT * FROM departments WHERE collegeId = ?", scope.collegeId);
  if (scope.role === "hod" || scope.role === "student" || scope.role === "faculty")
    return all("SELECT * FROM departments WHERE id = ?", scope.departmentId);
  return all("SELECT * FROM departments");
};

export const listUsers = (scope, role) => {
  const clauses = [];
  const params = [];
  if (role) { clauses.push("role = ?"); params.push(role); }
  if (scope.role === "college") { clauses.push("collegeId = ?"); params.push(scope.collegeId); }
  if (scope.role === "hod" || scope.role === "faculty") { clauses.push("departmentId = ?"); params.push(scope.departmentId); }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  return all(`SELECT * FROM users ${where}`, ...params).map(stripSecret);
};

export const listCourses = (scope) => {
  if (scope.role === "college") return all("SELECT * FROM courses WHERE collegeId = ?", scope.collegeId);
  if (scope.role === "hod") return all("SELECT * FROM courses WHERE departmentId = ?", scope.departmentId);
  if (scope.role === "faculty") return all("SELECT * FROM courses WHERE facultyId = ?", scope.id);
  if (scope.role === "student")
    return all(
      "SELECT c.* FROM courses c JOIN enrollments e ON e.courseId = c.id WHERE e.studentId = ?",
      scope.id
    );
  return all("SELECT * FROM courses");
};

export const listNotices = (scope) => {
  const rows = all("SELECT * FROM notices").filter((n) => {
    if (n.scope === "university") return true;
    if (n.scope === "college") return scope.role === "university" || n.collegeId === scope.collegeId;
    if (n.scope === "department")
      return (
        scope.role === "university" ||
        (scope.role === "college" && n.collegeId === scope.collegeId) ||
        n.departmentId === scope.departmentId
      );
    return false;
  });
  return rows.sort((a, b) => (a.date < b.date ? 1 : -1));
};

// ---- attendance aggregates (from live records) ----
const AGG_BY_STUDENT_COURSE = `
  SELECT studentId, courseId,
         COUNT(*) AS total,
         SUM(CASE WHEN status='present' THEN 1 ELSE 0 END) AS present
  FROM attendance_records`;

const withPct = (r) => ({ ...r, percentage: r.total ? Math.round((r.present / r.total) * 100) : 0 });

export const getStudentAttendance = (studentId) =>
  all(`${AGG_BY_STUDENT_COURSE} WHERE studentId = ? GROUP BY courseId`, studentId).map(withPct);

export const getCourseAttendance = (courseId) =>
  all(`${AGG_BY_STUDENT_COURSE} WHERE courseId = ? GROUP BY studentId`, courseId).map(withPct);

// enrolled students for a course (roster) — used when taking attendance
export const getCourseRoster = (courseId) =>
  all(
    `SELECT u.id, u.name, u.email, u.rollNo FROM users u
     JOIN enrollments e ON e.studentId = u.id
     WHERE e.courseId = ? AND u.role = 'student' ORDER BY u.rollNo`,
    courseId
  );

export const listCourseSessions = (courseId) =>
  all("SELECT * FROM attendance_sessions WHERE courseId = ? ORDER BY date DESC", courseId);

export const createAttendanceSession = ({ courseId, facultyId, departmentId, date, topic, records }) => {
  const sessionId = `sess_${nanoid(6)}`;
  const tx = db.transaction(() => {
    run("INSERT INTO attendance_sessions (id, courseId, facultyId, departmentId, date, topic) VALUES (?,?,?,?,?,?)",
      sessionId, courseId, facultyId || null, departmentId || null, date, topic || null);
    for (const r of records || []) {
      run("INSERT INTO attendance_records (id, sessionId, studentId, courseId, status) VALUES (?,?,?,?,?)",
        `att_${nanoid(8)}`, sessionId, r.studentId, courseId, r.status || "present");
    }
  });
  tx();
  return get("SELECT * FROM attendance_sessions WHERE id = ?", sessionId);
};

// session-by-session history for a student (Phase B UI)
export const getStudentAttendanceSessions = (studentId) =>
  all(
    `SELECT ar.status, s.date, s.topic, s.courseId
     FROM attendance_records ar JOIN attendance_sessions s ON s.id = ar.sessionId
     WHERE ar.studentId = ? ORDER BY s.date DESC`,
    studentId
  );

// ---- fees & finance (Phase D) ----
export const getStudentInvoices = (studentId) =>
  all(
    `SELECT i.*, p.id AS paymentId, p.reference AS paymentRef
     FROM invoices i LEFT JOIN payments p ON p.invoiceId = i.id
     WHERE i.studentId = ? ORDER BY i.status, i.dueDate`,
    studentId
  );

export const getInvoice = (id) => get("SELECT * FROM invoices WHERE id = ?", id);
export const getPayment = (id) => get("SELECT * FROM payments WHERE id = ?", id);

export const payInvoice = (invoiceId, { method = "card" } = {}) => {
  const inv = getInvoice(invoiceId);
  if (!inv || inv.status === "paid") return null;
  const paymentId = `pay_${nanoid(8)}`;
  const reference = `TXN${nanoid(10).toUpperCase()}`;
  const tx = db.transaction(() => {
    run("UPDATE invoices SET status = 'paid' WHERE id = ?", invoiceId);
    run("INSERT INTO payments (id, invoiceId, studentId, amount, method, paidAt, reference) VALUES (?,?,?,?,?,?,?)",
      paymentId, invoiceId, inv.studentId, inv.amount, method, new Date().toISOString().slice(0, 10), reference);
  });
  tx();
  return getPayment(paymentId);
};

// role-scoped finance rollup
export const financeSummary = (scope) => {
  let where = "";
  const params = [];
  if (scope.role === "college") { where = "WHERE collegeId = ?"; params.push(scope.collegeId); }
  if (scope.role === "hod") { where = "WHERE departmentId = ?"; params.push(scope.departmentId); }
  const invoices = all(`SELECT * FROM invoices ${where}`, ...params);
  const collected = invoices.filter((i) => i.status === "paid").reduce((a, i) => a + i.amount, 0);
  const pending = invoices.filter((i) => i.status !== "paid").reduce((a, i) => a + i.amount, 0);

  // breakdown by college (university) or by department (college)
  let breakdown = [];
  if (scope.role === "university") {
    breakdown = all(`
      SELECT c.code AS name, c.name AS fullName,
             SUM(CASE WHEN i.status='paid' THEN i.amount ELSE 0 END) AS collected,
             SUM(CASE WHEN i.status!='paid' THEN i.amount ELSE 0 END) AS pending
      FROM invoices i JOIN colleges c ON c.id = i.collegeId GROUP BY c.id ORDER BY collected DESC`);
  } else if (scope.role === "college") {
    breakdown = all(`
      SELECT d.code AS name, d.name AS fullName,
             SUM(CASE WHEN i.status='paid' THEN i.amount ELSE 0 END) AS collected,
             SUM(CASE WHEN i.status!='paid' THEN i.amount ELSE 0 END) AS pending
      FROM invoices i JOIN departments d ON d.id = i.departmentId WHERE i.collegeId = ? GROUP BY d.id`, scope.collegeId);
  }

  return {
    collected,
    pending,
    total: collected + pending,
    invoiceCount: invoices.length,
    paidCount: invoices.filter((i) => i.status === "paid").length,
    breakdown,
  };
};

// scoped invoice list with student name (admin views)
export const listInvoices = (scope) => {
  let where = "";
  const params = [];
  if (scope.role === "college") { where = "WHERE i.collegeId = ?"; params.push(scope.collegeId); }
  if (scope.role === "hod") { where = "WHERE i.departmentId = ?"; params.push(scope.departmentId); }
  return all(
    `SELECT i.*, u.name AS studentName, u.rollNo AS studentRoll
     FROM invoices i JOIN users u ON u.id = i.studentId ${where} ORDER BY i.status, i.dueDate`,
    ...params
  );
};

// ---- exams & marks (Phase C) ----
export const listCourseExams = (courseId) =>
  all("SELECT * FROM exams WHERE courseId = ? ORDER BY date", courseId);

export const getExam = (id) => get("SELECT * FROM exams WHERE id = ?", id);

export const createExam = (data) => {
  const id = `exam_${nanoid(6)}`;
  run("INSERT INTO exams (id, courseId, departmentId, name, type, date, maxMarks) VALUES (?,?,?,?,?,?,?)",
    id, data.courseId, data.departmentId || null, data.name, data.type || "midterm", data.date || null, data.maxMarks || 100);
  return getExam(id);
};

export const getExamMarks = (examId) =>
  all(
    `SELECT em.*, u.name AS studentName, u.rollNo AS studentRoll
     FROM exam_marks em JOIN users u ON u.id = em.studentId
     WHERE em.examId = ? ORDER BY u.rollNo`,
    examId
  );

// insert-or-update a student's marks for an exam
export const upsertExamMark = (examId, courseId, studentId, marks) => {
  const existing = get("SELECT id FROM exam_marks WHERE examId = ? AND studentId = ?", examId, studentId);
  if (existing) run("UPDATE exam_marks SET marks = ? WHERE id = ?", marks, existing.id);
  else run("INSERT INTO exam_marks (id, examId, studentId, courseId, marks) VALUES (?,?,?,?,?)",
    `mark_${nanoid(8)}`, examId, studentId, courseId, marks);
};

export const getStudentExamMarks = (studentId) =>
  all(
    `SELECT em.marks, e.name AS examName, e.type, e.maxMarks, e.date, c.title AS courseTitle, c.code AS courseCode, c.id AS courseId
     FROM exam_marks em JOIN exams e ON e.id = em.examId JOIN courses c ON c.id = em.courseId
     WHERE em.studentId = ? ORDER BY c.code, e.date`,
    studentId
  );

// ---- results ----
export const getStudentResults = (studentId) =>
  all("SELECT * FROM results WHERE studentId = ?", studentId);
export const getStudentEnrollments = (studentId) =>
  all("SELECT * FROM enrollments WHERE studentId = ?", studentId);
export const getCourseResults = (courseId) =>
  all("SELECT * FROM results WHERE courseId = ?", courseId);

// ---- mutations ----
export const createCollege = (data) => {
  const id = `college_${nanoid(6)}`;
  const uni = getUniversity();
  run("INSERT INTO colleges (id, universityId, name, city, code, adminId) VALUES (?,?,?,?,?,?)",
    id, uni.id, data.name, data.city, data.code, data.adminId || null);
  return getCollege(id);
};
export const updateCollege = (id, data) => {
  const c = getCollege(id);
  if (!c) return null;
  const next = { ...c, ...data };
  run("UPDATE colleges SET name=?, city=?, code=?, adminId=? WHERE id=?",
    next.name, next.city, next.code, next.adminId, id);
  return getCollege(id);
};
export const deleteCollege = (id) => run("DELETE FROM colleges WHERE id=?", id).changes > 0;

export const createDepartment = (data) => {
  const id = `dept_${nanoid(6)}`;
  run("INSERT INTO departments (id, universityId, collegeId, name, code, hodId) VALUES (?,?,?,?,?,?)",
    id, data.universityId || null, data.collegeId, data.name, data.code, data.hodId || null);
  return getDepartment(id);
};
export const updateDepartment = (id, data) => {
  const d = getDepartment(id);
  if (!d) return null;
  const next = { ...d, ...data };
  run("UPDATE departments SET name=?, code=?, hodId=? WHERE id=?", next.name, next.code, next.hodId, id);
  return getDepartment(id);
};
export const deleteDepartment = (id) => run("DELETE FROM departments WHERE id=?", id).changes > 0;

export const createCourse = (data) => {
  const id = `course_${nanoid(6)}`;
  run(`INSERT INTO courses (id, title, code, credits, semester, schedule, facultyId, departmentId, collegeId, universityId)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
    id, data.title, data.code, data.credits, data.semester, data.schedule,
    data.facultyId || null, data.departmentId, data.collegeId || null, data.universityId || null);
  return getCourse(id);
};
export const updateCourse = (id, data) => {
  const c = getCourse(id);
  if (!c) return null;
  const n = { ...c, ...data };
  run("UPDATE courses SET title=?, code=?, credits=?, semester=?, schedule=?, facultyId=? WHERE id=?",
    n.title, n.code, n.credits, n.semester, n.schedule, n.facultyId, id);
  return getCourse(id);
};
export const deleteCourse = (id) => run("DELETE FROM courses WHERE id=?", id).changes > 0;

export const updateResult = (id, data) => {
  const r = get("SELECT * FROM results WHERE id=?", id);
  if (!r) return null;
  const points = { O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5, F: 0 };
  const grade = data.grade || r.grade;
  run("UPDATE results SET grade=?, points=? WHERE id=?", grade, points[grade] ?? r.points, id);
  return get("SELECT * FROM results WHERE id=?", id);
};
