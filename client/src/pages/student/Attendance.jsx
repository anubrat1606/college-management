import { ClipboardCheck, Check, X, Clock } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, SectionTitle, Skeleton, EmptyState, Badge } from "../../components/ui/index.jsx";
import { attendanceTone } from "../../lib/format.js";

const STATUS_META = {
  present: { icon: Check, tone: "accent", label: "Present" },
  absent: { icon: X, tone: "destructive", label: "Absent" },
  late: { icon: Clock, tone: "primary", label: "Late" },
};

export default function Attendance() {
  const { data, loading } = useFetch("/me/attendance");
  const { data: sessions, loading: sessLoading } = useFetch("/me/attendance/sessions");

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

      {/* Session-by-session history */}
      <div className="mt-8">
        <SectionTitle title="Recent Classes" subtitle="Your latest marked sessions." />
        {sessLoading ? (
          <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : !sessions?.length ? (
          <Card><EmptyState title="No sessions recorded yet" icon={ClipboardCheck} /></Card>
        ) : (
          <Card className="p-0 overflow-hidden">
            <ul className="divide-y divide-border">
              {sessions.slice(0, 12).map((s, i) => {
                const meta = STATUS_META[s.status] || STATUS_META.present;
                const Icon = meta.icon;
                return (
                  <li key={i} className="flex items-center gap-3 px-5 py-3 hover:bg-muted/40">
                    <span className={`grid h-8 w-8 place-items-center rounded-full ${meta.tone === "accent" ? "bg-accent/10 text-accent" : meta.tone === "destructive" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
                      <Icon size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{s.course?.title || s.courseId}</p>
                      <p className="text-xs text-muted-fg tabular">{s.course?.code} · {s.topic || "Lecture"}</p>
                    </div>
                    <span className="text-xs text-muted-fg tabular">{s.date}</span>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </li>
                );
              })}
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}
