import bcrypt from "bcryptjs";
import {
  listNotifications,
  unreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  listActivity,
  logActivity,
  createNotice,
  usersInScope,
  createNotification,
  updatePassword,
  updateProfile,
  findUserById,
} from "../data/store.js";

// ---- notifications ----
export function notifications(req, res) {
  res.json({ items: listNotifications(req.user.id), unread: unreadCount(req.user.id) });
}
export function readNotification(req, res) {
  markNotificationRead(req.params.id, req.user.id);
  res.json({ ok: true, unread: unreadCount(req.user.id) });
}
export function readAllNotifications(req, res) {
  markAllNotificationsRead(req.user.id);
  res.json({ ok: true, unread: 0 });
}

// ---- activity feed ----
export function activity(req, res) {
  res.json(listActivity(req.user));
}

// ---- notice authoring / broadcast ----
export function createNoticePost(req, res) {
  const { title, body, scope } = req.body || {};
  if (!title || !scope) return res.status(400).json({ error: "title and scope are required" });

  // resolve allowed scope by role
  const u = req.user;
  let notice = { title, body, scope, author: `${u.name}` };
  if (scope === "university") {
    if (u.role !== "university") return res.status(403).json({ error: "Only the university can broadcast university-wide" });
    notice.universityId = u.universityId;
  } else if (scope === "college") {
    if (!["university", "college"].includes(u.role)) return res.status(403).json({ error: "Not allowed" });
    notice.collegeId = req.body.collegeId || u.collegeId;
    if (!notice.collegeId) return res.status(400).json({ error: "collegeId required" });
  } else if (scope === "department") {
    notice.departmentId = req.body.departmentId || u.departmentId;
    notice.collegeId = u.collegeId;
    if (!notice.departmentId) return res.status(400).json({ error: "departmentId required" });
  } else {
    return res.status(400).json({ error: "Invalid scope" });
  }

  const saved = createNotice(notice);
  // fan out a notification to everyone in scope (except author)
  const targets = usersInScope(saved).filter((id) => id !== u.id);
  targets.forEach((id) => createNotification(id, `New notice: ${title}`, "/"));
  logActivity(u, `posted a ${scope} notice`, title);
  res.status(201).json({ notice: saved, notified: targets.length });
}

// ---- profile & settings ----
export function updateMe(req, res) {
  const updated = updateProfile(req.user.id, { name: req.body?.name });
  res.json({ user: updated });
}

export function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) return res.status(400).json({ error: "currentPassword and newPassword are required" });
  if (newPassword.length < 6) return res.status(400).json({ error: "New password must be at least 6 characters" });
  const user = findUserById(req.user.id);
  if (!bcrypt.compareSync(currentPassword, user.passwordHash))
    return res.status(400).json({ error: "Current password is incorrect" });
  updatePassword(req.user.id, bcrypt.hashSync(newPassword, 8));
  res.json({ ok: true });
}
