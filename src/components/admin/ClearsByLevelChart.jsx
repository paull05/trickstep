import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { LEVELS } from "@/game/levels";

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#3a2a24]/18 bg-[#fdf3e3] px-3 py-2 text-xs shadow-xl">
      <div className="font-semibold text-[#3a2a24]">
        {d.index}. {d.level}
      </div>
      <div className="mt-0.5 tabular-nums text-[#7d6656]">
        {d.clears === 1 ? "1 clear" : `${d.clears} clears`} from all players
      </div>
    </div>
  );
}

// How often each stage has been cleared across every player, so the admin can
// see where the campaign actually gets hard.
export default function ClearsByLevelChart({ clears }) {
  const data = LEVELS.map((lvl, i) => ({
    name: String(i + 1),
    index: i + 1,
    level: lvl.name,
    clears: clears?.[i] || 0,
  }));

  return (
    <div className="h-[220px] w-full">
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
            allowDecimals={false}
            tick={{ fill: "#9a8271", fontSize: 11 }}
          />
          <Tooltip cursor={{ fill: "rgba(255,255,255,0.04)" }} content={<ChartTooltip />} />
          <Bar dataKey="clears" radius={[4, 4, 0, 0]}>
            {data.map((d) => (
              <Cell key={d.name} fill={d.clears > 0 ? "#3f9e6c" : "#eddfc7"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}