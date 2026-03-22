import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface BarEntry {
  id: string;
  title: string;
  score: number;
}

interface Props {
  data: BarEntry[];
  onBarClick: (id: string) => void;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-md text-sm" dir="rtl">
      <p className="font-semibold text-foreground truncate max-w-[160px]">{payload[0].payload.title}</p>
      <p className="text-muted-foreground">ציון: <span className="font-bold text-foreground">{Math.round(payload[0].value)}</span></p>
    </div>
  );
};

const scoreColor = (score: number) =>
  score >= 70 ? "#16a34a" : score >= 50 ? "#ca8a04" : "#dc2626";

const TopPropertiesBar = ({ data, onBarClick }: Props) => {
  if (!data.length) return null;

  const chartHeight = Math.max(160, data.length * 48);

  return (
    <div style={{ height: chartHeight }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 12, left: 4, bottom: 4 }}
          barSize={20}
        >
          <XAxis
            type="number"
            domain={[0, 100]}
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="title"
            orientation="right"
            width={110}
            tick={{ fontSize: 11, fill: "#64748b" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val: string) => val.length > 12 ? val.slice(0, 12) + "…" : val}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0,0,0,0.04)" }} />
          <Bar
            dataKey="score"
            radius={[4, 4, 4, 4]}
            onClick={(d) => onBarClick(d.id)}
            cursor="pointer"
          >
            {data.map((entry) => (
              <Cell key={entry.id} fill={scoreColor(entry.score)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TopPropertiesBar;
