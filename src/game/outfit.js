// Costume pieces drawn over the character sprite. The same code paints the
// in-game frames (see sprites.js) and the shop preview, so a bought outfit
// always looks exactly like the one in the showroom.
import { frame } from "./spriteBox";

export { spriteBox } from "./spriteBox";

function shade(hex, amount) {
  const parts = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "");
  if (!parts) return hex;
  const scale = (value) =>
    Math.max(0, Math.min(255, Math.round(parseInt(value, 16) * (1 + amount))))
      .toString(16)
      .padStart(2, "0");
  return `#${scale(parts[1])}${scale(parts[2])}${scale(parts[3])}`;
}

function rounded(ctx, x, y, w, h, r) {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

// A rounded rectangle added to the path already in progress (no beginPath).
function roundSub(ctx, x, y, w, h, r) {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

// Every piece is filled in its own colour, then outlined a little darker, so
// it stays readable even when the runner is only a few dozen pixels tall.
function ink(ctx, color, lw, build) {
  build();
  ctx.fillStyle = color;
  ctx.fill("evenodd");
  ctx.strokeStyle = shade(color, -0.45);
  ctx.lineWidth = lw;
  ctx.lineJoin = "round";
  ctx.stroke();
}

/* ------------------------------------------------------------ back layer -- */

function drawCape(ctx, b, color) {
  const { cx, top, w, h, lw } = frame(b);
  ctx.save();
  ink(ctx, color, lw, () => {
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.3, top + h * 0.42);
    ctx.quadraticCurveTo(cx - w * 0.8, top + h * 0.66, cx - w * 0.72, top + h * 0.99);
    ctx.quadraticCurveTo(cx - w * 0.34, top + h * 0.9, cx, top + h * 1.0);
    ctx.quadraticCurveTo(cx + w * 0.34, top + h * 0.9, cx + w * 0.72, top + h * 0.99);
    ctx.quadraticCurveTo(cx + w * 0.8, top + h * 0.66, cx + w * 0.3, top + h * 0.42);
    ctx.quadraticCurveTo(cx, top + h * 0.5, cx - w * 0.3, top + h * 0.42);
    ctx.closePath();
  });
  ctx.strokeStyle = shade(color, -0.3);
  ctx.lineWidth = lw * 0.8;
  [-0.3, 0.26].forEach((t) => {
    ctx.beginPath();
    ctx.moveTo(cx + w * t * 0.7, top + h * 0.48);
    ctx.quadraticCurveTo(cx + w * t, top + h * 0.74, cx + w * t * 1.15, top + h * 0.95);
    ctx.stroke();
  });
  ctx.restore();
}

// Flight cape in the classic superhero shape: one wide sheet that hangs from
// the shoulders and flares up and out behind them, with the hem lifting in the
// wind, so the runner reads as airborne instead of wearing a pair of spikes.
function drawFlightCape(ctx, b, color) {
  const { cx, top, w, h, lw } = frame(b);
  const neck = top + h * 0.42;
  ctx.save();
  ink(ctx, color, lw, () => {
    ctx.beginPath();
    ctx.moveTo(cx, neck);
    ctx.quadraticCurveTo(cx - w * 0.46, top + h * 0.34, cx - w * 0.88, top + h * 0.22);
    ctx.quadraticCurveTo(cx - w * 0.92, top + h * 0.62, cx - w * 0.54, top + h * 0.94);
    ctx.quadraticCurveTo(cx - w * 0.28, top + h * 1.03, cx, top + h * 0.93);
    ctx.quadraticCurveTo(cx + w * 0.28, top + h * 1.03, cx + w * 0.54, top + h * 0.94);
    ctx.quadraticCurveTo(cx + w * 0.92, top + h * 0.62, cx + w * 0.88, top + h * 0.22);
    ctx.quadraticCurveTo(cx + w * 0.46, top + h * 0.34, cx, neck);
    ctx.closePath();
  });
  // Two folds running from the shoulders down to the hem give the sheet depth.
  ctx.strokeStyle = shade(color, -0.34);
  ctx.lineWidth = Math.max(1.6, lw * 0.7);
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(cx + side * w * 0.2, top + h * 0.42);
    ctx.quadraticCurveTo(cx + side * w * 0.46, top + h * 0.62, cx + side * w * 0.5, top + h * 0.92);
    ctx.stroke();
  });
  ctx.restore();
}

