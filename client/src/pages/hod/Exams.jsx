import { useState, useEffect } from "react";
import { CalendarDays, Plus } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, Select, Field, Button, Modal, DataTable, Skeleton, EmptyState, Badge, useToast } from "../../components/ui/index.jsx";

const empty = { name: "", type: "midterm", date: "2026-07-15", maxMarks: 100 };
const typeTone = { midterm: "primary", final: "accent", quiz: "muted" };

export default function Exams() {
  const { data: courses, loading } = useFetch("/courses");
  const { push } = useToast();
  const [courseId, setCourseId] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (courses?.length && !courseId) setCourseId(courses[0].id);
  }, [courses, courseId]);

  const { data: exams, loading: exLoading, refetch } = useFetch(courseId ? `/courses/${courseId}/exams` : null, [courseId]);

  const save = async () => {
    setSaving(true);
    try {
      await api.post("/exams", { ...form, courseId, maxMarks: Number(form.maxMarks) });
      push("Exam scheduled");
      setModal(false);
      setForm(empty);
      refetch();
    } catch (e) {
      push(e.response?.data?.error || "Failed", "destructive");
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: "name", header: "Exam", render: (r) => (
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><CalendarDays size={16} /></span>
        <span className="font-medium">{r.name}</span>
      </div>
    )},
    { key: "type", header: "Type", render: (r) => <Badge tone={typeTone[r.type] || "muted"}>{r.type}</Badge> },
    { key: "date", header: "Date", mono: true },
    { key: "maxMarks", header: "Max Marks", align: "right", mono: true },
  ];

  return (
    <div>
      <PageHeader
        title="Exams"
        subtitle="Schedule and review exams for your department's courses."
        action={<Button onClick={() => setModal(true)} disabled={!courseId}><Plus size={16} /> Schedule Exam</Button>}
      />
      {loading ? (
        <Skeleton className="h-40" />
      ) : !courses?.length ? (
        <Card><EmptyState title="No courses" icon={CalendarDays} /></Card>
      ) : (
        <>
          <div className="mb-4 max-w-sm">
            <Select label="Course" id="course" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
            </Select>
          </div>
          <Card className="p-0 overflow-hidden">
            {exLoading ? (
              <div className="space-y-2 p-5">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : (
              <DataTable columns={columns} rows={exams} empty={{ title: "No exams scheduled", hint: "Schedule one to get started.", icon: CalendarDays }} />
            )}
          </Card>
        </>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Schedule Exam"
        footer={<><Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
          <Button onClick={save} disabled={saving || !form.name}>{saving ? "Saving…" : "Schedule"}</Button></>}>
        <div className="space-y-4">
          <Field label="Exam name" id="ename" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Midterm" />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Type" id="etype" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="midterm">Midterm</option>
              <option value="final">Final</option>
              <option value="quiz">Quiz</option>
            </Select>
            <Field label="Max marks" id="emax" type="number" value={form.maxMarks} onChange={(e) => setForm({ ...form, maxMarks: e.target.value })} />
          </div>
          <Field label="Date" id="edate" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </div>
      </Modal>
    </div>
  );
}
