import { BookOpen, User, Clock } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, Skeleton, EmptyState, Badge } from "../../components/ui/index.jsx";

export default function Courses() {
  const { data, loading } = useFetch("/courses");

  return (
    <div>
      <PageHeader title="My Courses" subtitle="Everything you're enrolled in this term." />
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-40" />)}</div>
      ) : !data?.length ? (
        <Card><EmptyState title="No courses" icon={BookOpen} /></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((c, i) => (
            <Card key={c.id} className="group flex flex-col gap-3 transition-shadow hover:shadow-card-hover animate-fade-up" >
              <div className="flex items-start justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary"><BookOpen size={18} /></span>
                <Badge>{c.credits} credits</Badge>
              </div>
              <div>
                <h3 className="font-semibold leading-tight">{c.title}</h3>
                <p className="text-xs text-muted-fg tabular">{c.code} · Semester {c.semester}</p>
              </div>
              <div className="mt-auto space-y-1.5 border-t border-border pt-3 text-sm text-muted-fg">
                <p className="flex items-center gap-2"><User size={14} /> {c.facultyName || "TBD"}</p>
                <p className="flex items-center gap-2"><Clock size={14} /> {c.schedule}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
