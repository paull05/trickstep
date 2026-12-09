import { cn } from "@/lib/utils";

// Every player gets a recognisable look: their own photo when they have one,
// otherwise a colour that is derived from the name so it never changes.
const TONES = [
  ["#ffc0a6", "#d9483a"],
  ["#3f9e6c", "#3fae7c"],
  ["#b3d8f7", "#4a8fd4"],
  ["#ffdca8", "#e0a13c"],
  ["#cfbdff", "#7f6be0"],
  ["#ffb9cf", "#e0648f"],
];

function toneFor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) % 9973;
  return TONES[hash % TONES.length];
}

export default function PlayerAvatar({ name = "Player", url, className }) {
  const clean = (name || "Player").trim() || "Player";
  const initial = clean.slice(0, 1).toUpperCase();
  const [from, to] = toneFor(clean);

  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-full font-display font-bold text-[#4a2b22] ring-1 ring-white/12",
        className || "size-9 text-sm"
      )}
      style={{ backgroundImage: `linear-gradient(145deg, ${from}, ${to})` }}
      title={clean}
    >
      {url ? (
        // A signed private-storage link, so it is shown as-is rather than being
        // rewritten into a resized transform URL (which private files reject).
        <img
          src={url}
          alt={clean}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        initial
      )}
    </span>
  );
}