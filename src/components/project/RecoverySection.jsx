import { Link } from "react-router-dom";
import { AlertTriangle, Code2, DatabaseBackup, HardDriveDownload, LifeBuoy } from "lucide-react";
import Panel from "@/components/dashboard/Panel";

const PLACES = [
  {
    icon: Code2,
    title: "Kung mabura ang game code",
    body: "Naka-save ang source code sa Git / GitHub at offline ZIP copy. I-clone o i-extract lang ang folder, patakbuhin ang npm install, at babalik agad ang buong app at server.",
  },
  {
    icon: DatabaseBackup,
    title: "Kung masira ang database data",
    body: "Gumawa ng snapshot sa Admin → Backups bago mag-demo, tapos pindutin ang Restore para ibalik ang player progress, runs, skins, at messages gamit ang MySQL transaction.",
  },
  {
    icon: HardDriveDownload,
    title: "Kung mawala ang MySQL tables",
    body: "Patakbuhin ang npm run db:migrate para mabuo ulit lahat ng tables, views, at level seeds, tapos i-import ang na-download na .sql dump sa XAMPP phpMyAdmin o MySQL CMD.",
  },
];

export default function RecoverySection() {
  return (
    <Panel
      title="Recovery & backup"
      icon={LifeBuoy}
      hint="Git + MySQL"
      bodyClassName="p-5 space-y-4"
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {PLACES.map(({ icon: Icon, title, body }) => (
          <div key={title} className="border border-[#3a2a24]/8 bg-[#fdf3e3] p-3.5">
            <Icon className="size-4 text-[#e85d4c]" />
            <p className="mt-2 font-display text-[13px] font-bold tracking-tight text-[#3a2a24]">
              {title}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#9a8271]">{body}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-start gap-2.5 border border-[#e85d4c]/25 bg-[#fdece5] px-4 py-3">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[#c24436]" />
        <p className="flex-1 text-[11px] leading-relaxed text-[#8a4a3e]">
          Pinapalitan ng Restore ang kasalukuyang gameplay data ng laman ng napiling snapshot sa loob
          ng MySQL transaction. Laging mag-export ng <span className="font-mono">.sql</span> dump o
          CSV bago mag-test ng malalaking pagbabago.
        </p>
        <Link
          to="/admin/backup"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#3a2a24]/10 bg-[#fffaf0] px-3 text-xs font-semibold text-[#4a372f] transition-colors hover:border-[#e85d4c] hover:text-[#e85d4c]"
        >
          <DatabaseBackup className="size-3.5" />
          Backup page
        </Link>
      </div>
    </Panel>
  );
}
