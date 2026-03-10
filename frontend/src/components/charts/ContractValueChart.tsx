import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell } from "recharts";
import { CHART_COLORS, CHART_MARGIN } from "./ChartTheme";

interface ClientSummary {
  client: string;
  slug: string;
  contract: string;
  health: string;
}

interface Props {
  clients: ClientSummary[];
}

const HEALTH_COLOR: Record<string, string> = {
  green: CHART_COLORS.green,
  amber: CHART_COLORS.amber,
  red: CHART_COLORS.red,
};

/** Parse contract string like "$150k", "$85k", "Scoping" → numeric value in thousands */
function parseContract(raw: string): number {
  const cleaned = raw.replace(/[£$,]/g, "");
  const match = cleaned.match(/^(\d+(?:\.\d+)?)\s*k?$/i);
  if (!match) return 0;
  const num = parseFloat(match[1]);
  // If the original had "k", value is already in thousands — return as-is
  return cleaned.toLowerCase().endsWith("k") ? num : num / 1000;
}

/** Horizontal bar chart showing contract value per client */
export function ContractValueChart({ clients }: Props) {
  const data = clients
    .map((c) => ({
      name: c.client,
      value: parseContract(c.contract),
      health: c.health,
    }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value);

  if (data.length === 0) return null;

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3">
        Contract Value ($k)
      </h3>
      <div className="h-[160px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ ...CHART_MARGIN, left: 80, right: 20 }}
          >
            <XAxis
              type="number"
              tick={{ fontSize: 10, fill: CHART_COLORS.text }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `$${v}k`}
            />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fontSize: 11, fill: CHART_COLORS.text }}
              axisLine={false}
              tickLine={false}
              width={75}
            />
            <Tooltip
              contentStyle={{
                background: CHART_COLORS.bg,
                border: "1px solid hsl(215,20%,25%)",
                borderRadius: 6,
                fontSize: 11,
              }}
              itemStyle={{ color: CHART_COLORS.text }}
              formatter={(v: number) => [`$${v}k`, "Contract"]}
            />
            <Bar dataKey="value" radius={[0, 4, 4, 0]} isAnimationActive={false}>
              {data.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={HEALTH_COLOR[entry.health] || CHART_COLORS.primary}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
