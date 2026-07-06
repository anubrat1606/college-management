import { useState } from "react";
import { Plus, Pencil, Trash2, BookOpen } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Button, Card, DataTable, Modal, Field, Select, Badge, Skeleton, useToast } from "../../components/ui/index.jsx";

const empty = { title: "", code: "", credits: 3, semester: 1, schedule: "", facultyId: "" };

export default function Courses() {
  const { data, loading, refetch } = useFetch("/courses");
  const { data: faculty } = useFetch("/faculty");
  const { push } = useToast();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      if (modal.mode === "create") { await api.post("/courses", form); push("Course created"); }
      else { await api.put(`/courses/${modal.course.id}`, form); push("Course updated"); }
      setModal(null); refetch();
    } catch (e) { push(e.response?.data?.error || "Failed", "destructive"); }
    finally { setSaving(false); }
  };

  const remove = async (c) => {
    if (!confirm(`Delete ${c.title}?`)) return;
    try { await api.delete(`/courses/${c.id}`); push("Course deleted"); refetch(); }
    catch (e) { push(e.response?.data?.error || "Failed", "destructive"); }
  };

  const columns = [
    { key: "title", header: "Course", render: (r) => (
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><BookOpen size={16} /></span>
        <div><p className="font-medium">{r.title}</p><p className="text-xs text-muted-fg tabular">{r.code}</p></div>
      </div>
    )},
    { key: "credits", header: "Credits", align: "right", mono: true },
    { key: "semester", header: "Sem", align: "right", mono: true },
    { key: "schedule", header: "Schedule", render: (r) => <Badge>{r.schedule}</Badge> },
    { key: "facultyName", header: "Faculty", render: (r) => r.facultyName || <span className="text-muted-fg">—</span> },
    { key: "actions", header: "", align: "right", render: (r) => (
      <div className="flex justify-end gap-1">
        <Button size="icon" variant="ghost" onClick={() => { setForm({ title: r.title, code: r.code, credits: r.credits, semester: r.semester, schedule: r.schedule, facultyId: r.facultyId || "" }); setModal({ mode: "edit", course: r }); }} aria-label="Edit"><Pencil size={16} /></Button>
        <Button size="icon" variant="ghost" onClick={() => remove(r)} aria-label="Delete" className="hover:text-destructive"><Trash2 size={16} /></Button>
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Courses" subtitle="Manage the courses in your department."
        action={<Button onClick={() => { setForm(empty); setModal({ mode: "create" }); }}><Plus size={16} /> Add Course</Button>} />
      <Card className="p-0 overflow-hidden">
        {loading ? <div className="space-y-2 p-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
          : <DataTable columns={columns} rows={data} empty={{ title: "No courses", icon: BookOpen }} />}
      </Card>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.mode === "create" ? "Add Course" : "Edit Course"}
        footer={<><Button variant="outline" onClick={() => setModal(null)}>Cancel</Button>
          <Button onClick={save} disabled={saving || !form.title || !form.code}>{saving ? "Saving…" : "Save"}</Button></>}>
        <div className="space-y-4">
          <Field label="Course title" id="ctitle" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Data Structures" />
          <Field label="Course code" id="ccode" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="e.g. CSE101" />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Credits" id="ccred" type="number" min="1" max="6" value={form.credits} onChange={(e) => setForm({ ...form, credits: e.target.value })} />
            <Field label="Semester" id="csem" type="number" min="1" max="8" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} />
          </div>
          <Field label="Schedule" id="csched" value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} placeholder="e.g. Mon 10:00" />
          <Select label="Assigned faculty" id="cfac" value={form.facultyId} onChange={(e) => setForm({ ...form, facultyId: e.target.value })}>
            <option value="">— Unassigned —</option>
            {(faculty || []).map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </Select>
        </div>
      </Modal>
    </div>
  );
}
