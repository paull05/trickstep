import { useEffect, useRef, useState } from "react";

const FRAMES = {
  idle: [1, 2, 3, 4].map((i) => `/sprites/pip-hd/idle-${i}.png`),
  run: [1, 2, 3, 4].map((i) => `/sprites/pip-hd/run-${i}.png`),
  jump: [1, 2, 3, 4].map((i) => `/sprites/pip-hd/jump-${i}.png`),
};

const FPS = { idle: 5, run: 12, jump: 9 };
const JUMP_TIME = 0.78;
const JUMP_HEIGHT = 42;

export default function PlayerShowcase() {
  const stageRef = useRef(null);
  const moverRef = useRef(null);
  const rigRef = useRef(null);
  const shadowRef = useRef(null);
  const [pose, setPose] = useState({ anim: "idle", frame: 0 });

  useEffect(() => {
    Object.values(FRAMES)
      .flat()
      .forEach((src) => {
        const img = new Image();
        img.src = src;
      });
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const mover = moverRef.current;
    const rig = rigRef.current;
    const shadow = shadowRef.current;
    if (!stage || !mover || !rig) return;

    let span = 0;
    const measure = () => {
      span = Math.max(0, stage.clientWidth - rig.clientWidth);
    };
    measure();
    window.addEventListener("resize", measure);

    let pos = 0.08;
    let dir = 1;
    let moving = true;
    let wait = 0;
    let anim = "idle";
    let frame = 0;
    let frameT = 0;
    let jumpT = -1;
    let last = performance.now();
    let raf = 0;

    const setAnim = (next) => {
      if (next !== anim) {
        anim = next;
        frame = 0;
        frameT = 0;
      }
    };

    const advanceFrame = (dt) => {
      frameT += dt;
      const step = 1 / FPS[anim];
      if (frameT >= step) {
        frameT = frameT % step;
        frame = (frame + 1) % 4;
      }
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (jumpT >= 0) {
        jumpT += dt;
        if (jumpT >= JUMP_TIME) jumpT = -1;
      }

      if (jumpT >= 0) {
        setAnim("jump");
        advanceFrame(dt);
        pos += dir * 0.24 * dt;
        if (pos <= 0 || pos >= 1) {
          pos = Math.min(1, Math.max(0, pos));
          dir *= -1;
        }
      } else if (moving) {
        setAnim("run");
        advanceFrame(dt);
        pos += dir * 0.24 * dt;
        if (pos <= 0 || pos >= 1) {
          pos = Math.min(1, Math.max(0, pos));
          dir *= -1;
          moving = false;
          wait = 0.6 + Math.random() * 0.9;
        } else if (Math.random() < dt * 0.3) {
          jumpT = 0;
        }
      } else {
        setAnim("idle");
        advanceFrame(dt);
        wait -= dt;
        if (wait <= 0) moving = true;
      }

      const lift = jumpT >= 0 ? Math.sin((jumpT / JUMP_TIME) * Math.PI) * JUMP_HEIGHT : 0;
      const x = pos * span;
      mover.style.transform = `translate3d(${x}px, ${-lift}px, 0)`;
      rig.style.transform = `scaleX(${dir})`;
      if (shadow) {
        shadow.style.transform = `translate3d(${x}px, 0, 0) scale(${1 - (lift / JUMP_HEIGHT) * 0.25})`;
      }

      setPose((p) => (p.anim === anim && p.frame === frame ? p : { anim, frame }));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div ref={stageRef} className="relative h-60 w-full max-w-lg select-none sm:h-72">
      <div className="pointer-events-none absolute bottom-0 left-1/2 size-[17rem] -translate-x-1/2 rounded-full bg-[#e85d4c]/20 blur-[70px] sm:size-[22rem]" />
      <div className="pointer-events-none absolute bottom-4 left-1/2 size-40 -translate-x-1/2 rounded-full border border-[#e85d4c]/20 sm:size-48" />
      <div className="pointer-events-none absolute inset-x-4 bottom-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />

      <div
        ref={shadowRef}
        className="pointer-events-none absolute bottom-0 left-5 h-3.5 w-24 rounded-[100%] bg-black/70 blur-[6px] sm:w-28"
      />

      <div ref={moverRef} className="absolute bottom-0 left-0 will-change-transform">
        <div
          ref={rigRef}
          className="relative aspect-[86/114] h-40 origin-bottom drop-shadow-[0_16px_34px_rgba(255,114,72,0.22)] sm:h-52"
        >
          <img
            src={FRAMES[pose.anim][pose.frame]}
            alt="Pip, the tiny runner"
            draggable={false}
            className="h-full w-full object-contain"
          />
        </div>
      </div>
    </div>
  );
}