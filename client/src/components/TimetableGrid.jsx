import { Clock, MapPin, Trash2 } from "lucide-react";
import { EmptyState } from "./ui/index.jsx";
import { CalendarDays } from "lucide-react";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

// Weekly grid of slots grouped by day. Pass onDelete to make slots removable (HOD).
export default function TimetableGrid({ slots, onDelete }) {
  if (!slots?.length) return <EmptyState title="No classes scheduled" icon={CalendarDays} />;

  const byDay = DAYS.reduce((acc, d) => {
    acc[d] = slots.filter((s) => s.day === d).sort((a, b) => a.startTime.localeCompare(b.startTime));
    return acc;
  }, {});

  return (
    <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
      {DAYS.map((day) => (
        <div key={day} className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-fg">{day}</h3>
            <span className="text-xs text-muted-fg tabular">({byDay[day].length})</span>
          </div>
          {byDay[day].length ? (
            byDay[day].map((s) => (
              <div key={s.id} className="card group p-3 animate-fade-up">
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary tabular">
                    <Clock size={12} /> {s.startTime}–{s.endTime}
                  </span>
                  {onDelete && (
                    <button
                      onClick={() => onDelete(s)}
                      className="rounded p-1 text-muted-fg opacity-0 transition-opacity hover:text-destructive focus-ring group-hover:opacity-100 cursor-pointer"
                      aria-label="Remove slot"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <h4 className="mt-2 text-sm font-semibold leading-tight">{s.courseTitle}</h4>
                <p className="text-xs text-muted-fg tabular">{s.courseCode}</p>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-fg">
                  {s.room && <span className="inline-flex items-center gap-1"><MapPin size={11} /> {s.room}</span>}
                  {s.facultyName && <span className="truncate">{s.facultyName}</span>}
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-border py-6 text-center text-xs text-muted-fg">No classes</div>
          )}
        </div>
      ))}
    </div>
  );
}
