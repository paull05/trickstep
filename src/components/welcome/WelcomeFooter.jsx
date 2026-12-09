import { Link } from "react-router-dom";

const STACK = ["Canvas engine", "React", "Typed database", "Owner-only rows", "Live stats"];

export default function WelcomeFooter({ guest }) {
  return (
    <footer className="mt-14 flex flex-col gap-5 border-t border-[#dcc6a8] pb-6 pt-8 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-display text-sm font-bold tracking-tight text-[#3a2a24]">
          Trickstep — Trap Platformer
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-[#8a7264]">
          Self-hosted React, Canvas 2D, Express API, WebSockets, and MySQL 8.
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {STACK.map((item) => (
            <span
              key={item}
              className="rounded-lg border border-[#e6d4ba] bg-[#fffaf0] px-2 py-1 text-[10px] font-semibold text-[#8a7264]"
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      <Link
        to={guest ? "/register" : "/play"}
        className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-[#f2836d] to-[#d9483a] px-5 font-display text-sm font-bold tracking-tight text-[#fff8f2] shadow-[0_12px_26px_-14px_rgba(217,72,58,0.8)] transition hover:brightness-105 active:scale-[0.99]"
      >
        {guest ? "Create account" : "Play Trickstep"}
      </Link>
    </footer>
  );
}