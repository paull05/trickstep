import { useEffect, useRef, useState } from "react";
import { Game } from "@/game/engine";
import { LEVELS } from "@/game/levels";
import { gameActions, useGameStore } from "@/game/store";
import { hydrateProgress } from "@/game/progress";
import {
  unlockAudio,
  resumeAudio,
  setMuted,
  setMusicOn,
  setMusicMode,
  startMusic,
  stopMusic,
  sfxUi,
} from "@/game/audio";
import { pulsePause, pulseRestart } from "@/game/input";
import { useSessionRecorder } from "@/game/session";
import Hud from "./Hud";
import TouchPad from "./TouchPad";
import { CompleteCard, HowTo, Menu, PauseMenu } from "./Menus";
import LevelSelect from "./LevelSelect";
import {
  History,
  LayoutDashboard,
  Settings as SettingsIcon,
  ShieldCheck,
  Store,
  Trophy,
} from "lucide-react";
import { usePlayer } from "@/lib/PlayerContext";
import PlayTopBar from "./PlayTopBar";
import GameOverlay from "./GameOverlay";
import Shop from "@/pages/Shop";
import Leaderboard from "@/pages/Leaderboard";
import DashboardPage from "@/pages/Dashboard";
import SettingsPage from "@/pages/Settings";
import AdminStats from "@/pages/AdminStats";
import AdminActivity from "@/pages/AdminActivity";

// Everything the top bar opens lives in this one panel, so switching between
// them never leaves the game behind.
const PANELS = [
  { id: "shop", label: "Shop", icon: Store, solo: true },
  { id: "leaderboard", label: "Leaderboard", icon: Trophy, solo: true },
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "settings", label: "Settings", icon: SettingsIcon },
  { id: "admin", label: "Admin stats", icon: ShieldCheck, admin: true },
  { id: "activity", label: "Activity log", icon: History, admin: true },
];