/* ----------------------------------------------------------- front layer -- */

// Domino mask: colour around the eyes with two open eye holes, so the
// character keeps its face instead of turning into a blank blob.
function drawMask(ctx, b, color) {
  const { cx, fx, w, h, lw, eyes } = frame(b);
  // The face sits a little forward of the body, so the mask reaches further
  // back than forward instead of hanging off the cheek.
  const dir = fx >= cx ? 1 : -1;
  const l = fx - (dir > 0 ? w * 0.42 : w * 0.32);
  const r = fx + (dir > 0 ? w * 0.32 : w * 0.42);
  ctx.save();
  ink(ctx, color, lw, () => {
    ctx.beginPath();
    ctx.moveTo(l, eyes - h * 0.02);
    ctx.quadraticCurveTo(l + (fx - l) * 0.26, eyes - h * 0.14, fx - w * 0.09, eyes - h * 0.06);
    ctx.quadraticCurveTo(fx, eyes - h * 0.02, fx + w * 0.09, eyes - h * 0.06);
    ctx.quadraticCurveTo(r - (r - fx) * 0.26, eyes - h * 0.14, r, eyes - h * 0.02);
    ctx.quadraticCurveTo(r - (r - fx) * 0.16, eyes + h * 0.14, fx, eyes + h * 0.12);
    ctx.quadraticCurveTo(l + (fx - l) * 0.16, eyes + h * 0.14, l, eyes - h * 0.02);
    ctx.closePath();
    ctx.moveTo(fx - w * 0.31, eyes);
    ctx.ellipse(fx - w * 0.19, eyes, w * 0.12, h * 0.05, 0, 0, Math.PI * 2);
    ctx.moveTo(fx + w * 0.31, eyes);
    ctx.ellipse(fx + w * 0.19, eyes, w * 0.12, h * 0.05, 0, 0, Math.PI * 2);
  });
  ctx.restore();
}

