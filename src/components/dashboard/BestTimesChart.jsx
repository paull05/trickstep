import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { LEVELS } from "@/game/levels";
import { formatTime } from "@/game/format";

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#3a2a24]/18 bg-[#fdf3e3] px-3 py-2 text-xs shadow-xl">
      <div className="font-semibold text-[#3a2a24]">
        {d.index}. {d.level}
      </div>
      <div className="mt-0.5 tabular-nums text-[#7d6656]">
        Best {formatTime(d.time)} · {d.deaths} deaths
      </div>
    </div>
  );
}

export default function BestTimesChart({ best }) {
  const data = LEVELS.map((lvl, i) => {
    const b = best?.[String(i)];
    return {
      name: String(i + 1),
      index: i + 1,
      level: lvl.name,
      time: b ? Number(b.time) : 0,
      deaths: b ? b.deaths : 0,
      cleared: Boolean(b),
    };
  });

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -18 }} barCategoryGap={6}>
          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#9a8271", fontSize: 11 }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#9a8271", fontSize: 11 }}
            tickFormatter={(v) => `${v}s`}
          />
          <Tooltip cursor={{ fill: "rgba(255,255,255,0.04)" }} content={<ChartTooltip />} />
          <Bar dataKey="time" radius={0}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.cleared ? "#e85d4c" : "#eddfc7"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}