export default function GameScreen() {
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const screen = useGameStore((s) => s.screen);
  const save = useGameStore((s) => s.save);
  const hud = useGameStore((s) => s.hud);
  const lastResult = useGameStore((s) => s.lastResult);
  const [touchUi, setTouchUi] = useState(false);
  const [rotated, setRotated] = useState(false);
  const [panel, setPanel] = useState(null);
  const { user, playerName } = usePlayer();
  // One PlaySession record per visit, so the dashboard can report real duration.
  useSessionRecorder({ user, playerName });

  // On a phone held upright the stage is turned on its side, so the game always
  // plays in landscape. The canvas measures the stage itself, not the window.
  useEffect(() => {
    const check = () => {
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      setRotated(coarse && window.innerHeight > window.innerWidth);
    };
    check();
    window.addEventListener("resize", check);
    window.addEventListener("orientationchange", check);
    return () => {
      window.removeEventListener("resize", check);
      window.removeEventListener("orientationchange", check);
    };
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => gameRef.current?.resize());
    return () => cancelAnimationFrame(id);
  }, [rotated]);

  useEffect(() => {
    let alive = true;
    hydrateProgress()
      .then((data) => {
        if (alive && data) gameActions.hydrate(data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const checkTouch = () => {
      setTouchUi(
        window.matchMedia("(pointer: coarse)").matches ||
          Math.min(window.innerWidth, window.innerHeight) < 720
      );
    };
    checkTouch();
    const onVis = () => {
      if (!document.hidden) resumeAudio();
    };
    document.addEventListener("visibilitychange", onVis);
    const onKey = (e) => {
      if (e.code === "Escape" && useGameStore.getState().screen === "paused") {
        gameActions.setScreen("playing");
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", checkTouch);
    window.addEventListener("orientationchange", checkTouch);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", checkTouch);
      window.removeEventListener("orientationchange", checkTouch);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const current = useGameStore.getState().screen;
    if (current === "playing" || current === "paused" || current === "complete") {
      gameActions.setScreen("menu");
    }
    const game = new Game(canvas, {
      getScreen: () => useGameStore.getState().screen,
      setScreen: (s) => gameActions.setScreen(s),
      onHud: (h) => gameActions.setHud(h),
      onComplete: (info) => gameActions.completeLevel(info),
    });
    gameRef.current = game;
    setMuted(useGameStore.getState().save.muted);
    setMusicOn(useGameStore.getState().save.musicOn);
    startMusic();
    return () => {
      game.destroy();
      gameRef.current = null;
      stopMusic();
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    };
  }, []);

  // The song only plays outside a run; while playing, effects carry the sound.
  useEffect(() => {
    setMusicMode(screen === "playing" ? "game" : "menu");
  }, [screen]);

  const bootAudio = () => {
    const settings = useGameStore.getState().save;
    // Apply the saved switch state before unlocking, so a muted player never
    // hears a blip of the theme on the first tap.
    setMuted(settings.muted);
    setMusicOn(settings.musicOn);
    unlockAudio();
  };

  // Browsers only unlock audio on a gesture, so start it on the first tap or key.
  useEffect(() => {
    window.addEventListener("pointerdown", bootAudio, { once: true });
    window.addEventListener("keydown", bootAudio, { once: true });
    return () => {
      window.removeEventListener("pointerdown", bootAudio);
      window.removeEventListener("keydown", bootAudio);
    };
  }, []);

  const goFullscreen = () => {
    if (document.fullscreenElement) return;
    document.documentElement.requestFullscreen?.().catch(() => {});
  };

  const playLevel = (index) => {
    goFullscreen();
    setMusicMode("game");
    bootAudio();
    sfxUi();
    gameRef.current?.startLevel(index);
    gameActions.setPendingLevel(index);
    gameActions.setScreen("playing");
  };

  const nextAfter = (result) => {
    const n = result.index + 1;
    if (n < LEVELS.length) playLevel(n);
    else gameActions.setScreen("levels");
  };

  useEffect(() => {
    if (panel || (screen !== "complete" && screen !== "menu")) return undefined;
    const onKey = (e) => {
      if (e.code !== "Enter" && e.code !== "NumpadEnter") return;
      e.preventDefault();
      if (screen === "complete" && lastResult) nextAfter(lastResult);
      else playLevel(0);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen, lastResult, panel]);

  // Closing a panel pulls the latest progress back in, so a skin bought inside
  // the shop is already on the runner when the game shows again.
  const active = PANELS.find((tab) => tab.id === panel);
  // Shop and ranks open alone, with no strip of other panels. The burger menu
  // carries the rest, so only those share tabs with each other.
  const menuTabs = PANELS.filter(
    (tab) => !tab.solo && (!tab.admin || user?.role === "admin")
  );
  const tabs = active?.solo ? [] : menuTabs;

  const closePanel = () => {
    setPanel(null);
    hydrateProgress()
      .then((data) => {
        if (data) gameActions.hydrate(data);
      })
      .catch(() => {});
  };

  const overlay = screen !== "playing";
  const showBar = screen === "menu" || screen === "levels" || screen === "howto";

  return (
    <div
      className="fixed overflow-hidden bg-[#efe0c8] text-[#3a2a24]"
      style={
        rotated
          ? {
              top: "50%",
              left: "50%",
              width: "100dvh",
              height: "100vw",
              transform: "translate(-50%, -50%) rotate(90deg)",
            }
          : { top: 0, left: 0, width: "100vw", height: "100dvh" }
      }
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full touch-none"
        onContextMenu={(e) => e.preventDefault()}
      />

      {screen === "playing" && (
        <Hud
          hud={hud}
          pbTime={save?.best?.[String(hud.levelIndex)]?.time ?? null}
          muted={save.muted}
          onPause={() => {
            pulsePause();
            gameActions.setScreen("paused");
          }}
          onRestart={() => {
            pulseRestart();
            gameRef.current?.restartLevel();
          }}
          onMute={() => {
            const v = !save.muted;
            gameActions.setMuted(v);
            setMuted(v);
          }}
        />
      )}

      {showBar && (
        <PlayTopBar onOpenPanel={setPanel} showPodium={screen === "menu"} />
      )}

      {overlay && (
        <div className="absolute inset-0 overflow-y-auto overscroll-contain">
          <div
            className={
              showBar
                ? "flex min-h-full items-center justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[5.25rem]"
                : "flex min-h-full items-center justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4"
            }
          >
          {screen === "menu" && (
            <Menu onPlay={() => playLevel(0)} compact={rotated} />
          )}

          {screen === "levels" && (
            <LevelSelect
              unlocked={save.unlocked}
              best={save.best}
              onPick={playLevel}
              onBack={() => gameActions.setScreen("menu")}
              compact={rotated}
            />
          )}

          {screen === "howto" && (
            <HowTo onBack={() => gameActions.setScreen("menu")} compact={rotated} />
          )}

          {screen === "paused" && (
            <PauseMenu
              onResume={() => gameActions.setScreen("playing")}
              onRestart={() => {
                gameRef.current?.restartLevel();
                gameActions.setScreen("playing");
              }}
              onLevels={() => gameActions.setScreen("levels")}
              onMenu={() => gameActions.setScreen("menu")}
              compact={rotated}
            />
          )}

          {screen === "complete" && lastResult && (
            <CompleteCard
              result={lastResult}
              onNext={() => nextAfter(lastResult)}
              onReplay={() => playLevel(lastResult.index)}
              onMenu={() => gameActions.setScreen("menu")}
              compact={rotated}
            />
          )}
          </div>
        </div>
      )}

      {screen === "playing" && touchUi && <TouchPad />}

      <GameOverlay
        open={Boolean(panel)}
        tabs={tabs}
        title={active?.label}
        active={panel}
        onSelect={setPanel}
        onClose={closePanel}
      >
        {panel === "shop" && <Shop />}
        {panel === "leaderboard" && <Leaderboard />}
        {panel === "dashboard" && <DashboardPage />}
        {panel === "settings" && <SettingsPage />}
        {panel === "admin" && <AdminStats />}
        {panel === "activity" && <AdminActivity />}
      </GameOverlay>
    </div>
  );
}