import { ClipboardCheck } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, Skeleton, EmptyState, Badge } from "../../components/ui/index.jsx";
import { attendanceTone } from "../../lib/format.js";

export default function Attendance() {
  const { data, loading } = useFetch("/me/attendance");

  return (
    <div>
      <PageHeader title="Attendance" subtitle="Your attendance across all enrolled courses." />
      {loading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : !data?.length ? (
        <Card><EmptyState title="No attendance records" icon={ClipboardCheck} /></Card>
      ) : (
        <div className="space-y-3">
          {data.map((a, i) => {
            const tone = attendanceTone(a.percentage);
            const barColor = tone === "accent" ? "bg-accent" : tone === "primary" ? "bg-primary" : "bg-destructive";
            return (
              <Card key={a.id} className="animate-fade-up">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold">{a.course?.title}</h3>
                    <p className="text-xs text-muted-fg tabular">{a.course?.code} · {a.present}/{a.total} classes attended</p>
                  </div>
                  <Badge tone={tone}>{a.percentage}%</Badge>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div className={`h-full rounded-full ${barColor} transition-[width] duration-500`} style={{ width: `${a.percentage}%` }} />
                </div>
                {a.percentage < 75 && <p className="mt-2 text-xs text-destructive">Below the 75% minimum — attendance shortage.</p>}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
