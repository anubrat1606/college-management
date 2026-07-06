import { useState } from "react";
import { Plus, Pencil, Trash2, Building2, UserCog } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Button, Card, DataTable, Modal, Field, Badge, Skeleton, useToast } from "../../components/ui/index.jsx";

const empty = { name: "", city: "", code: "" };

export default function Colleges() {
  const { data, loading, refetch } = useFetch("/colleges");
  const { push } = useToast();
  const [modal, setModal] = useState(null); // {mode, college}
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [adminModal, setAdminModal] = useState(null); // { college }
  const [adminForm, setAdminForm] = useState({ name: "", email: "" });

  const openCreate = () => { setForm(empty); setModal({ mode: "create" }); };
  const openEdit = (c) => { setForm({ name: c.name, city: c.city, code: c.code }); setModal({ mode: "edit", college: c }); };
  const openAdmin = (c) => { setAdminForm({ name: "", email: "" }); setAdminModal({ college: c }); };

  const assignAdmin = async () => {
    setSaving(true);
    try {
      await api.post(`/colleges/${adminModal.college.id}/admin`, adminForm);
      push("Principal assigned — they can sign in with password “password”");
      setAdminModal(null);
      refetch();
    } catch (e) { push(e.response?.data?.error || "Failed", "destructive"); }
    finally { setSaving(false); }
  };

  const save = async () => {
    setSaving(true);
    try {
      if (modal.mode === "create") {
        await api.post("/colleges", form);
        push("College created");
      } else {
        await api.put(`/colleges/${modal.college.id}`, form);
        push("College updated");
      }
      setModal(null);
      refetch();
    } catch (e) {
      push(e.response?.data?.error || "Failed to save", "destructive");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (c) => {
    if (!confirm(`Delete ${c.name}? This cannot be undone.`)) return;
    try {
      await api.delete(`/colleges/${c.id}`);
      push("College deleted");
      refetch();
    } catch (e) {
      push(e.response?.data?.error || "Failed to delete", "destructive");
    }
  };

  const columns = [
    { key: "name", header: "College", render: (r) => (
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><Building2 size={16} /></span>
        <div><p className="font-medium">{r.name}</p><p className="text-xs text-muted-fg">{r.city}</p></div>
      </div>
    )},
    { key: "code", header: "Code", mono: true, render: (r) => <Badge>{r.code}</Badge> },
    { key: "departments", header: "Depts", align: "right", mono: true },
    { key: "students", header: "Students", align: "right", mono: true },
    { key: "adminName", header: "Principal", render: (r) => r.adminName || <span className="text-muted-fg">—</span> },
    { key: "actions", header: "", align: "right", render: (r) => (
      <div className="flex justify-end gap-1">
        <Button size="icon" variant="ghost" onClick={() => openAdmin(r)} aria-label="Assign principal" title="Assign principal"><UserCog size={16} /></Button>
        <Button size="icon" variant="ghost" onClick={() => openEdit(r)} aria-label="Edit"><Pencil size={16} /></Button>
        <Button size="icon" variant="ghost" onClick={() => remove(r)} aria-label="Delete" className="hover:text-destructive"><Trash2 size={16} /></Button>
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader
        title="Colleges"
        subtitle="Manage every college under the university."
        action={<Button onClick={openCreate}><Plus size={16} /> Add College</Button>}
      />
      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : (
          <DataTable columns={columns} rows={data} empty={{ title: "No colleges yet", hint: "Add your first college to get started.", icon: Building2 }} />
        )}
      </Card>

      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal?.mode === "create" ? "Add College" : "Edit College"}
        footer={<>
          <Button variant="outline" onClick={() => setModal(null)}>Cancel</Button>
          <Button onClick={save} disabled={saving || !form.name || !form.city}>{saving ? "Saving…" : "Save"}</Button>
        </>}
      >
        <div className="space-y-4">
          <Field label="College name" id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Kalinga Institute of Technology" />
          <Field label="City" id="city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="e.g. Bhubaneswar" />
          <Field label="Code" id="code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} hint="Short code — leave blank to auto-generate" placeholder="KIT" />
        </div>
      </Modal>

      <Modal
        open={!!adminModal}
        onClose={() => setAdminModal(null)}
        title={`Assign Principal — ${adminModal?.college.name || ""}`}
        footer={<>
          <Button variant="outline" onClick={() => setAdminModal(null)}>Cancel</Button>
          <Button onClick={assignAdmin} disabled={saving || !adminForm.name || !adminForm.email}>{saving ? "Assigning…" : "Create & assign"}</Button>
        </>}
      >
        <div className="space-y-4">
          <p className="text-sm text-muted-fg">Creates a College Admin (Principal) account and assigns them to this college.</p>
          <Field label="Full name" id="prName" value={adminForm.name} onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })} placeholder="Dr. Principal Name" />
          <Field label="Email" id="prEmail" type="email" value={adminForm.email} onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })} placeholder="principal@campus.edu" hint="Signs in with this and password “password”." />
        </div>
      </Modal>
    </div>
  );
}
