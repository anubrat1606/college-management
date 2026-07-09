import { all, get, run, withTx } from "./db.js";
import { reseed } from "./seed.js";
import { nanoid } from "nanoid";
import bcrypt from "bcryptjs";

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
export const getDb = async () => ({
  university: await getUniversity(),
  colleges: await all("SELECT * FROM colleges"),
  departments: await all("SELECT * FROM departments"),
  users: await all("SELECT * FROM users"),
  courses: await all("SELECT * FROM courses"),
  enrollments: await all("SELECT * FROM enrollments"),
  results: await all("SELECT * FROM results"),
});

// ---- scope-aware collections ----
export const listColleges = () => all("SELECT * FROM colleges");

export const listDepartments = (scope) => {
  if (scope.role === "college") return all("SELECT * FROM departments WHERE collegeId = ?", scope.collegeId);
  if (scope.role === "hod" || scope.role === "student" || scope.role === "faculty")
    return all("SELECT * FROM departments WHERE id = ?", scope.departmentId);
  return all("SELECT * FROM departments");
};

export const listUsers = async (scope, role) => {
  const clauses = [];
  const params = [];
  if (role) { clauses.push("role = ?"); params.push(role); }
  if (scope.role === "college") { clauses.push("collegeId = ?"); params.push(scope.collegeId); }
  if (scope.role === "hod" || scope.role === "faculty") { clauses.push("departmentId = ?"); params.push(scope.departmentId); }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  return (await all(`SELECT * FROM users ${where}`, ...params)).map(stripSecret);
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

export const listNotices = async (scope) => {
  const rows = (await all("SELECT * FROM notices")).filter((n) => {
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
         COUNT(*)::int AS total,
         SUM(CASE WHEN status='present' THEN 1 ELSE 0 END)::int AS present
  FROM attendance_records`;

const withPct = (r) => ({ ...r, percentage: r.total ? Math.round((r.present / r.total) * 100) : 0 });

export const getStudentAttendance = async (studentId) =>
  (await all(`${AGG_BY_STUDENT_COURSE} WHERE studentId = ? GROUP BY studentId, courseId`, studentId)).map(withPct);

export const getCourseAttendance = async (courseId) =>
  (await all(`${AGG_BY_STUDENT_COURSE} WHERE courseId = ? GROUP BY studentId, courseId`, courseId)).map(withPct);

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

export const createAttendanceSession = async ({ courseId, facultyId, departmentId, date, topic, records }) => {
  const sessionId = `sess_${nanoid(6)}`;
  await withTx(async (q) => {
    await q("INSERT INTO attendance_sessions (id, courseId, facultyId, departmentId, date, topic) VALUES (?,?,?,?,?,?)",
      sessionId, courseId, facultyId || null, departmentId || null, date, topic || null);
    for (const r of records || []) {
      await q("INSERT INTO attendance_records (id, sessionId, studentId, courseId, status) VALUES (?,?,?,?,?)",
        `att_${nanoid(8)}`, sessionId, r.studentId, courseId, r.status || "present");
    }
  });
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

export const payInvoice = async (invoiceId, { method = "card" } = {}) => {
  const inv = await getInvoice(invoiceId);
  if (!inv || inv.status === "paid") return null;
  const paymentId = `pay_${nanoid(8)}`;
  const reference = `TXN${nanoid(10).toUpperCase()}`;
  await withTx(async (q) => {
    await q("UPDATE invoices SET status = 'paid' WHERE id = ?", invoiceId);
    await q("INSERT INTO payments (id, invoiceId, studentId, amount, method, paidAt, reference) VALUES (?,?,?,?,?,?,?)",
      paymentId, invoiceId, inv.studentId, inv.amount, method, new Date().toISOString().slice(0, 10), reference);
  });
  return getPayment(paymentId);
};

// role-scoped finance rollup
export const financeSummary = async (scope) => {
  let where = "";
  const params = [];
  if (scope.role === "college") { where = "WHERE collegeId = ?"; params.push(scope.collegeId); }
  if (scope.role === "hod") { where = "WHERE departmentId = ?"; params.push(scope.departmentId); }
  const invoices = await all(`SELECT * FROM invoices ${where}`, ...params);
  const collected = invoices.filter((i) => i.status === "paid").reduce((a, i) => a + i.amount, 0);
  const pending = invoices.filter((i) => i.status !== "paid").reduce((a, i) => a + i.amount, 0);

  // breakdown by college (university) or by department (college)
  let breakdown = [];
  if (scope.role === "university") {
    breakdown = await all(`
      SELECT c.code AS name, c.name AS fullName,
             SUM(CASE WHEN i.status='paid' THEN i.amount ELSE 0 END)::int AS collected,
             SUM(CASE WHEN i.status!='paid' THEN i.amount ELSE 0 END)::int AS pending
      FROM invoices i JOIN colleges c ON c.id = i.collegeId GROUP BY c.id, c.code, c.name ORDER BY collected DESC`);
  } else if (scope.role === "college") {
    breakdown = await all(`
      SELECT d.code AS name, d.name AS fullName,
             SUM(CASE WHEN i.status='paid' THEN i.amount ELSE 0 END)::int AS collected,
             SUM(CASE WHEN i.status!='paid' THEN i.amount ELSE 0 END)::int AS pending
      FROM invoices i JOIN departments d ON d.id = i.departmentId WHERE i.collegeId = ? GROUP BY d.id, d.code, d.name`, scope.collegeId);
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

export const createExam = async (data) => {
  const id = `exam_${nanoid(6)}`;
  await run("INSERT INTO exams (id, courseId, departmentId, name, type, date, maxMarks) VALUES (?,?,?,?,?,?,?)",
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
export const upsertExamMark = async (examId, courseId, studentId, marks) => {
  const existing = await get("SELECT id FROM exam_marks WHERE examId = ? AND studentId = ?", examId, studentId);
  if (existing) await run("UPDATE exam_marks SET marks = ? WHERE id = ?", marks, existing.id);
  else await run("INSERT INTO exam_marks (id, examId, studentId, courseId, marks) VALUES (?,?,?,?,?)",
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
export const createCollege = async (data) => {
  const id = `college_${nanoid(6)}`;
  const uni = await getUniversity();
  await run("INSERT INTO colleges (id, universityId, name, city, code, adminId) VALUES (?,?,?,?,?,?)",
    id, uni.id, data.name, data.city, data.code, data.adminId || null);
  return getCollege(id);
};
export const updateCollege = async (id, data) => {
  const c = await getCollege(id);
  if (!c) return null;
  const next = { ...c, ...data };
  await run("UPDATE colleges SET name=?, city=?, code=?, adminId=? WHERE id=?",
    next.name, next.city, next.code, next.adminId, id);
  return getCollege(id);
};
export const deleteCollege = async (id) => (await run("DELETE FROM colleges WHERE id=?", id)).changes > 0;

export const createDepartment = async (data) => {
  const id = `dept_${nanoid(6)}`;
  await run("INSERT INTO departments (id, universityId, collegeId, name, code, hodId) VALUES (?,?,?,?,?,?)",
    id, data.universityId || null, data.collegeId, data.name, data.code, data.hodId || null);
  return getDepartment(id);
};
export const updateDepartment = async (id, data) => {
  const d = await getDepartment(id);
  if (!d) return null;
  const next = { ...d, ...data };
  await run("UPDATE departments SET name=?, code=?, hodId=? WHERE id=?", next.name, next.code, next.hodId, id);
  return getDepartment(id);
};
export const deleteDepartment = async (id) => (await run("DELETE FROM departments WHERE id=?", id)).changes > 0;

export const createCourse = async (data) => {
  const id = `course_${nanoid(6)}`;
  await run(`INSERT INTO courses (id, title, code, credits, semester, schedule, facultyId, departmentId, collegeId, universityId)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
    id, data.title, data.code, data.credits, data.semester, data.schedule,
    data.facultyId || null, data.departmentId, data.collegeId || null, data.universityId || null);
  return getCourse(id);
};
export const updateCourse = async (id, data) => {
  const c = await getCourse(id);
  if (!c) return null;
  const n = { ...c, ...data };
  await run("UPDATE courses SET title=?, code=?, credits=?, semester=?, schedule=?, facultyId=? WHERE id=?",
    n.title, n.code, n.credits, n.semester, n.schedule, n.facultyId, id);
  return getCourse(id);
};
export const deleteCourse = async (id) => (await run("DELETE FROM courses WHERE id=?", id)).changes > 0;

// ---- library (Feature I) ----
export const listBooks = (scope) => {
  if (scope.role === "university") return all("SELECT * FROM books ORDER BY title");
  return all("SELECT * FROM books WHERE collegeId = ? ORDER BY title", scope.collegeId);
};

export const getBook = (id) => get("SELECT * FROM books WHERE id = ?", id);

export const createBook = async (data) => {
  const id = `book_${nanoid(6)}`;
  const total = Number(data.totalCopies) || 1;
  await run("INSERT INTO books (id, title, author, isbn, category, collegeId, totalCopies, availableCopies) VALUES (?,?,?,?,?,?,?,?)",
    id, data.title, data.author || null, data.isbn || null, data.category || "General", data.collegeId, total, total);
  return getBook(id);
};

export const updateBook = async (id, data) => {
  const b = await getBook(id);
  if (!b) return null;
  const n = { ...b, ...data };
  // keep availableCopies consistent when total changes
  const total = Number(n.totalCopies);
  const borrowed = b.totalCopies - b.availableCopies;
  await run("UPDATE books SET title=?, author=?, isbn=?, category=?, totalCopies=?, availableCopies=? WHERE id=?",
    n.title, n.author, n.isbn, n.category, total, Math.max(0, total - borrowed), id);
  return getBook(id);
};

export const deleteBook = async (id) => (await run("DELETE FROM books WHERE id = ?", id)).changes > 0;

// student borrows a book (if a copy is available and not already holding it)
export const issueBook = async (bookId, student) => {
  const book = await getBook(bookId);
  if (!book) return { error: "Book not found" };
  if (book.availableCopies < 1) return { error: "No copies available" };
  const existing = await get("SELECT id FROM book_loans WHERE bookId=? AND studentId=? AND status='issued'", bookId, student.id);
  if (existing) return { error: "You already have this book" };
  const loanId = `loan_${nanoid(8)}`;
  const today = new Date().toISOString().slice(0, 10);
  const due = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  await withTx(async (q) => {
    await q("INSERT INTO book_loans (id, bookId, studentId, collegeId, issuedAt, dueAt, status) VALUES (?,?,?,?,?,?, 'issued')",
      loanId, bookId, student.id, book.collegeId, today, due);
    await q("UPDATE books SET availableCopies = availableCopies - 1 WHERE id = ?", bookId);
  });
  return { loan: await get("SELECT * FROM book_loans WHERE id = ?", loanId) };
};

export const returnLoan = async (loanId, studentId) => {
  const loan = await get("SELECT * FROM book_loans WHERE id = ?", loanId);
  if (!loan || loan.studentId !== studentId || loan.status !== "issued") return null;
  await withTx(async (q) => {
    await q("UPDATE book_loans SET status='returned', returnedAt=? WHERE id=?", new Date().toISOString().slice(0, 10), loanId);
    await q("UPDATE books SET availableCopies = availableCopies + 1 WHERE id = ?", loan.bookId);
  });
  return get("SELECT * FROM book_loans WHERE id = ?", loanId);
};

export const getStudentLoans = (studentId) =>
  all(
    `SELECT l.*, b.title, b.author FROM book_loans l JOIN books b ON b.id = l.bookId
     WHERE l.studentId = ? ORDER BY (l.status='issued') DESC, l.issuedAt DESC`,
    studentId
  );

export const listLoans = (scope) => {
  const where = scope.role === "university" ? "" : "WHERE l.collegeId = ?";
  const params = scope.role === "university" ? [] : [scope.collegeId];
  return all(
    `SELECT l.*, b.title, u.name AS studentName, u.rollNo AS studentRoll
     FROM book_loans l JOIN books b ON b.id = l.bookId JOIN users u ON u.id = l.studentId
     ${where} ORDER BY (l.status='issued') DESC, l.issuedAt DESC`,
    ...params
  );
};

// ---- leave management (Feature H) ----
export const createLeaveRequest = async (user, { fromDate, toDate, reason }) => {
  const id = `leave_${nanoid(6)}`;
  await run(
    `INSERT INTO leave_requests (id, userId, userName, role, collegeId, departmentId, fromDate, toDate, reason, status, createdAt)
     VALUES (?,?,?,?,?,?,?,?,?, 'pending', ?)`,
    id, user.id, user.name, user.role, user.collegeId || null, user.departmentId || null,
    fromDate, toDate, reason || null, new Date().toISOString().slice(0, 10)
  );
  return get("SELECT * FROM leave_requests WHERE id = ?", id);
};

export const getMyLeave = (userId) =>
  all("SELECT * FROM leave_requests WHERE userId = ? ORDER BY createdAt DESC", userId);

export const getLeaveRequest = (id) => get("SELECT * FROM leave_requests WHERE id = ?", id);

// review queue — HOD sees own department; college sees own college
export const listLeaveQueue = (scope) => {
  let where = "";
  const params = [];
  if (scope.role === "hod") { where = "WHERE departmentId = ?"; params.push(scope.departmentId); }
  else if (scope.role === "college") { where = "WHERE collegeId = ?"; params.push(scope.collegeId); }
  return all(
    `SELECT * FROM leave_requests ${where} ORDER BY (status='pending') DESC, createdAt DESC`,
    ...params
  );
};

export const decideLeave = async (id, status, deciderName) => {
  const lr = await getLeaveRequest(id);
  if (!lr || lr.status !== "pending") return null;
  await run("UPDATE leave_requests SET status = ?, decidedBy = ? WHERE id = ?", status, deciderName, id);
  await createNotification(lr.userId, `Your leave request (${lr.fromDate} → ${lr.toDate}) was ${status}.`, null);
  return getLeaveRequest(id);
};

// ---- timetable (Feature G) ----
const slotWithCourse = `
  SELECT t.*, c.title AS courseTitle, c.code AS courseCode, u.name AS facultyName
  FROM timetable_slots t
  JOIN courses c ON c.id = t.courseId
  LEFT JOIN users u ON u.id = t.facultyId`;

export const listTimetable = (scope) => {
  if (scope.role === "hod") return all(`${slotWithCourse} WHERE t.departmentId = ?`, scope.departmentId);
  if (scope.role === "faculty") return all(`${slotWithCourse} WHERE t.facultyId = ?`, scope.id);
  if (scope.role === "student")
    return all(`${slotWithCourse} JOIN enrollments e ON e.courseId = t.courseId WHERE e.studentId = ?`, scope.id);
  if (scope.role === "college") return all(`${slotWithCourse} WHERE c.collegeId = ?`, scope.collegeId);
  return all(slotWithCourse);
};

export const getSlot = (id) => get("SELECT * FROM timetable_slots WHERE id = ?", id);

// returns a conflict description if the proposed slot clashes, else null
export const findSlotConflict = async ({ day, startTime, endTime, facultyId, room, departmentId }) => {
  const overlaps = (a) => day === a.day && startTime < a.endTime && endTime > a.startTime;
  const sameDay = await all("SELECT * FROM timetable_slots WHERE day = ?", day);
  for (const a of sameDay) {
    if (!overlaps(a)) continue;
    if (facultyId && a.facultyId === facultyId)
      return { type: "faculty", with: a };
    if (room && a.room === room && a.departmentId === departmentId)
      return { type: "room", with: a };
  }
  return null;
};

export const createTimetableSlot = async (data) => {
  const id = `slot_${nanoid(6)}`;
  await run("INSERT INTO timetable_slots (id, courseId, departmentId, facultyId, day, startTime, endTime, room) VALUES (?,?,?,?,?,?,?,?)",
    id, data.courseId, data.departmentId, data.facultyId || null, data.day, data.startTime, data.endTime, data.room || null);
  return getSlot(id);
};

export const deleteTimetableSlot = async (id) => (await run("DELETE FROM timetable_slots WHERE id = ?", id)).changes > 0;

// ---- notifications & activity (Phase F) ----
export const listNotifications = (userId) =>
  all("SELECT * FROM notifications WHERE userId = ? ORDER BY read ASC, createdAt DESC", userId);

export const unreadCount = async (userId) =>
  (await get("SELECT COUNT(*)::int AS n FROM notifications WHERE userId = ? AND read = 0", userId)).n;

export const markNotificationRead = async (id, userId) =>
  (await run("UPDATE notifications SET read = 1 WHERE id = ? AND userId = ?", id, userId)).changes > 0;

export const markAllNotificationsRead = async (userId) =>
  (await run("UPDATE notifications SET read = 1 WHERE userId = ?", userId)).changes;

export const createNotification = (userId, text, link) =>
  run("INSERT INTO notifications (id, userId, text, link, read, createdAt) VALUES (?,?,?,?,0,?)",
    `ntf_${nanoid(8)}`, userId, text, link || null, new Date().toISOString().slice(0, 10));

// record an activity-log entry (fire-and-forget from controllers)
export const logActivity = (actor, action, entity) =>
  run(
    "INSERT INTO activity_log (id, actorId, actorName, role, action, entity, collegeId, departmentId, at) VALUES (?,?,?,?,?,?,?,?,?)",
    `act_${nanoid(8)}`, actor.id, actor.name || null, actor.role, action, entity || null,
    actor.collegeId || null, actor.departmentId || null, new Date().toISOString()
  );

export const listActivity = (scope, limit = 50) => {
  let where = "";
  const params = [];
  if (scope.role === "college") { where = "WHERE collegeId = ?"; params.push(scope.collegeId); }
  if (scope.role === "hod") { where = "WHERE departmentId = ?"; params.push(scope.departmentId); }
  return all(`SELECT * FROM activity_log ${where} ORDER BY at DESC LIMIT ?`, ...params, limit);
};

// ---- notice authoring (Phase F) ----
export const createNotice = async (data) => {
  const id = `notice_${nanoid(6)}`;
  await run("INSERT INTO notices (id, scope, universityId, collegeId, departmentId, title, body, date, author) VALUES (?,?,?,?,?,?,?,?,?)",
    id, data.scope, data.universityId || null, data.collegeId || null, data.departmentId || null,
    data.title, data.body || null, new Date().toISOString().slice(0, 10), data.author || null);
  return get("SELECT * FROM notices WHERE id = ?", id);
};

// user ids targeted by a notice scope — for fanning out notifications
export const usersInScope = async ({ scope, collegeId, departmentId }) => {
  if (scope === "university") return (await all("SELECT id FROM users")).map((u) => u.id);
  if (scope === "college") return (await all("SELECT id FROM users WHERE collegeId = ?", collegeId)).map((u) => u.id);
  if (scope === "department") return (await all("SELECT id FROM users WHERE departmentId = ?", departmentId)).map((u) => u.id);
  return [];
};

// ---- profile (Phase F) ----
export const updatePassword = async (userId, newHash) =>
  (await run("UPDATE users SET passwordHash = ? WHERE id = ?", newHash, userId)).changes > 0;

// ---- password reset tokens (auth hardening) ----
export const createPasswordReset = async (userId) => {
  const token = nanoid(40);
  const now = Date.now();
  await run("INSERT INTO password_resets (token, userId, expiresAt, createdAt) VALUES (?,?,?,?)",
    token, userId, new Date(now + 30 * 60 * 1000).toISOString(), new Date(now).toISOString());
  return token;
};

// returns the userId for a valid (unexpired) token, else null
export const consumePasswordReset = async (token) => {
  const row = await get("SELECT * FROM password_resets WHERE token = ?", token);
  if (!row) return null;
  await run("DELETE FROM password_resets WHERE token = ?", token); // single-use
  if (new Date(row.expiresAt).getTime() < Date.now()) return null;
  return row.userId;
};

export const updateProfile = async (userId, { name }) => {
  const u = await findUserById(userId);
  if (!u) return null;
  await run("UPDATE users SET name = ? WHERE id = ?", name || u.name, userId);
  return publicUser(await findUserById(userId));
};

// ---- staff & access management (completion) ----
export const createStaff = async ({ role, name, email, collegeId, departmentId, title }) => {
  if (await findUserByEmail(email)) return { error: "That email is already in use" };
  const uni = await getUniversity();
  const id = `user_${nanoid(6)}`;
  await run(
    `INSERT INTO users (id, role, name, email, passwordHash, universityId, collegeId, departmentId, title)
     VALUES (?,?,?,?,?,?,?,?,?)`,
    id, role, name, String(email).toLowerCase(), bcrypt.hashSync("password", 8),
    uni?.id || null, collegeId || null, departmentId || null, title || null
  );
  return { user: publicUser(await findUserById(id)) };
};

// promote an existing department member to HOD (demotes the previous HOD to faculty)
export const setDepartmentHod = async (deptId, userId) => {
  const dept = await getDepartment(deptId);
  const newHod = await findUserById(userId);
  if (!dept || !newHod) return null;
  await withTx(async (q) => {
    if (dept.hodId && dept.hodId !== userId) await q("UPDATE users SET role='faculty' WHERE id=?", dept.hodId);
    await q("UPDATE users SET role='hod', departmentId=?, collegeId=? WHERE id=?", deptId, dept.collegeId, userId);
    await q("UPDATE departments SET hodId=? WHERE id=?", userId, deptId);
  });
  return getDepartment(deptId);
};

// create a college principal account and set it as the college admin
export const createCollegeAdmin = async (collegeId, { name, email }) => {
  const college = await getCollege(collegeId);
  if (!college) return { error: "College not found" };
  if (await findUserByEmail(email)) return { error: "That email is already in use" };
  const uni = await getUniversity();
  const id = `user_${nanoid(6)}`;
  await withTx(async (q) => {
    await q(`INSERT INTO users (id, role, name, email, passwordHash, universityId, collegeId) VALUES (?,?,?,?,?,?,?)`,
      id, "college", name, String(email).toLowerCase(), bcrypt.hashSync("password", 8), uni?.id || null, collegeId);
    await q("UPDATE colleges SET adminId=? WHERE id=?", id, collegeId);
  });
  return { user: publicUser(await findUserById(id)) };
};

export const getApplicationStatusByEmail = (email) =>
  get("SELECT name, status, appliedAt, collegeId FROM applications WHERE lower(email) = lower(?) ORDER BY appliedAt DESC LIMIT 1", email);

// ---- admissions (Phase E) ----
export const createApplication = async (data) => {
  const id = `app_${nanoid(6)}`;
  await run("INSERT INTO applications (id, name, email, phone, collegeId, departmentId, status, appliedAt, documents) VALUES (?,?,?,?,?,?, 'pending', ?, ?)",
    id, data.name, data.email, data.phone || null, data.collegeId, data.departmentId || null,
    new Date().toISOString().slice(0, 10), data.documents ? JSON.stringify(data.documents) : null);
  return get("SELECT * FROM applications WHERE id = ?", id);
};

const parseDocs = (a) => (a ? { ...a, documents: a.documents ? JSON.parse(a.documents) : [] } : a);

export const listApplications = async (scope) => {
  let where = "";
  const params = [];
  if (scope.role === "college") { where = "WHERE a.collegeId = ?"; params.push(scope.collegeId); }
  return (await all(
    `SELECT a.*, c.name AS collegeName, d.name AS departmentName
     FROM applications a LEFT JOIN colleges c ON c.id = a.collegeId LEFT JOIN departments d ON d.id = a.departmentId
     ${where} ORDER BY (a.status='pending') DESC, a.appliedAt DESC`,
    ...params
  )).map(parseDocs);
};

export const getApplication = (id) => get("SELECT * FROM applications WHERE id = ?", id);

// approve -> create a student user + welcome notification; returns the new user (sans hash)
export const approveApplication = async (id, { semester = 1 } = {}) => {
  const app = await getApplication(id);
  if (!app || app.status !== "pending") return null;
  const college = await getCollege(app.collegeId);
  const dept = (await getDepartment(app.departmentId)) || (await get("SELECT * FROM departments WHERE collegeId=? LIMIT 1", app.collegeId));
  const count = (await get("SELECT COUNT(*)::int AS n FROM users WHERE role='student'")).n + 1;
  const userId = `user_${nanoid(6)}`;
  const rollNo = `${dept?.code || "GEN"}${(college?.code || "XX").slice(0, 2)}${String(count).padStart(3, "0")}`;
  await withTx(async (q) => {
    await q(`INSERT INTO users (id, role, name, email, passwordHash, universityId, collegeId, departmentId, rollNo, semester, admissionYear)
         VALUES (?, 'student', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      userId, app.name, app.email.toLowerCase(), bcrypt.hashSync("password", 8),
      college?.universityId || null, app.collegeId, dept?.id || null, rollNo, semester, 2026);
    await q("UPDATE applications SET status='approved' WHERE id=?", id);
    await q("INSERT INTO notifications (id, userId, text, link, read, createdAt) VALUES (?,?,?,?,0,?)",
      `ntf_${nanoid(8)}`, userId, `Welcome to ${college?.name || "CampusOS"}! Your admission is confirmed.`, "/student",
      new Date().toISOString().slice(0, 10));
  });
  return { user: publicUser(await findUserById(userId)), rollNo };
};

export const rejectApplication = async (id) => {
  const app = await getApplication(id);
  if (!app || app.status !== "pending") return null;
  await run("UPDATE applications SET status='rejected' WHERE id=?", id);
  return getApplication(id);
};

// ---- assignments (Phase E) ----
export const listCourseAssignments = (courseId) =>
  all("SELECT * FROM assignments WHERE courseId = ? ORDER BY dueDate", courseId);

export const getAssignment = (id) => get("SELECT * FROM assignments WHERE id = ?", id);

export const createAssignment = async (data) => {
  const id = `asg_${nanoid(6)}`;
  await run("INSERT INTO assignments (id, courseId, departmentId, facultyId, title, description, dueDate, maxPoints) VALUES (?,?,?,?,?,?,?,?)",
    id, data.courseId, data.departmentId || null, data.facultyId || null, data.title, data.description || null,
    data.dueDate || null, data.maxPoints || 100);
  return getAssignment(id);
};

export const listAssignmentSubmissions = (assignmentId) =>
  all(
    `SELECT s.*, u.name AS studentName, u.rollNo AS studentRoll, f.originalName AS fileName
     FROM submissions s JOIN users u ON u.id = s.studentId
     LEFT JOIN files f ON f.id = s.fileId
     WHERE s.assignmentId = ? ORDER BY u.rollNo`,
    assignmentId
  );

export const gradeSubmission = async (id, { grade, feedback }) => {
  const s = await get("SELECT * FROM submissions WHERE id = ?", id);
  if (!s) return null;
  await run("UPDATE submissions SET grade=?, feedback=? WHERE id=?", grade, feedback ?? s.feedback, id);
  return get("SELECT * FROM submissions WHERE id = ?", id);
};

// assignments for a student's enrolled courses, with their submission (if any)
export const getStudentAssignments = (studentId) =>
  all(
    `SELECT a.*, c.title AS courseTitle, c.code AS courseCode,
            sub.id AS submissionId, sub.text AS submissionText, sub.submittedAt, sub.grade, sub.feedback,
            sub.fileId AS submissionFileId, f.originalName AS submissionFileName
     FROM assignments a
     JOIN enrollments e ON e.courseId = a.courseId AND e.studentId = ?
     JOIN courses c ON c.id = a.courseId
     LEFT JOIN submissions sub ON sub.assignmentId = a.id AND sub.studentId = ?
     LEFT JOIN files f ON f.id = sub.fileId
     ORDER BY a.dueDate`,
    studentId, studentId
  );

export const submitAssignment = async (assignmentId, studentId, text, fileId = null) => {
  const now = new Date().toISOString().slice(0, 10);
  const existing = await get("SELECT * FROM submissions WHERE assignmentId=? AND studentId=?", assignmentId, studentId);
  if (existing) {
    await run("UPDATE submissions SET text=?, submittedAt=?, fileId=COALESCE(?, fileId) WHERE id=?", text, now, fileId, existing.id);
    return get("SELECT * FROM submissions WHERE id=?", existing.id);
  }
  const id = `sub_${nanoid(8)}`;
  await run("INSERT INTO submissions (id, assignmentId, studentId, text, submittedAt, fileId) VALUES (?,?,?,?,?,?)",
    id, assignmentId, studentId, text, now, fileId);
  return get("SELECT * FROM submissions WHERE id=?", id);
};

// ---- files (uploads) ----
export const createFileRecord = async ({ ownerId, kind, originalName, storedName, mime, size }) => {
  const id = `file_${nanoid(8)}`;
  await run("INSERT INTO files (id, ownerId, kind, originalName, storedName, mime, size, uploadedAt) VALUES (?,?,?,?,?,?,?,?)",
    id, ownerId, kind, originalName, storedName, mime, size, new Date().toISOString());
  return get("SELECT * FROM files WHERE id = ?", id);
};
export const getFile = (id) => get("SELECT * FROM files WHERE id = ?", id);
export const setUserAvatar = async (userId, fileId) => {
  await run("UPDATE users SET avatarFileId = ? WHERE id = ?", fileId, userId);
  return publicUser(await findUserById(userId));
};

export const updateResult = async (id, data) => {
  const r = await get("SELECT * FROM results WHERE id=?", id);
  if (!r) return null;
  const points = { O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5, F: 0 };
  const grade = data.grade || r.grade;
  await run("UPDATE results SET grade=?, points=? WHERE id=?", grade, points[grade] ?? r.points, id);
  return get("SELECT * FROM results WHERE id=?", id);
};
