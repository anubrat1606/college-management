import { useState, useEffect } from "react";
import { ClipboardCheck, Check, X, Clock, Save, CalendarDays } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, Select, Field, Button, Skeleton, EmptyState, Badge, useToast } from "../../components/ui/index.jsx";
import { initials } from "../../lib/format.js";

const STATUSES = [
  { key: "present", label: "Present", icon: Check, tone: "accent" },
  { key: "absent", label: "Absent", icon: X, tone: "destructive" },
  { key: "late", label: "Late", icon: Clock, tone: "primary" },
];

const toneClasses = {
  accent: "bg-accent text-on-primary",
  destructive: "bg-destructive text-white",
  primary: "bg-primary text-on-primary",
  idle: "bg-muted text-muted-fg hover:bg-border",
};

export default function TakeAttendance() {
  const { data: courses, loading } = useFetch("/courses");
  const { push } = useToast();
  const [courseId, setCourseId] = useState("");
  const [date, setDate] = useState("2026-07-03");
  const [topic, setTopic] = useState("");
  const [marks, setMarks] = useState({}); // studentId -> status
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (courses?.length && !courseId) setCourseId(courses[0].id);
  }, [courses, courseId]);

  const { data: roster, loading: rosterLoading } = useFetch(
    courseId ? `/courses/${courseId}/roster` : null,
    [courseId]
  );

  // default everyone to present when a roster loads
  useEffect(() => {
    if (roster?.students) {
      const init = {};
      roster.students.forEach((s) => (init[s.id] = "present"));
      setMarks(init);
    }
  }, [roster]);

  const setStatus = (id, status) => setMarks((m) => ({ ...m, [id]: status }));
  const presentCount = Object.values(marks).filter((s) => s === "present").length;
  const total = roster?.students?.length || 0;

  const save = async () => {
    setSaving(true);
    try {
      await api.post("/attendance/sessions", {
        courseId,
        date,
        topic,
        records: Object.entries(marks).map(([studentId, status]) => ({ studentId, status })),
      });
      push(`Attendance saved — ${presentCount}/${total} present`);
      setTopic("");
    } catch (e) {
      push(e.response?.data?.error || "Failed to save", "destructive");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title="Take Attendance" subtitle="Mark attendance for one of your class sessions." />

      {loading ? (
        <Skeleton className="h-40" />
      ) : !courses?.length ? (
        <Card><EmptyState title="No courses assigned" icon={ClipboardCheck} /></Card>
      ) : (
        <>
          <Card className="mb-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Select label="Course" id="course" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
              </Select>
              <Field label="Date" id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              <Field label="Topic (optional)" id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Binary Trees" />
            </div>
          </Card>

          <Card className="p-0 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <CalendarDays size={18} className="text-primary" />
                <h2 className="font-semibold">Roster</h2>
                <Badge tone="accent">{presentCount}/{total} present</Badge>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setMarks(Object.fromEntries(roster.students.map((s) => [s.id, "present"])))}>All present</Button>
                <Button size="sm" onClick={save} disabled={saving || !total}><Save size={15} /> {saving ? "Saving…" : "Save attendance"}</Button>
              </div>
            </div>

            {rosterLoading ? (
              <div className="space-y-2 p-5">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : !total ? (
              <EmptyState title="No students enrolled" icon={ClipboardCheck} />
            ) : (
              <ul className="divide-y divide-border">
                {roster.students.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center gap-3 px-5 py-3 hover:bg-muted/40">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-secondary/15 text-secondary text-xs font-semibold">{initials(s.name)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{s.name}</p>
                      <p className="text-xs text-muted-fg tabular">{s.rollNo}</p>
                    </div>
                    <div className="flex gap-1.5">
                      {STATUSES.map((st) => {
                        const active = marks[s.id] === st.key;
                        return (
                          <button
                            key={st.key}
                            onClick={() => setStatus(s.id, st.key)}
                            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-ring cursor-pointer ${active ? toneClasses[st.tone] : toneClasses.idle}`}
                            aria-pressed={active}
                          >
                            <st.icon size={14} /> {st.label}
                          </button>
                        );
                      })}
                    </div>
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
