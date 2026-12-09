import { useSyncExternalStore } from "react";
import { loadSave, recordClear, writeSave } from "./save";
import { recordRun } from "./progress";
import { setActiveSkin } from "./sprites";
import { DEFAULT_SKIN_ID, skinById } from "./skins";
import { levelFromXp } from "@/lib/leveling";

let state = {
  screen: "menu",
  save: loadSave(),
  hud: { deaths: 0, time: 0, levelName: "", levelIndex: 0, checkpoint: false },
  lastResult: null,
  pendingLevel: 0,
  user: null,
};

const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn());
const set = (patch) => {
  state = { ...state, ...patch };
  emit();
};

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function useGameStore(selector) {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(state)
  );
}

useGameStore.getState = () => state;

function mergeBest(local = {}, remote = {}) {
  const merged = { ...remote };
  Object.keys(local).forEach((key) => {
    const a = merged[key];
    const b = local[key];
    if (!a || b.time < a.time) merged[key] = b;
  });
  return merged;
}

export const gameActions = {
  setScreen(screen) {
    set({ screen });
  },
  setHud(hud) {
    set({ hud });
  },
  setMuted(v) {
    const next = { ...state.save, muted: v };
    writeSave(next);
    set({ save: next });
  },
  setMusicOn(v) {
    const next = { ...state.save, musicOn: v };
    writeSave(next);
    set({ save: next });
  },
  setPendingLevel(n) {
    set({ pendingLevel: n });
  },
  hydrate({ user, record }) {
    const save = { ...state.save };
    if (record) {
      save.unlocked = Math.max(1, record.unlocked || 1);
      save.best = record.best ? { ...record.best } : {};
      save.coins = record.coins || 0;
      save.dias = record.dias || 0;
      save.xp = record.xp || 0;
      save.skin = skinById(record.skin).id;
    }
    setActiveSkin(save.skin || DEFAULT_SKIN_ID);
    writeSave(save);
    set({ user, save });
  },
  completeLevel(info) {
    const prevXp = state.save.xp || 0;
    const save = { ...state.save, best: { ...state.save.best } };
    recordClear(save, info.index, info.time, info.deaths);
    set({ save, lastResult: { ...info, isBest: false, saved: false }, screen: "complete" });

    const user = state.user;
    if (!user) return;

    recordRun({ levelIndex: info.index, time: info.time, deaths: info.deaths })
      .then(({ record, isBest, coinsEarned, diasEarned, xpEarned, achievements }) => {
        const current = state.lastResult;
        const nextXp = record?.xp ?? prevXp + (xpEarned || 0);
        const oldLevel = levelFromXp(prevXp).level;
        const newLevel = levelFromXp(nextXp).level;
        const levelUp = newLevel > oldLevel ? newLevel : 0;

        const nextSave = {
          ...state.save,
          unlocked: Math.max(state.save.unlocked || 1, record?.unlocked || 1),
          best: mergeBest(state.save.best, record?.best),
          coins: record?.coins ?? (state.save.coins || 0) + coinsEarned,
          dias: record?.dias ?? (state.save.dias || 0) + diasEarned,
          xp: nextXp,
        };
        writeSave(nextSave);
        set({
          save: nextSave,
          lastResult: current
            ? {
                ...current,
                isBest,
                coins: coinsEarned,
                dias: diasEarned,
                xp: xpEarned,
                levelUp,
                achievements,
                saved: true,
              }
            : current,
        });
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("trickstep:progress-updated"));
        }
      })
      .catch((err) => {
        console.error("Could not save run", err);
      });
  },
};
