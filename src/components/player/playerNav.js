import {
  Activity as ActivityIcon,
  BookOpen,
  Database,
  DatabaseBackup,
  History,
  LayoutDashboard,
  Mail,
  Play,
  Settings,
  ShieldCheck,
  Store,
  Trophy,
} from "lucide-react";

export const PLAYER_NAV = [
  { to: "/play", label: "Play", short: "Play", icon: Play },
  { to: "/shop", label: "Skin shop", short: "Shop", icon: Store },
  { to: "/leaderboard", label: "Leaderboard", short: "Ranks", icon: Trophy },
  { to: "/dashboard", label: "Dashboard", short: "Stats", icon: LayoutDashboard },
  { to: "/activity", label: "Run log", short: "Runs", icon: ActivityIcon },
  { to: "/messages", label: "Messages", short: "Inbox", icon: Mail, badge: true },
  { to: "/project", label: "Project docs", short: "Docs", icon: BookOpen },
  { to: "/settings", label: "Settings", short: "Settings", icon: Settings },
  { to: "/admin", label: "Admin stats", short: "Admin", icon: ShieldCheck, adminOnly: true },
  { to: "/admin/activity", label: "Activity log", short: "Log", icon: History, adminOnly: true },
  { to: "/admin/database", label: "MySQL DB", short: "MySQL", icon: Database, adminOnly: true },
  { to: "/admin/backup", label: "Backups", short: "Backup", icon: DatabaseBackup, adminOnly: true },
];
