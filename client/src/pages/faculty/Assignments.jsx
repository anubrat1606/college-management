import { useState, useEffect } from "react";
import { ClipboardList, Plus, FileText, Download } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import { downloadFile } from "../../lib/uploads.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, Select, Field, Button, Modal, Skeleton, EmptyState, Badge, useToast } from "../../components/ui/index.jsx";
import { initials } from "../../lib/format.js";

const emptyForm = { title: "", description: "", dueDate: "2026-08-01", maxPoints: 100 };

export default function Assignments() {
  const { data: courses, loading } = useFetch("/courses");
  const { push } = useToast();
  const [courseId, setCourseId] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [openAsg, setOpenAsg] = useState(null); // assignment being graded

  useEffect(() => {
    if (courses?.length && !courseId) setCourseId(courses[0].id);
  }, [courses, courseId]);

  const { data: assignments, loading: aLoading, refetch } = useFetch(courseId ? `/courses/${courseId}/assignments` : null, [courseId]);

  const create = async () => {
    setSaving(true);
    try {
      await api.post("/assignments", { ...form, courseId, maxPoints: Number(form.maxPoints) });
      push("Assignment created");
      setModal(false);
      setForm(emptyForm);
      refetch();
    } catch (e) {
      push(e.response?.data?.error || "Failed", "destructive");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Assignments"
        subtitle="Create assignments and grade submissions for your courses."
        action={<Button onClick={() => setModal(true)} disabled={!courseId}><Plus size={16} /> New Assignment</Button>}
      />
      {loading ? (
        <Skeleton className="h-40" />
      ) : !courses?.length ? (
        <Card><EmptyState title="No courses" icon={ClipboardList} /></Card>
      ) : (
        <>
          <div className="mb-4 max-w-sm">
            <Select label="Course" id="course" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
            </Select>
          </div>
          {aLoading ? (
            <div className="space-y-3">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
          ) : !assignments?.length ? (
            <Card><EmptyState title="No assignments" hint="Create one to get started." icon={ClipboardList} /></Card>
          ) : (
            <div className="space-y-3">
              {assignments.map((a) => (
                <Card key={a.id} className="flex flex-wrap items-center gap-4 animate-fade-up">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><FileText size={20} /></span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold">{a.title}</h3>
                    <p className="text-xs text-muted-fg">Due {a.dueDate} · {a.maxPoints} points</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setOpenAsg(a)}>View submissions</Button>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* Create modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="New Assignment"
        footer={<><Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
          <Button onClick={create} disabled={saving || !form.title}>{saving ? "Saving…" : "Create"}</Button></>}>
        <div className="space-y-4">
          <Field label="Title" id="atitle" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Problem Set 2" />
          <div className="space-y-1.5">
            <label htmlFor="adesc" className="text-sm font-medium">Description</label>
            <textarea id="adesc" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus-ring" placeholder="Instructions for students…" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Due date" id="adue" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            <Field label="Max points" id="apts" type="number" value={form.maxPoints} onChange={(e) => setForm({ ...form, maxPoints: e.target.value })} />
          </div>
        </div>
      </Modal>

      {openAsg && <SubmissionsModal assignment={openAsg} onClose={() => setOpenAsg(null)} />}
    </div>
  );
}

function SubmissionsModal({ assignment, onClose }) {
  const { data, loading, refetch } = useFetch(`/assignments/${assignment.id}/submissions`, [assignment.id]);
  const { push } = useToast();
  const [grades, setGrades] = useState({});

  useEffect(() => {
    if (data?.submissions) setGrades(Object.fromEntries(data.submissions.map((s) => [s.id, s.grade ?? ""])));
  }, [data]);

  const saveGrade = async (sub) => {
    try {
      await api.post(`/submissions/${sub.id}/grade`, { grade: grades[sub.id], feedback: "Reviewed" });
      push("Grade saved");
      refetch();
    } catch {
      push("Failed", "destructive");
    }
  };

  return (
    <Modal open onClose={onClose} title={`Submissions · ${assignment.title}`}>
      {loading ? (
        <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
      ) : !data?.submissions?.length ? (
        <EmptyState title="No submissions yet" icon={FileText} />
      ) : (
        <ul className="max-h-96 space-y-2 overflow-y-auto">
          {data.submissions.map((s) => (
            <li key={s.id} className="rounded-lg border border-border p-3">
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-secondary/15 text-secondary text-xs font-semibold">{initials(s.studentName)}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{s.studentName}</p>
                  <p className="text-xs text-muted-fg tabular">{s.studentRoll} · {s.submittedAt}</p>
                </div>
                {s.grade != null && <Badge tone="accent">{s.grade}/{assignment.maxPoints}</Badge>}
              </div>
              {s.text && <p className="mt-2 rounded bg-muted px-2 py-1.5 text-xs text-muted-fg">{s.text}</p>}
              {s.fileName && (
                <button onClick={() => downloadFile(s.fileId, s.fileName)}
                  className="mt-2 flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs text-primary hover:bg-muted focus-ring cursor-pointer">
                  <Download size={13} /> <span className="max-w-[12rem] truncate">{s.fileName}</span>
                </button>
              )}
              <div className="mt-2 flex items-center gap-2">
                <input type="number" min="0" max={assignment.maxPoints} value={grades[s.id] ?? ""}
                  onChange={(e) => setGrades((g) => ({ ...g, [s.id]: e.target.value }))}
                  className="h-8 w-20 rounded-lg border border-border bg-surface px-2 text-sm text-right tabular focus-ring" placeholder="pts" />
                <Button size="sm" onClick={() => saveGrade(s)}>Save grade</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
