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
      className="card group relative overflow-hidden p-5 animate-fade-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* corner tick */}
      <span className="pointer-events-none absolute right-0 top-0 h-6 w-6 border-r border-t border-primary/30" />

      <div className="flex items-center justify-between">
        <p className="eyebrow">{label}</p>
        <span className="grid h-9 w-9 place-items-center rounded-md border border-primary/25 bg-primary/10 text-primary transition-all duration-200 group-hover:shadow-[0_0_18px_-2px_rgb(var(--primary)/0.55)] group-hover:border-primary/50">
          <Icon size={17} />
        </span>
      </div>

      <p className="mt-3 text-3xl font-bold tracking-tight tabular">{value}</p>
      {/* lime underline accent */}
      <span className="mt-3 block h-px w-8 bg-primary transition-all duration-300 group-hover:w-16" />
    </div>
  );
}
