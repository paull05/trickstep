// Every hazard's look lives here so the engine stays about motion and rules.
// Draws in world space — the caller has already translated for the camera.

function rounded(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawCrusher(ctx, h) {
  ctx.fillStyle = "#5a3140";
  rounded(ctx, h.x, h.y, h.w, h.h, 5);
  ctx.fill();
  ctx.fillStyle = "#e85d4c";
  ctx.fillRect(h.x + 4, h.y + 4, h.w - 8, 5);
  ctx.fillRect(h.x + 4, h.y + h.h - 9, h.w - 8, 5);
}

function drawSaw(ctx, h) {
  const cx = h.x + h.w / 2;
  const cy = h.y + h.h / 2;
  const r = Math.min(h.w, h.h) / 2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(h.spin);
  ctx.beginPath();
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.76;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = "#8b95a6";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
  ctx.fillStyle = "#3f4655";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.15, 0, Math.PI * 2);
  ctx.fillStyle = "#e85d4c";
  ctx.fill();
  ctx.restore();
}

function drawBeam(ctx, h) {
  if (!h.visible) {
    ctx.fillStyle = "rgba(232,93,76,0.22)";
    ctx.fillRect(h.x + h.w / 2 - 1, h.y, 2, h.h);
    return;
  }
  ctx.fillStyle = "rgba(255,110,90,0.32)";
  ctx.fillRect(h.x - 4, h.y, h.w + 8, h.h);
  ctx.fillStyle = "rgba(255,240,220,0.95)";
  ctx.fillRect(h.x, h.y, h.w, h.h);
}

function drawSpikes(ctx, h) {
  const show = h.visible || h.revealed;
  if (!show && h.kind === "hiddenSpike") {
    ctx.fillStyle = "rgba(40,20,20,0.35)";
    ctx.fillRect(h.x, h.y + h.h - 3, h.w, 3);
    return;
  }
  const t = h.kind === "hiddenSpike" ? h.appearT : 1;
  const hgt = h.h * (h.revealed && !h.visible ? 0.35 : t);
  const n = Math.max(2, Math.round(h.w / 14));
  const bw = h.w / n;
  for (let i = 0; i < n; i += 1) {
    const sx = h.x + i * bw;
    ctx.beginPath();
    ctx.moveTo(sx + 1, h.y + h.h);
    ctx.lineTo(sx + bw / 2, h.y + h.h - hgt - 10);
    ctx.lineTo(sx + bw - 1, h.y + h.h);
    ctx.closePath();
    ctx.fillStyle = h.revealed && !h.visible ? "rgba(232,93,76,0.35)" : "#e85d4c";
    ctx.fill();
    ctx.fillStyle = "#f3efe6";
    ctx.beginPath();
    ctx.moveTo(sx + bw * 0.45, h.y + h.h - hgt - 8);
    ctx.lineTo(sx + bw / 2, h.y + h.h - hgt - 10);
    ctx.lineTo(sx + bw * 0.55, h.y + h.h - 4);
    ctx.fill();
  }
}

export function paintHazard(ctx, h) {
  if (h.kind === "crusher") return drawCrusher(ctx, h);
  if (h.kind === "dropper") return undefined;
  if (h.kind === "saw") return drawSaw(ctx, h);
  if (h.kind === "beam") return drawBeam(ctx, h);
  return drawSpikes(ctx, h);
}