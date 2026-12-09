const TONES = {
  coral: {
    chip: "border-[#e85d4c]/30 bg-[#e85d4c]/10 text-[#f2836d]",
    dot: "bg-[#e85d4c]",
    glow: "bg-[#e85d4c]/10",
  },
  mint: {
    chip: "border-[#3f9e6c]/30 bg-[#3f9e6c]/10 text-[#3f9e6c]",
    dot: "bg-[#3f9e6c]",
    glow: "bg-[#3f9e6c]/10",
  },
  sky: {
    chip: "border-[#3f86bb]/30 bg-[#3f86bb]/10 text-[#9ed4ff]",
    dot: "bg-[#3f86bb]",
    glow: "bg-[#3f86bb]/10",
  },
  amber: {
    chip: "border-[#c98a1e]/30 bg-[#c98a1e]/10 text-[#ffd98a]",
    dot: "bg-[#c98a1e]",
    glow: "bg-[#c98a1e]/10",
  },
};

export default function SubjectCard({ icon: Icon, tone = "coral", kicker, title, body, points = [] }) {
  const palette = TONES[tone] || TONES.coral;

  return (
    <section className="relative overflow-hidden border border-[#3a2a24]/8 bg-[#efe0c8] p-5">
      <div
        className={`pointer-events-none absolute -right-16 -top-16 size-40 rounded-full blur-[60px] ${palette.glow}`}
      />

      <div className="relative">
        <div className="flex items-center gap-2.5">
          <span className={`grid size-9 shrink-0 place-items-center border ${palette.chip}`}>
            <Icon className="size-4" />
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9a8271]">
            {kicker}
          </span>
        </div>

        <h3 className="mt-3 font-display text-lg font-bold leading-snug tracking-tight text-[#3a2a24]">
          {title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#9a8271]">{body}</p>

        <ul className="mt-4 space-y-2.5">
          {points.map((point) => (
            <li key={point} className="flex gap-2.5">
              <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${palette.dot}`} />
              <span className="text-[13px] leading-relaxed text-[#b6c0cf]">{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}