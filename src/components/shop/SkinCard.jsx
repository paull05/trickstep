import {
  Check,
  Coins,
  Crown,
  Flame,
  Gem,
  Leaf,
  Loader2,
  Moon,
  Snowflake,
  Sparkles,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { skinEmblem } from "@/game/skins";
import { skinFxFor } from "@/game/skinFx";
import SkinPreview from "./SkinPreview";

const baseButton =
  "flex h-10 w-full items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition-colors disabled:cursor-not-allowed";

const EMBLEMS = {
  bolt: Zap,
  flame: Flame,
  leaf: Leaf,
  snow: Snowflake,
  spark: Sparkles,
  moon: Moon,
  sun: Crown,
};

export default function SkinCard({
  skin,
  owned,
  administered,
  equipped,
  coins,
  dias,
  busy,
  onBuy,
  onEquip,
}) {
  const isDias = skin.currency === "dias";
  const Icon = isDias ? Gem : Coins;
  const balance = isDias ? dias : coins;
  const affordable = balance >= skin.price;
  const tone = isDias ? "text-[#3f86bb]" : "text-[#c98a1e]";
  const Emblem = EMBLEMS[skinEmblem(skin)] || Zap;
  const fx = skinFxFor(skin.id);

  return (
    <div
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border bg-[#fdf3e3] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_32px_-18px_rgba(80,50,30,0.5)]",
        equipped ? "border-[#3f9e6c]/70 ring-2 ring-[#3f9e6c]/20" : "border-[#dcc6a8]"
      )}
    >
      <div className="relative flex h-36 items-center justify-center overflow-hidden border-b border-[#3a2a24]/10 bg-[#fdf3e3]">
        <div
          className="pointer-events-none absolute inset-x-6 bottom-4 h-14 rounded-[50%] opacity-45 blur-md transition-opacity duration-200 group-hover:opacity-75"
          style={{
            background: `radial-gradient(ellipse at center, ${skin.accent}66, transparent 72%)`,
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `radial-gradient(${skin.accent} 1px, transparent 1px)`,
            backgroundSize: "10px 10px",
          }}
        />
        <SkinPreview
          skin={skin}
          className="relative h-28 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
        />

        {equipped ? (
          <span className="absolute left-2 top-2 flex items-center gap-1 rounded-lg border border-[#3f9e6c]/40 bg-[#3f9e6c]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#3f9e6c]">
            <Check className="size-3" /> Equipped
          </span>
        ) : null}

        <span
          className="absolute right-2 top-2 grid size-7 place-items-center rounded-lg border"
          style={{
            borderColor: `${skin.accent}55`,
            background: `${skin.accent}1f`,
            color: skin.accent,
          }}
        >
          <Emblem className="size-3.5" />
        </span>

        {skin.tag ? (
          <span
            className="absolute bottom-2 left-2 rounded-lg border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em]"
            style={{
              borderColor: `${skin.accent}44`,
              background: `${skin.accent}14`,
              color: skin.accent,
            }}
          >
            {skin.tag}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-base font-bold text-[#3a2a24]">{skin.name}</h3>
          {administered ? (
            <span className="flex items-center gap-1 rounded-md border border-[#e85d4c]/30 bg-[#e85d4c]/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#c4493a]">
              <Crown className="size-2.5" /> Admin
            </span>
          ) : owned ? (
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8a7264]">
              Owned
            </span>
          ) : (
            <span
              className={cn(
                "flex items-center gap-1 font-display text-sm font-bold tabular-nums",
                tone
              )}
            >
              <Icon className="size-3.5" />
              {skin.price}
            </span>
          )}
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-[#8a7264]">{skin.blurb}</p>

        <div className="mt-2 flex items-center gap-1.5">
          <Sparkles className="size-3" style={{ color: skin.accent }} />
          <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#8a7264]">
            {fx.label} effect
          </span>
          <span className="flex items-center gap-0.5">
            {[0, 1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className="size-1 rounded-full"
                style={{
                  background: step <= fx.tier ? skin.accent : `${skin.accent}2e`,
                }}
              />
            ))}
          </span>
        </div>

        <div className="mt-auto pt-4">
          {equipped ? (
            <button type="button" disabled className={cn(baseButton, "bg-[#3a2a24]/[0.04] text-[#8a7264]")}>
              In use
            </button>
          ) : owned ? (
            <button
              type="button"
              onClick={() => onEquip(skin)}
              disabled={busy}
              className={cn(baseButton, "border border-[#3a2a24]/15 bg-[#3a2a24]/[0.05] text-[#4a372f] hover:border-[#3a2a24]/30 hover:bg-[#3a2a24]/[0.09]")}
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : "Equip"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onBuy(skin)}
              disabled={busy || !affordable}
              className={cn(
                baseButton,
                affordable
                  ? isDias
                    ? "bg-gradient-to-b from-[#9fd8ff] to-[#4a9ee0] text-[#1d4a6b] hover:brightness-105"
                    : "bg-gradient-to-b from-[#ffd27a] to-[#f2a63c] text-[#5c3d0a] hover:brightness-105"
                  : "border border-[#3a2a24]/18 bg-[#3a2a24]/[0.03] text-[#8a7264]"
              )}
            >
              {busy ? (
                <Loader2 className="size-4 animate-spin" />
              ) : affordable ? (
                <>
                  <Icon className="size-4" /> Buy for {skin.price}
                </>
              ) : (
                `Need ${Math.max(0, skin.price - balance)} more`
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}