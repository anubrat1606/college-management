import { CalendarDays } from "lucide-react";
import { useFetch } from "../../lib/useFetch.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import TimetableGrid from "../../components/TimetableGrid.jsx";
import { Skeleton } from "../../components/ui/index.jsx";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export default function Timetable() {
  const { data, loading } = useFetch("/timetable");

  return (
    <div>
      <PageHeader title="My Timetable" subtitle="The classes you teach this week." />
      {loading ? (
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">{DAYS.map((d) => <Skeleton key={d} className="h-48" />)}</div>
      ) : (
        <TimetableGrid slots={data} />
      )}
    </div>
  );
}
