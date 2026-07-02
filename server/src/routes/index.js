import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";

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
import * as notices from "../controllers/noticesController.js";

const router = Router();

// ---- public ----
router.post("/auth/login", auth.login);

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

// Notices — everyone (scoped)
router.get("/notices", notices.list);

export default router;
