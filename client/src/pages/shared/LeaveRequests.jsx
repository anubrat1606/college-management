import { useState } from "react";
import { CalendarDays, Check, X, Inbox, User } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import KpiCard from "../../components/ui/KpiCard.jsx";
import { Card, Skeleton, EmptyState, Badge, Button, useToast } from "../../components/ui/index.jsx";
import { initials, roleLabel } from "../../lib/format.js";

const statusTone = { pending: "primary", approved: "accent", rejected: "destructive" };

export default function LeaveRequests() {
  const { data, loading, refetch } = useFetch("/leave");
  const { push } = useToast();
  const [busy, setBusy] = useState(null);

  const decide = async (lr, decision) => {
    setBusy(lr.id + decision);
    try {
      await api.post(`/leave/${lr.id}/decide`, { decision });
      push(`Leave ${decision === "approve" ? "approved" : "rejected"}`);
      refetch();
    } catch (e) {
      push(e.response?.data?.error || "Failed", "destructive");
    } finally {
      setBusy(null);
    }
  };

  const pending = (data || []).filter((l) => l.status === "pending");

  return (
    <div>
      <PageHeader title="Leave Requests" subtitle="Review time-off requests from your department." />

      <div className="mb-6 grid grid-cols-3 gap-4">
        <KpiCard label="Pending" value={pending.length} icon="award" />
        <KpiCard label="Approved" value={(data || []).filter((l) => l.status === "approved").length} icon="check" delay={60} />
        <KpiCard label="Total" value={data?.length || 0} icon="users" delay={120} />
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : !data?.length ? (
        <Card><EmptyState title="No leave requests" hint="Requests from your department will appear here." icon={Inbox} /></Card>
      ) : (
        <div className="space-y-3">
          {data.map((l) => (
            <Card key={l.id} className="flex flex-wrap items-center gap-4 animate-fade-up">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-secondary/15 text-secondary text-sm font-semibold">{initials(l.userName)}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold">{l.userName}</h3>
                  <Badge>{roleLabel[l.role] || l.role}</Badge>
                  <Badge tone={statusTone[l.status]}>{l.status}</Badge>
                </div>
                <p className="text-sm text-muted-fg tabular">{l.fromDate} → {l.toDate}</p>
                {l.reason && <p className="text-xs text-muted-fg">{l.reason}</p>}
              </div>
              {l.status === "pending" && (
                <div className="flex gap-2">
                  <Button variant="accent" size="sm" onClick={() => decide(l, "approve")} disabled={!!busy}>
                    <Check size={15} /> Approve
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => decide(l, "reject")} disabled={!!busy} className="hover:text-destructive">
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
