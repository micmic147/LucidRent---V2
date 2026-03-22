import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { statusFillColors } from "@/lib/constants";

interface Props {
  data: { status: string; count: number }[];
}

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-md text-sm" dir="rtl">
      <p className="font-semibold text-foreground">{payload[0].name}</p>
      <p className="text-muted-foreground">{payload[0].value} נכסים</p>
    </div>
  );
};

const StatusDonut = ({ data }: Props) => {
  if (!data.length) return null;

  return (
    <div style={{ height: 200 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={78}
            paddingAngle={3}
            dataKey="count"
            nameKey="status"
          >
            {data.map((entry) => (
              <Cell
                key={entry.status}
                fill={statusFillColors[entry.status] ?? "#94a3b8"}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StatusDonut;
