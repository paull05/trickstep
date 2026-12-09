import { Link } from "react-router-dom";
import { History, LayoutDashboard, Settings } from "lucide-react";
import ProfileMenu from "./ProfileMenu";

const FEATURES = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/activity", label: "Activity log", icon: History },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function WelcomeTopBar() {
  return (
    <div className="flex items-center gap-1 rounded-full border border-[#dcc6a8] bg-[#fffaf0]/90 p-1.5 shadow-[0_18px_44px_-24px_rgba(80,50,30,0.6)] backdrop-blur-xl">
      {FEATURES.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          title={label}
          aria-label={label}
          className="flex items-center gap-2 rounded-full px-2.5 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8a7264] transition-colors hover:bg-[#f7ecdb] hover:text-[#3a2a24]"
        >
          <Icon className="size-4" />
          <span className="hidden md:block">{label}</span>
        </Link>
      ))}

      <span className="mx-1 h-6 w-px bg-[#e6d4ba]" />

      <ProfileMenu />
    </div>
  );
}