import React from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, Flag } from "lucide-react";

const FACTS = ["20 trap-filled stages", "Best times saved", "Skins & global leaderboard"];

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="auth-shell relative min-h-dvh overflow-hidden bg-background">
      <div className="pointer-events-none absolute -top-40 -left-32 size-[32rem] rounded-full bg-[#e85d4c]/15 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-48 -right-24 size-[28rem] rounded-full bg-[#9a8271]/10 blur-[120px]" />

      <div className="relative mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-5 py-4 sm:px-8">
        <header className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl border border-[#e85d4c]/40 bg-[#e85d4c]/10">
              <Flag className="size-4 text-[#f2836d]" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-foreground">
              Trickstep
            </span>
          </Link>

          <Link
            to="/"
            className="flex items-center gap-1 rounded-lg border border-[#e6d4ba] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-[#f2836d] hover:text-foreground"
          >
            <ChevronLeft className="size-3.5" aria-hidden="true" />
            Back
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center gap-14 py-4 lg:justify-between">
          <section className="hidden max-w-sm lg:block">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#f2836d]">
              <span className="size-1.5 rounded-full bg-[#e85d4c]" />
              Surprise-trap platformer
            </p>
            <h2 className="mt-4 bg-gradient-to-br from-[#d9483a] via-[#e85d4c] to-[#f2a63c] bg-clip-text font-display text-4xl font-extrabold leading-[0.94] tracking-tight text-transparent">
              Learn every lie.
              <br />
              Run it clean.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Pip just wants the ribbon at the end — the floors have other plans. Your account
              remembers which levels you beat and how fast.
            </p>

            <div className="relative mt-6 flex h-36 items-end justify-center">
              <div className="pointer-events-none absolute bottom-2 size-40 rounded-full bg-[#e85d4c]/20 blur-[60px]" />
              <img
                src="/sprites/pip-hd/idle-1.png"
                alt="Pip, the tiny runner"
                draggable={false}
                className="relative h-32 w-auto animate-float drop-shadow-[0_16px_34px_rgba(255,114,72,0.25)]"
              />
              <div className="pointer-events-none absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {FACTS.map((fact) => (
                <span
                  key={fact}
                  className="rounded-lg border border-[#e6d4ba] bg-[#3a2a24]/[0.04] px-3 py-1.5 text-xs font-medium text-[#7d6656]"
                >
                  {fact}
                </span>
              ))}
            </div>
          </section>

          <section className="w-full max-w-[380px] animate-in fade-in zoom-in-95 duration-300">
            <div className="rounded-2xl border border-[#dcc6a8] bg-[#fffaf0]/95 p-6 shadow-[0_24px_60px_-24px_rgba(80,50,30,0.32)] backdrop-blur-xl">
              <div className="mb-3.5 flex items-start gap-2.5">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl border border-[#e85d4c]/30 bg-[#e85d4c]/10">
                  <Icon className="size-4 text-[#f2836d]" aria-hidden="true" />
                </span>
                <div>
                  <h1 className="font-display text-xl font-extrabold leading-tight tracking-tight text-foreground">
                    {title}
                  </h1>
                  {subtitle && (
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
                  )}
                </div>
              </div>

              {children}
            </div>

            {footer && <p className="mt-3 text-center text-xs text-muted-foreground">{footer}</p>}
          </section>
        </main>
      </div>
    </div>
  );
}