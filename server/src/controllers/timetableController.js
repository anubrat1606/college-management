import {
  listTimetable,
  getCourse,
  getSlot,
  findSlotConflict,
  createTimetableSlot,
  deleteTimetableSlot,
  findUserById,
  logActivity,
} from "../data/store.js";

// GET /api/timetable — role-scoped weekly slots
export function list(req, res) {
  res.json(listTimetable(req.user));
}

// POST /api/timetable/slots — HOD adds a slot for a dept course (with conflict check)
export function createSlot(req, res) {
  const { courseId, day, startTime, endTime, room } = req.body || {};
  if (!courseId || !day || !startTime || !endTime)
    return res.status(400).json({ error: "courseId, day, startTime and endTime are required" });

  const course = getCourse(courseId);
  if (!course) return res.status(404).json({ error: "Course not found" });
  if (course.departmentId !== req.user.departmentId)
    return res.status(403).json({ error: "Course outside your department" });
  if (endTime <= startTime) return res.status(400).json({ error: "End time must be after start time" });

  const slotData = {
    courseId,
    departmentId: course.departmentId,
    facultyId: course.facultyId,
    day,
    startTime,
    endTime,
    room,
  };

  const conflict = findSlotConflict(slotData);
  if (conflict) {
    const faculty = conflict.with.facultyId ? findUserById(conflict.with.facultyId)?.name : "someone";
    const msg =
      conflict.type === "faculty"
        ? `Faculty ${faculty} is already teaching ${conflict.with.day} ${conflict.with.startTime}–${conflict.with.endTime}`
        : `Room ${conflict.with.room} is occupied ${conflict.with.day} ${conflict.with.startTime}–${conflict.with.endTime}`;
    return res.status(409).json({ error: "Scheduling conflict", conflict: { ...conflict, message: msg } });
  }

  const slot = createTimetableSlot(slotData);
  logActivity(req.user, "added a timetable slot", `${course.code} · ${day} ${startTime}`);
  res.status(201).json(slot);
}

// DELETE /api/timetable/slots/:id — HOD removes a slot in their department
export function removeSlot(req, res) {
  const slot = getSlot(req.params.id);
  if (!slot) return res.status(404).json({ error: "Slot not found" });
  if (slot.departmentId !== req.user.departmentId)
    return res.status(403).json({ error: "Slot outside your department" });
  deleteTimetableSlot(slot.id);
  res.status(204).end();
}