function drawCrown(ctx, b, color) {
  const { hx, top, w, h, lw } = frame(b);
  const bw = w * 0.52;
  const x0 = hx - bw / 2;
  const bandY = top - h * 0.1;
  const bandH = h * 0.13;
  const pointH = h * 0.2;
  ctx.save();
  ink(ctx, color, lw, () => {
    ctx.beginPath();
    ctx.moveTo(x0, bandY + bandH);
    ctx.lineTo(x0, bandY + pointH * 0.42);
    ctx.lineTo(x0 + bw * 0.2, bandY);
    ctx.lineTo(x0 + bw * 0.38, bandY + pointH * 0.58);
    ctx.lineTo(x0 + bw * 0.5, bandY - pointH * 0.14);
    ctx.lineTo(x0 + bw * 0.62, bandY + pointH * 0.58);
    ctx.lineTo(x0 + bw * 0.8, bandY);
    ctx.lineTo(x0 + bw, bandY + pointH * 0.42);
    ctx.lineTo(x0 + bw, bandY + bandH);
    ctx.closePath();
  });
  ctx.fillStyle = "#e85d4c";
  [0.2, 0.5, 0.8].forEach((t) => {
    ctx.beginPath();
    ctx.arc(x0 + bw * t, bandY + bandH * 0.62, bandH * 0.16, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

// A bandana: a slim band wrapped around the neck with a folded kerchief hanging
// over the chest, so it reads as a scarf from a distance instead of a bar.
function drawScarf(ctx, b, color) {
  const { cx, fx, hx, top, w, h, lw } = frame(b);
  const dir = fx >= cx ? 1 : -1;
  const mid = hx + dir * w * 0.05;
  const y0 = top + h * 0.41;
  const bh = h * 0.07;
  const tipY = y0 + h * 0.24;
  ctx.save();
  // the folded kerchief, wide at the shoulders and tapering to a soft tip
  ink(ctx, shade(color, -0.12), lw, () => {
    ctx.beginPath();
    ctx.moveTo(mid - w * 0.29, y0 + bh * 0.4);
    ctx.quadraticCurveTo(mid - w * 0.15, tipY - h * 0.09, mid + w * 0.01, tipY);
    ctx.quadraticCurveTo(mid + w * 0.17, tipY - h * 0.09, mid + w * 0.29, y0 + bh * 0.4);
    ctx.quadraticCurveTo(mid, y0 + h * 0.08, mid - w * 0.29, y0 + bh * 0.4);
    ctx.closePath();
  });
  // the band itself, riding on the neck over the fold
  ink(ctx, color, lw, () => {
    ctx.beginPath();
    ctx.moveTo(hx - w * 0.27, y0 + bh * 0.55);
    ctx.quadraticCurveTo(hx, y0 - bh * 0.55, hx + w * 0.27, y0 + bh * 0.55);
    ctx.quadraticCurveTo(hx, y0 + bh * 1.35, hx - w * 0.27, y0 + bh * 0.55);
    ctx.closePath();
  });
  ctx.restore();
}

// Thick horns that grow out of the head and curl up — a horn, not an antenna.
function drawHorns(ctx, b, color) {
  const { hx, top, w, h, lw } = frame(b);
  ctx.save();
  [-1, 1].forEach((side) => {
    ink(ctx, color, lw, () => {
      ctx.beginPath();
      ctx.moveTo(hx + side * w * 0.22, top + h * 0.24);
      ctx.quadraticCurveTo(hx + side * w * 0.62, top + h * 0.1, hx + side * w * 0.54, top - h * 0.13);
      ctx.quadraticCurveTo(hx + side * w * 0.44, top + h * 0.02, hx + side * w * 0.28, top + h * 0.06);
      ctx.quadraticCurveTo(hx + side * w * 0.26, top + h * 0.16, hx + side * w * 0.22, top + h * 0.24);
      ctx.closePath();
    });
  });
  ctx.restore();
}

// Hood with a real face opening, so the character's own eyes stay visible.
function drawHood(ctx, b, color) {
  const { hx, fx, top, w, h, lw, eyes } = frame(b);
  const domTop = top - h * 0.2;
  const bot = top + h * 0.44;
  const cy = (domTop + bot) / 2;
  const ry = (bot - domTop) / 2;
  ctx.save();
  ink(ctx, color, lw, () => {
    ctx.beginPath();
    ctx.ellipse(hx, cy, w * 0.5, ry, 0, Math.PI, 0);
    ctx.lineTo(hx + w * 0.5, bot);
    ctx.quadraticCurveTo(hx + w * 0.2, bot + h * 0.11, hx - w * 0.5, bot);
    ctx.closePath();
    ctx.moveTo(fx + w * 0.33, eyes + h * 0.02);
    ctx.ellipse(fx, eyes + h * 0.02, w * 0.33, h * 0.23, 0, 0, Math.PI * 2);
  });
  // rim around the face opening keeps the hood from reading as a dark blob
  ctx.strokeStyle = shade(color, 0.34);
  ctx.lineWidth = lw * 1.1;
  ctx.beginPath();
  ctx.ellipse(fx, eyes + h * 0.02, w * 0.33, h * 0.23, 0, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

// Open-faced helm: dome, brow band, cheek guards and a crest on top.
function drawHelm(ctx, b, color) {
  const { hx, fx, top, w, h, lw, eyes } = frame(b);
  const domTop = top - h * 0.16;
  const bot = top + h * 0.36;
  const cy = (domTop + bot) / 2;
  const ry = (bot - domTop) / 2;
  ctx.save();
  ink(ctx, color, lw, () => {
    ctx.beginPath();
    ctx.ellipse(hx, cy, w * 0.47, ry, 0, Math.PI, 0);
    ctx.lineTo(hx + w * 0.47, bot);
    ctx.quadraticCurveTo(hx + w * 0.24, bot + h * 0.06, hx - w * 0.47, bot);
    ctx.closePath();
    ctx.moveTo(fx + w * 0.3, eyes - h * 0.01);
    ctx.ellipse(fx, eyes - h * 0.01, w * 0.3, h * 0.19, 0, 0, Math.PI * 2);
  });
  // brow band just above the eyes
  ink(ctx, shade(color, -0.28), lw * 0.9, () => {
    rounded(ctx, fx - w * 0.32, eyes - h * 0.16, w * 0.64, h * 0.08, h * 0.03);
  });
  // cheek guards
  [-1, 1].forEach((side) => {
    ink(ctx, shade(color, -0.14), lw * 0.9, () => {
      rounded(
        ctx,
        fx + side * w * 0.3 - (side > 0 ? 0 : w * 0.13),
        eyes - h * 0.06,
        w * 0.13,
        h * 0.22,
        h * 0.05
      );
    });
  });
  // crest fin
  ink(ctx, shade(color, -0.34), lw, () => {
    ctx.beginPath();
    ctx.moveTo(hx - w * 0.07, domTop + h * 0.06);
    ctx.quadraticCurveTo(hx, domTop - h * 0.16, hx + w * 0.08, domTop + h * 0.06);
    ctx.closePath();
  });
  // subtle metallic gleam along the dome
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = Math.max(1.4, lw * 0.65);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.ellipse(hx, cy, w * 0.36, ry * 0.72, 0, Math.PI + 0.35, -0.55);
  ctx.stroke();
  ctx.restore();
}

// Ninja wrap: the cloth covers the head, only an eye slit is left open.
function drawNinja(ctx, b, color) {
  const { cx, hx, fx, top, w, h, lw, eyes } = frame(b);
  const dir = fx >= cx ? 1 : -1;
  const domTop = top - h * 0.16;
  const bot = top + h * 0.46;
  const cy = (domTop + bot) / 2;
  const ry = (bot - domTop) / 2;
  ctx.save();
  ink(ctx, color, lw, () => {
    ctx.beginPath();
    ctx.ellipse(hx, cy, w * 0.46, ry, 0, Math.PI, 0);
    ctx.lineTo(hx + w * 0.46, bot);
    ctx.quadraticCurveTo(hx + w * 0.2, bot + h * 0.08, hx - w * 0.46, bot);
    ctx.closePath();
    roundSub(ctx, fx - w * 0.32, eyes - h * 0.06, w * 0.64, h * 0.12, h * 0.05);
  });
  // knot and tails flow off the back of the head (opposite facing direction)
  const backX = hx - dir * w * 0.42;
  ink(ctx, shade(color, -0.2), lw * 0.9, () => {
    ctx.beginPath();
    ctx.moveTo(backX, eyes - h * 0.14);
    ctx.quadraticCurveTo(backX - dir * w * 0.32, eyes - h * 0.1, backX - dir * w * 0.22, eyes + h * 0.14);
    ctx.quadraticCurveTo(backX - dir * w * 0.1, eyes - h * 0.01, backX + dir * w * 0.04, eyes - h * 0.03);
    ctx.closePath();
  });
  ctx.restore();
}

function drawWizardHat(ctx, b, color) {
  const { hx, top, w, h, lw } = frame(b);
  const brimY = top - h * 0.04;
  const apex = top - h * 0.38;
  ctx.save();
  ink(ctx, color, lw, () => {
    ctx.beginPath();
    ctx.moveTo(hx - w * 0.26, brimY);
    ctx.quadraticCurveTo(hx - w * 0.3, apex + h * 0.24, hx + w * 0.16, apex);
    ctx.quadraticCurveTo(hx + w * 0.12, apex + h * 0.26, hx + w * 0.26, brimY);
    ctx.closePath();
  });
  // gold hatband
  ctx.strokeStyle = "#ffd85e";
  ctx.lineWidth = Math.max(1.6, lw * 0.85);
  ctx.beginPath();
  ctx.moveTo(hx - w * 0.24, brimY - h * 0.04);
  ctx.quadraticCurveTo(hx, brimY - h * 0.01, hx + w * 0.24, brimY - h * 0.04);
  ctx.stroke();
  ink(ctx, shade(color, -0.3), lw * 0.9, () => {
    ctx.beginPath();
    ctx.ellipse(hx, brimY, w * 0.42, h * 0.06, 0, 0, Math.PI * 2);
  });
  ctx.fillStyle = "#ffe9a8";
  ctx.beginPath();
  ctx.arc(hx + w * 0.13, apex + h * 0.08, w * 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

const OUTFITS = {
  cape: { back: drawCape },
  hero: { back: drawCape, front: drawMask },
  royal: { back: drawCape, front: drawCrown },
  flight: { back: drawFlightCape },
  mask: { front: drawMask },
  crown: { front: drawCrown },
  scarf: { front: drawScarf },
  horns: { front: drawHorns },
  hood: { front: drawHood },
  helm: { front: drawHelm },
  ninja: { front: drawNinja },
  wizard: { front: drawWizardHat },
};

export function paintOutfit(ctx, skin, box, layer) {
  const pieces = OUTFITS[skin?.outfit];
  const paint = pieces?.[layer];
  if (paint) paint(ctx, box, skin.outfitColor || skin.accent || "#e85d4c");
}