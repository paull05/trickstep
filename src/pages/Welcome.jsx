import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Flag, LogIn, Sparkles, UserPlus } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { getAuthProviders } from "@/api/authApi";
import PlayerShowcase from "@/components/welcome/PlayerShowcase";
import WelcomeTopBar from "@/components/welcome/WelcomeTopBar";
import LiveStats from "@/components/welcome/LiveStats";
import WelcomeFooter from "@/components/welcome/WelcomeFooter";
import GoogleIcon from "@/components/GoogleIcon";
import { LEVELS } from "@/game/levels";

const facts = [`${LEVELS.length} trap stages`, "Skins & global ranks", "Cloud & MySQL save"];

const primaryButton =
  "flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-[#fffaf0]/80 border-b-[3px] border-b-[#a83126] bg-gradient-to-b from-[#f2836d] to-[#d9483a] font-display text-base font-bold tracking-tight text-[#fff8f2] shadow-[0_12px_24px_-12px_rgba(217,72,58,0.7)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0";

const ghostButton =
  "flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[#dcc6a8] bg-[#f7ecdb] text-sm font-semibold text-[#3a2a24] transition-all duration-200 hover:border-[#e85d4c] hover:bg-[#fdece5]";

const eyebrow =
  "inline-flex items-center gap-2 rounded-full border border-[#e8c9ae] bg-[#fffaf0]/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#c2452f]";

export default function Welcome() {
  const { user, isLoadingAuth } = useAuth();
  const [googleReady, setGoogleReady] = useState(false);
  const firstName = user?.username || user?.full_name?.split(" ")[0];

  useEffect(() => {
    getAuthProviders()
      .then((res) => setGoogleReady(Boolean(res?.google)))
      .catch(() => setGoogleReady(false));
  }, []);

  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-[#efe0c8] text-[#3a2a24]">
      <div className="pointer-events-none absolute -left-40 -top-44 size-[34rem] rounded-full bg-[#e85d4c]/12 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-52 right-0 size-[30rem] rounded-full bg-[#3f9e6c]/10 blur-[120px]" />

      {user ? (
        <div className="absolute inset-x-0 top-0 z-20 flex justify-end px-4 py-4 lg:px-8 lg:py-6">
          <WelcomeTopBar />
        </div>
      ) : null}

      <div className="relative mx-auto flex min-h-dvh w-full max-w-5xl flex-col justify-center px-5 py-10 sm:px-8 lg:py-12">
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_minmax(340px,390px)] lg:gap-12">
          <section className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <span className={eyebrow}>
              <span className="size-1.5 rounded-full bg-[#e85d4c]" />
              Surprise-trap platformer
            </span>

            <h1 className="mt-4 bg-gradient-to-br from-[#d9483a] via-[#e85d4c] to-[#e0922f] bg-clip-text font-display text-6xl font-extrabold leading-[0.88] tracking-tight text-transparent sm:text-7xl lg:text-8xl">
              Trickstep
            </h1>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#7d6656] sm:text-base">
              Pip just wants the ribbon at the end — the floors have other plans. Learn every trap
              and race for rank #1.
            </p>

            <div className="mt-6">
              <PlayerShowcase />
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {facts.map((fact) => (
                <span
                  key={fact}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#e6d4ba] bg-[#fffaf0]/90 px-3 py-1.5 text-xs font-semibold text-[#5c4438] shadow-[0_8px_18px_-14px_rgba(80,50,30,0.45)]"
                >
                  <span className="size-1.5 rounded-full bg-[#e85d4c]/75" />
                  {fact}
                </span>
              ))}
            </div>
          </section>

          <section className="w-full rounded-2xl border border-[#dcc6a8] bg-[#fffaf0]/95 p-6 shadow-[0_24px_60px_-24px_rgba(80,50,30,0.35)] backdrop-blur-sm animate-in fade-in zoom-in-95 duration-300 sm:p-7">
            {user ? (
              <>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#c2452f]">
                  Welcome back
                </p>
                <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight">
                  {firstName ? `Ready, ${firstName}?` : "Ready to run?"}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#7d6656]">
                  Your skins, times, and cleared stages are saved. Pick up right where you left off.
                </p>
                <Link to="/play" className={`mt-6 ${primaryButton}`}>
                  <Flag className="size-4" />
                  Continue to Trickstep
                </Link>
              </>
            ) : (
              <>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#c2452f]">
                  Start your run
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Play & save progress
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#7d6656]">
                  Sign in to unlock skins, save personal bests, and climb the global leaderboard.
                </p>

                <div className="mt-5 flex flex-col gap-2.5">
                  {googleReady ? (
                    <a
                      href="/api/auth/google"
                      className="flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-[#dcc6a8] bg-[#fffaf0] text-sm font-bold text-[#3a2a24] shadow-[0_6px_16px_-12px_rgba(80,50,30,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#e85d4c]/60 hover:bg-[#fdf3e3]"
                    >
                      <GoogleIcon className="size-4" />
                      Continue with Google
                    </a>
                  ) : null}

                  <Link to="/register" className={primaryButton}>
                    <UserPlus className="size-4" />
                    Create account
                  </Link>
                  <Link to="/login" className={ghostButton}>
                    <LogIn className="size-4 text-[#9a8271]" />
                    Sign in with email
                  </Link>
                </div>

                <p className="mt-5 flex items-center gap-1.5 border-t border-[#e6d4ba] pt-4 text-[11px] font-medium text-[#8a7264]">
                  <Sparkles className="size-3.5 text-[#3f9e6c]" />
                  {isLoadingAuth ? "Checking your session…" : "Free to play — instant browser entry."}
                </p>
              </>
            )}
          </section>
        </div>

        <LiveStats />
        <WelcomeFooter guest={!user} />
      </div>
    </div>
  );
}
