import { useEffect, useRef } from "react";
import { PREVIEW_SPRITE } from "@/game/skins";
import { SPRITE_PAD_X, SPRITE_PAD_Y } from "@/game/sprites";
import { paintOutfit, spriteBox } from "@/game/outfit";
import {
  paintAura,
  paintGroundFx,
  paintHalo,
  paintOrbit,
  skinFxFor,
} from "@/game/skinFx";

// Signature showroom animation per skin so each hero has its own personality
// (steady breathing, speedster sprint, nimble ninja stride, calm levitation, or
// stealth phase shimmer) instead of every card bouncing in unison.
const SKIN_MOTIONS = {
  pip: { pose: "idle", fps: 3.4, bobY: 0, swayDeg: 0, phase: 0 },
  ember: { pose: "idle", fps: 4.6, bobY: 1.5, bobMs: 1100, swayDeg: 1.5, phase: 0.7 },
  mint: { pose: "idle", fps: 2.8, bobY: 2, bobMs: 1600, swayDeg: 2.2, phase: 1.4 },
  frost: { pose: "idle", fps: 2.6, bobY: 3.5, bobMs: 1800, swayDeg: 1, phase: 2.1 },
  grape: { pose: "jump", frames: [2, 3], fps: 1.8, bobY: 6.5, bobMs: 1500, swayDeg: 2.6, phase: 2.8 },
  shadow: { pose: "idle", fps: 3.2, bobY: 1.5, bobMs: 1700, alphaWave: 0.22, phase: 3.5 },
  gold: { pose: "idle", fps: 2.8, bobY: 5, bobMs: 1650, swayDeg: 1.4, phase: 4.2 },
  aegis: { pose: "run", fps: 5.5, bobY: 0, swayDeg: 0.8, phase: 0.9 },
  volt: { pose: "jump", frames: [1, 2], fps: 2.4, bobY: 6, bobMs: 1350, swayDeg: 2.2, phase: 1.9 },
  crimson: { pose: "run", fps: 7.8, bobY: 0, swayDeg: 1.5, phase: 2.6 },
  phantom: { pose: "jump", frames: [2, 3], fps: 2, bobY: 7, bobMs: 1550, alphaWave: 0.28, swayDeg: 2.4, phase: 3.3 },
  titan: { pose: "idle", fps: 2.1, bobY: 0, swayDeg: 0, phase: 4.0 },
  skyguard: { pose: "jump", frames: [1, 2], fps: 2.2, bobY: 5.5, bobMs: 1500, swayDeg: 1.8, phase: 0.4 },
  shinobi: { pose: "run", fps: 6.4, bobY: 0, swayDeg: 1.2, phase: 1.6 },
  arcanist: { pose: "idle", fps: 2.6, bobY: 5.5, bobMs: 1750, swayDeg: 2, phase: 2.4 },
  regalia: { pose: "idle", fps: 2.5, bobY: 2.5, bobMs: 1900, swayDeg: 1, phase: 3.1 },
};

const imagePool = new Map();

function loadSpriteImage(src) {
  let promise = imagePool.get(src);
  if (promise) return promise;
  promise = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
  imagePool.set(src, promise);
  return promise;
}

function bakeFrame(img, skin, padX, padY) {
  const w = img.naturalWidth + padX * 2;
  const h = img.naturalHeight + padY * 2;
  const offscreen = document.createElement("canvas");
  offscreen.width = w;
  offscreen.height = h;
  const ctx = offscreen.getContext("2d");
  const box = spriteBox(img);

  ctx.save();
  ctx.translate(padX, padY);
  paintOutfit(ctx, skin, box, "back");
  ctx.save();
  if (skin.filter && skin.filter !== "none") ctx.filter = skin.filter;
  ctx.drawImage(img, 0, 0);
  ctx.restore();
  paintOutfit(ctx, skin, box, "front");
  ctx.restore();

  return { layer: offscreen, box };
}

