import { DEFAULT_SKIN_ID, skinById } from "./skins";
import { paintOutfit, spriteBox } from "./outfit";

export const SPRITE_PAD_X = 0.34;
export const SPRITE_PAD_Y = 0.24;

const cache = {};
let flagImg = null;
let lampImg = null;
let crateImg = null;
let ready = false;

// The equipped skin is filtered and outfitted once per sprite frame on a padded
// offscreen canvas so hats, horns, crowns, and capes never clip in gameplay.
let activeSkin = DEFAULT_SKIN_ID;
const tinted = new Map();

export function setActiveSkin(id) {
  activeSkin = skinById(id).id;
}

export function getActiveSkin() {
  return activeSkin;
}

// The equipped skin's signature colour, used for in-game effects.
export function activeAccent() {
  return skinById(activeSkin).accent || "#e85d4c";
}

function tintedSprite(img, skinId) {
  if (!img.complete || !img.naturalWidth) return img;
  const skin = skinById(skinId);
  const hasFilter = Boolean(skin.filter && skin.filter !== "none");

  const key = `${skin.id}|${img.src}`;
  const cached = tinted.get(key);
  if (cached) return cached;

  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const padX = Math.round(w * SPRITE_PAD_X);
  const padY = Math.round(h * SPRITE_PAD_Y);

  const canvas = document.createElement("canvas");
  canvas.width = w + padX * 2;
  canvas.height = h + padY * 2;
  const ctx = canvas.getContext("2d");
  const box = spriteBox(img);

  ctx.save();
  ctx.translate(padX, padY);
  paintOutfit(ctx, skin, box, "back");
  ctx.save();
  if (hasFilter) ctx.filter = skin.filter;
  ctx.drawImage(img, 0, 0);
  ctx.restore();
  paintOutfit(ctx, skin, box, "front");
  ctx.restore();

  tinted.set(key, canvas);
  return canvas;
}

function loadImg(src) {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  return img;
}

export function loadSprites() {
  if (ready) return;
  (["idle", "run", "jump", "hurt"]).forEach((name) => {
    cache[name] = [1, 2, 3, 4].map((i) => loadImg(`/sprites/pip-hd/${name}-${i}.png`));
  });
  flagImg = loadImg("/sprites/flag.png");
  lampImg = loadImg("/sprites/checkpoint.png");
  crateImg = loadImg("/sprites/crate.png");
  ready = true;
}

export function pipFrame(anim, frame) {
  const list = cache[anim];
  if (!list) return null;
  const img = list[frame % list.length];
  if (!(img && img.complete && img.naturalWidth > 0)) return null;
  return tintedSprite(img, activeSkin);
}

export function getFlag() {
  return flagImg && flagImg.complete && flagImg.naturalWidth > 0 ? flagImg : null;
}

export function getLamp() {
  return lampImg && lampImg.complete && lampImg.naturalWidth > 0 ? lampImg : null;
}

export function getCrate() {
  return crateImg && crateImg.complete && crateImg.naturalWidth > 0 ? crateImg : null;
}

export function spritesReady() {
  return ready;
}

// Warm the cache the moment the app boots, so the character is already decoded
// by the time the game stage appears.
if (typeof window !== "undefined") loadSprites();
