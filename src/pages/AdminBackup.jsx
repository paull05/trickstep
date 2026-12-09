import { useCallback, useEffect, useState } from "react";
import { DatabaseBackup, Download, ShieldCheck } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import {
  createAdminBackup,
  deleteAdminBackup,
  fetchAdminBackups,
  restoreAdminBackup,
} from "@/api/adminApi";
import { usePlayer } from "@/lib/PlayerContext";
import AdminGate from "@/components/admin/AdminGate";
import Panel from "@/components/dashboard/Panel";
import BackupCreate from "@/components/admin/backup/BackupCreate";
import BackupList from "@/components/admin/backup/BackupList";
import LiveExport from "@/components/admin/backup/LiveExport";

export default function AdminBackup() {
  const { refresh, refreshRank } = usePlayer();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    setRecords(await fetchAdminBackups());
  }, []);

  useEffect(() => {
    let alive = true;
    load()
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [load]);

  const run = async (key, action, success) => {
    setBusy(key);
    try {
      await action();
      await load();
      toast({ title: success });
    } catch (error) {
      toast({ title: "Hindi natuloy", description: error.message, variant: "destructive" });
    } finally {
      setBusy("");
    }
  };

  const backups = records.map((backup) => ({
    batch_id: backup.id,
    label: backup.label,
    created_date: backup.createdAt,
    byte_size: backup.byteSize,
    tables: backup.tables || [],
  }));

  return (
    <AdminGate>
      <div className="space-y-4">
        <header>
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9a8271]">
            <ShieldCheck className="size-3.5 text-[#e85d4c]" />
            Admin · recovery
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Backup &amp; restore
          </h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#9a8271]">
            Gumagawa ng MySQL database snapshot, transactional restore, CSV per table, at full
            `.sql` dump na pwedeng i-import sa phpMyAdmin.
          </p>
        </header>

        <Panel title="Gumawa ng bagong backup" icon={DatabaseBackup}>
          <BackupCreate
            busy={busy}
            onCreate={(label) => run("create", () => createAdminBackup(label), "Nagawa ang backup")}
          />
        </Panel>

        <Panel title="I-download ang kasalukuyang data" icon={Download}>
          <LiveExport />
        </Panel>

        <Panel
          title="Mga backup"
          icon={DatabaseBackup}
          hint={loading ? "Loading" : `${backups.length} backups`}
        >
          <BackupList
            backups={backups}
            loading={loading}
            busy={busy}
            onRestore={(id) =>
              run(
                "restore",
                async () => {
                  await restoreAdminBackup(id);
                  await Promise.all([refresh(), refreshRank()]);
                },
                "Naibalik ang data mula sa backup"
              )
            }
            onDelete={(id) =>
              run("delete", () => deleteAdminBackup(id), "Nabura ang backup snapshot")
            }
          />
        </Panel>
      </div>
    </AdminGate>
  );
}
