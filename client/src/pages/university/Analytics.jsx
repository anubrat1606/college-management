import { useFetch } from "../../lib/useFetch.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, SectionTitle, Skeleton, DataTable, Badge } from "../../components/ui/index.jsx";
import { BarCard, DonutCard, Legend } from "../../components/charts/Charts.jsx";

export default function Analytics() {
  const { data, loading } = useFetch("/dashboard");
  const colleges = useFetch("/colleges");

  if (loading || colleges.loading)
    return (
      <div>
        <PageHeader title="Analytics" subtitle="System-wide insights across the university." />
        <div className="grid gap-6 lg:grid-cols-2">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-80" />)}</div>
      </div>
    );

  const c = data.charts;
  return (
    <div>
      <PageHeader title="Analytics" subtitle="System-wide insights across the university." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Enrolment by College" subtitle="Students vs departments" />
          <BarCard data={c.enrollmentByCollege} keys={["students", "departments"]} colors={["#2563EB", "#059669"]} />
        </Card>
        <Card>
          <SectionTitle title="Students by Department" />
          <DonutCard data={c.studentsByDept} />
          <Legend data={c.studentsByDept} />
        </Card>
      </div>
      <Card className="mt-6 p-0 overflow-hidden">
        <div className="p-5 pb-0"><SectionTitle title="College Leaderboard" subtitle="Ranked by student enrolment" /></div>
        <DataTable
          columns={[
            { key: "rank", header: "#", mono: true, render: (r) => <Badge tone={r.rank <= 3 ? "accent" : "muted"}>{r.rank}</Badge> },
            { key: "name", header: "College" },
            { key: "city", header: "City" },
            { key: "departments", header: "Depts", align: "right", mono: true },
            { key: "students", header: "Students", align: "right", mono: true },
          ]}
          rows={[...colleges.data]
            .sort((a, b) => b.students - a.students)
            .map((r, i) => ({ ...r, rank: i + 1 }))}
        />
      </Card>
    </div>
  );
}