export default function SkinPreview({ skin, className }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let alive = true;
    let raf = 0;
    const fx = skinFxFor(skin.id);
    const motion = SKIN_MOTIONS[skin.id] || SKIN_MOTIONS.pip;
    const frameIndices = motion.frames || [1, 2, 3, 4];
    const srcs = frameIndices.map((idx) => `/sprites/pip-hd/${motion.pose}-${idx}.png`);

    Promise.all([loadSpriteImage(PREVIEW_SPRITE), ...srcs.map(loadSpriteImage)]).then(([baseImg, ...loaded]) => {
      const canvas = canvasRef.current;
      const validFrames = loaded.filter(Boolean);
      const refImg = validFrames[0] || baseImg;
      if (!alive || !canvas || !refImg) return;

      const padX = Math.round(refImg.naturalWidth * SPRITE_PAD_X);
      const padY = Math.round(refImg.naturalHeight * SPRITE_PAD_Y);
      const totalW = refImg.naturalWidth + padX * 2;
      const totalH = refImg.naturalHeight + padY * 2;
      canvas.width = totalW;
      canvas.height = totalH;

      const ctx = canvas.getContext("2d");
      const baked = (validFrames.length ? validFrames : [refImg]).map((img) =>
        bakeFrame(img, skin, padX, padY)
      );
      const baseBox = baked[0].box;
      const midY = baseBox.top + baseBox.bodyH * 0.45;
      const feet = baseBox.top + baseBox.bodyH;
      const r = baseBox.bodyW * 0.95;
      const pivotX = padX + baseBox.cx;
      const pivotY = padY + midY;

      let last = 0;
      const renderFrame = (now) => {
        if (!alive) return;
        raf = requestAnimationFrame(renderFrame);
        if (now - last < 33) return;
        last = now;

        const t = now + motion.phase * 1000;
        const bobWave = motion.bobY ? Math.sin(t / (motion.bobMs || 1500)) : 0;
        const liftY = motion.bobY ? -(bobWave * 0.5 + 0.5) * motion.bobY : 0;
        const rotRad = motion.swayDeg
          ? ((Math.sin(t / ((motion.bobMs || 1500) * 1.15)) * motion.swayDeg) * Math.PI) / 180
          : 0;
        const alpha = motion.alphaWave
          ? 1 - (0.5 + 0.5 * Math.sin(t / 1200)) * motion.alphaWave
          : 1;
        const frameIdx = Math.floor((t / 1000) * motion.fps) % baked.length;
        const shadowScale = 1 + (liftY / 28);

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, totalW, totalH);

        ctx.save();
        ctx.translate(padX, padY);
        paintHalo(ctx, baseBox.cx, feet, r, fx, t);
        paintAura(ctx, baseBox.cx, midY + liftY, r, fx, t);
        paintGroundFx(ctx, baseBox.cx, feet, baseBox.bodyW * 0.6, fx, t);

        // Shadow stays firmly grounded and softens subtly as airborne skins hover
        ctx.fillStyle = `rgba(58,42,36,${(0.16 * Math.max(0.55, shadowScale)).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(
          baseBox.cx,
          feet - 1,
          baseBox.bodyW * 0.32 * Math.max(0.68, shadowScale),
          baseBox.bodyH * 0.05 * Math.max(0.68, shadowScale),
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(pivotX, pivotY + liftY);
        if (rotRad) ctx.rotate(rotRad);
        ctx.translate(-pivotX, -pivotY);
        ctx.drawImage(baked[frameIdx].layer, 0, 0);
        ctx.restore();

        ctx.save();
        ctx.translate(padX, padY);
        paintOrbit(ctx, baseBox.cx, midY + liftY, r * 1.15, fx, t);
        ctx.restore();
      };

      raf = requestAnimationFrame(renderFrame);
    });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [skin]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={skin.name}
      className={className}
      style={{ filter: `drop-shadow(0 6px 10px ${skin.accent}55)` }}
    />
  );
}
