import { useState } from "react";
import { CalendarDays, Plus, AlertTriangle } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import api from "../../lib/api.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import TimetableGrid from "../../components/TimetableGrid.jsx";
import { Card, Modal, Select, Field, Button, Skeleton, useToast } from "../../components/ui/index.jsx";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const TIMES = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00"];
const emptyForm = { courseId: "", day: "Mon", startTime: "09:00", endTime: "10:00", room: "" };

export default function Timetable() {
  const { data: slots, loading, refetch } = useFetch("/timetable");
  const { data: courses } = useFetch("/courses");
  const { push } = useToast();
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [conflict, setConflict] = useState("");
  const [saving, setSaving] = useState(false);

  const open = () => {
    setForm({ ...emptyForm, courseId: courses?.[0]?.id || "" });
    setConflict("");
    setModal(true);
  };

  const save = async () => {
    setSaving(true);
    setConflict("");
    try {
      await api.post("/timetable/slots", form);
      push("Slot added to timetable");
      setModal(false);
      refetch();
    } catch (e) {
      if (e.response?.status === 409) setConflict(e.response.data.conflict?.message || "Scheduling conflict");
      else push(e.response?.data?.error || "Failed", "destructive");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (slot) => {
    if (!confirm(`Remove ${slot.courseCode} on ${slot.day} ${slot.startTime}?`)) return;
    try {
      await api.delete(`/timetable/slots/${slot.id}`);
      push("Slot removed");
      refetch();
    } catch (e) {
      push(e.response?.data?.error || "Failed", "destructive");
    }
  };

  return (
    <div>
      <PageHeader
        title="Timetable Builder"
        subtitle="Schedule your department's classes — conflicts are caught automatically."
        action={<Button onClick={open} disabled={!courses?.length}><Plus size={16} /> Add Slot</Button>}
      />
      {loading ? (
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">{DAYS.map((d) => <Skeleton key={d} className="h-48" />)}</div>
      ) : (
        <TimetableGrid slots={slots} onDelete={remove} />
      )}

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title="Add Timetable Slot"
        footer={<><Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
          <Button onClick={save} disabled={saving || !form.courseId}>{saving ? "Checking…" : "Add slot"}</Button></>}
      >
        <div className="space-y-4">
          <Select label="Course" id="ttcourse" value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })}>
            {(courses || []).map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
          </Select>
          <div className="grid grid-cols-3 gap-3">
            <Select label="Day" id="ttday" value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}>
              {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
            </Select>
            <Select label="Start" id="ttstart" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })}>
              {TIMES.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
            <Select label="End" id="ttend" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })}>
              {TIMES.map((t) => <option key={t} value={t}>{t}</option>)}
            </Select>
          </div>
          <Field label="Room (optional)" id="ttroom" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} placeholder="e.g. CSE-201" />
          {conflict && (
            <p className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" /> {conflict}
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
}
