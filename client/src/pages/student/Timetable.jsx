import { CalendarDays, Clock, User } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, Skeleton, EmptyState, Badge } from "../../components/ui/index.jsx";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export default function Timetable() {
  const { data, loading } = useFetch("/me/timetable");

  // group courses by the day in their schedule string (e.g. "Mon 10:00")
  const byDay = DAYS.reduce((acc, d) => {
    acc[d] = (data || []).filter((c) => (c.schedule || "").startsWith(d));
    return acc;
  }, {});

  return (
    <div>
      <PageHeader title="Timetable" subtitle="Your weekly class schedule." />
      {loading ? (
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">{DAYS.map((d) => <Skeleton key={d} className="h-48" />)}</div>
      ) : !data?.length ? (
        <Card><EmptyState title="No classes scheduled" icon={CalendarDays} /></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
          {DAYS.map((day) => (
            <div key={day} className="space-y-3">
              <div className="flex items-center gap-2 px-1">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-fg">{day}</h3>
                <span className="text-xs text-muted-fg tabular">({byDay[day].length})</span>
              </div>
              {byDay[day].length ? (
                byDay[day].map((c) => (
                  <Card key={c.id} className="p-4 animate-fade-up">
                    <Badge tone="primary">{(c.schedule || "").split(" ")[1] || "TBD"}</Badge>
                    <h4 className="mt-2 text-sm font-semibold leading-tight">{c.title}</h4>
                    <p className="text-xs text-muted-fg tabular">{c.code}</p>
                  </Card>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-border py-6 text-center text-xs text-muted-fg">No classes</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
