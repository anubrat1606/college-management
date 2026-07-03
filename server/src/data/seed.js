import bcrypt from "bcryptjs";
import { db, isEmpty, wipe } from "./db.js";

// Deterministic dummy-data generator for CampusOS, inserted into SQLite.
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
const GRADES = ["O", "A+", "A", "B+", "B", "C"];
const gradeToPoint = { O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5, F: 0 };
const marksToGrade = (m) => (m >= 90 ? "O" : m >= 80 ? "A+" : m >= 70 ? "A" : m >= 60 ? "B+" : m >= 50 ? "B" : m >= 40 ? "C" : "F");

const rand = (seed) => {
  const x = Math.sin(seed * 9973.13) * 10000;
  return x - Math.floor(x);
};
const between = (seed, min, max) => min + Math.floor(rand(seed) * (max - min + 1));

// prepared inserts
const ins = {};
const prep = (table, cols) => {
  ins[table] = db.prepare(`INSERT INTO ${table} (${cols.join(",")}) VALUES (${cols.map((c) => "@" + c).join(",")})`);
};
prep("universities", ["id", "name", "city", "established"]);
prep("colleges", ["id", "universityId", "name", "city", "code", "adminId"]);
prep("departments", ["id", "universityId", "collegeId", "name", "code", "hodId"]);
prep("users", ["id", "role", "name", "email", "passwordHash", "universityId", "collegeId", "departmentId", "title", "rollNo", "semester", "admissionYear"]);
prep("courses", ["id", "title", "code", "credits", "semester", "schedule", "facultyId", "departmentId", "collegeId", "universityId"]);
prep("enrollments", ["id", "studentId", "courseId"]);
prep("attendance_sessions", ["id", "courseId", "facultyId", "departmentId", "date", "topic"]);
prep("attendance_records", ["id", "sessionId", "studentId", "courseId", "status"]);
prep("exams", ["id", "courseId", "departmentId", "name", "type", "date", "maxMarks"]);
prep("exam_marks", ["id", "examId", "studentId", "courseId", "marks"]);
prep("results", ["id", "studentId", "courseId", "departmentId", "semester", "grade", "points", "credits"]);
prep("fee_plans", ["id", "name", "amount", "collegeId"]);
prep("invoices", ["id", "studentId", "planId", "collegeId", "departmentId", "title", "amount", "dueDate", "status"]);
prep("payments", ["id", "invoiceId", "studentId", "amount", "method", "paidAt", "reference"]);
prep("applications", ["id", "name", "email", "phone", "collegeId", "departmentId", "status", "appliedAt"]);
prep("assignments", ["id", "courseId", "departmentId", "facultyId", "title", "description", "dueDate", "maxPoints"]);
prep("submissions", ["id", "assignmentId", "studentId", "text", "submittedAt", "grade", "feedback"]);
prep("notices", ["id", "scope", "universityId", "collegeId", "departmentId", "title", "body", "date", "author"]);
prep("notifications", ["id", "userId", "text", "link", "read", "createdAt"]);
prep("activity_log", ["id", "actorId", "actorName", "role", "action", "entity", "collegeId", "departmentId", "at"]);
prep("timetable_slots", ["id", "courseId", "departmentId", "facultyId", "day", "startTime", "endTime", "room"]);
prep("leave_requests", ["id", "userId", "userName", "role", "collegeId", "departmentId", "fromDate", "toDate", "reason", "status", "createdAt"]);
prep("books", ["id", "title", "author", "isbn", "category", "collegeId", "totalCopies", "availableCopies"]);
prep("book_loans", ["id", "bookId", "studentId", "collegeId", "issuedAt", "dueAt", "returnedAt", "status"]);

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

const U = (row) => ins.users.run({ title: null, rollNo: null, semester: null, admissionYear: null, ...row });

