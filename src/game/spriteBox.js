// Where on a sprite frame the character actually is. The character is
// measured per frame, but only from parts that stay put: its own body colour
// for the silhouette, and its eyes for the face. The hair tuft and the arms
// move a lot between poses, so anchoring hats and masks to the whole drawing
// made them slide and float around the frame.
const boxes = new Map();

function fallbackBox(img) {
  const w = img.naturalWidth || 128;
  const h = img.naturalHeight || 128;
  return {
    x: w * 0.25,
    y: h * 0.33,
    w: w * 0.5,
    h: h * 0.58,
    cx: w / 2,
    faceX: w / 2,
    top: h * 0.33,
    bodyW: w * 0.5,
    bodyH: h * 0.58,
    feet: h * 0.91,
    eyeY: h * 0.33 + h * 0.58 * 0.3,
  };
}

function measure(img) {
  const W = img.naturalWidth;
  const H = img.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, W, H).data;

  const counts = new Map();
  const darks = [];
  let minX = W;
  let minY = H;
  let maxX = -1;
  let maxY = -1;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] <= 60) continue;
    const p = i / 4;
    const x = p % W;
    const y = (p - x) / W;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    counts.set(key, (counts.get(key) || 0) + 1);
    if (
      data[i + 3] > 120 &&
      data[i] + data[i + 1] + data[i + 2] < 95 &&
      data[i] < 80 &&
      data[i + 1] < 70 &&
      data[i + 2] < 70
    ) {
      darks.push(p);
    }
  }
  if (maxY < minY) return null;

  let tone = null;
  let best = 0;
  counts.forEach((n, key) => {
    if (n > best) {
      best = n;
      tone = key;
    }
  });
  const tr = ((tone >> 8) & 15) * 16 + 8;
  const tg = ((tone >> 4) & 15) * 16 + 8;
  const tb = (tone & 15) * 16 + 8;

  let bx = W;
  let by = H;
  let bX = -1;
  let bY = -1;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] <= 60) continue;
    if (Math.abs(data[i] - tr) + Math.abs(data[i + 1] - tg) + Math.abs(data[i + 2] - tb) >= 90) {
      continue;
    }
    const p = i / 4;
    const x = p % W;
    const y = (p - x) / W;
    if (x < bx) bx = x;
    if (x > bX) bX = x;
    if (y < by) by = y;
    if (y > bY) bY = y;
  }
  if (bX <= bx || bY <= by) {
    bx = minX;
    by = minY;
    bX = maxX;
    bY = maxY;
  }
  if (bX <= bx || bY <= by) return null;

  const bodyW = bX - bx + 1;
  const bodyH = bY - by + 1;
  const cx = (bx + bX) / 2;

  // Eyes: the darkest pixels inside the middle of the body.
  const eyes = [];
  for (let k = 0; k < darks.length; k += 1) {
    const p = darks[k];
    const x = p % W;
    const y = (p - x) / W;
    if (x < bx || x > bX) continue;
    if (y < by + bodyH * 0.12 || y > by + bodyH * 0.58) continue;
    eyes.push({ x, y });
  }
  let faceX = cx;
  let eyeY = by + bodyH * 0.3;
  if (eyes.length >= 12) {
    let sumX = 0;
    eyes.forEach((eye) => {
      sumX += eye.x;
    });
    const ys = eyes.map((eye) => eye.y).sort((a, b) => a - b);
    faceX = sumX / eyes.length;
    eyeY = ys[Math.floor(ys.length / 2)];
  }

  return {
    x: bx,
    y: by,
    w: bodyW,
    h: bodyH,
    cx,
    faceX,
    top: by,
    bodyW,
    bodyH,
    feet: maxY,
    eyeY,
  };
}

export function spriteBox(img) {
  const key = img.src;
  const cached = boxes.get(key);
  if (cached) return cached;
  let box = fallbackBox(img);
  if (img.complete && img.naturalWidth) {
    try {
      box = measure(img) || box;
    } catch (error) {
      box = fallbackBox(img);
    }
  }
  boxes.set(key, box);
  return box;
}

// Short names for the measurements every costume piece needs: the body for
// cloth, the head for hats and the face for masks.
export function frame(b) {
  const w = b.bodyW || b.w;
  const h = b.bodyH || b.h;
  const cx = b.cx;
  const fx = typeof b.faceX === "number" ? b.faceX : cx;
  return {
    cx,
    fx,
    hx: cx * 0.45 + fx * 0.55,
    top: b.top,
    w,
    h,
    lw: Math.max(2.2, w * 0.05),
    eyes: typeof b.eyeY === "number" ? b.eyeY : b.top + h * 0.3,
  };
}