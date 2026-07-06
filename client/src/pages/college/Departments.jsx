import { useState } from "react";
import { Plus, Pencil, Trash2, Layers, UserCog } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Button, Card, DataTable, Modal, Field, Select, Badge, Skeleton, EmptyState, useToast } from "../../components/ui/index.jsx";

const empty = { name: "", code: "" };

export default function Departments() {
  const { data, loading, refetch } = useFetch("/departments");
  const { data: faculty } = useFetch("/faculty");
  const { push } = useToast();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [hodModal, setHodModal] = useState(null); // { dept }
  const [hodPick, setHodPick] = useState("");

  const deptFaculty = (deptId) => (faculty || []).filter((f) => f.departmentId === deptId);

  const openAssign = (dept) => {
    const list = deptFaculty(dept.id);
    setHodPick(list[0]?.id || "");
    setHodModal({ dept });
  };
  const assignHod = async () => {
    setSaving(true);
    try {
      await api.post(`/departments/${hodModal.dept.id}/hod`, { userId: hodPick });
      push("HOD assigned");
      setHodModal(null);
      refetch();
    } catch (e) { push(e.response?.data?.error || "Failed", "destructive"); }
    finally { setSaving(false); }
  };

  const save = async () => {
    setSaving(true);
    try {
      if (modal.mode === "create") { await api.post("/departments", form); push("Department created"); }
      else { await api.put(`/departments/${modal.dept.id}`, form); push("Department updated"); }
      setModal(null); refetch();
    } catch (e) { push(e.response?.data?.error || "Failed", "destructive"); }
    finally { setSaving(false); }
  };

  const remove = async (d) => {
    if (!confirm(`Delete ${d.name}?`)) return;
    try { await api.delete(`/departments/${d.id}`); push("Department deleted"); refetch(); }
    catch (e) { push(e.response?.data?.error || "Failed", "destructive"); }
  };

  const columns = [
    { key: "name", header: "Department", render: (r) => (
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><Layers size={16} /></span>
        <div><p className="font-medium">{r.name}</p><p className="text-xs text-muted-fg">{r.collegeName}</p></div>
      </div>
    )},
    { key: "code", header: "Code", render: (r) => <Badge>{r.code}</Badge> },
    { key: "hodName", header: "HOD", render: (r) => r.hodName || <span className="text-muted-fg">Unassigned</span> },
    { key: "faculty", header: "Faculty", align: "right", mono: true },
    { key: "students", header: "Students", align: "right", mono: true },
    { key: "courses", header: "Courses", align: "right", mono: true },
    { key: "actions", header: "", align: "right", render: (r) => (
      <div className="flex justify-end gap-1">
        <Button size="icon" variant="ghost" onClick={() => openAssign(r)} aria-label="Assign HOD" title="Assign HOD"><UserCog size={16} /></Button>
        <Button size="icon" variant="ghost" onClick={() => { setForm({ name: r.name, code: r.code }); setModal({ mode: "edit", dept: r }); }} aria-label="Edit"><Pencil size={16} /></Button>
        <Button size="icon" variant="ghost" onClick={() => remove(r)} aria-label="Delete" className="hover:text-destructive"><Trash2 size={16} /></Button>
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Departments" subtitle="Manage departments in your college."
        action={<Button onClick={() => { setForm(empty); setModal({ mode: "create" }); }}><Plus size={16} /> Add Department</Button>} />
      <Card className="p-0 overflow-hidden">
        {loading ? <div className="space-y-2 p-5">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
          : <DataTable columns={columns} rows={data} empty={{ title: "No departments", icon: Layers }} />}
      </Card>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.mode === "create" ? "Add Department" : "Edit Department"}
        footer={<><Button variant="outline" onClick={() => setModal(null)}>Cancel</Button>
          <Button onClick={save} disabled={saving || !form.name || !form.code}>{saving ? "Saving…" : "Save"}</Button></>}>
        <div className="space-y-4">
          <Field label="Department name" id="dname" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Computer Science" />
          <Field label="Code" id="dcode" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="e.g. CSE" />
        </div>
      </Modal>

      <Modal open={!!hodModal} onClose={() => setHodModal(null)} title={`Assign HOD — ${hodModal?.dept.name || ""}`}
        footer={<><Button variant="outline" onClick={() => setHodModal(null)}>Cancel</Button>
          <Button onClick={assignHod} disabled={saving || !hodPick}>{saving ? "Assigning…" : "Assign HOD"}</Button></>}>
        {hodModal && (deptFaculty(hodModal.dept.id).length ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-fg">Promote a faculty member of this department to Head. The current HOD (if any) reverts to faculty.</p>
            <Select label="Faculty member" id="hodPick" value={hodPick} onChange={(e) => setHodPick(e.target.value)}>
              {deptFaculty(hodModal.dept.id).map((f) => <option key={f.id} value={f.id}>{f.name} · {f.email}</option>)}
            </Select>
          </div>
        ) : (
          <EmptyState title="No faculty in this department" hint="Add a faculty member first (Faculty page), then assign them as HOD." icon={UserCog} />
        ))}
      </Modal>
    </div>
  );
}
