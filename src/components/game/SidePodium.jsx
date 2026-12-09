import MenuPodium from "./MenuPodium";
import { cn } from "@/lib/utils";

// The global top three sit in a short rail right under the player's profile.
// Its width comes from the top bar row it lives in, so its edges line up with
// the profile on the left and the diamond pill on the right.
export default function SidePodium({ className }) {
  return (
    <div
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-2xl border border-[#a3764f] bg-[#fffaf0]/95 px-2.5 pb-2 pt-2 shadow-[0_26px_60px_-30px_rgba(80,50,30,0.5)]",
        className
      )}
    >
      <MenuPodium overlay={false} stretch />
    </div>
  );
}