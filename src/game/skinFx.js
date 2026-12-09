// Signature effects for a skin. Everything comes out of the skin's own accent
// colour and gets louder with what it costs, so a premium hero really reads as a
// different class of thing: a whisper of motes at the free end, then an aura, a
// rotating ring of sparks, a ground halo and a light column at the top. The game
// and the shop cards paint the same helpers, so a hero looks the same in both.
import { getActiveSkin } from "./sprites";
import { skinById } from "./skins";

const TAU = Math.PI * 2;
const DIAMOND_VALUE = 36; // rough coin value of one diamond
const TIERS = [0, 200, 450, 700, 900]; // coin value each tier starts at

export const FX_LABELS = ["Plain", "Glow", "Aura", "Surge", "Mythic"];

export function skinFxFor(id) {
  const skin = skinById(id);
  const value = skin.currency === "dias" ? skin.price * DIAMOND_VALUE : skin.price;
  let tier = 0;
  TIERS.forEach((min, index) => {
    if (value >= min) tier = index;
  });
  return {
    tier,
    label: FX_LABELS[tier],
    color: skin.accent || "#e85d4c",
    glow: [0.1, 0.24, 0.34, 0.44, 0.54][tier],
    motes: [6, 11, 17, 25, 34][tier],
  };
}

export function skinFx() {
  return skinFxFor(getActiveSkin());
}

// "#e85d4c" + 0.4 -> "rgba(232, 93, 76, 0.4)", for the soft glows.
export function hexA(hex, alpha) {
  const parts = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "");
  if (!parts) return hex;
  const [r, g, b] = parts.slice(1).map((part) => parseInt(part, 16));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// A four-point sparkle with a hot core — the "signature" particle.
export function paintSpark(ctx, x, y, size, color, alpha = 1) {
  if (!(size > 0)) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 2.6);
  glow.addColorStop(0, hexA(color, 0.8));
  glow.addColorStop(0.45, hexA(color, 0.26));
  glow.addColorStop(1, hexA(color, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, size * 2.6, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#fff8f2";
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x + size * 0.16, y - size * 0.16, x + size, y);
  ctx.quadraticCurveTo(x + size * 0.16, y + size * 0.16, x, y + size);
  ctx.quadraticCurveTo(x - size * 0.16, y + size * 0.16, x - size, y);
  ctx.quadraticCurveTo(x - size * 0.16, y - size * 0.16, x, y - size);
  ctx.fill();
  ctx.restore();
}

// Pulsing glow behind the hero.
export function paintAura(ctx, cx, cy, r, fx, t) {
  if (fx.tier < 1 || !(r > 0)) return;
  const pulse = 1 + Math.sin(t / 320) * 0.08;
  const radius = r * pulse;
  const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
  grad.addColorStop(0, hexA(fx.color, fx.glow));
  grad.addColorStop(0.55, hexA(fx.color, fx.glow * 0.4));
  grad.addColorStop(1, hexA(fx.color, 0));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, TAU);
  ctx.fill();
}

// Sparkles circling the hero — tier 3 and up.
export function paintOrbit(ctx, cx, cy, r, fx, t) {
  if (fx.tier < 3 || !(r > 0)) return;
  const count = fx.tier >= 4 ? 5 : 3;
  const spin = t / 900;
  for (let i = 0; i < count; i += 1) {
    const a = spin + (i / count) * TAU;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r * 0.42;
    const twinkle = 0.6 + Math.sin(a * 2 + t / 200) * 0.35;
    paintSpark(ctx, x, y, (fx.tier >= 4 ? 2.8 : 2.1) * twinkle, fx.color, 0.85);
  }
}

// Ground halo and the pulse rings rolling out of the hero's feet.
export function paintGroundFx(ctx, cx, cy, r, fx, t) {
  if (fx.tier < 2 || !(r > 0)) return;
  ctx.save();
  ctx.strokeStyle = hexA(fx.color, 0.5);
  ctx.lineWidth = Math.max(1, r * 0.09);
  ctx.beginPath();
  ctx.ellipse(cx, cy, r, r * 0.34, 0, 0, TAU);
  ctx.stroke();
  if (fx.tier >= 3) {
    ctx.setLineDash([r * 0.24, r * 0.2]);
    ctx.lineDashOffset = -t / 40;
    ctx.strokeStyle = hexA(fx.color, 0.7);
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 1.22, r * 0.42, 0, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const pulse = (t / 1400) % 1;
  const grow = 1 + pulse * (fx.tier >= 4 ? 1.1 : 0.8);
  ctx.strokeStyle = hexA(fx.color, (1 - pulse) * 0.5);
  ctx.lineWidth = Math.max(1, r * 0.07);
  ctx.beginPath();
  ctx.ellipse(cx, cy, r * grow, r * 0.34 * grow, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

// Shaft of light rising off the hero — the top tier's crown.
export function paintHalo(ctx, cx, cy, r, fx, t) {
  if (fx.tier < 4 || !(r > 0)) return;
  const flicker = 0.16 + Math.sin(t / 380) * 0.05 + Math.sin(t / 137) * 0.02;
  const grad = ctx.createLinearGradient(cx, cy - r * 2.4, cx, cy);
  grad.addColorStop(0, hexA(fx.color, 0));
  grad.addColorStop(0.6, hexA(fx.color, flicker));
  grad.addColorStop(1, hexA(fx.color, 0));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.34, cy);
  ctx.lineTo(cx - r * 0.95, cy - r * 2.4);
  ctx.lineTo(cx + r * 0.95, cy - r * 2.4);
  ctx.lineTo(cx + r * 0.34, cy);
  ctx.closePath();
  ctx.fill();
}