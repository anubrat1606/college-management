import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const AXIS = { fontSize: 12, fill: "rgb(var(--muted-fg))" };
const GRID = "rgb(var(--border))";
const PALETTE = ["#CCFF00", "#2EE394", "#2E5BFF", "#F45CC9", "#F5A524", "#22D3EE", "#B6FF3C"];

function TipBox({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-card-hover">
      <p className="mb-1 font-semibold">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="tabular" style={{ color: p.color || p.fill }}>
          {p.name}: <span className="font-semibold">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

export function BarCard({ data, keys, colors }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey="name" tick={AXIS} tickLine={false} axisLine={{ stroke: GRID }} />
        <YAxis tick={AXIS} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip content={<TipBox />} cursor={{ fill: "rgb(var(--muted) / 0.6)" }} />
        {keys.map((k, i) => (
          <Bar key={k} dataKey={k} radius={[6, 6, 0, 0]} fill={(colors || PALETTE)[i]} maxBarSize={44} isAnimationActive={false} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function LineCard({ data, dataKey = "percentage", name = "Attendance %" }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
        <XAxis dataKey="name" tick={AXIS} tickLine={false} axisLine={{ stroke: GRID }} />
        <YAxis tick={AXIS} tickLine={false} axisLine={false} domain={[0, 100]} />
        <Tooltip content={<TipBox />} />
        <Line type="monotone" dataKey={dataKey} name={name} stroke="#CCFF00" strokeWidth={2.5} dot={{ r: 3, fill: "#CCFF00" }} activeDot={{ r: 5 }} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function DonutCard({ data, dataKey = "students", nameKey = "name" }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Tooltip content={<TipBox />} />
        <Pie data={data} dataKey={dataKey} nameKey={nameKey} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} strokeWidth={0} isAnimationActive={false}>
          {data.map((_, i) => (
            <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  );
}

export function Legend({ data, nameKey = "name", valueKey = "students" }) {
  return (
    <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
      {data.map((d, i) => (
        <li key={i} className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />
          <span className="text-muted-fg">{d[nameKey]}</span>
          <span className="ml-auto tabular font-medium">{d[valueKey]}</span>
        </li>
      ))}
    </ul>
  );
}
