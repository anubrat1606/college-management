import { Award } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, DataTable, Skeleton, EmptyState, Badge } from "../../components/ui/index.jsx";

const gradeTone = (g) => (["O", "A+", "A"].includes(g) ? "accent" : g === "F" ? "destructive" : "primary");

export default function Results() {
  const { data, loading } = useFetch("/me/results");

  const cgpa = data?.length
    ? (data.reduce((a, r) => a + r.points * r.credits, 0) / data.reduce((a, r) => a + r.credits, 0)).toFixed(2)
    : "—";

  const columns = [
    { key: "course", header: "Course", render: (r) => (
      <div><p className="font-medium">{r.course?.title}</p><p className="text-xs text-muted-fg tabular">{r.course?.code}</p></div>
    )},
    { key: "semester", header: "Sem", align: "right", mono: true },
    { key: "credits", header: "Credits", align: "right", mono: true },
    { key: "points", header: "Points", align: "right", mono: true },
    { key: "grade", header: "Grade", align: "right", render: (r) => <Badge tone={gradeTone(r.grade)}>{r.grade}</Badge> },
  ];

  return (
    <div>
      <PageHeader
        title="Results"
        subtitle="Your semester-wise grades and cumulative performance."
        action={
          <div className="rounded-xl border border-border bg-surface px-5 py-3 text-center shadow-card">
            <p className="text-xs uppercase tracking-wide text-muted-fg">CGPA</p>
            <p className="text-2xl font-bold tabular text-primary">{cgpa}</p>
          </div>
        }
      />
      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-5">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : (
          <DataTable columns={columns} rows={data} empty={{ title: "No results yet", icon: Award }} />
        )}
      </Card>
    </div>
  );
}
