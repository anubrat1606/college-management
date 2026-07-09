import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";
import { loginLimiter, resetLimiter, applyLimiter } from "../middleware/rateLimit.js";

import * as auth from "../controllers/authController.js";
import { dashboard } from "../controllers/dashboardController.js";
import * as colleges from "../controllers/collegesController.js";
import * as departments from "../controllers/departmentsController.js";
import * as users from "../controllers/usersController.js";
import * as courses from "../controllers/coursesController.js";
import * as academics from "../controllers/academicsController.js";
import * as attendance from "../controllers/attendanceController.js";
import * as exams from "../controllers/examsController.js";
import * as finance from "../controllers/financeController.js";
import * as admissions from "../controllers/admissionsController.js";
import * as assignments from "../controllers/assignmentsController.js";
import * as engagement from "../controllers/engagementController.js";
import * as timetable from "../controllers/timetableController.js";
import * as leave from "../controllers/leaveController.js";
import * as library from "../controllers/libraryController.js";
import * as staff from "../controllers/staffController.js";
import * as uploads from "../controllers/uploadsController.js";
import * as notices from "../controllers/noticesController.js";

const router = Router();

// ---- public ----
router.post("/auth/login", loginLimiter, auth.login);
router.post("/auth/forgot", resetLimiter, auth.forgot);
router.post("/auth/reset", resetLimiter, auth.reset);
router.get("/admissions/colleges", admissions.publicColleges);
router.post("/admissions/apply", applyLimiter, uploads.uploadDocuments, uploads.uploadErrors, admissions.apply);
router.get("/admissions/status", admissions.status);
router.get("/public/avatar/:id", uploads.serveAvatar);

// ---- everything below requires a valid token ----
router.use(authenticate);

router.get("/auth/me", auth.me);
router.get("/dashboard", dashboard);

// Colleges — University manages; college admin can read own
router.get("/colleges", colleges.list);
router.post("/colleges", requireRole("university"), colleges.create);
router.put("/colleges/:id", requireRole("university"), colleges.update);
router.delete("/colleges/:id", requireRole("university"), colleges.remove);

// Departments — University + College manage (scoped in controller)
router.get("/departments", departments.list);
router.post("/departments", requireRole("university", "college"), departments.create);
router.put("/departments/:id", requireRole("university", "college"), departments.update);
router.delete("/departments/:id", requireRole("university", "college"), departments.remove);

// Users — scoped lists
router.get("/users", requireRole("university", "college", "hod"), users.list);
router.get("/students", requireRole("university", "college", "hod", "faculty"), users.students);
router.get("/faculty", requireRole("university", "college", "hod"), users.faculty);

// Staff & access management (completion)
router.post("/staff/faculty", requireRole("college", "hod"), staff.addFaculty);
router.post("/departments/:id/hod", requireRole("university", "college"), staff.assignHod);
router.post("/colleges/:id/admin", requireRole("university"), staff.assignPrincipal);

// Courses — HOD manages own dept; others read scoped
router.get("/courses", courses.list);
router.post("/courses", requireRole("hod"), courses.create);
router.put("/courses/:id", requireRole("hod"), courses.update);
router.delete("/courses/:id", requireRole("hod"), courses.remove);

// Academics — student self-service
router.get("/me/attendance", requireRole("student"), academics.myAttendance);
router.get("/me/attendance/sessions", requireRole("student"), attendance.myAttendanceSessions);
router.get("/me/results", requireRole("student"), academics.myResults);
router.get("/me/timetable", requireRole("student"), academics.myTimetable);

// Attendance — faculty/HOD take it; roster + past sessions
router.get("/courses/:courseId/roster", requireRole("university", "college", "hod", "faculty"), attendance.roster);
router.get("/courses/:courseId/sessions", requireRole("university", "college", "hod", "faculty"), attendance.sessions);
router.post("/attendance/sessions", requireRole("faculty", "hod"), attendance.takeAttendance);

// Academics — HOD/College/University/Faculty course views
router.get("/courses/:courseId/attendance", requireRole("university", "college", "hod", "faculty"), academics.courseAttendance);
router.get("/courses/:courseId/results", requireRole("university", "college", "hod", "faculty"), academics.courseResults);
router.put("/results/:id", requireRole("hod"), academics.editResult);

