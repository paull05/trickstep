import { LEVELS } from "./levels";

function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } }

const KEY = "trickstep-save-v1";
const VERSION = 1;














const defaults = () => ({
  version: VERSION,
  unlocked: 1,
  best: {},
  muted: false,
  musicOn: true,
  coins: 0,
  dias: 0,
});

function migrate(raw) {
  const base = defaults();
  return {
    ...base,
    ...raw,
    version: VERSION,
    unlocked: Math.max(1, Math.min(LEVELS.length, _nullishCoalesce(raw.unlocked, () => ( 1)))),
    best: _nullishCoalesce(raw.best, () => ( {})),
    muted: Boolean(raw.muted),
    musicOn: raw.musicOn !== false,
    coins: Number(raw.coins) || 0,
    dias: Number(raw.dias) || 0,
  };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const parsed = JSON.parse(raw) ;
    if (!parsed || typeof parsed !== "object") return defaults();
    return migrate(parsed);
  } catch (e) {
    return defaults();
  }
}

export function writeSave(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...data, version: VERSION }));
  } catch (e2) {
    /* private mode / quota */
  }
}

export function recordClear(save, levelIndex, time, deaths) {
  const key = String(levelIndex);
  const prev = save.best[key];
  if (!prev || time < prev.time || (time === prev.time && deaths < prev.deaths)) {
    save.best[key] = { time, deaths };
  }
  save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, levelIndex + 2));
  writeSave(save);
}