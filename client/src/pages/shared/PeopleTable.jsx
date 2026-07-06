import { useState } from "react";
import { Users, GraduationCap, UserPlus } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, DataTable, Skeleton, Badge, Button, Modal, Field, Select, useToast } from "../../components/ui/index.jsx";
import ExportButton from "../../components/ui/ExportButton.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { initials } from "../../lib/format.js";

// Reusable roster for students / faculty. `kind` = "students" | "faculty".
export default function PeopleTable({ kind, title, subtitle }) {
  const { data, loading, refetch } = useFetch(`/${kind}`);
  const { user } = useAuth();
  const { push } = useToast();
  const isStudents = kind === "students";
  const canAddFaculty = kind === "faculty" && (user.role === "college" || user.role === "hod");

  // department list only needed for a college admin choosing where to add faculty
  const { data: depts } = useFetch(canAddFaculty && user.role === "college" ? "/departments" : null, [canAddFaculty]);

  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", departmentId: "" });
  const [saving, setSaving] = useState(false);

  const openAdd = () => {
    setForm({ name: "", email: "", departmentId: user.role === "hod" ? user.departmentId : (depts?.[0]?.id || "") });
    setModal(true);
  };
  const addFaculty = async () => {
    setSaving(true);
    try {
      await api.post("/staff/faculty", {
        name: form.name,
        email: form.email,
        departmentId: user.role === "hod" ? undefined : form.departmentId,
      });
      push("Faculty account created — they can sign in with password “password”");
      setModal(false);
      refetch();
    } catch (e) {
      push(e.response?.data?.error || "Failed", "destructive");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: "name", header: "Name", sortable: true, sortValue: (r) => r.name, render: (r) => (
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-secondary/15 text-secondary text-xs font-semibold">{initials(r.name)}</span>
        <div><p className="font-medium">{r.name}</p><p className="text-xs text-muted-fg">{r.email}</p></div>
      </div>
    )},
    isStudents
      ? { key: "rollNo", header: "Roll No", mono: true, render: (r) => <Badge>{r.rollNo}</Badge> }
      : { key: "title", header: "Designation", render: (r) => (r.role === "hod" ? <Badge tone="primary">Head of Dept</Badge> : (r.title || "Faculty")) },
    { key: "departmentName", header: "Department", render: (r) => r.departmentName || "—" },
    isStudents
      ? { key: "semester", header: "Semester", align: "right", mono: true }
      : { key: "collegeName", header: "College", render: (r) => r.collegeName || "—" },
  ];

  const exportCols = isStudents
    ? [
        { header: "Name", value: (r) => r.name }, { header: "Email", value: (r) => r.email },
        { header: "Roll No", value: (r) => r.rollNo }, { header: "Department", value: (r) => r.departmentName },
        { header: "Semester", value: (r) => r.semester },
      ]
    : [
        { header: "Name", value: (r) => r.name }, { header: "Email", value: (r) => r.email },
        { header: "Designation", value: (r) => (r.role === "hod" ? "Head of Dept" : r.title || "Faculty") },
        { header: "Department", value: (r) => r.departmentName }, { header: "College", value: (r) => r.collegeName },
      ];

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={subtitle}
        action={
          <div className="flex items-center gap-2">
            <ExportButton filename={kind} rows={data} columns={exportCols} />
            {canAddFaculty && <Button onClick={openAdd}><UserPlus size={16} /> Add Faculty</Button>}
          </div>
        }
      />
      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-5">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : (
          <DataTable
            columns={columns}
            rows={data}
            searchable
            pageSize={8}
            searchPlaceholder={`Search ${kind} by name, email${isStudents ? ", roll no" : ""}…`}
            empty={{ title: `No ${kind} found`, icon: isStudents ? GraduationCap : Users }}
          />
        )}
      </Card>

      {canAddFaculty && (
        <Modal open={modal} onClose={() => setModal(false)} title="Add Faculty"
          footer={<><Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
            <Button onClick={addFaculty} disabled={saving || !form.name || !form.email || (user.role === "college" && !form.departmentId)}>{saving ? "Creating…" : "Create account"}</Button></>}>
          <div className="space-y-4">
            <Field label="Full name" id="facName" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Dr. Jane Doe" />
            <Field label="Email" id="facEmail" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@campus.edu" hint="They’ll sign in with this and password “password”." />
            {user.role === "college" && (
              <Select label="Department" id="facDept" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
                {(depts || []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
