import bcrypt from "bcryptjs";
import { isEmpty, wipe, withTx } from "./db.js";

// Deterministic dummy-data generator for CampusOS. Rows are built in memory, then
// bulk-inserted (batched) so first-boot seeding stays fast even over a network DB.
// All accounts use password "password".

const PASSWORD_HASH = bcrypt.hashSync("password", 8);

let counter = 0;
const id = (prefix) => `${prefix}_${(++counter).toString().padStart(4, "0")}`;

const FIRST = ["Aarav", "Diya", "Vivaan", "Ananya", "Aditya", "Isha", "Kabir", "Meera", "Rohan", "Sara", "Arjun", "Priya", "Karan", "Neha", "Dev", "Riya", "Yash", "Tara", "Nikhil", "Pooja", "Raj", "Sneha", "Amit", "Kavya", "Manish", "Anjali"];
const LAST = ["Sharma", "Verma", "Patel", "Nair", "Reddy", "Iyer", "Das", "Gupta", "Bose", "Mehta", "Rao", "Joshi", "Kaur", "Singh", "Khan", "Menon"];

const pick = (arr, i) => arr[i % arr.length];
const fullName = (i) => `${pick(FIRST, i)} ${pick(LAST, Math.floor(i / 3) + i)}`;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");

const DEPARTMENTS = [
  { name: "Computer Science", code: "CSE" },
  { name: "Electronics & Communication", code: "ECE" },
  { name: "Mechanical Engineering", code: "MECH" },
];

const COLLEGES = [
  { name: "Kalinga Institute of Technology", city: "Bhubaneswar" },
  { name: "Trident College of Engineering", city: "Bhubaneswar" },
  { name: "Silicon Institute of Science", city: "Cuttack" },
  { name: "Coastal School of Management", city: "Puri" },
  { name: "Highland College of Design", city: "Sambalpur" },
];

