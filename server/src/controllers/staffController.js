import {
  createStaff,
  setDepartmentHod,
  createCollegeAdmin,
  getDepartment,
  findUserById,
  logActivity,
} from "../data/store.js";

// POST /api/staff/faculty — college or HOD creates a faculty account
export async function addFaculty(req, res) {
  const { name, email, departmentId } = req.body || {};
  if (!name || !email) return res.status(400).json({ error: "name and email are required" });
  const u = req.user;
  const deptId = u.role === "hod" ? u.departmentId : departmentId;
  if (!deptId) return res.status(400).json({ error: "departmentId is required" });
  const dept = await getDepartment(deptId);
  if (!dept) return res.status(404).json({ error: "Department not found" });
  if (u.role === "college" && dept.collegeId !== u.collegeId)
    return res.status(403).json({ error: "Department outside your college" });
  const result = await createStaff({ role: "faculty", name, email, collegeId: dept.collegeId, departmentId: deptId, title: "Assistant Professor" });
  if (result.error) return res.status(400).json(result);
  await logActivity(u, "added a faculty member", name);
  res.status(201).json(result.user);
}

// POST /api/departments/:id/hod { userId } — promote an existing dept member to HOD
export async function assignHod(req, res) {
  const dept = await getDepartment(req.params.id);
  if (!dept) return res.status(404).json({ error: "Department not found" });
  if (req.user.role === "college" && dept.collegeId !== req.user.collegeId)
    return res.status(403).json({ error: "Department outside your college" });
  const user = await findUserById(req.body?.userId);
  if (!user || user.departmentId !== dept.id)
    return res.status(400).json({ error: "Select a member of this department" });
  await setDepartmentHod(dept.id, user.id);
  await logActivity(req.user, "assigned an HOD", `${user.name} → ${dept.name}`);
  res.json({ ok: true, hodId: user.id });
}

// POST /api/colleges/:id/admin — university creates + assigns a principal
export async function assignPrincipal(req, res) {
  const { name, email } = req.body || {};
  if (!name || !email) return res.status(400).json({ error: "name and email are required" });
  const result = await createCollegeAdmin(req.params.id, { name, email });
  if (result.error) return res.status(400).json(result);
  await logActivity(req.user, "assigned a principal", name);
  res.status(201).json(result.user);
}
