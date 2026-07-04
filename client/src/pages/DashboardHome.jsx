import { useAuth } from "../context/AuthContext.jsx";
import { useFetch } from "../lib/useFetch.js";
import KpiCard from "../components/ui/KpiCard.jsx";
import PageHeader from "../components/ui/PageHeader.jsx";
import { Card, SectionTitle, Skeleton, EmptyState } from "../components/ui/index.jsx";
import { BarCard, LineCard, DonutCard, Legend } from "../components/charts/Charts.jsx";
import { roleLabel } from "../lib/format.js";

const GREETING = {
  university: "Here is the system-wide picture across every college.",
  college: "Your college at a glance — departments, faculty and students.",
  hod: "Your department overview — courses, faculty and attendance.",
  faculty: "Your teaching overview — courses, students and attendance.",
  student: "Your academic snapshot — attendance, results and credits.",
};

export default function DashboardHome() {
  const { user } = useAuth();
  const { data, loading } = useFetch("/dashboard");

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user.name.split(" ")[0]}`}
        subtitle={GREETING[user.role]}
      />

      {/* KPI grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
          : data?.kpis?.map((k, i) => <KpiCard key={k.label} {...k} delay={i * 60} />)}
      </div>

      {/* Charts */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        {loading ? (
          <>
            <Skeleton className="h-80 xl:col-span-2" />
            <Skeleton className="h-80" />
          </>
        ) : (
          <ChartsFor role={data?.role} charts={data?.charts} />
        )}
      </div>
    </div>
  );
}

function ChartsFor({ role, charts }) {
  if (!charts) return null;

  if (role === "university") {
    return (
      <>
        <Card className="xl:col-span-2">
          <SectionTitle title="Enrolment by College" subtitle="Students & departments per college" />
          <BarCard data={charts.enrollmentByCollege} keys={["students", "departments"]} colors={["#CCFF00", "#2EE394"]} />
        </Card>
        <Card>
          <SectionTitle title="Students by Department" subtitle="Distribution across streams" />
          {charts.studentsByDept?.length ? (
            <>
              <DonutCard data={charts.studentsByDept} />
              <Legend data={charts.studentsByDept} />
            </>
          ) : (
            <EmptyState title="No data" />
          )}
        </Card>
      </>
    );
  }

  if (role === "college") {
    return (
      <Card className="xl:col-span-3">
        <SectionTitle title="Departments Overview" subtitle="Students & faculty per department" />
        <BarCard data={charts.studentsByDept} keys={["students", "faculty"]} colors={["#CCFF00", "#2E5BFF"]} />
      </Card>
    );
  }

  if (role === "hod" || role === "faculty") {
    return (
      <Card className="xl:col-span-3">
        <SectionTitle
          title="Average Attendance by Course"
          subtitle={role === "faculty" ? "Attendance across the courses you teach" : "Class-wise attendance in your department"}
        />
        <BarCard data={charts.attByCourse} keys={["attendance"]} colors={["#CCFF00"]} />
      </Card>
    );
  }

  // student
  return (
    <Card className="xl:col-span-3">
      <SectionTitle title="Attendance by Course" subtitle="Your attendance percentage per subject" />
      {charts.attByCourse?.length ? (
        <LineCard data={charts.attByCourse} />
      ) : (
        <EmptyState title="No attendance yet" />
      )}
    </Card>
  );
}
