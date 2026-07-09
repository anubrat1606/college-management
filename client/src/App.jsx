import { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ToastProvider } from "./components/ui/index.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import DashboardShell from "./components/layout/DashboardShell.jsx";
import { useAuth, HOME_BY_ROLE } from "./context/AuthContext.jsx";

// Public marketing landing — code-split so its animation/3D deps stay out of the app bundle
const Landing = lazy(() => import("./pages/landing/Landing.jsx"));

import Login from "./pages/Login.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import DashboardHome from "./pages/DashboardHome.jsx";

// University
import Colleges from "./pages/university/Colleges.jsx";
import Analytics from "./pages/university/Analytics.jsx";
// College
import Departments from "./pages/college/Departments.jsx";
import CollegeLibrary from "./pages/college/Library.jsx";
// HOD
import Courses from "./pages/hod/Courses.jsx";
import HodResults from "./pages/hod/Results.jsx";
import Exams from "./pages/hod/Exams.jsx";
import HodTimetable from "./pages/hod/Timetable.jsx";
// Faculty
import TakeAttendance from "./pages/faculty/TakeAttendance.jsx";
import EnterMarks from "./pages/faculty/EnterMarks.jsx";
import FacultyCourses from "./pages/faculty/Courses.jsx";
import FacultyAssignments from "./pages/faculty/Assignments.jsx";
import FacultyTimetable from "./pages/faculty/Timetable.jsx";
// Student
import MyCourses from "./pages/student/Courses.jsx";
import Attendance from "./pages/student/Attendance.jsx";
import StudentResults from "./pages/student/Results.jsx";
import Timetable from "./pages/student/Timetable.jsx";
import Fees from "./pages/student/Fees.jsx";
import StudentAssignments from "./pages/student/Assignments.jsx";
import StudentLibrary from "./pages/student/Library.jsx";
// Shared
import NoticesPage from "./pages/shared/NoticesPage.jsx";
import PeopleTable from "./pages/shared/PeopleTable.jsx";
import Finance from "./pages/shared/Finance.jsx";
import Admissions from "./pages/shared/Admissions.jsx";
import Profile from "./pages/shared/Profile.jsx";
import Activity from "./pages/shared/Activity.jsx";
import MyLeave from "./pages/shared/MyLeave.jsx";
import LeaveRequests from "./pages/shared/LeaveRequests.jsx";

// wraps a role's section in the shell + guard
const Section = ({ role }) => (
  <ProtectedRoute allow={[role]}>
    <DashboardShell />
  </ProtectedRoute>
);

export default function App() {
  const { user } = useAuth();

  return (
    <ToastProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/reset" element={<ResetPassword />} />
        <Route
          path="/"
          element={
            <Suspense fallback={<div style={{ minHeight: "100dvh", background: "#0a0a0f" }} />}>
              <Landing />
            </Suspense>
          }
        />

        {/* University */}
        <Route path="/university" element={<Section role="university" />}>
          <Route index element={<DashboardHome />} />
          <Route path="colleges" element={<Colleges />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="finance" element={<Finance />} />
          <Route path="admissions" element={<Admissions />} />
          <Route path="notices" element={<NoticesPage />} />
          <Route path="activity" element={<Activity />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* College */}
        <Route path="/college" element={<Section role="college" />}>
          <Route index element={<DashboardHome />} />
          <Route path="departments" element={<Departments />} />
          <Route path="faculty" element={<PeopleTable kind="faculty" title="Faculty" subtitle="Teaching staff across your college." />} />
          <Route path="students" element={<PeopleTable kind="students" title="Students" subtitle="All students enrolled in your college." />} />
          <Route path="finance" element={<Finance />} />
          <Route path="library" element={<CollegeLibrary />} />
          <Route path="admissions" element={<Admissions />} />
          <Route path="notices" element={<NoticesPage />} />
          <Route path="activity" element={<Activity />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* HOD */}
        <Route path="/hod" element={<Section role="hod" />}>
          <Route index element={<DashboardHome />} />
          <Route path="courses" element={<Courses />} />
          <Route path="faculty" element={<PeopleTable kind="faculty" title="Department Faculty" subtitle="Faculty in your department." />} />
          <Route path="students" element={<PeopleTable kind="students" title="Department Students" subtitle="Students in your department." />} />
          <Route path="exams" element={<Exams />} />
          <Route path="timetable" element={<HodTimetable />} />
          <Route path="results" element={<HodResults />} />
          <Route path="leave" element={<LeaveRequests />} />
          <Route path="activity" element={<Activity />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* Faculty */}
        <Route path="/faculty" element={<Section role="faculty" />}>
          <Route index element={<DashboardHome />} />
          <Route path="attendance" element={<TakeAttendance />} />
          <Route path="marks" element={<EnterMarks />} />
          <Route path="assignments" element={<FacultyAssignments />} />
          <Route path="timetable" element={<FacultyTimetable />} />
          <Route path="courses" element={<FacultyCourses />} />
          <Route path="students" element={<PeopleTable kind="students" title="My Students" subtitle="Students across the courses you teach." />} />
          <Route path="leave" element={<MyLeave />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* Student */}
        <Route path="/student" element={<Section role="student" />}>
          <Route index element={<DashboardHome />} />
          <Route path="courses" element={<MyCourses />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="results" element={<StudentResults />} />
          <Route path="fees" element={<Fees />} />
          <Route path="assignments" element={<StudentAssignments />} />
          <Route path="leave" element={<MyLeave />} />
          <Route path="library" element={<StudentLibrary />} />
          <Route path="timetable" element={<Timetable />} />
          <Route path="notices" element={<NoticesPage />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  );
}