function generate() {
  counter = 0;

  const university = { id: id("univ"), name: "Kalinga State University", city: "Bhubaneswar", established: 1998 };
  ins.universities.run(university);

  U({ id: id("user"), role: "university", name: "Dr. Anubrat Mishra", email: "university@campus.edu", passwordHash: PASSWORD_HASH, universityId: university.id, collegeId: null, departmentId: null });

  let studentSeq = 0;
  let facultySeq = 0;
  let demoFacultyAssigned = false;

  COLLEGES.forEach((c, ci) => {
    const college = { id: id("college"), universityId: university.id, name: c.name, city: c.city, code: slug(c.name).slice(0, 6).toUpperCase(), adminId: null };

    const adminEmail = ci === 0 ? "college@campus.edu" : `admin.${slug(c.name).slice(0, 8)}@campus.edu`;
    const adminId = id("user");
    U({ id: adminId, role: "college", name: `${pick(FIRST, ci + 5)} ${pick(LAST, ci)} (Principal)`, email: adminEmail, passwordHash: PASSWORD_HASH, universityId: university.id, collegeId: college.id, departmentId: null });
    college.adminId = adminId;
    ins.colleges.run(college);

    // fee plan per college
    const plan = { id: id("plan"), name: `${college.code} Tuition ${2026}`, amount: 45000 + ci * 5000, collegeId: college.id };
    ins.fee_plans.run(plan);

    // library catalog per college
    BOOKS.forEach((b, bi) => {
      const total = between(ci * 20 + bi, 2, 6);
      const available = between(ci * 20 + bi + 7, Math.max(0, total - 2), total);
      ins.books.run({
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
      ins.departments.run(dept);

      // Faculty (3 per dept) — now real login accounts
      const facultyIds = [];
      for (let f = 0; f < 3; f++) {
        facultySeq++;
        const fid = id("user");
        const demo = !demoFacultyAssigned && ci === 0 && di === 0 && f === 0;
        if (demo) demoFacultyAssigned = true;
        U({ id: fid, role: "faculty", name: `Dr. ${fullName(facultySeq + 40)}`, email: demo ? "faculty@campus.edu" : `faculty${facultySeq}@campus.edu`, passwordHash: PASSWORD_HASH, universityId: university.id, collegeId: college.id, departmentId: dept.id, title: "Assistant Professor" });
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
        ins.courses.run(course);
        return course;
      });

      // Timetable slots — clash-free within the department (each course gets 2 weekly slots)
      const TIMES = ["09:00", "10:00", "11:00", "12:00", "14:00"];
      deptCourses.forEach((course, idx) => {
        const slot1 = { day: DAYS[idx % 5], start: TIMES[idx % 5] };
        const slot2 = { day: DAYS[(idx + 2) % 5], start: TIMES[(idx + 3) % 5] };
        [slot1, slot2].forEach((sl) => {
          const endH = parseInt(sl.start) + 1;
          ins.timetable_slots.run({
            id: id("slot"), courseId: course.id, departmentId: dept.id, facultyId: course.facultyId,
            day: sl.day, startTime: sl.start, endTime: `${String(endH).padStart(2, "0")}:00`,
            room: `${d.code}-${(idx % 4) + 101}`,
          });
        });
      });

      // Attendance sessions per course (12 each)
      const courseSessions = {};
      deptCourses.slice(0, 4).forEach((course, k) => {
        courseSessions[course.id] = [];
        for (let s = 0; s < 12; s++) {
          const sid = id("sess");
          const day = 3 + s * 2;
          ins.attendance_sessions.run({ id: sid, courseId: course.id, facultyId: course.facultyId, departmentId: dept.id, date: `2026-05-${String(day).padStart(2, "0")}`, topic: `Lecture ${s + 1}` });
          courseSessions[course.id].push(sid);
        }
        // exams per course
        ["Midterm", "Final"].forEach((name, ei) => {
          const eid = id("exam");
          ins.exams.run({ id: eid, courseId: course.id, departmentId: dept.id, name, type: ei === 0 ? "midterm" : "final", date: `2026-0${6 + ei}-15`, maxMarks: 100 });
          course[`exam_${name}`] = eid;
        });
        // assignment per course
        const aid = id("asg");
        ins.assignments.run({ id: aid, courseId: course.id, departmentId: dept.id, facultyId: course.facultyId, title: `${course.title}: Problem Set`, description: `Complete the problem set for ${course.title}. Submit your solution as text or a link.`, dueDate: "2026-07-20", maxPoints: 100 });
        course.assignmentId = aid;
      });

      // Students (6 per dept)
      for (let s = 0; s < 6; s++) {
        studentSeq++;
        const isDemoStudent = ci === 0 && di === 0 && s === 0;
        const sid = id("user");
        U({ id: sid, role: "student", name: fullName(studentSeq), email: isDemoStudent ? "student@campus.edu" : `student${studentSeq}@campus.edu`, passwordHash: PASSWORD_HASH, universityId: university.id, collegeId: college.id, departmentId: dept.id, rollNo: `${d.code}${college.code.slice(0, 2)}${String(studentSeq).padStart(3, "0")}`, semester: between(studentSeq, 1, 8), admissionYear: 2021 + (studentSeq % 4) });

        deptCourses.slice(0, 4).forEach((course, k) => {
          ins.enrollments.run({ id: id("enr"), studentId: sid, courseId: course.id });

          const seed = studentSeq * 17 + k * 3;
          const target = between(seed, 60, 98) / 100; // attendance rate
          courseSessions[course.id].forEach((sessId, si) => {
            const present = rand(seed + si) < target;
            ins.attendance_records.run({ id: id("att"), sessionId: sessId, studentId: sid, courseId: course.id, status: present ? "present" : rand(seed + si + 100) < 0.5 ? "absent" : "late" });
          });

          // exam marks -> grade/result
          const midMarks = between(seed + 5, 35, 98);
          const finMarks = between(seed + 6, 35, 98);
          ins.exam_marks.run({ id: id("mark"), examId: course.exam_Midterm, studentId: sid, courseId: course.id, marks: midMarks });
          ins.exam_marks.run({ id: id("mark"), examId: course.exam_Final, studentId: sid, courseId: course.id, marks: finMarks });
          const avg = Math.round((midMarks + finMarks) / 2);
          const grade = marksToGrade(avg);
          ins.results.run({ id: id("res"), studentId: sid, courseId: course.id, departmentId: dept.id, semester: course.semester, grade, points: gradeToPoint[grade], credits: course.credits });

          // some assignment submissions (2 of every 3 students submit)
          if (s % 3 !== 2) {
            const graded = s % 2 === 0;
            ins.submissions.run({ id: id("sub"), assignmentId: course.assignmentId, studentId: sid, text: `My solution for ${course.title}.`, submittedAt: "2026-07-18", grade: graded ? between(seed + 9, 60, 100) : null, feedback: graded ? "Good work." : null });
          }
        });

        // tuition invoice (mix paid/pending)
        const paid = s % 2 === 0;
        const invId = id("inv");
        ins.invoices.run({ id: invId, studentId: sid, planId: plan.id, collegeId: college.id, departmentId: dept.id, title: plan.name, amount: plan.amount, dueDate: "2026-08-01", status: paid ? "paid" : "pending" });
        if (paid) {
          ins.payments.run({ id: id("pay"), invoiceId: invId, studentId: sid, amount: plan.amount, method: "card", paidAt: "2026-06-20", reference: `TXN${String(studentSeq).padStart(6, "0")}` });
        }
        // examination fee — always pending, so the Pay flow is demoable for everyone
        ins.invoices.run({ id: id("inv"), studentId: sid, planId: plan.id, collegeId: college.id, departmentId: dept.id, title: "Examination Fee 2026", amount: 2500, dueDate: "2026-08-15", status: "pending" });
      }

      ins.notices.run({ id: id("notice"), scope: "department", universityId: null, collegeId: college.id, departmentId: dept.id, title: `${d.name}: Mid-semester exams schedule released`, body: "Mid-semester examinations begin next Monday. Check the timetable on the notice board.", date: `2026-0${(di % 6) + 1}-1${di}`, author: "HOD Office" });
    });

    ins.notices.run({ id: id("notice"), scope: "college", universityId: null, collegeId: college.id, departmentId: null, title: `${c.name}: Annual Tech Fest registrations open`, body: "Register your team for the annual inter-departmental tech fest before the deadline.", date: "2026-06-15", author: "Principal Office" });
  });

  ins.notices.run({ id: id("notice"), scope: "university", universityId: university.id, collegeId: null, departmentId: null, title: "University convocation ceremony announced", body: "The annual convocation will be held in the central auditorium. All colleges to confirm attendance.", date: "2026-06-01", author: "Registrar" });

  // pending admission applications (queue for college #1)
  const firstCollege = db.prepare("SELECT id FROM colleges LIMIT 1").get().id;
  const firstDept = db.prepare("SELECT id FROM departments WHERE collegeId=? LIMIT 1").get(firstCollege).id;
  for (let a = 0; a < 4; a++) {
    ins.applications.run({ id: id("app"), name: fullName(a + 200), email: `applicant${a + 1}@gmail.com`, phone: `98${String(between(a, 10000000, 99999999))}`, collegeId: firstCollege, departmentId: firstDept, status: "pending", appliedAt: "2026-06-25" });
  }

  // a couple of notifications for the demo university admin
  const uniAdmin = db.prepare("SELECT id FROM users WHERE role='university' LIMIT 1").get().id;
  ins.notifications.run({ id: id("ntf"), userId: uniAdmin, text: "4 new admission applications are pending review.", link: "/university/admissions", read: 0, createdAt: "2026-06-25" });
  ins.notifications.run({ id: id("ntf"), userId: uniAdmin, text: "Welcome to CampusOS.", link: "/university", read: 1, createdAt: "2026-06-01" });

  // notifications + activity for other demo roles
  const demoCollege = db.prepare("SELECT id, collegeId FROM users WHERE email='college@campus.edu'").get();
  const demoHod = db.prepare("SELECT id, collegeId, departmentId FROM users WHERE email='hod@campus.edu'").get();
  const demoFaculty = db.prepare("SELECT id, collegeId, departmentId FROM users WHERE email='faculty@campus.edu'").get();
  const demoStudent = db.prepare("SELECT id FROM users WHERE email='student@campus.edu'").get();
  ins.notifications.run({ id: id("ntf"), userId: demoCollege.id, text: "5 admission applications await review.", link: "/college/admissions", read: 0, createdAt: "2026-06-25" });
  ins.notifications.run({ id: id("ntf"), userId: demoHod.id, text: "Mid-semester exam marks are due this week.", link: "/hod/results", read: 0, createdAt: "2026-06-22" });
  ins.notifications.run({ id: id("ntf"), userId: demoStudent.id, text: "You have an outstanding Examination Fee.", link: "/student/fees", read: 0, createdAt: "2026-06-20" });

  const acts = [
    { actor: uniAdmin, name: "Dr. Anubrat Mishra", role: "university", action: "reviewed college enrolment", entity: "System report", cid: null, did: null, at: "2026-06-28T09:15:00Z" },
    { actor: demoCollege.id, name: "College Admin", role: "college", action: "approved an admission", entity: "New applicant", cid: demoCollege.collegeId, did: null, at: "2026-06-27T14:02:00Z" },
    { actor: demoHod.id, name: "HOD", role: "hod", action: "scheduled an exam", entity: "CSE101 Final", cid: demoHod.collegeId, did: demoHod.departmentId, at: "2026-06-26T11:40:00Z" },
    { actor: demoFaculty.id, name: "Faculty", role: "faculty", action: "marked attendance", entity: "CSE101 · 2026-06-25", cid: demoFaculty.collegeId, did: demoFaculty.departmentId, at: "2026-06-25T10:05:00Z" },
    { actor: demoFaculty.id, name: "Faculty", role: "faculty", action: "graded submissions", entity: "Data Structures: Problem Set", cid: demoFaculty.collegeId, did: demoFaculty.departmentId, at: "2026-06-24T16:20:00Z" },
  ];
  acts.forEach((a) => ins.activity_log.run({ id: id("act"), actorId: a.actor, actorName: a.name, role: a.role, action: a.action, entity: a.entity, collegeId: a.cid, departmentId: a.did, at: a.at }));

  // leave requests in the demo HOD's department (queue to review)
  const demoStudentFull = db.prepare("SELECT * FROM users WHERE email='student@campus.edu'").get();
  const demoFacultyFull = db.prepare("SELECT * FROM users WHERE email='faculty@campus.edu'").get();
  const leaves = [
    { u: demoStudentFull, from: "2026-07-10", to: "2026-07-12", reason: "Family function", status: "pending" },
    { u: demoFacultyFull, from: "2026-07-15", to: "2026-07-16", reason: "Medical appointment", status: "pending" },
    { u: demoStudentFull, from: "2026-05-02", to: "2026-05-03", reason: "Sports meet", status: "approved" },
  ];
  leaves.forEach((l) => ins.leave_requests.run({
    id: id("leave"), userId: l.u.id, userName: l.u.name, role: l.u.role, collegeId: l.u.collegeId,
    departmentId: l.u.departmentId, fromDate: l.from, toDate: l.to, reason: l.reason, status: l.status, createdAt: "2026-06-20",
  }));

  // a couple of active book loans for the demo student
  const demoBooks = db.prepare("SELECT id FROM books WHERE collegeId = ? LIMIT 2").all(demoStudentFull.collegeId);
  demoBooks.forEach((bk, i) => {
    ins.book_loans.run({
      id: id("loan"), bookId: bk.id, studentId: demoStudentFull.id, collegeId: demoStudentFull.collegeId,
      issuedAt: "2026-06-18", dueAt: "2026-07-18", returnedAt: null, status: "issued",
    });
    db.prepare("UPDATE books SET availableCopies = availableCopies - 1 WHERE id = ?").run(bk.id);
  });
}

export function seedIfEmpty() {
  if (isEmpty()) {
    db.transaction(generate)();
    console.log("Database seeded with dummy data.");
  }
}

export function reseed() {
  wipe();
  db.transaction(generate)();
  console.log("Database reset and re-seeded.");
}
