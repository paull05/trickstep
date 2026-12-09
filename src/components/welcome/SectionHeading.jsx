export default function SectionHeading({ eyebrow, title, copy }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8a7264]">{eyebrow}</p>
      <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#3a2a24] sm:text-3xl">
        {title}
      </h2>
      {copy ? (
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#8a7264]">{copy}</p>
      ) : null}
    </div>
  );
}