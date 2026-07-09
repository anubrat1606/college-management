import {
  getCourse,
  listCourseAssignments,
  getAssignment,
  createAssignment,
  listAssignmentSubmissions,
  gradeSubmission,
  getStudentAssignments,
  submitAssignment,
} from "../data/store.js";

function canManageCourse(user, course) {
  if (!course) return false;
  if (user.role === "hod") return course.departmentId === user.departmentId;
  if (user.role === "faculty") return course.facultyId === user.id;
  return false;
}

// GET /api/courses/:courseId/assignments
export async function listForCourse(req, res) {
  const course = await getCourse(req.params.courseId);
  if (!course) return res.status(404).json({ error: "Course not found" });
  res.json(await listCourseAssignments(course.id));
}

// POST /api/assignments — faculty create for their course
export async function create(req, res) {
  const { courseId, title, description, dueDate, maxPoints } = req.body || {};
  const course = await getCourse(courseId);
  if (!canManageCourse(req.user, course)) return res.status(403).json({ error: "Course outside your scope" });
  if (!title) return res.status(400).json({ error: "title is required" });
  const asg = await createAssignment({
    courseId, departmentId: course.departmentId, facultyId: req.user.id, title, description, dueDate, maxPoints: Number(maxPoints) || 100,
  });
  res.status(201).json(asg);
}

// GET /api/assignments/:id/submissions — faculty view
export async function submissions(req, res) {
  const asg = await getAssignment(req.params.id);
  if (!asg) return res.status(404).json({ error: "Assignment not found" });
  const course = await getCourse(asg.courseId);
  if (!canManageCourse(req.user, course)) return res.status(403).json({ error: "Outside your scope" });
  res.json({ assignment: asg, submissions: await listAssignmentSubmissions(asg.id) });
}

// POST /api/submissions/:id/grade — faculty grade
export async function grade(req, res) {
  const updated = await gradeSubmission(req.params.id, {
    grade: req.body?.grade != null ? Number(req.body.grade) : null,
    feedback: req.body?.feedback,
  });
  if (!updated) return res.status(404).json({ error: "Submission not found" });
  res.json(updated);
}

// GET /api/me/assignments — student's assignments + submission status
export async function myAssignments(req, res) {
  res.json(await getStudentAssignments(req.user.id));
}

// POST /api/assignments/:id/submit — student submit text/link
export async function submit(req, res) {
  const asg = await getAssignment(req.params.id);
  if (!asg) return res.status(404).json({ error: "Assignment not found" });
  const text = req.body?.text || "";
  const fileId = req.body?.fileId || null;
  if (!text.trim() && !fileId) return res.status(400).json({ error: "Add some text or attach a file" });
  const sub = await submitAssignment(asg.id, req.user.id, text, fileId);
  res.status(201).json(sub);
}
