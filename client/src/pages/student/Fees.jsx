import { useState } from "react";
import { Wallet, Download, CreditCard, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import KpiCard from "../../components/ui/KpiCard.jsx";
import { Card, Skeleton, EmptyState, Badge, Button, useToast } from "../../components/ui/index.jsx";

const money = (n) => "₹" + Number(n).toLocaleString("en-IN");

export default function Fees() {
  const { data, loading, refetch } = useFetch("/me/invoices");
  const { push } = useToast();
  const [busyId, setBusyId] = useState(null);

  const totalDue = (data || []).filter((i) => i.status !== "paid").reduce((a, i) => a + i.amount, 0);
  const totalPaid = (data || []).filter((i) => i.status === "paid").reduce((a, i) => a + i.amount, 0);

  const pay = async (inv) => {
    setBusyId(inv.id);
    try {
      await api.post(`/invoices/${inv.id}/pay`, { method: "card" });
      push("Payment successful");
      refetch();
    } catch (e) {
      push(e.response?.data?.error || "Payment failed", "destructive");
    } finally {
      setBusyId(null);
    }
  };

  const downloadReceipt = async (inv) => {
    try {
      const res = await api.get(`/payments/${inv.paymentId}/receipt.pdf`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `receipt-${inv.paymentRef || inv.id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      push("Failed to download receipt", "destructive");
    }
  };

  return (
    <div>
      <PageHeader title="Fees & Payments" subtitle="View your invoices, pay online and download receipts." />

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <KpiCard label="Total Paid" value={money(totalPaid)} icon="check" />
        <KpiCard label="Outstanding" value={money(totalDue)} icon="award" delay={60} />
        <KpiCard label="Invoices" value={data?.length || 0} icon="layers" delay={120} />
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : !data?.length ? (
        <Card><EmptyState title="No invoices" icon={Wallet} /></Card>
      ) : (
        <div className="space-y-3">
          {data.map((inv) => {
            const paid = inv.status === "paid";
            return (
              <Card key={inv.id} className="flex flex-wrap items-center gap-4 animate-fade-up">
                <span className={`grid h-11 w-11 place-items-center rounded-xl ${paid ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"}`}>
                  {paid ? <CheckCircle2 size={20} /> : <CreditCard size={20} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{inv.title}</h3>
                    <Badge tone={paid ? "accent" : "destructive"}>{paid ? "Paid" : "Pending"}</Badge>
                  </div>
                  <p className="text-xs text-muted-fg tabular">Due {inv.dueDate}{inv.paymentRef ? ` · ${inv.paymentRef}` : ""}</p>
                </div>
                <p className="tabular text-lg font-bold">{money(inv.amount)}</p>
                {paid ? (
                  <Button variant="outline" size="sm" onClick={() => downloadReceipt(inv)} disabled={!inv.paymentId}>
                    <Download size={15} /> Receipt
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => pay(inv)} disabled={busyId === inv.id}>
                    {busyId === inv.id ? <Loader2 size={15} className="animate-spin" /> : <CreditCard size={15} />}
                    Pay now
                  </Button>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {totalDue > 0 && (
        <p className="mt-4 flex items-center gap-2 text-sm text-muted-fg">
          <AlertCircle size={15} className="text-destructive" /> You have {money(totalDue)} in outstanding fees.
        </p>
      )}
    </div>
  );
}
