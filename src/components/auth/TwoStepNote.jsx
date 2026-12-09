import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

// The free second step: the 6-digit code emailed when an account is created.
// One shared look, so sign-in and sign-up call it the same thing.
export default function TwoStepNote({ children, className }) {
  return (
    <div
      className={cn(
        "flex items-start gap-2 rounded-xl border border-[#f0b3a4] bg-[#fdede6] px-3 py-2 text-[11px] leading-relaxed text-[#8a4a33]",
        className
      )}
    >
      <ShieldCheck className="mt-px size-3.5 shrink-0 text-[#d9483a]" aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}