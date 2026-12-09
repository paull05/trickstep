import { useState } from "react";
import { Database } from "lucide-react";
import { cn } from "@/lib/utils";
import Panel from "@/components/dashboard/Panel";
import { MYSQL_TABLES } from "@/lib/mysqlSchema";

export default function SqlSchema() {
  const [active, setActive] = useState(MYSQL_TABLES[0].name);
  const table = MYSQL_TABLES.find((item) => item.name === active) ?? MYSQL_TABLES[0];

  return (
    <Panel
      title="MySQL schema"
      icon={Database}
      hint="InnoDB · 3NF"
      bodyClassName="space-y-3 p-4"
    >
      <div className="flex flex-wrap gap-1.5">
        {MYSQL_TABLES.map((item) => (
          <button
            key={item.name}
            type="button"
            onClick={() => setActive(item.name)}
            className={cn(
              "rounded-xl border px-2.5 py-1 font-mono text-[11px] transition-colors",
              item.name === active
                ? "border-[#e85d4c] bg-[#e85d4c]/10 text-[#d9483a]"
                : "border-[#3a2a24]/12 bg-[#f7ecdb] text-[#4a372f] hover:border-[#3a2a24]/25"
            )}
          >
            {item.name}
          </button>
        ))}
      </div>
      <p className="text-[12px] leading-relaxed text-[#7d6656]">{table.note}</p>
      <pre className="game-scroll max-h-72 overflow-auto rounded-xl bg-[#3a2a24] p-4 font-mono text-[11px] leading-relaxed text-[#f7ecdb]">
        {table.sql}
      </pre>
      <p className="text-[11px] leading-relaxed text-[#9a8271]">
        Direktang tumatakbo sa local MySQL / XAMPP MariaDB gamit ang migrations sa{" "}
        <span className="font-mono">server/migrations/</span>, at puwedeng i-export bilang{" "}
        <span className="font-mono">.sql</span> dump sa Admin → Backups.
      </p>
    </Panel>
  );
}
