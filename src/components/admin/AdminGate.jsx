import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { usePlayer } from "@/lib/PlayerContext";
import Panel from "@/components/dashboard/Panel";

export default function AdminGate({ children }) {
  const { user, loading } = usePlayer();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-[#3a2a24]/15 border-t-[#e85d4c]" />
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <Panel title="Admins only" icon={ShieldCheck} bodyClassName="p-6">
        <p className="text-sm leading-relaxed text-[#7d6656]">
          This page shows every player's stats, so only admin accounts can open it. Ask a workspace
          admin to give your account the admin role if you need access.
        </p>
        <Link
          to="/dashboard"
          className="mt-4 inline-flex h-9 items-center border border-[#3a2a24]/10 bg-[#3a2a24]/[0.03] px-4 text-xs font-semibold text-[#3a2a24] transition-colors hover:border-[#3a2a24]/20 hover:text-[#e85d4c]"
        >
          Back to my dashboard
        </Link>
      </Panel>
    );
  }

  return children;
}