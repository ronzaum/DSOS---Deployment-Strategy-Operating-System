import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { CHART_COLORS, CHART_MARGIN } from "./ChartTheme";

interface Props {
  className?: string;
}

/** Simulated monthly adoption % per client — demo data only */
const ADOPTION_HISTORY = [
  { month: "Sep", syska: 25, gpd: 10, auld: 5,  fourCreeks: null, sjb: null },
  { month: "Oct", syska: 38, gpd: 22, auld: 12, fourCreeks: null, sjb: null },
  { month: "Nov", syska: 48, gpd: 33, auld: 20, fourCreeks: null, sjb: null },
  { month: "Dec", syska: 55, gpd: 40, auld: 28, fourCreeks: null, sjb: null },
  { month: "Jan", syska: 63, gpd: 48, auld: 35, fourCreeks: null, sjb: null },
  { month: "Feb", syska: 72, gpd: 58, auld: 45, fourCreeks: null, sjb: 0  },
];

const CLIENT_LINES = [
  { key: "syska",      name: "Syska Hennessy", color: CHART_COLORS.green },
  { key: "gpd",        name: "GPD Group",      color: CHART_COLORS.primary },
  { key: "auld",       name: "Auld & White",   color: CHART_COLORS.amber },
  { key: "fourCreeks", name: "Four Creeks",     color: CHART_COLORS.muted },
  { key: "sjb",        name: "SJB",             color: CHART_COLORS.red },
] as const;

/** Line chart showing adoption growth over time for each client */
export function AdoptionGrowthChart({ className }: Props) {
  return (
    <div className={`rounded-lg border border-border bg-card p-4 ${className || ""}`}>
      <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3">
        Adoption Growth (%)
      </h3>
      <div className="h-[160px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={ADOPTION_HISTORY} margin={{ ...CHART_MARGIN, left: 10, right: 10 }}>
            <XAxis
              dataKey="month"
              tick={{ fontSize: 10, fill: CHART_COLORS.text }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: CHART_COLORS.text }}
              axisLine={false}
              tickLine={false}
              domain={[0, 100]}
              tickFormatter={(v: number) => `${v}%`}
            />
            <Tooltip
              contentStyle={{
                background: CHART_COLORS.bg,
                border: "1px solid hsl(215,20%,25%)",
                borderRadius: 6,
                fontSize: 11,
              }}
              itemStyle={{ color: CHART_COLORS.text }}
              formatter={(v: number | null) => (v !== null ? [`${v}%`] : ["—"])}
            />
            <Legend
              iconType="line"
              iconSize={10}
              wrapperStyle={{ fontSize: 10, color: CHART_COLORS.text }}
            />
            {CLIENT_LINES.map((cl) => (
              <Line
                key={cl.key}
                type="monotone"
                dataKey={cl.key}
                name={cl.name}
                stroke={cl.color}
                strokeWidth={2}
                dot={false}
                connectNulls={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
