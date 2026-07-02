import { Activity as ActivityIcon, UserPlus, Building2, ClipboardCheck, Award, FileText } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, Skeleton, EmptyState, Badge } from "../../components/ui/index.jsx";
import { initials, roleLabel } from "../../lib/format.js";

const iconFor = (action = "") => {
  if (/admission/i.test(action)) return UserPlus;
  if (/college/i.test(action)) return Building2;
  if (/attendance/i.test(action)) return ClipboardCheck;
  if (/exam|grade|mark/i.test(action)) return Award;
  return FileText;
};

const roleTone = { university: "primary", college: "accent", hod: "primary", faculty: "muted" };

export default function Activity() {
  const { data, loading } = useFetch("/activity");

  return (
    <div>
      <PageHeader title="Activity" subtitle="Recent actions across your scope." />
      {loading ? (
        <div className="space-y-2">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : !data?.length ? (
        <Card><EmptyState title="No activity yet" hint="Actions like approvals and attendance will appear here." icon={ActivityIcon} /></Card>
      ) : (
        <Card className="p-0 overflow-hidden">
          <ul className="divide-y divide-border">
            {data.map((a) => {
              const Icon = iconFor(a.action);
              return (
                <li key={a.id} className="flex items-center gap-3 px-5 py-4 hover:bg-muted/40">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><Icon size={16} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{a.actorName || "Someone"}</span>{" "}
                      <span className="text-muted-fg">{a.action}</span>
                      {a.entity ? <span className="font-medium"> · {a.entity}</span> : null}
                    </p>
                    <p className="text-xs text-muted-fg tabular">{new Date(a.at).toLocaleString()}</p>
                  </div>
                  <Badge tone={roleTone[a.role] || "muted"}>{roleLabel[a.role] || a.role}</Badge>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}
