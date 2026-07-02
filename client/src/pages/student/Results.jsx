import { useState } from "react";
import { Award, Download, Loader2 } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, SectionTitle, DataTable, Skeleton, EmptyState, Badge, Button, useToast } from "../../components/ui/index.jsx";

const gradeTone = (g) => (["O", "A+", "A"].includes(g) ? "accent" : g === "F" ? "destructive" : "primary");

export default function Results() {
  const { data, loading } = useFetch("/me/results");
  const { data: marks, loading: marksLoading } = useFetch("/me/exam-marks");
  const { push } = useToast();
  const [downloading, setDownloading] = useState(false);

  const cgpa = data?.length
    ? (data.reduce((a, r) => a + r.points * r.credits, 0) / data.reduce((a, r) => a + r.credits, 0)).toFixed(2)
    : "—";

  const downloadMarksheet = async () => {
    setDownloading(true);
    try {
      const res = await api.get("/me/marksheet.pdf", { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = "marksheet.pdf";
      a.click();
      URL.revokeObjectURL(url);
      push("Marksheet downloaded");
    } catch {
      push("Failed to download marksheet", "destructive");
    } finally {
      setDownloading(false);
    }
  };

  const columns = [
    { key: "course", header: "Course", render: (r) => (
      <div><p className="font-medium">{r.course?.title}</p><p className="text-xs text-muted-fg tabular">{r.course?.code}</p></div>
    )},
    { key: "semester", header: "Sem", align: "right", mono: true },
    { key: "credits", header: "Credits", align: "right", mono: true },
    { key: "points", header: "Points", align: "right", mono: true },
    { key: "grade", header: "Grade", align: "right", render: (r) => <Badge tone={gradeTone(r.grade)}>{r.grade}</Badge> },
  ];

  const markCols = [
    { key: "courseCode", header: "Course", render: (r) => (
      <div><p className="font-medium">{r.courseTitle}</p><p className="text-xs text-muted-fg tabular">{r.courseCode}</p></div>
    )},
    { key: "examName", header: "Exam", render: (r) => <span>{r.examName}</span> },
    { key: "type", header: "Type", render: (r) => <Badge>{r.type}</Badge> },
    { key: "marks", header: "Score", align: "right", mono: true, render: (r) => (
      <span className="tabular font-medium">{r.marks}<span className="text-muted-fg">/{r.maxMarks}</span></span>
    )},
  ];

  return (
    <div>
      <PageHeader
        title="Results"
        subtitle="Your grades, exam scores and cumulative performance."
        action={
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-border bg-surface px-5 py-3 text-center shadow-card">
              <p className="text-xs uppercase tracking-wide text-muted-fg">CGPA</p>
              <p className="text-2xl font-bold tabular text-primary">{cgpa}</p>
            </div>
            <Button onClick={downloadMarksheet} disabled={downloading}>
              {downloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
              Marksheet
            </Button>
          </div>
        }
      />

      <SectionTitle title="Grade Summary" subtitle="Final grade per course." />
      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-5">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : (
          <DataTable columns={columns} rows={data} empty={{ title: "No results yet", icon: Award }} />
        )}
      </Card>

      <div className="mt-8">
        <SectionTitle title="Exam-wise Breakdown" subtitle="Every exam score that makes up your grades." />
        <Card className="p-0 overflow-hidden">
          {marksLoading ? (
            <div className="space-y-2 p-5">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
          ) : (
            <DataTable columns={markCols} rows={marks} empty={{ title: "No exam scores yet", icon: Award }} />
          )}
        </Card>
      </div>
    </div>
  );
}
