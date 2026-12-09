import { useState } from "react";
import { Coins, Gem, ShieldCheck, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlayer } from "@/lib/PlayerContext";
import { SKINS } from "@/game/skins";
import { buySkin, equipSkin, equippedSkinId, grantSkin, ownedSkins } from "@/game/shop";
import SkinCard from "@/components/shop/SkinCard";
import { useToast } from "@/components/ui/use-toast";

const FILTERS = [
  { id: "all", label: "All skins" },
  { id: "owned", label: "Owned" },
  { id: "coins", label: "Coins" },
  { id: "dias", label: "Diamonds" },
];

export default function Shop() {
  const { progress, refresh, loading, user } = usePlayer();
  const { toast } = useToast();
  const [busy, setBusy] = useState("");
  const [filter, setFilter] = useState("all");

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-[#3a2a24]/15 border-t-[#e85d4c]" />
      </div>
    );
  }

  const isAdmin = user?.role === "admin";
  const coins = progress?.coins || 0;
  const dias = progress?.dias || 0;
  // Admins see the whole wardrobe as theirs — every skin is free to try on.
  const owned = isAdmin ? SKINS.map((skin) => skin.id) : ownedSkins(progress);
  const equipped = equippedSkinId(progress);

  const run = async (skin, action, success) => {
    setBusy(skin.id);
    try {
      await action();
      await refresh();
      toast({ title: success, description: `${skin.name} is now equipped.` });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Could not complete that",
        description: error.message,
      });
    } finally {
      setBusy("");
    }
  };

  const handleBuy = (skin) =>
    run(skin, () => buySkin({ skinId: skin.id }), "Skin unlocked");

  const handleEquip = (skin) =>
    run(
      skin,
      () =>
        isAdmin
          ? grantSkin({ skinId: skin.id })
          : equipSkin({ skinId: skin.id }),
      "Skin changed"
    );

  return (
    <div className="flex max-h-[calc(100dvh-9.5rem)] flex-col overflow-hidden rounded-2xl border border-[#e6d4ba] bg-[#fffaf0]">
      <div className="shrink-0 space-y-3 border-b border-[#e6d4ba] bg-[#fdf3e3] px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f2836d]">
              <Sparkles className="size-3.5" /> Skin shop
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight">Dress up your runner</h1>
            <p className="mt-1 text-xs text-[#8a7264]">
              Every level you clear pays coins — the faster and cleaner the run, the more you keep.
            </p>
            {isAdmin ? (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-[#e85d4c]/35 bg-[#e85d4c]/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#c4493a]">
                <ShieldCheck className="size-3" /> Admin — every skin unlocked
              </p>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-[#c98a1e]/30 bg-[#c98a1e]/10 px-4 py-2">
              <Coins className="size-4 text-[#c98a1e]" />
              <span className="font-display text-xl font-bold tabular-nums text-[#c98a1e]">
                {coins.toLocaleString()}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9a8a5f]">
                coins
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-[#3f86bb]/30 bg-[#3f86bb]/10 px-4 py-2">
              <Gem className="size-4 text-[#3f86bb]" />
              <span className="font-display text-xl font-bold tabular-nums text-[#3f86bb]">
                {dias.toLocaleString()}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7c9ab3]">
                dias
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTERS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "rounded-xl border px-3 py-1.5 text-xs font-bold transition",
                  filter === tab.id
                    ? "border-[#e85d4c] bg-[#e85d4c] text-[#fffaf0] shadow-[0_6px_14px_-8px_rgba(217,72,58,0.8)]"
                    : "border-[#dcc6a8] bg-[#fffaf0] text-[#7d6656] hover:border-[#e85d4c]/60 hover:text-[#3a2a24]"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="rounded-lg border border-[#e6d4ba] bg-[#fffaf0] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#7d6656]">
            {owned.length} / {SKINS.length} unlocked
          </span>
        </div>
      </div>

      <div className="game-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {SKINS.filter((skin) => {
            if (filter === "owned") return owned.includes(skin.id);
            if (filter === "coins") return skin.currency !== "dias";
            if (filter === "dias") return skin.currency === "dias";
            return true;
          }).map((skin) => (
            <SkinCard
              key={skin.id}
              skin={skin}
              coins={coins}
              dias={dias}
              owned={owned.includes(skin.id)}
              administered={isAdmin}
              equipped={equipped === skin.id}
              busy={busy === skin.id}
              onBuy={handleBuy}
              onEquip={handleEquip}
            />
          ))}
        </div>
      </div>
    </div>
  );
}