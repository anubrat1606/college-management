import { Building2, Layers, Users, GraduationCap, BookOpen, CheckCircle2, Award, TrendingUp } from "lucide-react";

const ICONS = {
  building: Building2,
  layers: Layers,
  users: Users,
  graduation: GraduationCap,
  book: BookOpen,
  check: CheckCircle2,
  award: Award,
  trend: TrendingUp,
};

export default function KpiCard({ label, value, icon, delay = 0 }) {
  const Icon = ICONS[icon] || TrendingUp;
  return (
    <div
      className="card group p-5 transition-shadow duration-200 hover:shadow-card-hover animate-fade-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-fg">{label}</p>
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-110">
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight tabular">{value}</p>
    </div>
  );
}
