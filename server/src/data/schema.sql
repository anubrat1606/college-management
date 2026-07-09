-- CampusOS schema. All tables created IF NOT EXISTS. IDs are text (prefix_xxxx).

CREATE TABLE IF NOT EXISTS universities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT,
  established INTEGER
);

CREATE TABLE IF NOT EXISTS colleges (
  id TEXT PRIMARY KEY,
  universityId TEXT,
  name TEXT NOT NULL,
  city TEXT,
  code TEXT,
  adminId TEXT
);

CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY,
  universityId TEXT,
  collegeId TEXT,
  name TEXT NOT NULL,
  code TEXT,
  hodId TEXT
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  passwordHash TEXT NOT NULL,
  universityId TEXT,
  collegeId TEXT,
  departmentId TEXT,
  title TEXT,
  rollNo TEXT,
  semester INTEGER,
  admissionYear INTEGER
);

CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  code TEXT,
  credits INTEGER,
  semester INTEGER,
  schedule TEXT,
  facultyId TEXT,
  departmentId TEXT,
  collegeId TEXT,
  universityId TEXT
);

CREATE TABLE IF NOT EXISTS enrollments (
  id TEXT PRIMARY KEY,
  studentId TEXT NOT NULL,
  courseId TEXT NOT NULL
);

-- Live attendance (Phase B): sessions + per-student records
CREATE TABLE IF NOT EXISTS attendance_sessions (
  id TEXT PRIMARY KEY,
  courseId TEXT NOT NULL,
  facultyId TEXT,
  departmentId TEXT,
  date TEXT NOT NULL,
  topic TEXT
);

CREATE TABLE IF NOT EXISTS attendance_records (
  id TEXT PRIMARY KEY,
  sessionId TEXT NOT NULL,
  studentId TEXT NOT NULL,
  courseId TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'present' -- present | absent | late
);

-- Exams & marks (Phase C)
CREATE TABLE IF NOT EXISTS exams (
  id TEXT PRIMARY KEY,
  courseId TEXT NOT NULL,
  departmentId TEXT,
  name TEXT NOT NULL,
  type TEXT DEFAULT 'midterm', -- midterm | final | quiz
  date TEXT,
  maxMarks INTEGER DEFAULT 100
);

CREATE TABLE IF NOT EXISTS exam_marks (
  id TEXT PRIMARY KEY,
  examId TEXT NOT NULL,
  studentId TEXT NOT NULL,
  courseId TEXT,
  marks INTEGER
);

-- Legacy per-course results/grades (kept; GPA source)
CREATE TABLE IF NOT EXISTS results (
  id TEXT PRIMARY KEY,
  studentId TEXT NOT NULL,
  courseId TEXT NOT NULL,
  departmentId TEXT,
  semester INTEGER,
  grade TEXT,
  points INTEGER,
  credits INTEGER
);

-- Fees & finance (Phase D)
CREATE TABLE IF NOT EXISTS fee_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  amount INTEGER NOT NULL,
  collegeId TEXT
);

CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  studentId TEXT NOT NULL,
  planId TEXT,
  collegeId TEXT,
  departmentId TEXT,
  title TEXT,
  amount INTEGER NOT NULL,
  dueDate TEXT,
  status TEXT NOT NULL DEFAULT 'pending' -- pending | paid | overdue
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  invoiceId TEXT NOT NULL,
  studentId TEXT,
  amount INTEGER NOT NULL,
  method TEXT,
  paidAt TEXT,
  reference TEXT
);

-- Admissions (Phase E)
CREATE TABLE IF NOT EXISTS applications (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  collegeId TEXT,
  departmentId TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending | approved | rejected
  appliedAt TEXT
);

-- Assignments (Phase E)
CREATE TABLE IF NOT EXISTS assignments (
  id TEXT PRIMARY KEY,
  courseId TEXT NOT NULL,
  departmentId TEXT,
  facultyId TEXT,
  title TEXT NOT NULL,
  description TEXT,
  dueDate TEXT,
  maxPoints INTEGER DEFAULT 100
);

CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY,
  assignmentId TEXT NOT NULL,
  studentId TEXT NOT NULL,
  text TEXT,
  submittedAt TEXT,
  grade INTEGER,
  feedback TEXT
);

-- Notices (authoring in Phase F)
CREATE TABLE IF NOT EXISTS notices (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL, -- university | college | department
  universityId TEXT,
  collegeId TEXT,
  departmentId TEXT,
  title TEXT NOT NULL,
  body TEXT,
  date TEXT,
  author TEXT
);

-- Timetable slots (Feature G)
CREATE TABLE IF NOT EXISTS timetable_slots (
  id TEXT PRIMARY KEY,
  courseId TEXT NOT NULL,
  departmentId TEXT,
  facultyId TEXT,
  day TEXT NOT NULL,        -- Mon | Tue | Wed | Thu | Fri
  startTime TEXT NOT NULL,  -- "09:00"
  endTime TEXT NOT NULL,    -- "10:00"
  room TEXT
);

-- Leave requests (Feature H)
CREATE TABLE IF NOT EXISTS leave_requests (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  userName TEXT,
  role TEXT,
  collegeId TEXT,
  departmentId TEXT,
  fromDate TEXT NOT NULL,
  toDate TEXT NOT NULL,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending | approved | rejected
  decidedBy TEXT,
  createdAt TEXT
);

-- Library (Feature I)
CREATE TABLE IF NOT EXISTS books (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT,
  isbn TEXT,
  category TEXT,
  collegeId TEXT,
  totalCopies INTEGER DEFAULT 1,
  availableCopies INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS book_loans (
  id TEXT PRIMARY KEY,
  bookId TEXT NOT NULL,
  studentId TEXT NOT NULL,
  collegeId TEXT,
  issuedAt TEXT,
  dueAt TEXT,
  returnedAt TEXT,
  status TEXT NOT NULL DEFAULT 'issued'  -- issued | returned
);

-- Uploaded files (local disk store; swap to S3 later)
CREATE TABLE IF NOT EXISTS files (
  id TEXT PRIMARY KEY,
  ownerId TEXT,
  kind TEXT,            -- submission | avatar | document
  originalName TEXT,
  storedName TEXT,      -- filename on disk under server/uploads
  mime TEXT,
  size INTEGER,
  uploadedAt TEXT
);

-- Notifications & activity (Phase F)
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  text TEXT NOT NULL,
  link TEXT,
  read INTEGER NOT NULL DEFAULT 0,
  createdAt TEXT
);

CREATE TABLE IF NOT EXISTS activity_log (
  id TEXT PRIMARY KEY,
  actorId TEXT,
  actorName TEXT,
  role TEXT,
  action TEXT,
  entity TEXT,
  collegeId TEXT,
  departmentId TEXT,
  at TEXT
);

-- Password reset tokens (auth hardening)
CREATE TABLE IF NOT EXISTS password_resets (
  token TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  expiresAt TEXT NOT NULL,
  createdAt TEXT
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_college ON users(collegeId);
CREATE INDEX IF NOT EXISTS idx_users_dept ON users(departmentId);
CREATE INDEX IF NOT EXISTS idx_courses_dept ON courses(departmentId);
CREATE INDEX IF NOT EXISTS idx_att_rec_student ON attendance_records(studentId);
CREATE INDEX IF NOT EXISTS idx_invoices_student ON invoices(studentId);
