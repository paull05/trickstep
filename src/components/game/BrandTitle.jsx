import { cn } from "@/lib/utils";

// The wordmark, letter by letter: each glyph pops in with an overshoot and then
// rides a slow wave, a warm glow breathes behind it, and a light sheen sweeps
// across every few seconds. Purely decorative — the text stays readable.
const WORDS = [
  { text: "Trick", gradient: "from-[#f2836d] via-[#e85d4c] to-[#d9483a]" },
  { text: "step", gradient: "from-[#6ecb8b] via-[#4fa9c9] to-[#3f86bb]" },
];

export default function BrandTitle({ className }) {
  let index = 0;

  return (
    <span className={cn("relative inline-block animate-brand-glow", className)}>
      <span className="relative z-10 flex items-baseline justify-center">
        {WORDS.map((word) => (
          <span key={word.text} className="flex">
            {word.text.split("").map((char) => {
              const letter = index++;
              return (
                <span
                  key={`${char}-${letter}`}
                  className="inline-block animate-brand-bob"
                  style={{ animationDelay: `${letter * 130}ms` }}
                >
                  <span
                    className={cn(
                      "inline-block animate-brand-pop bg-gradient-to-b bg-clip-text text-transparent [-webkit-text-stroke:3px_rgba(255,250,240,0.95)]",
                      word.gradient
                    )}
                    style={{ animationDelay: `${letter * 70}ms` }}
                  >
                    {char}
                  </span>
                </span>
              );
            })}
          </span>
        ))}
      </span>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-2 -left-1/3 z-20 w-1/3 -skew-x-12 animate-brand-sheen bg-gradient-to-r from-transparent via-[#fffaf0]/60 to-transparent blur-[3px]"
      />
    </span>
  );
}
