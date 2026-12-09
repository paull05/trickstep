import { useEffect, useState } from "react";
import { fetchPublicRunSummary } from "@/api/sessionsApi";
import { LEVELS } from "@/game/levels";
import { SKINS } from "@/game/skins";
import { formatTime } from "@/game/format";
import SectionHeading from "./SectionHeading";

const number = "font-display text-2xl font-extrabold tabular-nums leading-none text-[#3a2a24] sm:text-3xl";
const label = "mt-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8a7264]";

export default function LiveStats() {
  const [live, setLive] = useState(null);

  // Real numbers from the run log — a guest may not be allowed to read it, so a
  // failed read simply leaves the dashes in place.
  useEffect(() => {
    let alive = true;
    fetchPublicRunSummary()
      .then((summary) => {
        if (alive) setLive({ runs: summary.runs, fastest: summary.fastest });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const cells = [
    { value: live?.runs ?? "—", label: "Runs logged" },
    { value: live?.fastest ? formatTime(live.fastest) : "—", label: "Fastest clear" },
    { value: LEVELS.length, label: "Stages" },
    { value: SKINS.length, label: "Skins" },
  ];

  return (
    <section className="mt-14 border-t border-[#dcc6a8] pt-9">
      <SectionHeading eyebrow="Live from the database" title="The record so far" />
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cells.map((cell) => (
          <div
            key={cell.label}
            className="rounded-xl border border-[#dcc6a8] bg-[#fffaf0] px-4 py-4"
          >
            <div className={number}>{cell.value}</div>
            <div className={label}>{cell.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}