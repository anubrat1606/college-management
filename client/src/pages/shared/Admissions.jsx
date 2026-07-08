import { useState } from "react";
import { UserPlus, Check, X, Inbox, FileText } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import { downloadFile } from "../../lib/uploads.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import KpiCard from "../../components/ui/KpiCard.jsx";
import { Card, Skeleton, EmptyState, Badge, Button, useToast } from "../../components/ui/index.jsx";
import ExportButton from "../../components/ui/ExportButton.jsx";
import { initials } from "../../lib/format.js";

const statusTone = { pending: "primary", approved: "accent", rejected: "destructive" };

export default function Admissions() {
  const { data, loading, refetch } = useFetch("/admissions");
  const { push } = useToast();
  const [busy, setBusy] = useState(null);

  const act = async (app, action) => {
    setBusy(app.id + action);
    try {
      const { data: r } = await api.post(`/admissions/${app.id}/${action}`);
      push(action === "approve" ? `Approved — student created (${r.rollNo})` : "Application rejected");
      refetch();
    } catch (e) {
      push(e.response?.data?.error || "Failed", "destructive");
    } finally {
      setBusy(null);
    }
  };

  const pending = (data || []).filter((a) => a.status === "pending");
  const approved = (data || []).filter((a) => a.status === "approved");

  return (
    <div>
      <PageHeader
        title="Admissions"
        subtitle="Review and process new student applications."
        action={
          <ExportButton
            filename="admissions"
            rows={data}
            columns={[
              { header: "Name", value: (r) => r.name },
              { header: "Email", value: (r) => r.email },
              { header: "Phone", value: (r) => r.phone },
              { header: "College", value: (r) => r.collegeName },
              { header: "Department", value: (r) => r.departmentName },
              { header: "Status", value: (r) => r.status },
              { header: "Applied", value: (r) => r.appliedAt },
            ]}
          />
        }
      />

      <div className="mb-6 grid grid-cols-3 gap-4">
        <KpiCard label="Pending" value={pending.length} icon="award" />
        <KpiCard label="Approved" value={approved.length} icon="check" delay={60} />
        <KpiCard label="Total" value={data?.length || 0} icon="users" delay={120} />
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : !data?.length ? (
        <Card><EmptyState title="No applications" hint="New applications will appear here." icon={Inbox} /></Card>
      ) : (
        <div className="space-y-3">
          {data.map((app) => (
            <Card key={app.id} className="flex flex-wrap items-center gap-4 animate-fade-up">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-secondary/15 text-secondary text-sm font-semibold">{initials(app.name)}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{app.name}</h3>
                  <Badge tone={statusTone[app.status]}>{app.status}</Badge>
                </div>
                <p className="text-xs text-muted-fg">{app.email}{app.phone ? ` · ${app.phone}` : ""}</p>
                <p className="text-xs text-muted-fg">{app.departmentName || "Any dept"} · {app.collegeName} · applied {app.appliedAt}</p>
                {app.documents?.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {app.documents.map((d) => (
                      <button key={d.id} onClick={() => downloadFile(d.id, d.name)}
                        className="flex items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs text-primary hover:bg-muted focus-ring cursor-pointer" title={d.name}>
                        <FileText size={12} /> <span className="max-w-[10rem] truncate">{d.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {app.status === "pending" && (
                <div className="flex gap-2">
                  <Button variant="accent" size="sm" onClick={() => act(app, "approve")} disabled={!!busy}>
                    <Check size={15} /> Approve
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => act(app, "reject")} disabled={!!busy} className="hover:text-destructive">
                    <X size={15} /> Reject
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