// Exams & marks (Phase C)
router.get("/courses/:courseId/exams", requireRole("university", "college", "hod", "faculty"), exams.list);
router.post("/exams", requireRole("hod"), exams.create);
router.get("/exams/:examId/marks", requireRole("university", "college", "hod", "faculty"), exams.marks);
router.post("/exams/:examId/marks", requireRole("hod", "faculty"), exams.saveMarks);
router.get("/me/exam-marks", requireRole("student"), exams.myMarks);
router.get("/me/marksheet.pdf", requireRole("student"), exams.myMarksheet);
router.get("/students/:id/marksheet.pdf", requireRole("university", "college", "hod"), exams.studentMarksheet);

// Fees & Finance (Phase D)
router.get("/me/invoices", requireRole("student"), finance.myInvoices);
router.post("/invoices/:id/pay", requireRole("student"), finance.pay);
router.get("/payments/:id/receipt.pdf", requireRole("student", "college", "university"), finance.receipt);
router.get("/finance", requireRole("university", "college", "hod"), finance.summary);
router.get("/invoices", requireRole("university", "college"), finance.invoices);

// Admissions (Phase E) — college/university review queue
router.get("/admissions", requireRole("university", "college"), admissions.list);
router.post("/admissions/:id/approve", requireRole("university", "college"), admissions.approve);
router.post("/admissions/:id/reject", requireRole("university", "college"), admissions.reject);

// Assignments (Phase E)
router.get("/courses/:courseId/assignments", requireRole("university", "college", "hod", "faculty", "student"), assignments.listForCourse);
router.post("/assignments", requireRole("faculty"), assignments.create);
router.get("/assignments/:id/submissions", requireRole("hod", "faculty"), assignments.submissions);
router.post("/submissions/:id/grade", requireRole("hod", "faculty"), assignments.grade);
router.get("/me/assignments", requireRole("student"), assignments.myAssignments);
router.post("/assignments/:id/submit", requireRole("student"), assignments.submit);

// Library (Feature I) — college manages catalog; students borrow/return
router.get("/books", requireRole("university", "college", "student"), library.list);
router.post("/books", requireRole("college"), library.create);
router.put("/books/:id", requireRole("college"), library.update);
router.delete("/books/:id", requireRole("college"), library.remove);
router.post("/books/:id/issue", requireRole("student"), library.issue);
router.post("/loans/:id/return", requireRole("student"), library.returnBook);
router.get("/me/loans", requireRole("student"), library.myLoans);
router.get("/loans", requireRole("university", "college"), library.loans);

// Leave management (Feature H)
router.post("/leave", requireRole("student", "faculty"), leave.apply);
router.get("/me/leave", requireRole("student", "faculty"), leave.mine);
router.get("/leave", requireRole("hod", "college"), leave.queue);
router.post("/leave/:id/decide", requireRole("hod", "college"), leave.decide);

// Timetable (Feature G) — scoped read; HOD builds with conflict detection
router.get("/timetable", requireRole("university", "college", "hod", "faculty", "student"), timetable.list);
router.post("/timetable/slots", requireRole("hod"), timetable.createSlot);
router.delete("/timetable/slots/:id", requireRole("hod"), timetable.removeSlot);

// File uploads (local disk; swap to S3 later)
router.post("/uploads", uploads.upload, uploads.uploadErrors, uploads.uploadFile);
router.get("/files/:id", uploads.serveFile);
router.post("/me/avatar", uploads.upload, uploads.uploadErrors, uploads.setAvatar);

// Notices — everyone (scoped); authoring for university/college/hod
router.get("/notices", notices.list);
router.post("/notices", requireRole("university", "college", "hod"), engagement.createNoticePost);

// Notifications & activity (Phase F)
router.get("/notifications", engagement.notifications);
router.post("/notifications/:id/read", engagement.readNotification);
router.post("/notifications/read-all", engagement.readAllNotifications);
router.get("/activity", requireRole("university", "college", "hod"), engagement.activity);

// Profile & settings (Phase F)
router.patch("/me", engagement.updateMe);
router.post("/me/password", engagement.changePassword);

export default router;
