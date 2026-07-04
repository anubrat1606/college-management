export default function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 animate-fade-up">
      <div className="flex items-stretch gap-3">
        <span className="mt-1 w-[3px] shrink-0 rounded-full bg-primary shadow-[0_0_10px_rgb(var(--primary)/0.6)]" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted-fg">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}
