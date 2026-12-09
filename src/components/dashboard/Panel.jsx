import { cn } from "@/lib/utils";

export default function Panel({
  title,
  hint,
  icon: Icon,
  action,
  className,
  bodyClassName,
  children,
}) {
  return (
    <section
      className={cn(
        "flex flex-col overflow-hidden rounded-xl border border-[#e6d4ba] bg-[#fdf3e3]",
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#e6d4ba] bg-[#fdf3e3] px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-2">
          {Icon ? <Icon className="size-4 shrink-0 text-[#7d6656]" /> : null}
          <h2 className="truncate font-display text-base font-semibold text-[#3a2a24]">
            {title}
          </h2>
        </div>
        {action ||
          (hint ? (
            <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7d6656]">
              {hint}
            </span>
          ) : null)}
      </div>
      <div className={cn("flex-1", bodyClassName)}>{children}</div>
    </section>
  );
}