const COURSE_CATALOG = {
  CSE: ["Data Structures", "Operating Systems", "Database Systems", "Computer Networks", "Machine Learning"],
  ECE: ["Digital Circuits", "Signals & Systems", "Microprocessors", "VLSI Design", "Embedded Systems"],
  MECH: ["Thermodynamics", "Fluid Mechanics", "Machine Design", "Robotics", "Manufacturing"],
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const gradeToPoint = { O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5, F: 0 };
const marksToGrade = (m) => (m >= 90 ? "O" : m >= 80 ? "A+" : m >= 70 ? "A" : m >= 60 ? "B+" : m >= 50 ? "B" : m >= 40 ? "C" : "F");

const rand = (seed) => {
  const x = Math.sin(seed * 9973.13) * 10000;
  return x - Math.floor(x);
};
const between = (seed, min, max) => min + Math.floor(rand(seed) * (max - min + 1));

const BOOKS = [
  { title: "Introduction to Algorithms", author: "Cormen et al.", category: "Computer Science" },
  { title: "Clean Code", author: "Robert C. Martin", category: "Computer Science" },
  { title: "The Pragmatic Programmer", author: "Hunt & Thomas", category: "Computer Science" },
  { title: "Operating System Concepts", author: "Silberschatz", category: "Computer Science" },
  { title: "Computer Networks", author: "Tanenbaum", category: "Computer Science" },
  { title: "Digital Design", author: "Morris Mano", category: "Electronics" },
  { title: "Microelectronic Circuits", author: "Sedra & Smith", category: "Electronics" },
  { title: "Engineering Mechanics", author: "R. C. Hibbeler", category: "Mechanical" },
  { title: "Thermodynamics: An Engineering Approach", author: "Cengel", category: "Mechanical" },
  { title: "Principles of Management", author: "Koontz", category: "Management" },
  { title: "Sapiens", author: "Yuval Noah Harari", category: "General" },
  { title: "The Almanack of Naval Ravikant", author: "Eric Jorgenson", category: "General" },
];

// table → column order for bulk inserts
const COLS = {
  universities: ["id", "name", "city", "established"],
  colleges: ["id", "universityId", "name", "city", "code", "adminId"],
  departments: ["id", "universityId", "collegeId", "name", "code", "hodId"],
  users: ["id", "role", "name", "email", "passwordHash", "universityId", "collegeId", "departmentId", "title", "rollNo", "semester", "admissionYear"],
  courses: ["id", "title", "code", "credits", "semester", "schedule", "facultyId", "departmentId", "collegeId", "universityId"],
  enrollments: ["id", "studentId", "courseId"],
  attendance_sessions: ["id", "courseId", "facultyId", "departmentId", "date", "topic"],
  attendance_records: ["id", "sessionId", "studentId", "courseId", "status"],
  exams: ["id", "courseId", "departmentId", "name", "type", "date", "maxMarks"],
  exam_marks: ["id", "examId", "studentId", "courseId", "marks"],
  results: ["id", "studentId", "courseId", "departmentId", "semester", "grade", "points", "credits"],
  fee_plans: ["id", "name", "amount", "collegeId"],
  invoices: ["id", "studentId", "planId", "collegeId", "departmentId", "title", "amount", "dueDate", "status"],
  payments: ["id", "invoiceId", "studentId", "amount", "method", "paidAt", "reference"],
  applications: ["id", "name", "email", "phone", "collegeId", "departmentId", "status", "appliedAt"],
  assignments: ["id", "courseId", "departmentId", "facultyId", "title", "description", "dueDate", "maxPoints"],
  submissions: ["id", "assignmentId", "studentId", "text", "submittedAt", "grade", "feedback"],
  notices: ["id", "scope", "universityId", "collegeId", "departmentId", "title", "body", "date", "author"],
  notifications: ["id", "userId", "text", "link", "read", "createdAt"],
  activity_log: ["id", "actorId", "actorName", "role", "action", "entity", "collegeId", "departmentId", "at"],
  timetable_slots: ["id", "courseId", "departmentId", "facultyId", "day", "startTime", "endTime", "room"],
  leave_requests: ["id", "userId", "userName", "role", "collegeId", "departmentId", "fromDate", "toDate", "reason", "status", "createdAt"],
  books: ["id", "title", "author", "isbn", "category", "collegeId", "totalCopies", "availableCopies"],
  book_loans: ["id", "bookId", "studentId", "collegeId", "issuedAt", "dueAt", "returnedAt", "status"],
};
// FK-agnostic (no FK constraints) but insert in a sensible order
const ORDER = Object.keys(COLS);

let rows = {};
const push = (table, row) => { rows[table].push(row); return row; };
const U = (row) => push("users", { title: null, rollNo: null, semester: null, admissionYear: null, ...row });

function build() {
  counter = 0;
  rows = {};
  for (const t of ORDER) rows[t] = [];

  const university = { id: id("univ"), name: "Kalinga State University", city: "Bhubaneswar", established: 1998 };
  push("universities", university);

  const uniAdmin = U({ id: id("user"), role: "university", name: "Dr. Anubrat Mishra", email: "university@campus.edu", passwordHash: PASSWORD_HASH, universityId: university.id, collegeId: null, departmentId: null });

  let demoCollege, demoHod, demoFaculty, demoStudent;
  let studentSeq = 0;
  let facultySeq = 0;
  let demoFacultyAssigned = false;

  COLLEGES.forEach((c, ci) => {
    const college = { id: id("college"), universityId: university.id, name: c.name, city: c.city, code: slug(c.name).slice(0, 6).toUpperCase(), adminId: null };

    const adminEmail = ci === 0 ? "college@campus.edu" : `admin.${slug(c.name).slice(0, 8)}@campus.edu`;
    const adminId = id("user");
    U({ id: adminId, role: "college", name: `${pick(FIRST, ci + 5)} ${pick(LAST, ci)} (Principal)`, email: adminEmail, passwordHash: PASSWORD_HASH, universityId: university.id, collegeId: college.id, departmentId: null });
    college.adminId = adminId;
    push("colleges", college);
    if (ci === 0) demoCollege = { id: adminId, collegeId: college.id };

    const plan = { id: id("plan"), name: `${college.code} Tuition ${2026}`, amount: 45000 + ci * 5000, collegeId: college.id };
    push("fee_plans", plan);

    BOOKS.forEach((b, bi) => {
      const total = between(ci * 20 + bi, 2, 6);
      const available = between(ci * 20 + bi + 7, Math.max(0, total - 2), total);
      push("books", {
        id: id("book"), title: b.title, author: b.author,
        isbn: `978-${String(between(bi, 1000000000, 9999999999))}`, category: b.category,
        collegeId: college.id, totalCopies: total, availableCopies: available,
      });
    });

    DEPARTMENTS.forEach((d, di) => {
      const dept = { id: id("dept"), universityId: university.id, collegeId: college.id, name: d.name, code: d.code, hodId: null };

      const isDemoHod = ci === 0 && di === 0;
      const hodEmail = isDemoHod ? "hod@campus.edu" : `hod.${slug(d.code)}.${slug(c.name).slice(0, 5)}@campus.edu`;
      const hodId = id("user");
      U({ id: hodId, role: "hod", name: `Prof. ${fullName(ci * 3 + di + 11)}`, email: hodEmail, passwordHash: PASSWORD_HASH, universityId: university.id, collegeId: college.id, departmentId: dept.id });
      dept.hodId = hodId;
      push("departments", dept);
      if (isDemoHod) demoHod = { id: hodId, collegeId: college.id, departmentId: dept.id };

      // Faculty (3 per dept) — real login accounts
      const facultyIds = [];
      for (let f = 0; f < 3; f++) {
        facultySeq++;
        const fid = id("user");
        const demo = !demoFacultyAssigned && ci === 0 && di === 0 && f === 0;
        if (demo) demoFacultyAssigned = true;
        const frow = U({ id: fid, role: "faculty", name: `Dr. ${fullName(facultySeq + 40)}`, email: demo ? "faculty@campus.edu" : `faculty${facultySeq}@campus.edu`, passwordHash: PASSWORD_HASH, universityId: university.id, collegeId: college.id, departmentId: dept.id, title: "Assistant Professor" });
        if (demo) demoFaculty = frow;
        facultyIds.push(fid);
      }

      // Courses
      const deptCourses = (COURSE_CATALOG[d.code] || COURSE_CATALOG.CSE).map((title, idx) => {
        const course = {
          id: id("course"), title, code: `${d.code}${(idx + 1) * 101}`,
          credits: between(ci * 10 + di * 5 + idx, 3, 4), semester: between(idx, 1, 8),
          schedule: `${pick(DAYS, idx)} ${9 + idx}:00`, facultyId: facultyIds[idx % facultyIds.length],
          departmentId: dept.id, collegeId: college.id, universityId: university.id,
        };
        push("courses", course);
        return course;
      });

      // Timetable slots — clash-free within the department (each course gets 2 weekly slots)
      const TIMES = ["09:00", "10:00", "11:00", "12:00", "14:00"];
      deptCourses.forEach((course, idx) => {
        const slot1 = { day: DAYS[idx % 5], start: TIMES[idx % 5] };
        const slot2 = { day: DAYS[(idx + 2) % 5], start: TIMES[(idx + 3) % 5] };
        [slot1, slot2].forEach((sl) => {
          const endH = parseInt(sl.start) + 1;
          push("timetable_slots", {
            id: id("slot"), courseId: course.id, departmentId: dept.id, facultyId: course.facultyId,
            day: sl.day, startTime: sl.start, endTime: `${String(endH).padStart(2, "0")}:00`,
            room: `${d.code}-${(idx % 4) + 101}`,
          });
        });
      });

      // Attendance sessions per course (12 each)
      const courseSessions = {};
      deptCourses.slice(0, 4).forEach((course) => {
        courseSessions[course.id] = [];
        for (let s = 0; s < 12; s++) {
          const sid = id("sess");
          const day = 3 + s * 2;
          push("attendance_sessions", { id: sid, courseId: course.id, facultyId: course.facultyId, departmentId: dept.id, date: `2026-05-${String(day).padStart(2, "0")}`, topic: `Lecture ${s + 1}` });
          courseSessions[course.id].push(sid);
        }
        ["Midterm", "Final"].forEach((name, ei) => {
          const eid = id("exam");
          push("exams", { id: eid, courseId: course.id, departmentId: dept.id, name, type: ei === 0 ? "midterm" : "final", date: `2026-0${6 + ei}-15`, maxMarks: 100 });
          course[`exam_${name}`] = eid;
        });
        const aid = id("asg");
        push("assignments", { id: aid, courseId: course.id, departmentId: dept.id, facultyId: course.facultyId, title: `${course.title}: Problem Set`, description: `Complete the problem set for ${course.title}. Submit your solution as text or a link.`, dueDate: "2026-07-20", maxPoints: 100 });
        course.assignmentId = aid;
      });

      // Students (6 per dept)
      for (let s = 0; s < 6; s++) {
        studentSeq++;
        const isDemoStudent = ci === 0 && di === 0 && s === 0;
        const sid = id("user");
        const srow = U({ id: sid, role: "student", name: fullName(studentSeq), email: isDemoStudent ? "student@campus.edu" : `student${studentSeq}@campus.edu`, passwordHash: PASSWORD_HASH, universityId: university.id, collegeId: college.id, departmentId: dept.id, rollNo: `${d.code}${college.code.slice(0, 2)}${String(studentSeq).padStart(3, "0")}`, semester: between(studentSeq, 1, 8), admissionYear: 2021 + (studentSeq % 4) });
        if (isDemoStudent) demoStudent = srow;

        deptCourses.slice(0, 4).forEach((course, k) => {
          push("enrollments", { id: id("enr"), studentId: sid, courseId: course.id });

          const seed = studentSeq * 17 + k * 3;
          const target = between(seed, 60, 98) / 100;
          courseSessions[course.id].forEach((sessId, si) => {
            const present = rand(seed + si) < target;
            push("attendance_records", { id: id("att"), sessionId: sessId, studentId: sid, courseId: course.id, status: present ? "present" : rand(seed + si + 100) < 0.5 ? "absent" : "late" });
          });

          const midMarks = between(seed + 5, 35, 98);
          const finMarks = between(seed + 6, 35, 98);
          push("exam_marks", { id: id("mark"), examId: course.exam_Midterm, studentId: sid, courseId: course.id, marks: midMarks });
          push("exam_marks", { id: id("mark"), examId: course.exam_Final, studentId: sid, courseId: course.id, marks: finMarks });
          const avg = Math.round((midMarks + finMarks) / 2);
          const grade = marksToGrade(avg);
          push("results", { id: id("res"), studentId: sid, courseId: course.id, departmentId: dept.id, semester: course.semester, grade, points: gradeToPoint[grade], credits: course.credits });

          if (s % 3 !== 2) {
            const graded = s % 2 === 0;
            push("submissions", { id: id("sub"), assignmentId: course.assignmentId, studentId: sid, text: `My solution for ${course.title}.`, submittedAt: "2026-07-18", grade: graded ? between(seed + 9, 60, 100) : null, feedback: graded ? "Good work." : null });
          }
        });

        const paid = s % 2 === 0;
        const invId = id("inv");
        push("invoices", { id: invId, studentId: sid, planId: plan.id, collegeId: college.id, departmentId: dept.id, title: plan.name, amount: plan.amount, dueDate: "2026-08-01", status: paid ? "paid" : "pending" });
        if (paid) {
          push("payments", { id: id("pay"), invoiceId: invId, studentId: sid, amount: plan.amount, method: "card", paidAt: "2026-06-20", reference: `TXN${String(studentSeq).padStart(6, "0")}` });
        }
        push("invoices", { id: id("inv"), studentId: sid, planId: plan.id, collegeId: college.id, departmentId: dept.id, title: "Examination Fee 2026", amount: 2500, dueDate: "2026-08-15", status: "pending" });
      }

      push("notices", { id: id("notice"), scope: "department", universityId: null, collegeId: college.id, departmentId: dept.id, title: `${d.name}: Mid-semester exams schedule released`, body: "Mid-semester examinations begin next Monday. Check the timetable on the notice board.", date: `2026-0${(di % 6) + 1}-1${di}`, author: "HOD Office" });
    });

    push("notices", { id: id("notice"), scope: "college", universityId: null, collegeId: college.id, departmentId: null, title: `${c.name}: Annual Tech Fest registrations open`, body: "Register your team for the annual inter-departmental tech fest before the deadline.", date: "2026-06-15", author: "Principal Office" });
  });

  push("notices", { id: id("notice"), scope: "university", universityId: university.id, collegeId: null, departmentId: null, title: "University convocation ceremony announced", body: "The annual convocation will be held in the central auditorium. All colleges to confirm attendance.", date: "2026-06-01", author: "Registrar" });

  // pending admission applications (queue for college #1)
  const firstCollege = rows.colleges[0];
  const firstDept = rows.departments.find((d) => d.collegeId === firstCollege.id);
  for (let a = 0; a < 4; a++) {
    push("applications", { id: id("app"), name: fullName(a + 200), email: `applicant${a + 1}@gmail.com`, phone: `98${String(between(a, 10000000, 99999999))}`, collegeId: firstCollege.id, departmentId: firstDept.id, status: "pending", appliedAt: "2026-06-25" });
  }

  // notifications for demo roles
  push("notifications", { id: id("ntf"), userId: uniAdmin.id, text: "4 new admission applications are pending review.", link: "/university/admissions", read: 0, createdAt: "2026-06-25" });
  push("notifications", { id: id("ntf"), userId: uniAdmin.id, text: "Welcome to CampusOS.", link: "/university", read: 1, createdAt: "2026-06-01" });
  push("notifications", { id: id("ntf"), userId: demoCollege.id, text: "5 admission applications await review.", link: "/college/admissions", read: 0, createdAt: "2026-06-25" });
  push("notifications", { id: id("ntf"), userId: demoHod.id, text: "Mid-semester exam marks are due this week.", link: "/hod/results", read: 0, createdAt: "2026-06-22" });
  push("notifications", { id: id("ntf"), userId: demoStudent.id, text: "You have an outstanding Examination Fee.", link: "/student/fees", read: 0, createdAt: "2026-06-20" });

  const acts = [
    { actor: uniAdmin.id, name: "Dr. Anubrat Mishra", role: "university", action: "reviewed college enrolment", entity: "System report", cid: null, did: null, at: "2026-06-28T09:15:00Z" },
    { actor: demoCollege.id, name: "College Admin", role: "college", action: "approved an admission", entity: "New applicant", cid: demoCollege.collegeId, did: null, at: "2026-06-27T14:02:00Z" },
    { actor: demoHod.id, name: "HOD", role: "hod", action: "scheduled an exam", entity: "CSE101 Final", cid: demoHod.collegeId, did: demoHod.departmentId, at: "2026-06-26T11:40:00Z" },
    { actor: demoFaculty.id, name: "Faculty", role: "faculty", action: "marked attendance", entity: "CSE101 · 2026-06-25", cid: demoFaculty.collegeId, did: demoFaculty.departmentId, at: "2026-06-25T10:05:00Z" },
    { actor: demoFaculty.id, name: "Faculty", role: "faculty", action: "graded submissions", entity: "Data Structures: Problem Set", cid: demoFaculty.collegeId, did: demoFaculty.departmentId, at: "2026-06-24T16:20:00Z" },
  ];
  acts.forEach((a) => push("activity_log", { id: id("act"), actorId: a.actor, actorName: a.name, role: a.role, action: a.action, entity: a.entity, collegeId: a.cid, departmentId: a.did, at: a.at }));

  // leave requests in the demo HOD's department
  const leaves = [
    { u: demoStudent, from: "2026-07-10", to: "2026-07-12", reason: "Family function", status: "pending" },
    { u: demoFaculty, from: "2026-07-15", to: "2026-07-16", reason: "Medical appointment", status: "pending" },
    { u: demoStudent, from: "2026-05-02", to: "2026-05-03", reason: "Sports meet", status: "approved" },
  ];
  leaves.forEach((l) => push("leave_requests", {
    id: id("leave"), userId: l.u.id, userName: l.u.name, role: l.u.role, collegeId: l.u.collegeId,
    departmentId: l.u.departmentId, fromDate: l.from, toDate: l.to, reason: l.reason, status: l.status, createdAt: "2026-06-20",
  }));

  // active book loans for the demo student (decrement the borrowed copies in memory)
  const demoBooks = rows.books.filter((b) => b.collegeId === demoStudent.collegeId).slice(0, 2);
  demoBooks.forEach((bk) => {
    push("book_loans", {
      id: id("loan"), bookId: bk.id, studentId: demoStudent.id, collegeId: demoStudent.collegeId,
      issuedAt: "2026-06-18", dueAt: "2026-07-18", returnedAt: null, status: "issued",
    });
    bk.availableCopies = Math.max(0, bk.availableCopies - 1);
  });
}

const CHUNK = 400;
async function bulkInsert(q, table, cols, list) {
  if (!list?.length) return;
  const colList = cols.join(", ");
  for (let i = 0; i < list.length; i += CHUNK) {
    const slice = list.slice(i, i + CHUNK);
    const params = [];
    const tuples = slice.map((row) => `(${cols.map((c) => { params.push(row[c] ?? null); return "?"; }).join(",")})`);
    await q(`INSERT INTO ${table} (${colList}) VALUES ${tuples.join(",")}`, ...params);
  }
}

async function insertAll() {
  await withTx(async (q) => {
    for (const table of ORDER) await bulkInsert(q, table, COLS[table], rows[table]);
  });
}

export async function seedIfEmpty() {
  if (await isEmpty()) {
    build();
    await insertAll();
    console.log("Database seeded with dummy data.");
  }
}

export async function reseed() {
  await wipe();
  build();
  await insertAll();
  console.log("Database reset and re-seeded.");
}
