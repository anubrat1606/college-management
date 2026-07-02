import {
  LayoutDashboard,
  Building2,
  Layers,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  Award,
  CalendarDays,
  Bell,
  BarChart3,
  Wallet,
} from "lucide-react";

// Role-aware navigation — drives the sidebar and enforces which links appear.
export const NAV = {
  university: [
    { to: "/university", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/university/colleges", label: "Colleges", icon: Building2 },
    { to: "/university/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/university/finance", label: "Finance", icon: Wallet },
    { to: "/university/notices", label: "Notices", icon: Bell },
  ],
  college: [
    { to: "/college", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/college/departments", label: "Departments", icon: Layers },
    { to: "/college/faculty", label: "Faculty", icon: Users },
    { to: "/college/students", label: "Students", icon: GraduationCap },
    { to: "/college/finance", label: "Finance", icon: Wallet },
    { to: "/college/notices", label: "Notices", icon: Bell },
  ],
  hod: [
    { to: "/hod", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/hod/courses", label: "Courses", icon: BookOpen },
    { to: "/hod/faculty", label: "Faculty", icon: Users },
    { to: "/hod/students", label: "Students", icon: GraduationCap },
    { to: "/hod/exams", label: "Exams", icon: CalendarDays },
    { to: "/hod/results", label: "Results", icon: Award },
  ],
  faculty: [
    { to: "/faculty", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/faculty/attendance", label: "Take Attendance", icon: ClipboardCheck },
    { to: "/faculty/marks", label: "Enter Marks", icon: Award },
    { to: "/faculty/courses", label: "My Courses", icon: BookOpen },
    { to: "/faculty/students", label: "My Students", icon: GraduationCap },
  ],
  student: [
    { to: "/student", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/student/courses", label: "My Courses", icon: BookOpen },
    { to: "/student/attendance", label: "Attendance", icon: ClipboardCheck },
    { to: "/student/results", label: "Results", icon: Award },
    { to: "/student/fees", label: "Fees", icon: Wallet },
    { to: "/student/timetable", label: "Timetable", icon: CalendarDays },
    { to: "/student/notices", label: "Notices", icon: Bell },
  ],
};
