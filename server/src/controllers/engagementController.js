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
export async function notifications(req, res) {
  const [items, unread] = await Promise.all([listNotifications(req.user.id), unreadCount(req.user.id)]);
  res.json({ items, unread });
}
export async function readNotification(req, res) {
  await markNotificationRead(req.params.id, req.user.id);
  res.json({ ok: true, unread: await unreadCount(req.user.id) });
}
export async function readAllNotifications(req, res) {
  await markAllNotificationsRead(req.user.id);
  res.json({ ok: true, unread: 0 });
}

// ---- activity feed ----
export async function activity(req, res) {
  res.json(await listActivity(req.user));
}

// ---- notice authoring / broadcast ----
export async function createNoticePost(req, res) {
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

  const saved = await createNotice(notice);
  // fan out a notification to everyone in scope (except author)
  const targets = (await usersInScope(saved)).filter((id) => id !== u.id);
  await Promise.all(targets.map((id) => createNotification(id, `New notice: ${title}`, "/")));
  await logActivity(u, `posted a ${scope} notice`, title);
  res.status(201).json({ notice: saved, notified: targets.length });
}

// ---- profile & settings ----
export async function updateMe(req, res) {
  const updated = await updateProfile(req.user.id, { name: req.body?.name });
  res.json({ user: updated });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) return res.status(400).json({ error: "currentPassword and newPassword are required" });
  if (newPassword.length < 6) return res.status(400).json({ error: "New password must be at least 6 characters" });
  const user = await findUserById(req.user.id);
  if (!bcrypt.compareSync(currentPassword, user.passwordHash))
    return res.status(400).json({ error: "Current password is incorrect" });
  await updatePassword(req.user.id, bcrypt.hashSync(newPassword, 8));
  res.json({ ok: true });
}
