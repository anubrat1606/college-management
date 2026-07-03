import { useState } from "react";
import { BookOpen, Plus, Pencil, Trash2, BookMarked } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import KpiCard from "../../components/ui/KpiCard.jsx";
import { Card, SectionTitle, DataTable, Modal, Field, Button, Badge, Skeleton, useToast } from "../../components/ui/index.jsx";

const empty = { title: "", author: "", category: "General", isbn: "", totalCopies: 3 };

export default function Library() {
  const { data: books, loading, refetch } = useFetch("/books");
  const { data: loans, loading: loansLoading } = useFetch("/loans");
  const { push } = useToast();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      if (modal.mode === "create") { await api.post("/books", form); push("Book added"); }
      else { await api.put(`/books/${modal.book.id}`, form); push("Book updated"); }
      setModal(null); refetch();
    } catch (e) { push(e.response?.data?.error || "Failed", "destructive"); }
    finally { setSaving(false); }
  };

  const remove = async (b) => {
    if (!confirm(`Remove “${b.title}” from the catalog?`)) return;
    try { await api.delete(`/books/${b.id}`); push("Book removed"); refetch(); }
    catch (e) { push(e.response?.data?.error || "Failed", "destructive"); }
  };

  const bookCols = [
    { key: "title", header: "Title", sortable: true, sortValue: (r) => r.title, render: (r) => (
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><BookOpen size={16} /></span>
        <div><p className="font-medium">{r.title}</p><p className="text-xs text-muted-fg">{r.author}</p></div>
      </div>
    )},
    { key: "category", header: "Category", render: (r) => <Badge>{r.category}</Badge> },
    { key: "availableCopies", header: "Available", align: "right", mono: true, sortable: true, render: (r) => `${r.availableCopies}/${r.totalCopies}` },
    { key: "actions", header: "", align: "right", render: (r) => (
      <div className="flex justify-end gap-1">
        <Button size="icon" variant="ghost" onClick={() => { setForm({ title: r.title, author: r.author, category: r.category, isbn: r.isbn, totalCopies: r.totalCopies }); setModal({ mode: "edit", book: r }); }} aria-label="Edit"><Pencil size={16} /></Button>
        <Button size="icon" variant="ghost" onClick={() => remove(r)} aria-label="Delete" className="hover:text-destructive"><Trash2 size={16} /></Button>
      </div>
    )},
  ];

  const loanCols = [
    { key: "studentName", header: "Student", render: (r) => (
      <div><p className="font-medium">{r.studentName}</p><p className="text-xs text-muted-fg tabular">{r.studentRoll}</p></div>
    )},
    { key: "title", header: "Book" },
    { key: "issuedAt", header: "Issued", mono: true },
    { key: "dueAt", header: "Due", mono: true },
    { key: "status", header: "Status", align: "right", render: (r) => <Badge tone={r.status === "issued" ? "primary" : "accent"}>{r.status}</Badge> },
  ];

  const issued = (loans || []).filter((l) => l.status === "issued").length;

  return (
    <div>
      <PageHeader title="Library" subtitle="Manage the catalog and track issued books."
        action={<Button onClick={() => { setForm(empty); setModal({ mode: "create" }); }}><Plus size={16} /> Add Book</Button>} />

      <div className="mb-6 grid grid-cols-3 gap-4">
        <KpiCard label="Titles" value={books?.length || 0} icon="book" />
        <KpiCard label="Issued" value={issued} icon="graduation" delay={60} />
        <KpiCard label="Total Loans" value={loans?.length || 0} icon="layers" delay={120} />
      </div>

      <SectionTitle title="Catalog" />
      <Card className="mb-8 p-0 overflow-hidden">
        {loading ? <div className="space-y-2 p-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
          : <DataTable columns={bookCols} rows={books} searchable pageSize={8} searchPlaceholder="Search title, author, category…" empty={{ title: "No books", icon: BookOpen }} />}
      </Card>

      <SectionTitle title="Issued Books" subtitle="Current and past loans in your college." />
      <Card className="p-0 overflow-hidden">
        {loansLoading ? <div className="space-y-2 p-5">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
          : <DataTable columns={loanCols} rows={loans} searchable pageSize={8} searchPlaceholder="Search student, book…" empty={{ title: "No loans yet", icon: BookMarked }} />}
      </Card>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.mode === "create" ? "Add Book" : "Edit Book"}
        footer={<><Button variant="outline" onClick={() => setModal(null)}>Cancel</Button>
          <Button onClick={save} disabled={saving || !form.title}>{saving ? "Saving…" : "Save"}</Button></>}>
        <div className="space-y-4">
          <Field label="Title" id="btitle" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Book title" />
          <Field label="Author" id="bauthor" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} placeholder="Author name" />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Category" id="bcat" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <Field label="Total copies" id="bcopies" type="number" min="1" value={form.totalCopies} onChange={(e) => setForm({ ...form, totalCopies: e.target.value })} />
          </div>
          <Field label="ISBN (optional)" id="bisbn" value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} />
        </div>
      </Modal>
    </div>
  );
}
