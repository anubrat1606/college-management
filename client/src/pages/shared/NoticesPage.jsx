import { Bell, Building2, Layers, GraduationCap } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, Skeleton, EmptyState, Badge } from "../../components/ui/index.jsx";

const SCOPE_META = {
  university: { icon: Building2, tone: "primary", label: "University" },
  college: { icon: Layers, tone: "accent", label: "College" },
  department: { icon: GraduationCap, tone: "muted", label: "Department" },
};

export default function NoticesPage() {
  const { data, loading } = useFetch("/notices");

  return (
    <div>
      <PageHeader title="Notices & Announcements" subtitle="Everything relevant to you, newest first." />
      {loading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : !data?.length ? (
        <Card><EmptyState title="No notices" hint="Announcements will appear here." icon={Bell} /></Card>
      ) : (
        <div className="space-y-3">
          {data.map((n, i) => {
            const meta = SCOPE_META[n.scope] || SCOPE_META.department;
            const Icon = meta.icon;
            return (
              <Card key={n.id} className="flex gap-4 animate-fade-up" >
                <span className="grid h-10 w-10 shrink-0 place-items-center self-start rounded-lg bg-primary/10 text-primary">
                  <Icon size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{n.title}</h3>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-fg">{n.body}</p>
                  <p className="mt-2 text-xs text-muted-fg tabular">{n.author} · {n.date}</p>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
