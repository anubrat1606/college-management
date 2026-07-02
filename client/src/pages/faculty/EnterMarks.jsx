import { useState, useEffect } from "react";
import { Award, Save } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, Select, Button, Skeleton, EmptyState, Badge, useToast } from "../../components/ui/index.jsx";
import { initials } from "../../lib/format.js";

export default function EnterMarks() {
  const { data: courses, loading } = useFetch("/courses");
  const { push } = useToast();
  const [courseId, setCourseId] = useState("");
  const [examId, setExamId] = useState("");
  const [entries, setEntries] = useState({}); // studentId -> marks
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (courses?.length && !courseId) setCourseId(courses[0].id);
  }, [courses, courseId]);

  const { data: exams } = useFetch(courseId ? `/courses/${courseId}/exams` : null, [courseId]);
  useEffect(() => {
    if (exams?.length) setExamId((e) => (exams.some((x) => x.id === e) ? e : exams[0].id));
    else setExamId("");
  }, [exams]);

  const { data: sheet, loading: sheetLoading } = useFetch(examId ? `/exams/${examId}/marks` : null, [examId]);

  // seed inputs from existing marks
  useEffect(() => {
    if (sheet?.roster) {
      const map = {};
      const byStudent = Object.fromEntries((sheet.marks || []).map((m) => [m.studentId, m.marks]));
      sheet.roster.forEach((s) => (map[s.id] = byStudent[s.id] ?? ""));
      setEntries(map);
    }
  }, [sheet]);

  const exam = exams?.find((e) => e.id === examId);

  const save = async () => {
    setSaving(true);
    try {
      await api.post(`/exams/${examId}/marks`, {
        marks: Object.entries(entries).map(([studentId, marks]) => ({ studentId, marks })),
      });
      push("Marks saved");
    } catch (e) {
      push(e.response?.data?.error || "Failed to save", "destructive");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="Enter Marks" subtitle="Record exam marks for students in your courses." />
      {loading ? (
        <Skeleton className="h-40" />
      ) : !courses?.length ? (
        <Card><EmptyState title="No courses assigned" icon={Award} /></Card>
      ) : (
        <>
          <Card className="mb-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Select label="Course" id="course" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
              </Select>
              <Select label="Exam" id="exam" value={examId} onChange={(e) => setExamId(e.target.value)}>
                {(exams || []).map((e) => <option key={e.id} value={e.id}>{e.name} (max {e.maxMarks})</option>)}
                {!exams?.length && <option>No exams scheduled</option>}
              </Select>
            </div>
          </Card>

          <Card className="p-0 overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <Award size={18} className="text-primary" />
                <h2 className="font-semibold">{exam ? exam.name : "Marks"}</h2>
                {exam && <Badge tone="primary">out of {exam.maxMarks}</Badge>}
              </div>
              <Button size="sm" onClick={save} disabled={saving || !examId || !sheet?.roster?.length}>
                <Save size={15} /> {saving ? "Saving…" : "Save marks"}
              </Button>
            </div>
            {sheetLoading ? (
              <div className="space-y-2 p-5">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : !sheet?.roster?.length ? (
              <EmptyState title="No students / exam" hint="Pick a course with a scheduled exam." icon={Award} />
            ) : (
              <ul className="divide-y divide-border">
                {sheet.roster.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 px-5 py-3 hover:bg-muted/40">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-secondary/15 text-secondary text-xs font-semibold">{initials(s.name)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{s.name}</p>
                      <p className="text-xs text-muted-fg tabular">{s.rollNo}</p>
                    </div>
                    <input
                      type="number"
                      min="0"
                      max={exam?.maxMarks || 100}
                      value={entries[s.id] ?? ""}
                      onChange={(ev) => setEntries((m) => ({ ...m, [s.id]: ev.target.value }))}
                      className="h-9 w-24 rounded-lg border border-border bg-surface px-3 text-sm text-right tabular focus-ring"
                      placeholder="—"
                      aria-label={`Marks for ${s.name}`}
                    />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
