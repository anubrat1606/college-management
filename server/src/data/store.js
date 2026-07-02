import { buildSeed } from "./seed.js";
import { nanoid } from "nanoid";

// In-memory database. Resets on server restart (by design for this demo).
let db = buildSeed();

export const resetDb = () => {
  db = buildSeed();
};

export const getDb = () => db;

// ---- generic helpers ----
const byId = (list, id) => list.find((x) => x.id === id);
const clone = (x) => (x ? JSON.parse(JSON.stringify(x)) : x);
const stripSecret = (u) => {
  if (!u) return u;
  const { passwordHash, ...safe } = u;
  return safe;
};

// ---- users / auth ----
export const findUserByEmail = (email) =>
  db.users.find((u) => u.email === email.toLowerCase());

export const findUserById = (id) => byId(db.users, id);
export const publicUser = stripSecret;

// ---- entity lookups ----
export const getUniversity = () => clone(db.university);
export const getCollege = (id) => clone(byId(db.colleges, id));
export const getDepartment = (id) => clone(byId(db.departments, id));
export const getCourse = (id) => clone(byId(db.courses, id));

// ---- scope-aware collections ----
// `scope` is the requesting user (has role + collegeId/departmentId).

export const listColleges = () => db.colleges.map(clone);

export const listDepartments = (scope) => {
  let rows = db.departments;
  if (scope.role === "college") rows = rows.filter((d) => d.collegeId === scope.collegeId);
  if (scope.role === "hod" || scope.role === "student")
    rows = rows.filter((d) => d.departmentId === scope.departmentId || d.id === scope.departmentId);
  return rows.map(clone);
};

export const listUsers = (scope, role) => {
  let rows = db.users;
  if (role) rows = rows.filter((u) => u.role === role);
  if (scope.role === "college") rows = rows.filter((u) => u.collegeId === scope.collegeId);
  if (scope.role === "hod") rows = rows.filter((u) => u.departmentId === scope.departmentId);
  return rows.map(publicUser).map(clone);
};

export const listCourses = (scope) => {
  let rows = db.courses;
  if (scope.role === "college") rows = rows.filter((c) => c.collegeId === scope.collegeId);
  if (scope.role === "hod") rows = rows.filter((c) => c.departmentId === scope.departmentId);
  if (scope.role === "student") {
    const enrolledIds = db.enrollments.filter((e) => e.studentId === scope.id).map((e) => e.courseId);
    rows = rows.filter((c) => enrolledIds.includes(c.id));
  }
  return rows.map(clone);
};

export const listNotices = (scope) => {
  const rows = db.notices.filter((n) => {
    if (n.scope === "university") return true;
    if (n.scope === "college") return n.collegeId === scope.collegeId || scope.role === "university";
    if (n.scope === "department")
      return (
        scope.role === "university" ||
        (scope.role === "college" && n.collegeId === scope.collegeId) ||
        n.departmentId === scope.departmentId
      );
    return false;
  });
  return rows.map(clone).sort((a, b) => (a.date < b.date ? 1 : -1));
};

// ---- student-specific academic data ----
export const getStudentAttendance = (studentId) =>
  db.attendance.filter((a) => a.studentId === studentId).map(clone);

export const getStudentResults = (studentId) =>
  db.results.filter((r) => r.studentId === studentId).map(clone);

export const getStudentEnrollments = (studentId) =>
  db.enrollments.filter((e) => e.studentId === studentId).map(clone);

// ---- attendance / results for a course (HOD view) ----
export const getCourseAttendance = (courseId) =>
  db.attendance.filter((a) => a.courseId === courseId).map(clone);

export const getCourseResults = (courseId) =>
  db.results.filter((r) => r.courseId === courseId).map(clone);

// ---- mutations (scope enforced in controllers) ----
export const createCollege = (data) => {
  const college = { id: `college_${nanoid(6)}`, universityId: db.university.id, ...data };
  db.colleges.push(college);
  return clone(college);
};

export const updateCollege = (id, data) => {
  const c = byId(db.colleges, id);
  if (!c) return null;
  Object.assign(c, data);
  return clone(c);
};

export const deleteCollege = (id) => {
  const i = db.colleges.findIndex((c) => c.id === id);
  if (i === -1) return false;
  db.colleges.splice(i, 1);
  return true;
};

export const createDepartment = (data) => {
  const dept = { id: `dept_${nanoid(6)}`, ...data };
  db.departments.push(dept);
  return clone(dept);
};

export const updateDepartment = (id, data) => {
  const d = byId(db.departments, id);
  if (!d) return null;
  Object.assign(d, data);
  return clone(d);
};

export const deleteDepartment = (id) => {
  const i = db.departments.findIndex((d) => d.id === id);
  if (i === -1) return false;
  db.departments.splice(i, 1);
  return true;
};

export const createCourse = (data) => {
  const course = { id: `course_${nanoid(6)}`, ...data };
  db.courses.push(course);
  return clone(course);
};

export const updateCourse = (id, data) => {
  const c = byId(db.courses, id);
  if (!c) return null;
  Object.assign(c, data);
  return clone(c);
};

export const deleteCourse = (id) => {
  const i = db.courses.findIndex((c) => c.id === id);
  if (i === -1) return false;
  db.courses.splice(i, 1);
  return true;
};

// Update a single result grade (HOD)
export const updateResult = (id, data) => {
  const r = byId(db.results, id);
  if (!r) return null;
  const points = { O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5, F: 0 };
  Object.assign(r, data);
  if (data.grade) r.points = points[data.grade] ?? r.points;
  return clone(r);
};
