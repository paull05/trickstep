import { Outlet, useLocation } from "react-router-dom";
import PlayerSidebar from "./PlayerSidebar";
import PlayerMobileBar from "./PlayerMobileBar";

export default function PlayerShell({ children }) {
  const { pathname } = useLocation();

  return (
    <div className="min-h-dvh bg-[#efe0c8] text-[#3a2a24]">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(255,142,107,0.1),transparent)]" />

      <PlayerSidebar pathname={pathname} />
      <PlayerMobileBar pathname={pathname} />

      <div className="relative lg:pl-[272px]">
        <main className="mx-auto w-full max-w-5xl px-4 pb-12 pt-5 sm:px-8 sm:py-10">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}