import { useState, useEffect } from "react";
import { Award, ClipboardCheck } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, DataTable, Select, Skeleton, Badge, EmptyState, useToast } from "../../components/ui/index.jsx";
import { initials, attendanceTone } from "../../lib/format.js";

const GRADES = ["O", "A+", "A", "B+", "B", "C", "F"];
const gradeTone = (g) => (["O", "A+", "A"].includes(g) ? "accent" : g === "F" ? "destructive" : "primary");

export default function Results() {
  const { data: courses, loading } = useFetch("/courses");
  const [courseId, setCourseId] = useState("");
  const { push } = useToast();

  useEffect(() => {
    if (courses?.length && !courseId) setCourseId(courses[0].id);
  }, [courses, courseId]);

  const { data, loading: rowsLoading, refetch } = useFetch(
    courseId ? `/courses/${courseId}/results` : null,
    [courseId]
  );

  const setGrade = async (resultId, grade) => {
    try {
      await api.put(`/results/${resultId}`, { grade });
      push("Grade updated");
      refetch();
    } catch (e) {
      push(e.response?.data?.error || "Failed", "destructive");
    }
  };

  const columns = [
    { key: "student", header: "Student", render: (r) => (
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-secondary/15 text-secondary text-xs font-semibold">{initials(r.student?.name)}</span>
        <div><p className="font-medium">{r.student?.name}</p><p className="text-xs text-muted-fg tabular">{r.student?.rollNo}</p></div>
      </div>
    )},
    { key: "credits", header: "Credits", align: "right", mono: true },
    { key: "points", header: "Points", align: "right", mono: true, render: (r) => <span className="tabular">{r.points}</span> },
    { key: "grade", header: "Grade", render: (r) => <Badge tone={gradeTone(r.grade)}>{r.grade}</Badge> },
    { key: "edit", header: "Set grade", align: "right", render: (r) => (
      <select
        value={r.grade}
        onChange={(e) => setGrade(r.id, e.target.value)}
        className="h-9 rounded-lg border border-border bg-surface px-2 text-sm focus-ring cursor-pointer"
        aria-label={`Grade for ${r.student?.name}`}
      >
        {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
      </select>
    )},
  ];

  return (
    <div>
      <PageHeader title="Results" subtitle="Review and update student grades for your department's courses." />
      {loading ? (
        <Skeleton className="h-12 w-72" />
      ) : !courses?.length ? (
        <Card><EmptyState title="No courses" hint="Add courses first." icon={Award} /></Card>
      ) : (
        <>
          <div className="mb-4 max-w-sm">
            <Select label="Course" id="course" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
            </Select>
          </div>
          <Card className="p-0 overflow-hidden">
            {rowsLoading ? (
              <div className="space-y-2 p-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : (
              <DataTable columns={columns} rows={data?.rows} empty={{ title: "No enrolled students", icon: ClipboardCheck }} />
            )}
          </Card>
        </>
      )}
    </div>
  );
}
