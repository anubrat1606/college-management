import bcrypt from "bcryptjs";

// Deterministic dummy-data generator for CampusOS.
// One university -> several colleges -> departments -> HOD + faculty + students.
// Passwords are all "password" (hashed once, reused for every seeded account).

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
  { name: "Business Administration", code: "MBA" },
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
  MBA: ["Marketing Management", "Corporate Finance", "Operations", "Business Analytics", "Strategy"],
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const GRADES = ["O", "A+", "A", "B+", "B", "C"];
const gradeToPoint = { O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5 };

// pseudo-random but deterministic
const rand = (seed) => {
  const x = Math.sin(seed * 9973.13) * 10000;
  return x - Math.floor(x);
};
const between = (seed, min, max) => min + Math.floor(rand(seed) * (max - min + 1));

export function buildSeed() {
  counter = 0;
  const users = [];
  const colleges = [];
  const departments = [];
  const courses = [];
  const enrollments = [];
  const attendance = [];
  const results = [];
  const notices = [];

  const university = { id: id("univ"), name: "Kalinga State University", city: "Bhubaneswar", established: 1998 };

  const makeUser = (role, name, email, scope) => {
    const user = { id: id("user"), role, name, email: email.toLowerCase(), passwordHash: PASSWORD_HASH, ...scope };
    users.push(user);
    return user;
  };

  // University super-admin (canonical demo login)
  makeUser("university", "Dr. Anubrat Mishra", "university@campus.edu", { universityId: university.id });

  let studentSeq = 0;
  let facultySeq = 0;

  COLLEGES.forEach((c, ci) => {
    const college = {
      id: id("college"),
      universityId: university.id,
      name: c.name,
      city: c.city,
      code: slug(c.name).slice(0, 6).toUpperCase(),
    };
    colleges.push(college);

    // College admin — first college gets the canonical demo login
    const adminEmail = ci === 0 ? "college@campus.edu" : `admin.${slug(c.name).slice(0, 8)}@campus.edu`;
    const collegeAdmin = makeUser("college", `${pick(FIRST, ci + 5)} ${pick(LAST, ci)} (Principal)`, adminEmail, {
      universityId: university.id,
      collegeId: college.id,
    });
    college.adminId = collegeAdmin.id;

    // Each college gets 3 departments
    DEPARTMENTS.slice(0, 3).forEach((d, di) => {
      const dept = {
        id: id("dept"),
        universityId: university.id,
        collegeId: college.id,
        name: d.name,
        code: d.code,
      };
      departments.push(dept);

      // HOD — first dept of first college gets canonical demo login
      const isDemoHod = ci === 0 && di === 0;
      const hodEmail = isDemoHod ? "hod@campus.edu" : `hod.${slug(d.code)}.${slug(c.name).slice(0, 5)}@campus.edu`;
      const hod = makeUser("hod", `Prof. ${fullName(ci * 3 + di + 11)}`, hodEmail, {
        universityId: university.id,
        collegeId: college.id,
        departmentId: dept.id,
      });
      dept.hodId = hod.id;

      // Faculty (3 per dept)
      const facultyIds = [];
      for (let f = 0; f < 3; f++) {
        facultySeq++;
        const fac = makeUser("faculty", `Dr. ${fullName(facultySeq + 40)}`,
          `faculty${facultySeq}@campus.edu`, {
            universityId: university.id,
            collegeId: college.id,
            departmentId: dept.id,
            title: "Assistant Professor",
          });
        facultyIds.push(fac.id);
      }
      dept.facultyIds = facultyIds;

      // Courses for the dept
      const deptCourses = (COURSE_CATALOG[d.code] || COURSE_CATALOG.CSE).map((title, idx) => {
        const course = {
          id: id("course"),
          departmentId: dept.id,
          collegeId: college.id,
          universityId: university.id,
          title,
          code: `${d.code}${(idx + 1) * 101}`,
          credits: between(ci * 10 + di * 5 + idx, 3, 4),
          facultyId: facultyIds[idx % facultyIds.length],
          semester: between(idx, 1, 8),
          schedule: `${pick(DAYS, idx)} ${9 + idx}:00`,
        };
        courses.push(course);
        return course;
      });

      // Students (6 per dept)
      for (let s = 0; s < 6; s++) {
        studentSeq++;
        const isDemoStudent = ci === 0 && di === 0 && s === 0;
        const email = isDemoStudent ? "student@campus.edu" : `student${studentSeq}@campus.edu`;
        const student = makeUser("student", fullName(studentSeq), email, {
          universityId: university.id,
          collegeId: college.id,
          departmentId: dept.id,
          rollNo: `${d.code}${college.code.slice(0, 2)}${(studentSeq).toString().padStart(3, "0")}`,
          semester: between(studentSeq, 1, 8),
          admissionYear: 2021 + (studentSeq % 4),
        });

        // Enroll student in 4 dept courses + attendance + results
        deptCourses.slice(0, 4).forEach((course, k) => {
          enrollments.push({ id: id("enr"), studentId: student.id, courseId: course.id });

          const seed = studentSeq * 17 + k * 3;
          const total = between(seed, 40, 60);
          const present = between(seed + 1, Math.floor(total * 0.6), total);
          attendance.push({
            id: id("att"),
            studentId: student.id,
            courseId: course.id,
            departmentId: dept.id,
            total,
            present,
            percentage: Math.round((present / total) * 100),
          });

          const grade = pick(GRADES, between(seed + 2, 0, GRADES.length - 1));
          results.push({
            id: id("res"),
            studentId: student.id,
            courseId: course.id,
            departmentId: dept.id,
            semester: course.semester,
            grade,
            points: gradeToPoint[grade],
            credits: course.credits,
          });
        });
      }

      // A couple of notices per dept
      notices.push({
        id: id("notice"),
        scope: "department",
        departmentId: dept.id,
        collegeId: college.id,
        title: `${d.name}: Mid-semester exams schedule released`,
        body: "Mid-semester examinations begin next Monday. Check the timetable on the notice board.",
        date: `2026-0${(di % 6) + 1}-1${di}`,
        author: "HOD Office",
      });
    });

    notices.push({
      id: id("notice"),
      scope: "college",
      collegeId: college.id,
      title: `${c.name}: Annual Tech Fest registrations open`,
      body: "Register your team for the annual inter-departmental tech fest before the deadline.",
      date: "2026-06-15",
      author: "Principal Office",
    });
  });

  notices.push({
    id: id("notice"),
    scope: "university",
    universityId: university.id,
    title: "University convocation ceremony announced",
    body: "The annual convocation will be held in the central auditorium. All colleges to confirm attendance.",
    date: "2026-06-01",
    author: "Registrar",
  });

  return { university, colleges, departments, users, courses, enrollments, attendance, results, notices };
}
