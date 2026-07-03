import { useState } from "react";
import { BookOpen, BookMarked, Search, RotateCcw, Loader2 } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { Card, SectionTitle, Skeleton, EmptyState, Badge, Button, useToast } from "../../components/ui/index.jsx";

export default function Library() {
  const { data: books, loading, refetch } = useFetch("/books");
  const { data: loans, loading: loansLoading, refetch: refetchLoans } = useFetch("/me/loans");
  const { push } = useToast();
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(null);

  const activeLoans = (loans || []).filter((l) => l.status === "issued");
  const heldIds = new Set(activeLoans.map((l) => l.bookId));

  const filtered = (books || []).filter((b) =>
    !query.trim() || [b.title, b.author, b.category].some((v) => (v || "").toLowerCase().includes(query.toLowerCase()))
  );

  const borrow = async (b) => {
    setBusy(b.id);
    try {
      await api.post(`/books/${b.id}/issue`);
      push(`Borrowed “${b.title}”`);
      refetch();
      refetchLoans();
    } catch (e) {
      push(e.response?.data?.error || "Failed", "destructive");
    } finally {
      setBusy(null);
    }
  };

  const returnBook = async (l) => {
    setBusy(l.id);
    try {
      await api.post(`/loans/${l.id}/return`);
      push(`Returned “${l.title}”`);
      refetch();
      refetchLoans();
    } catch (e) {
      push(e.response?.data?.error || "Failed", "destructive");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div>
      <PageHeader title="Library" subtitle="Browse the catalog and manage your borrowed books." />

      {/* My borrowed books */}
      <SectionTitle title="My Books" subtitle={`${activeLoans.length} currently borrowed`} />
      {loansLoading ? (
        <Skeleton className="h-20" />
      ) : !activeLoans.length ? (
        <Card className="mb-8"><EmptyState title="No borrowed books" hint="Borrow one from the catalog below." icon={BookMarked} /></Card>
      ) : (
        <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {activeLoans.map((l) => (
            <Card key={l.id} className="flex items-center gap-3 animate-fade-up">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent"><BookMarked size={18} /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{l.title}</p>
                <p className="text-xs text-muted-fg tabular">Due {l.dueAt}</p>
              </div>
              <Button size="sm" variant="outline" onClick={() => returnBook(l)} disabled={busy === l.id}>
                {busy === l.id ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />} Return
              </Button>
            </Card>
          ))}
        </div>
      )}

      {/* Catalog */}
      <SectionTitle title="Catalog" subtitle="Search and borrow available titles." />
      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-fg" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, author, category…"
          className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm focus-ring" />
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-36" />)}</div>
      ) : !filtered.length ? (
        <Card><EmptyState title="No books found" icon={BookOpen} /></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((b) => {
            const held = heldIds.has(b.id);
            const out = b.availableCopies < 1;
            return (
              <Card key={b.id} className="flex flex-col gap-3 animate-fade-up">
                <div className="flex items-start justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary"><BookOpen size={18} /></span>
                  <Badge tone={out ? "destructive" : "accent"}>{b.availableCopies}/{b.totalCopies} available</Badge>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold leading-tight">{b.title}</h3>
                  <p className="text-xs text-muted-fg">{b.author}</p>
                  <Badge>{b.category}</Badge>
                </div>
                <Button size="sm" onClick={() => borrow(b)} disabled={held || out || busy === b.id}>
                  {busy === b.id ? <Loader2 size={14} className="animate-spin" /> : <BookMarked size={14} />}
                  {held ? "Borrowed" : out ? "Unavailable" : "Borrow"}
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
