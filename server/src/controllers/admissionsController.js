import {
  createApplication,
  listApplications,
  getApplication,
  approveApplication,
  rejectApplication,
  listColleges,
  getCollege,
  logActivity,
  getApplicationStatusByEmail,
  createFileRecord,
} from "../data/store.js";
import { saveUpload } from "../lib/storage.js";

// GET /api/admissions/status?email= — PUBLIC: an applicant checks their status
export async function status(req, res) {
  const email = req.query.email;
  if (!email) return res.status(400).json({ error: "email is required" });
  const app = await getApplicationStatusByEmail(email);
  if (!app) return res.json({ found: false });
  res.json({ found: true, name: app.name, status: app.status, appliedAt: app.appliedAt, college: (await getCollege(app.collegeId))?.name });
}

// GET /api/admissions/colleges — public: colleges to apply to
export async function publicColleges(_req, res) {
  res.json((await listColleges()).map((c) => ({ id: c.id, name: c.name, city: c.city })));
}

// POST /api/admissions/apply — PUBLIC (unauthenticated). Creates a pending application
// (accepts optional supporting documents via multipart).
export async function apply(req, res) {
  const { name, email, phone, collegeId, departmentId } = req.body || {};
  if (!name || !email || !collegeId)
    return res.status(400).json({ error: "name, email and collegeId are required" });
  if (!(await getCollege(collegeId))) return res.status(400).json({ error: "Unknown college" });

  const documents = await Promise.all((req.files || []).map(async (f) => {
    const storedName = await saveUpload(f);
    const rec = await createFileRecord({
      ownerId: null, kind: "document", originalName: f.originalname,
      storedName, mime: f.mimetype, size: f.size,
    });
    return { id: rec.id, name: rec.originalName };
  }));

  const app = await createApplication({ name, email, phone, collegeId, departmentId, documents });
  res.status(201).json({ ok: true, application: { id: app.id, status: app.status } });
}

// GET /api/admissions — college/university review queue (scoped)
export async function list(req, res) {
  res.json(await listApplications(req.user));
}

function assertScope(req, res, app) {
  if (!app) { res.status(404).json({ error: "Application not found" }); return false; }
  if (req.user.role === "college" && app.collegeId !== req.user.collegeId) {
    res.status(403).json({ error: "Application outside your college" });
    return false;
  }
  return true;
}

// POST /api/admissions/:id/approve — creates a student user
export async function approve(req, res) {
  const app = await getApplication(req.params.id);
  if (!assertScope(req, res, app)) return;
  if (app.status !== "pending") return res.status(400).json({ error: "Already processed" });
  const result = await approveApplication(app.id);
  await logActivity(req.user, "approved an admission", app.name);
  res.json({ ok: true, ...result });
}

// POST /api/admissions/:id/reject
export async function reject(req, res) {
  const app = await getApplication(req.params.id);
  if (!assertScope(req, res, app)) return;
  if (app.status !== "pending") return res.status(400).json({ error: "Already processed" });
  res.json(await rejectApplication(app.id));
}
