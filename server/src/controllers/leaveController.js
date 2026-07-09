import {
  createLeaveRequest,
  getMyLeave,
  getLeaveRequest,
  listLeaveQueue,
  decideLeave,
  logActivity,
} from "../data/store.js";

// POST /api/leave — student/faculty apply
export async function apply(req, res) {
  const { fromDate, toDate, reason } = req.body || {};
  if (!fromDate || !toDate) return res.status(400).json({ error: "fromDate and toDate are required" });
  if (toDate < fromDate) return res.status(400).json({ error: "toDate cannot be before fromDate" });
  const lr = await createLeaveRequest(req.user, { fromDate, toDate, reason });
  res.status(201).json(lr);
}

// GET /api/me/leave — own requests
export async function mine(req, res) {
  res.json(await getMyLeave(req.user.id));
}

// GET /api/leave — review queue (HOD dept / college)
export async function queue(req, res) {
  res.json(await listLeaveQueue(req.user));
}

// POST /api/leave/:id/decide { decision: 'approve'|'reject' }
export async function decide(req, res) {
  const lr = await getLeaveRequest(req.params.id);
  if (!lr) return res.status(404).json({ error: "Leave request not found" });
  // scope: HOD only own dept, college only own college
  const u = req.user;
  if (u.role === "hod" && lr.departmentId !== u.departmentId)
    return res.status(403).json({ error: "Request outside your department" });
  if (u.role === "college" && lr.collegeId !== u.collegeId)
    return res.status(403).json({ error: "Request outside your college" });
  if (lr.status !== "pending") return res.status(400).json({ error: "Already decided" });

  const decision = req.body?.decision;
  if (!["approve", "reject"].includes(decision)) return res.status(400).json({ error: "decision must be approve or reject" });
  const status = decision === "approve" ? "approved" : "rejected";
  const updated = await decideLeave(lr.id, status, u.name);
  await logActivity(u, `${status} a leave request`, lr.userName);
  res.json(updated);
}
