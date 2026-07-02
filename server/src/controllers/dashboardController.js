import {
  getDb,
  listColleges,
  listDepartments,
  listUsers,
  listCourses,
  getStudentAttendance,
  getStudentResults,
  getStudentEnrollments,
  getCourseAttendance,
  getCourse,
  listCourseSessions,
} from "../data/store.js";

const countSessions = (courseIds) =>
  courseIds.reduce((sum, id) => sum + listCourseSessions(id).length, 0);

const avg = (nums) => (nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0);

// Role-aware dashboard summary — the numbers each role is allowed to see.
export function dashboard(req, res) {
  const u = req.user;
  const db = getDb();

  if (u.role === "university") return res.json(universityDash(db));
  if (u.role === "college") return res.json(collegeDash(db, u));
  if (u.role === "hod") return res.json(hodDash(db, u));
  if (u.role === "faculty") return res.json(facultyDash(db, u));
  return res.json(studentDash(db, u));
}

function facultyDash(db, u) {
  const courses = db.courses.filter((c) => c.facultyId === u.id);
  const courseIds = courses.map((c) => c.id);
  const studentIds = new Set(
    db.enrollments.filter((e) => courseIds.includes(e.courseId)).map((e) => e.studentId)
  );
  const attByCourse = courses.map((c) => {
    const rows = getCourseAttendance(c.id);
    return { name: c.code, fullName: c.title, attendance: Math.round(avg(rows.map((r) => r.percentage))) };
  });
  return {
    role: "faculty",
    kpis: [
      { label: "My Courses", value: courses.length, icon: "book" },
      { label: "My Students", value: studentIds.size, icon: "graduation" },
      { label: "Classes Held", value: db.courses.length ? countSessions(courseIds) : 0, icon: "check" },
      { label: "Avg Attendance", value: `${Math.round(avg(attByCourse.map((a) => a.attendance)))}%`, icon: "trend" },
    ],
    charts: { attByCourse },
  };
}

function universityDash(db) {
  const colleges = db.colleges;
  const students = db.users.filter((x) => x.role === "student");
  const faculty = db.users.filter((x) => x.role === "faculty" || x.role === "hod");
  const enrollmentByCollege = colleges.map((c) => ({
    name: c.code,
    fullName: c.name,
    students: students.filter((s) => s.collegeId === c.id).length,
    departments: db.departments.filter((d) => d.collegeId === c.id).length,
  }));
  const studentsByDept = deptDistribution(db, students);

  return {
    role: "university",
    kpis: [
      { label: "Colleges", value: colleges.length, icon: "building" },
      { label: "Departments", value: db.departments.length, icon: "layers" },
      { label: "Faculty", value: faculty.length, icon: "users" },
      { label: "Students", value: students.length, icon: "graduation" },
    ],
    charts: { enrollmentByCollege, studentsByDept },
  };
}

function collegeDash(db, u) {
  const depts = db.departments.filter((d) => d.collegeId === u.collegeId);
  const students = db.users.filter((x) => x.role === "student" && x.collegeId === u.collegeId);
  const faculty = db.users.filter(
    (x) => (x.role === "faculty" || x.role === "hod") && x.collegeId === u.collegeId
  );
  const studentsByDept = depts.map((d) => ({
    name: d.code,
    fullName: d.name,
    students: students.filter((s) => s.departmentId === d.id).length,
    faculty: faculty.filter((f) => f.departmentId === d.id).length,
  }));

  return {
    role: "college",
    kpis: [
      { label: "Departments", value: depts.length, icon: "layers" },
      { label: "Faculty", value: faculty.length, icon: "users" },
      { label: "Students", value: students.length, icon: "graduation" },
      { label: "Courses", value: db.courses.filter((c) => c.collegeId === u.collegeId).length, icon: "book" },
    ],
    charts: { studentsByDept },
  };
}

function hodDash(db, u) {
  const students = db.users.filter((x) => x.role === "student" && x.departmentId === u.departmentId);
  const faculty = db.users.filter((x) => x.role === "faculty" && x.departmentId === u.departmentId);
  const courses = db.courses.filter((c) => c.departmentId === u.departmentId);
  const attByCourse = courses.map((c) => {
    const rows = getCourseAttendance(c.id);
    return { name: c.code, fullName: c.title, attendance: Math.round(avg(rows.map((r) => r.percentage))) };
  });

  return {
    role: "hod",
    kpis: [
      { label: "Courses", value: courses.length, icon: "book" },
      { label: "Faculty", value: faculty.length, icon: "users" },
      { label: "Students", value: students.length, icon: "graduation" },
      {
        label: "Avg Attendance",
        value: `${Math.round(avg(attByCourse.map((a) => a.attendance)))}%`,
        icon: "check",
      },
    ],
    charts: { attByCourse },
  };
}

function studentDash(db, u) {
  const attendance = getStudentAttendance(u.id);
  const results = getStudentResults(u.id);
  const enrollments = getStudentEnrollments(u.id);
  const cgpa = results.length
    ? (results.reduce((a, r) => a + r.points * r.credits, 0) /
        results.reduce((a, r) => a + r.credits, 0)).toFixed(2)
    : "0.00";
  const totalCredits = results.reduce((a, r) => a + r.credits, 0);
  const attByCourse = attendance.map((a) => {
    const c = getCourse(a.courseId);
    return { name: c?.code || a.courseId, fullName: c?.title, percentage: a.percentage };
  });

  return {
    role: "student",
    kpis: [
      { label: "CGPA", value: cgpa, icon: "award" },
      { label: "Courses", value: enrollments.length, icon: "book" },
      { label: "Credits", value: totalCredits, icon: "layers" },
      { label: "Avg Attendance", value: `${Math.round(avg(attendance.map((a) => a.percentage)))}%`, icon: "check" },
    ],
    charts: { attByCourse },
  };
}

function deptDistribution(db, students) {
  const map = {};
  db.departments.forEach((d) => {
    map[d.code] = (map[d.code] || 0) + students.filter((s) => s.departmentId === d.id).length;
  });
  return Object.entries(map).map(([name, students]) => ({ name, students }));
}
