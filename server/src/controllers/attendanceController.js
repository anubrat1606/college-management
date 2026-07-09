import {
  getCourse,
  getCourseRoster,
  listCourseSessions,
  createAttendanceSession,
  getStudentAttendanceSessions,
  getCourse as courseById,
  logActivity,
} from "../data/store.js";

// faculty may only touch their own courses; HOD their department
function canManageCourse(user, course) {
  if (!course) return false;
  if (user.role === "hod") return course.departmentId === user.departmentId;
  if (user.role === "faculty") return course.facultyId === user.id;
  return false;
}

// GET /api/courses/:courseId/roster — enrolled students
export async function roster(req, res) {
  const course = await getCourse(req.params.courseId);
  if (!course) return res.status(404).json({ error: "Course not found" });
  if (req.user.role !== "university" && req.user.role !== "college" && !canManageCourse(req.user, course))
    return res.status(403).json({ error: "Course outside your scope" });
  res.json({ course, students: await getCourseRoster(course.id) });
}

// GET /api/courses/:courseId/sessions — past attendance sessions
export async function sessions(req, res) {
  const course = await getCourse(req.params.courseId);
  if (!course) return res.status(404).json({ error: "Course not found" });
  res.json(await listCourseSessions(course.id));
}

// POST /api/attendance/sessions — create a session + mark records (faculty/HOD)
export async function takeAttendance(req, res) {
  const { courseId, date, topic, records } = req.body || {};
  if (!courseId || !date) return res.status(400).json({ error: "courseId and date are required" });
  const course = await getCourse(courseId);
  if (!canManageCourse(req.user, course))
    return res.status(403).json({ error: "You can only take attendance for your own courses" });
  const session = await createAttendanceSession({
    courseId,
    facultyId: req.user.id,
    departmentId: course.departmentId,
    date,
    topic,
    records,
  });
  await logActivity(req.user, "marked attendance", `${course.code} · ${date}`);
  res.status(201).json(session);
}

// GET /api/me/attendance/sessions — student's own session-wise history
export async function myAttendanceSessions(req, res) {
  const list = await getStudentAttendanceSessions(req.user.id);
  const rows = await Promise.all(list.map(async (r) => ({
    ...r,
    course: await courseById(r.courseId),
  })));
  res.json(rows);
}
