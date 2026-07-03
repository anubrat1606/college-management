import { useFetch } from "../../lib/useFetch.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import KpiCard from "../../components/ui/KpiCard.jsx";
import { Card, SectionTitle, Skeleton, DataTable, Badge } from "../../components/ui/index.jsx";
import { BarCard } from "../../components/charts/Charts.jsx";
import ExportButton from "../../components/ui/ExportButton.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const money = (n) => "₹" + Number(n).toLocaleString("en-IN");

export default function Finance() {
  const { user } = useAuth();
  const { data, loading } = useFetch("/finance");
  const { data: invoices, loading: invLoading } = useFetch("/invoices");

  const breakdownLabel = user.role === "university" ? "Revenue by College" : "Revenue by Department";

  const columns = [
    { key: "studentName", header: "Student", render: (r) => (
      <div><p className="font-medium">{r.studentName}</p><p className="text-xs text-muted-fg tabular">{r.studentRoll}</p></div>
    )},
    { key: "title", header: "Invoice" },
    { key: "amount", header: "Amount", align: "right", mono: true, render: (r) => money(r.amount) },
    { key: "dueDate", header: "Due", mono: true },
    { key: "status", header: "Status", align: "right", render: (r) => (
      <Badge tone={r.status === "paid" ? "accent" : "destructive"}>{r.status}</Badge>
    )},
  ];

  return (
    <div>
      <PageHeader title="Finance" subtitle="Fee collection overview and invoices." />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <KpiCard label="Collected" value={money(data.collected)} icon="check" />
            <KpiCard label="Outstanding" value={money(data.pending)} icon="award" delay={60} />
            <KpiCard label="Total Billed" value={money(data.total)} icon="layers" delay={120} />
            <KpiCard label="Paid Invoices" value={`${data.paidCount}/${data.invoiceCount}`} icon="graduation" delay={180} />
          </>
        )}
      </div>

      {!loading && data.breakdown?.length > 0 && (
        <Card className="mb-6">
          <SectionTitle title={breakdownLabel} subtitle="Collected vs outstanding" />
          <BarCard data={data.breakdown} keys={["collected", "pending"]} colors={["#059669", "#DC2626"]} />
        </Card>
      )}

      <SectionTitle
        title="Invoices"
        subtitle="All fee invoices in your scope."
        action={
          <ExportButton
            filename="invoices"
            rows={invoices}
            columns={[
              { header: "Student", value: (r) => r.studentName },
              { header: "Roll No", value: (r) => r.studentRoll },
              { header: "Invoice", value: (r) => r.title },
              { header: "Amount", value: (r) => r.amount },
              { header: "Due Date", value: (r) => r.dueDate },
              { header: "Status", value: (r) => r.status },
            ]}
          />
        }
      />
      <Card className="p-0 overflow-hidden">
        {invLoading ? (
          <div className="space-y-2 p-5">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : (
          <DataTable columns={columns} rows={invoices} searchable pageSize={10} searchPlaceholder="Search by student, roll no, status…" empty={{ title: "No invoices" }} />
        )}
      </Card>
    </div>
  );
}
