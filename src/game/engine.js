function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }import {
  FIXED_DT,
  MAX_STEPS,
  PHYS,
  TILE,
  VIEW_H,
  VIEW_W,
} from "./types";
import { cloneLevel, THEMES } from "./levels";
import {
  bindInput,
  sampleActions,
  setInjectedKeys,
  unbindInput,
} from "./input";
import * as audio from "./audio";
import {
  SPRITE_PAD_X,
  SPRITE_PAD_Y,
  activeAccent,
  getCrate,
  getFlag,
  getLamp,
  loadSprites,
  pipFrame,
} from "./sprites";
import {
  paintAura,
  paintGroundFx,
  paintHalo,
  paintOrbit,
  paintSpark,
  skinFx,
} from "./skinFx";
import { paintHazard } from "./hazardArt";

 






function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

function aabb(
  ax,
  ay,
  aw,
  ah,
  bx,
  by,
  bw,
  bh,
) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function pingpong(
  ent,
  dt,
) {
  if (ent.path.length < 2) return;
  if (ent.wait > 0) {
    ent.wait -= dt;
    return;
  }
  const a = ent.path[0];
  const b = ent.path[1];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy) || 1;
  const dir = ent.pathI === 0 ? 1 : -1;
  ent.pathU += (dir * ent.speed * dt) / dist;
  if (ent.pathU >= 1) {
    ent.pathU = 1;
    ent.pathI = 1;
    ent.wait = 0.35;
  } else if (ent.pathU <= 0) {
    ent.pathU = 0;
    ent.pathI = 0;
    ent.wait = 0.35;
  }
  ent.x = a.x + dx * ent.pathU;
  ent.y = a.y + dy * ent.pathU;
}

export class Game {
  
  
  
  
  
  __init() {this.crates = []}
  __init2() {this.particles = []}
  __init3() {this.ghosts = []}
  __init4() {this.camX = 0}
  __init5() {this.camY = 0}
  __init6() {this.trauma = 0}
  __init7() {this.flash = 0}
  __init8() {this.flashColor = "255,90,70"}
  __init9() {this.time = 0}
  __init10() {this.deaths = 0}
  __init11() {this.acc = 0}
  __init12() {this.last = 0}
  __init13() {this.raf = 0}
  __init14() {this.reduced = false}
  __init15() {this.titleT = 0}
  __init16() {this.completeT = 0}
  __init17() {this.hitstop = 0}
  __init18() {this.spawnX = 0}
  __init19() {this.spawnY = 0}
  __init20() {this.levelIndex = 0}
  __init21() {this.attractX = 0}
  __init22() {this.dpr = 1}
  __init23() {this.scale = 1}
  __init24() {this.ox = 0}
  __init25() {this.oy = 0}
  __init26() {this.live = false}
  __init27() {this.hudTick = 0}

  constructor(canvas, hooks) {;Game.prototype.__init.call(this);Game.prototype.__init2.call(this);Game.prototype.__init3.call(this);Game.prototype.__init4.call(this);Game.prototype.__init5.call(this);Game.prototype.__init6.call(this);Game.prototype.__init7.call(this);Game.prototype.__init8.call(this);Game.prototype.__init9.call(this);Game.prototype.__init10.call(this);Game.prototype.__init11.call(this);Game.prototype.__init12.call(this);Game.prototype.__init13.call(this);Game.prototype.__init14.call(this);Game.prototype.__init15.call(this);Game.prototype.__init16.call(this);Game.prototype.__init17.call(this);Game.prototype.__init18.call(this);Game.prototype.__init19.call(this);Game.prototype.__init20.call(this);Game.prototype.__init21.call(this);Game.prototype.__init22.call(this);Game.prototype.__init23.call(this);Game.prototype.__init24.call(this);Game.prototype.__init25.call(this);Game.prototype.__init26.call(this);Game.prototype.__init27.call(this);Game.prototype.__init28.call(this);
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unsupported");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    this.ctx = ctx;
    this.hooks = hooks;
    this.level = cloneLevel(0);
    this.player = this.makePlayer(80, 200);
    this.reduced = _nullishCoalesce(_optionalChain([window, 'access', _ => _.matchMedia, 'optionalCall', _2 => _2("(prefers-reduced-motion: reduce)"), 'access', _3 => _3.matches]), () => ( false));
    loadSprites();
    bindInput();
    this.resize();
    this.draw("menu");
    this.last = performance.now();
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
    window.addEventListener("resize", this.resize);
    this.wireControlsTest();
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.resize);
    unbindInput();
    this.live = false;
  }

  __init28() {this.resize = () => {
    const parent = _nullishCoalesce(this.canvas.parentElement, () => ( this.canvas));
    const w = parent.clientWidth || window.innerWidth;
    const h = parent.clientHeight || window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(w * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(h * this.dpr));
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    const sx = w / VIEW_W;
    const sy = h / VIEW_H;
    this.scale = Math.min(sx, sy);
    this.ox = (w - VIEW_W * this.scale) / 2;
    this.oy = (h - VIEW_H * this.scale) / 2;
  }}

  makePlayer(x, y) {
    return {
      x,
      y,
      vx: 0,
      vy: 0,
      w: PHYS.playerW,
      h: PHYS.playerH,
      facing: 1,
      grounded: false,
      coyote: 0,
      buffer: 0,
      jumpHeld: false,
      wasGrounded: false,
      rideId: null,
      prevBottom: y + PHYS.playerH,
      dead: false,
      deadT: 0,
      squash: 1,
      anim: "idle",
      frame: 0,
      frameT: 0,
      blinkT: 2,
    };
  }

  startLevel(index) {
    this.levelIndex = index;
    this.level = cloneLevel(index);
    this.spawnX = this.level.spawn.x;
    this.spawnY = this.level.spawn.y;
    this.player = this.makePlayer(this.spawnX, this.spawnY);
    this.crates = [];
    this.ghosts = [];
    this.time = 0;
    this.deaths = 0;
    this.titleT = 2.4;
    this.completeT = 0;
    this.trauma = 0;
    this.flash = 0;
    this.camX = clamp(this.player.x - VIEW_W * 0.35, 0, Math.max(0, this.level.width - VIEW_W));
    this.camY = 0;
    this.live = true;
  }

  restartLevel() {
    this.startLevel(this.levelIndex);
  }

   wireControlsTest() {
    window.__controlsTest = {
      getYaw: () => 0,
      getSpeed: () => Math.abs(this.player.vx),
      getX: () => this.player.x,
      setKeys: (codes) => setInjectedKeys(codes),
      setSteer: (v) => {
        if (v > 0.2) setInjectedKeys(["KeyA"]);
        else if (v < -0.2) setInjectedKeys(["KeyD"]);
        else setInjectedKeys([]);
      },
    };
  }

  loop(now) {
    this.raf = requestAnimationFrame(this.loop);
    const raw = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    this.acc += raw;
    const screen = this.hooks.getScreen();
    const playing = screen === "playing";
    let steps = 0;
    while (this.acc >= FIXED_DT && steps < MAX_STEPS) {
      if (playing) this.step(FIXED_DT);
      else if (screen === "menu" || screen === "levels" || screen === "howto") this.attractStep(FIXED_DT);
      this.acc -= FIXED_DT;
      steps++;
    }
    this.draw(screen);
  }

  attractStep(dt) {
    this.attractX += 28 * dt;
    this.player.anim = "run";
    this.player.frameT += dt;
    if (this.player.frameT > 0.1) {
      this.player.frameT = 0;
      this.player.frame = (this.player.frame + 1) % 4;
    }
    this.player.facing = 1;
  }

  step(dt) {
    if (this.completeT > 0) {
      this.completeT += dt;
      this.updateParticles(dt);
      this.trauma = Math.max(0, this.trauma - dt * 1.8);
      this.flash = Math.max(0, this.flash - dt);
      return;
    }
    if (this.hitstop > 0) {
      this.hitstop -= dt;
      this.updateParticles(dt * 0.3);
      return;
    }

    const actions = sampleActions();
    if (actions.pause) this.hooks.setScreen("paused");
    if (actions.restart) {
      this.restartLevel();
      return;
    }

    this.time += dt;
    this.titleT = Math.max(0, this.titleT - dt);
    this.updatePlatforms(dt);
    this.updateHazards(dt);
    this.updateTriggers();
    this.updateCrates(dt);
    if (!this.player.dead) this.updatePlayer(dt, actions.moveX, actions.jump, actions.jumpPressed);
    else this.updateDead(dt);
    this.updateCheckpoints();
    this.updateGoals();
    this.skinStep(dt);
    this.updateParticles(dt);
    this.updateGhosts(dt);
    this.updateCamera(dt);
    this.trauma = Math.max(0, this.trauma - dt * 1.7);
    this.flash = Math.max(0, this.flash - dt * 1.4);
    this.hudTick += dt;
    if (this.hudTick > 0.12) {
      this.hudTick = 0;
      this.hooks.onHud({
        deaths: this.deaths,
        time: this.time,
        levelName: this.level.name,
        levelIndex: this.levelIndex,
        checkpoint: this.level.checkpoints.some((c) => c.active),
      });
    }
  }

  solids() {
    return this.level.platforms.filter((p) => p.solid && !p.gone && p.kind !== "fake");
  }

  updatePlatforms(dt) {
    const p = this.player;
    for (const plat of this.level.platforms) {
      plat.px = plat.x;
      plat.py = plat.y;
      if (plat.kind === "moving" && plat.path.length >= 2) {
        pingpong(plat, dt);
      }
      if (plat.kind === "shift" && plat.alt) {
        plat.phase += dt;
        const wantAlt = Math.floor(plat.phase / plat.period) % 2 === 1;
        const destX = wantAlt ? plat.alt.x : plat.ox;
        const destY = wantAlt ? plat.alt.y : plat.oy;
        const k = 1 - Math.exp(-9 * dt);
        plat.x = lerp(plat.x, destX, k);
        plat.y = lerp(plat.y, destY, k);
      }
      plat.carryDx = plat.x - plat.px;
      plat.carryDy = plat.y - plat.py;

      if (plat.kind === "vanish") {
        const riding = !p.dead && p.rideId === plat.id && p.grounded;
        if (riding) plat.standT += dt;
        else plat.standT = Math.max(0, plat.standT - dt * 2.5);
        if (!plat.gone && plat.standT >= plat.vanishDelay) {
          plat.gone = true;
          plat.solid = false;
          plat.respawnT = 0;
          plat.revealed = true;
          audio.sfxVanish();
          this.burst(plat.x + plat.w / 2, plat.y, plat.w / 18, this.level.theme.platTop, 0.4);
          this.trauma = Math.min(1, this.trauma + 0.18);
          this.flash = 0.18;
          this.flashColor = "255,220,160";
        }
        if (plat.gone) {
          plat.respawnT += dt;
          if (plat.respawnT > plat.respawnDelay) {
            const blocked = aabb(p.x, p.y, p.w, p.h, plat.ox, plat.oy, plat.w, plat.h);
            if (!blocked) {
              plat.gone = false;
              plat.solid = true;
              plat.standT = 0;
              plat.x = plat.ox;
              plat.y = plat.oy;
            }
          }
        }
      }
    }
  }

  updateHazards(dt) {
    const p = this.player;
    const pcx = p.x + p.w / 2;
    const pcy = p.y + p.h / 2;
    for (const h of this.level.hazards) {
      if (h.kind === "crusher") {
        if (h.armed) pingpong(h, dt);
        if (!p.dead && aabb(p.x + 2, p.y + 2, p.w - 4, p.h - 4, h.x, h.y, h.w, h.h)) {
          h.revealed = true;
          this.kill("crush");
        }
      }
      if (h.kind === "spike" || h.kind === "hiddenSpike") {
        const cx = h.x + h.w / 2;
        const cy = h.y + h.h / 2;
        const dist = Math.hypot(pcx - cx, pcy - cy);
        if (h.kind === "hiddenSpike") {
          if (h.armed && dist < h.triggerR) {
            if (!h.visible) {
              audio.sfxTrap();
              this.flash = 0.22;
              this.flashColor = "255,80,80";
              this.trauma = Math.min(1, this.trauma + 0.25);
            }
            h.visible = true;
            h.appearT = Math.min(1, h.appearT + dt * 6);
            h.revealed = true;
          } else if (h.visible && dist > h.triggerR + 36) {
            h.appearT = Math.max(0, h.appearT - dt * 2);
            if (h.appearT <= 0) h.visible = false;
          }
        } else {
          h.visible = true;
          h.appearT = 1;
        }
        const deadly = h.visible && h.appearT > 0.35;
        if (deadly && !p.dead && aabb(p.x + 3, p.y + 8, p.w - 6, p.h - 8, h.x, h.y, h.w, h.h)) {
          h.revealed = true;
          this.kill();
        }
      }
      if (h.kind === "dropper" && h.armed) {
        h.timer += dt;
        if (h.timer >= h.interval) {
          h.timer = 0;
          this.crates.push({
            x: h.x + h.w / 2 - 14 + (Math.random() * 10 - 5),
            y: h.y,
            w: 28,
            h: 28,
            vy: 20,
            alive: true,
          });
        }
      }
      if (h.kind === "saw") {
        if (h.path.length >= 2) pingpong(h, dt);
        h.spin += dt * 9;
        const r = Math.min(h.w, h.h) / 2 - 2;
        const cx = h.x + h.w / 2;
        const cy = h.y + h.h / 2;
        if (!p.dead) {
          const nx = clamp(cx, p.x + 2, p.x + p.w - 2);
          const ny = clamp(cy, p.y + 2, p.y + p.h - 2);
          if (Math.hypot(cx - nx, cy - ny) < r) {
            h.revealed = true;
            this.kill("crush");
          }
        }
      }
      if (h.kind === "beam") {
        h.phase += dt;
        h.visible = h.phase % h.interval < h.interval * h.duty;
        if (h.visible) h.revealed = true;
        if (
          h.visible &&
          !p.dead &&
          aabb(p.x + 3, p.y + 2, p.w - 6, p.h - 2, h.x, h.y, h.w, h.h)
        ) {
          this.kill();
        }
      }
    }
  }

  updateTriggers() {
    const p = this.player;
    if (p.dead) return;
    for (const t of this.level.triggers) {
      if (t.fired && t.once) continue;
      if (aabb(p.x, p.y, p.w, p.h, t.x, t.y, t.w, t.h)) {
        t.fired = true;
        t.revealed = true;
        audio.sfxTrap();
        this.flash = 0.28;
        this.flashColor = "255,200,140";
        this.trauma = Math.min(1, this.trauma + 0.22);
        for (const id of t.targetIds) {
          const plat = this.level.platforms.find((x) => x.id === id);
          if (plat && t.action === "vanish") {
            plat.gone = true;
            plat.solid = false;
            plat.revealed = true;
            this.burst(plat.x + plat.w / 2, plat.y, 10, this.level.theme.plat, 0.5);
          }
          const haz = this.level.hazards.find((x) => x.id === id);
          if (!haz) continue;
          if (t.action === "arm" || t.action === "drop") haz.armed = true;
          if (t.action === "drop") haz.timer = haz.interval;
          if (t.action === "spikes") {
            haz.armed = true;
            haz.visible = true;
            haz.appearT = 1;
            haz.revealed = true;
          }
        }
      }
    }
  }

  updateCrates(dt) {
    const p = this.player;
    for (const c of this.crates) {
      if (!c.alive) continue;
      c.vy = Math.min(1100, c.vy + 2400 * dt);
      c.y += c.vy * dt;
      if (c.y > this.level.height + 40) c.alive = false;
      if (!p.dead && aabb(p.x + 2, p.y + 2, p.w - 4, p.h - 4, c.x, c.y, c.w, c.h)) this.kill("crush");
    }
    if (this.crates.length > 40) this.crates = this.crates.filter((c) => c.alive);
  }

  updatePlayer(dt, moveX, jump, jumpPressed) {
    const p = this.player;
    if (jumpPressed) p.buffer = PHYS.buffer;
    else p.buffer = Math.max(0, p.buffer - dt);
    p.jumpHeld = jump;

    if (p.rideId) {
      const ride = this.level.platforms.find((x) => x.id === p.rideId);
      if (ride) {
        p.x += ride.carryDx;
        p.y += ride.carryDy;
      }
    }

    const accel = p.grounded ? PHYS.accelGround : PHYS.accelAir;
    if (moveX !== 0) {
      p.vx += moveX * accel * dt;
      p.facing = moveX < 0 ? -1 : 1;
    } else if (p.grounded) {
      const fr = PHYS.friction * dt;
      if (Math.abs(p.vx) <= fr) p.vx = 0;
      else p.vx -= Math.sign(p.vx) * fr;
    } else {
      p.vx *= 1 - 1.2 * dt;
    }
    p.vx = clamp(p.vx, -PHYS.maxRun, PHYS.maxRun);

    if (p.grounded) p.coyote = PHYS.coyote;
    else p.coyote = Math.max(0, p.coyote - dt);

    const canJump = p.coyote > 0;
    if (p.buffer > 0 && canJump) {
      p.vy = PHYS.jumpVel;
      p.grounded = false;
      p.coyote = 0;
      p.buffer = 0;
      p.rideId = null;
      p.squash = 1.22;
      audio.sfxJump();
      this.puff(p.x + p.w / 2, p.y + p.h, this.level.theme.platTop, 4, 0.7);
      this.ring(p.x + p.w / 2, p.y + p.h, activeAccent(), 5, 20, 0.34);
    }
    if (!jump && p.vy < 0) p.vy *= Math.pow(PHYS.jumpCut, dt * 8);

    let g = p.vy < 0 ? PHYS.gravityUp : PHYS.gravityDown;
    if (Math.abs(p.vy) < PHYS.apexWindow) g = PHYS.apexGravity;
    p.vy = Math.min(PHYS.maxFall, p.vy + g * dt);

    const solids = this.solids();
    const steps = Math.max(1, Math.ceil((Math.max(Math.abs(p.vx), Math.abs(p.vy)) * dt) / 12));
    const sdt = dt / steps;
    p.wasGrounded = p.grounded;
    for (let i = 0; i < steps; i++) this.moveAxis(p, solids, sdt);

    if (p.grounded && !p.wasGrounded) {
      audio.sfxLand();
      p.squash = 0.78;
      this.puff(p.x + p.w / 2, p.y + p.h, this.level.theme.platTop, 6, 0.9);
      this.ring(p.x + p.w / 2, p.y + p.h - 2, activeAccent(), 6, 26, 0.4);
    }

    if (p.grounded && Math.abs(p.vx) > 60) {
      p.stepT = (p.stepT ?? 34) - Math.abs(p.vx) * dt;
      if (p.stepT <= 0) {
        p.stepT = 42;
        audio.sfxStep();
        this.puff(p.x + p.w / 2 - p.facing * 8, p.y + p.h - 1, this.level.theme.platTop, 2, 0.4);
      }
    } else {
      p.stepT = 34;
    }
    p.squash += (1 - p.squash) * (1 - Math.exp(-14 * dt));

    if (p.y > this.level.height + 20) this.kill("fall");

    p.blinkT -= dt;
    if (p.blinkT < 0) p.blinkT = 2 + Math.random() * 3;
    p.frameT += dt;
    if (p.dead) p.anim = "hurt";
    else if (!p.grounded) p.anim = "jump";
    else if (Math.abs(p.vx) > 30) p.anim = "run";
    else p.anim = "idle";
    const fps = p.anim === "run" ? 0.08 : p.anim === "idle" ? 0.16 : 0.12;
    if (p.frameT > fps) {
      p.frameT = 0;
      p.frame = (p.frame + 1) % 4;
    }
    if (p.anim === "jump") p.frame = p.vy < -80 ? 1 : p.vy < 80 ? 2 : 3;
  }

  moveAxis(p, solids, dt) {
    p.x += p.vx * dt;
    for (const s of solids) {
      if (s.kind === "oneway") continue;
      if (!aabb(p.x, p.y, p.w, p.h, s.x, s.y, s.w, s.h)) continue;
      if (p.vx > 0) p.x = s.x - p.w;
      else if (p.vx < 0) p.x = s.x + s.w;
      else {
        const dl = p.x + p.w - s.x;
        const dr = s.x + s.w - p.x;
        if (dl < dr) p.x = s.x - p.w;
        else p.x = s.x + s.w;
      }
      p.vx = 0;
    }

    p.y += p.vy * dt;
    let grounded = false;
    let ride = null;
    for (const s of solids) {
      if (!aabb(p.x, p.y, p.w, p.h, s.x, s.y, s.w, s.h)) continue;
      const fromAbove = p.prevBottom <= s.y + 6;
      if (s.kind === "oneway" && (p.vy < 0 || !fromAbove)) continue;
      if (p.vy > 0 || fromAbove) {
        p.y = s.y - p.h;
        p.vy = 0;
        grounded = true;
        ride = s.id;
      } else {
        p.y = s.y + s.h;
        p.vy = 0;
      }
    }
    p.grounded = grounded;
    p.rideId = ride;
    p.prevBottom = p.y + p.h;
    p.x = clamp(p.x, 0, this.level.width - p.w);
  }

  updateDead(dt) {
    const p = this.player;
    p.deadT += dt;
    p.anim = "hurt";
    p.frameT += dt;
    if (p.frameT > 0.1) {
      p.frameT = 0;
      p.frame = Math.min(3, p.frame + 1);
    }
    p.vy += PHYS.gravityDown * dt * 0.4;
    p.y += p.vy * dt * 0.35;
    if (p.deadT > 0.6) this.respawn();
  }

  kill(cause = "hit") {
    const p = this.player;
    if (p.dead || this.completeT > 0) return;
    p.dead = true;
    p.deadT = 0;
    p.anim = "hurt";
    p.frame = 0;
    this.deaths += 1;
    audio.sfxDeath(cause);
    this.trauma = Math.min(1, this.trauma + 0.75);
    this.flash = 0.55;
    this.flashColor = "220,50,50";
    this.hitstop = this.reduced ? 0 : 0.07;
    this.ghosts.push({ x: p.x, y: p.y, facing: p.facing, life: 7 });
    this.burst(p.x + p.w / 2, p.y + p.h / 2, 18, "#e85d4c", 0.7);
    this.burst(p.x + p.w / 2, p.y + p.h / 2, 8, activeAccent(), 1.1);
    this.ring(p.x + p.w / 2, p.y + p.h / 2, "#ff7a63", 8, 44, 0.5);
    this.revealNear(p.x + p.w / 2, p.y + p.h);
  }

  revealNear(x, y) {
    for (const plat of this.level.platforms) {
      if (plat.kind === "fake" && Math.abs(plat.x + plat.w / 2 - x) < 90 && Math.abs(plat.y - y) < 70) {
        plat.revealed = true;
      }
    }
    for (const h of this.level.hazards) {
      if (Math.hypot(h.x + h.w / 2 - x, h.y - y) < 110) h.revealed = true;
    }
    for (const t of this.level.triggers) {
      if (aabb(x - 40, y - 40, 80, 80, t.x, t.y, t.w, t.h)) t.revealed = true;
    }
  }

  respawn() {
    this.player = this.makePlayer(this.spawnX, this.spawnY);
    this.crates = [];
    this.flash = 0.2;
    this.flashColor = "180,210,255";
    this.camX = clamp(this.player.x - VIEW_W * 0.35, 0, Math.max(0, this.level.width - VIEW_W));
  }

  updateCheckpoints() {
    const p = this.player;
    if (p.dead) return;
    for (const c of this.level.checkpoints) {
      if (c.active) continue;
      if (aabb(p.x, p.y, p.w, p.h, c.x, c.y, c.w, c.h)) {
        c.active = true;
        this.spawnX = c.x + 4;
        this.spawnY = this.level.spawn.y;
        const floor = this.solids()
          .filter((s) => s.x < c.x + 20 && s.x + s.w > c.x)
          .sort((a, b) => a.y - b.y)[0];
        if (floor) this.spawnY = floor.y - PHYS.playerH;
        audio.sfxCheckpoint();
        this.burst(c.x + 14, c.y + 10, 10, "#f3efe6", 0.45);
        this.ring(c.x + 14, c.y + 14, "#ffd166", 8, 40, 0.55);
      }
    }
  }

  updateGoals() {
    const p = this.player;
    if (p.dead) return;
    for (const g of this.level.goals) {
      if (g.used) continue;
      if (!aabb(p.x, p.y, p.w, p.h, g.x, g.y, g.w, g.h)) continue;
      if (g.fake) {
        g.used = true;
        audio.sfxTrap();
        this.flash = 0.4;
        this.flashColor = "255,180,80";
        this.trauma = Math.min(1, this.trauma + 0.4);
        this.burst(g.x + 16, g.y + 20, 14, "#e85d4c", 0.6);
        for (const t of this.level.triggers) {
          if (aabb(g.x, g.y, g.w, g.h, t.x - 20, t.y - 20, t.w + 40, t.h + 40) || t.action === "vanish") {
            t.fired = false;
            t.once = false;
            // fire vanish floors near the fake flag
          }
        }
        // Only crumble boards that come back on their own — dropping a solid
        // floor here would leave the respawn point with nothing under it.
        for (const plat of this.level.platforms) {
          if (
            plat.kind === "vanish" &&
            plat.y >= g.y &&
            plat.x < g.x + g.w + 40 &&
            plat.x + plat.w > g.x - 40
          ) {
            plat.gone = true;
            plat.solid = false;
            plat.revealed = true;
          }
        }
        this.kill();
      } else {
        g.used = true;
        this.completeT = 0.01;
        audio.sfxWin();
        this.flash = 0.35;
        this.flashColor = "180,255,170";
        this.confetti();
        this.hooks.onComplete({ time: this.time, deaths: this.deaths, index: this.levelIndex });
      }
    }
  }

  updateCamera(dt) {
    const p = this.player;
    const look = p.x + p.facing * 78;
    const targetX = clamp(look - VIEW_W * 0.42, 0, Math.max(0, this.level.width - VIEW_W));
    const k = 1 - Math.exp(-5.5 * dt);
    this.camX += (targetX - this.camX) * k;
    const targetY = clamp(p.y - VIEW_H * 0.58, 0, Math.max(0, this.level.height - VIEW_H));
    this.camY += (targetY - this.camY) * k;
  }

  burst(x, y, n, color, force) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        alive: true,
        kind: "spark",
        x,
        y,
        vx: (Math.random() - 0.5) * 260 * force,
        vy: -Math.random() * 220 * force - 40,
        life: 0.35 + Math.random() * 0.4,
        max: 0.7,
        size: 2 + Math.random() * 3,
        color,
        gravity: 520,
        drag: 0.6,
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 9,
      });
    }
  }

  // Soft dust that puffs outwards and settles instead of flying off screen.
  puff(x, y, color, n, force = 0.5) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        alive: true,
        kind: "dust",
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 120 * force,
        vy: -20 - Math.random() * 60 * force,
        life: 0.3 + Math.random() * 0.3,
        max: 0.6,
        size: 2.5 + Math.random() * 3,
        color,
        gravity: 90,
        drag: 2.6,
      });
    }
  }

  // A quick expanding ring: jumps, landings, pickups.
  ring(x, y, color, r0 = 6, r1 = 24, life = 0.42) {
    this.particles.push({
      alive: true,
      kind: "ring",
      x,
      y,
      vx: 0,
      vy: 0,
      life,
      max: life,
      size: 3,
      color,
      gravity: 0,
      r0,
      r1,
    });
  }

  confetti() {
    for (let i = 0; i < 60; i++) {
      const colors = ["#e85d4c", "#6ecb8b", "#f3efe6", "#e8c56b", "#7eb8d4"];
      this.particles.push({
        alive: true,
        x: this.player.x + Math.random() * 80 - 20,
        y: this.player.y - 20,
        vx: (Math.random() - 0.5) * 280,
        vy: -80 - Math.random() * 220,
        life: 1.2 + Math.random(),
        max: 2,
        size: 3 + Math.random() * 3,
        color: colors[i % colors.length],
        gravity: 280,
      });
    }
  }

  // The equipped skin's own trail: motes streaming off the runner that get
  // thicker with the price of the skin, a coloured ring on every landing and,
  // at the top tier, wind streaks while airborne. It all feeds the same pool
  // the rest of the game already draws.
  skinStep(dt) {
    const p = this.player;
    const fx = skinFx();
    const moving = Math.abs(p.vx) > 40;
    const rate = fx.motes * (moving ? 1 : 0.3);
    this.fxAcc = (this.fxAcc || 0) + dt * rate;
    const spawn = Math.floor(this.fxAcc);
    this.fxAcc -= spawn;
    if (!p.dead) {
      for (let i = 0; i < spawn; i += 1) {
        this.particles.push({
          alive: true,
          kind: "dust",
          x: p.x + p.w / 2 - p.facing * (8 + Math.random() * 10) + (Math.random() - 0.5) * 8,
          y: p.y + p.h - 4 - Math.random() * p.h * 0.75,
          vx: -p.facing * (26 + Math.random() * 40),
          vy: -18 - Math.random() * 34,
          life: 0.34 + Math.random() * 0.3,
          max: 0.64,
          size: 1.4 + Math.random() * (1 + fx.tier * 0.45),
          color: fx.color,
          gravity: -26,
          drag: 1.7,
        });
      }
      if (fx.tier >= 2 && !p.grounded && Math.random() < 0.35 + fx.tier * 0.08) {
        this.particles.push({
          alive: true,
          kind: "streak",
          x: p.x + p.w / 2 + (Math.random() - 0.5) * 18,
          y: p.y + Math.random() * p.h,
          vx: -p.facing * (240 + Math.random() * 120),
          vy: 0,
          life: 0.16 + Math.random() * 0.12,
          max: 0.28,
          size: 2,
          len: 12 + Math.random() * (10 + fx.tier * 6),
          color: fx.color,
          gravity: 0,
          drag: 0.5,
        });
      }
      // Top tiers throw their own sparkles off the runner, not just dust.
      if (fx.tier >= 3 && Math.random() < 0.45) {
        this.particles.push({
          alive: true,
          kind: "star",
          x: p.x + p.w / 2 + (Math.random() - 0.5) * (p.w + 12),
          y: p.y + p.h * (0.15 + Math.random() * 0.7),
          vx: -p.facing * (20 + Math.random() * 40),
          vy: -40 - Math.random() * 50,
          life: 0.5 + Math.random() * 0.35,
          max: 0.85,
          size: 1.8 + Math.random() * 1.8,
          color: fx.color,
          gravity: -22,
          drag: 1.5,
        });
      }
    }
    if (p.grounded && this.fxAir && !p.dead) {
      const footX = p.x + p.w / 2;
      const footY = p.y + p.h;
      this.ring(footX, footY, fx.color, 6, 18 + fx.tier * 6, 0.4);
      if (fx.tier >= 3) this.burst(footX, footY, 4 + fx.tier * 2, fx.color, 0.45);
      if (fx.tier >= 4) this.ring(footX, footY, fx.color, 12, 66, 0.55);
    }
    this.fxAir = !p.grounded;
  }

  updateParticles(dt) {
    for (const q of this.particles) {
      if (!q.alive) continue;
      q.life -= dt;
      q.vy += q.gravity * dt;
      if (q.drag) {
        const k = 1 - q.drag * dt;
        q.vx *= k;
        q.vy *= k;
      }
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      if (q.spin) q.rot = (q.rot || 0) + q.spin * dt;
      if (q.life <= 0) q.alive = false;
    }
    if (this.particles.length > 260) this.particles = this.particles.filter((q) => q.alive);
  }

  updateGhosts(dt) {
    for (const g of this.ghosts) g.life -= dt;
    this.ghosts = this.ghosts.filter((g) => g.life > 0);
  }

  draw(screen) {
    const ctx = this.ctx;
    const { canvas } = this;
    const w = canvas.width / this.dpr;
    const h = canvas.height / this.dpr;
    const attract = screen === "menu" || screen === "levels" || screen === "howto";
    const theme = attract ? THEMES.meadow : this.level.theme;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#14161c";
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(this.ox, this.oy);
    ctx.scale(this.scale, this.scale);

    // the whole screen in scene coordinates, so the scenery can bleed past the play area
    const vx0 = -this.ox / this.scale;
    const vx1 = (w - this.ox) / this.scale;
    const vy0 = -this.oy / this.scale;
    const vy1 = (h - this.oy) / this.scale;

    let camX = attract ? this.attractX : this.camX;
    let camY = attract ? 0 : this.camY;
    if (!this.reduced && this.trauma > 0 && !attract) {
      const mag = this.trauma * this.trauma * 10;
      camX += Math.sin(performance.now() / 18) * mag;
      camY += Math.cos(performance.now() / 21) * mag * 0.7;
    }
    camX = Math.round(camX);
    camY = Math.round(camY);

    const bleed = ctx.createLinearGradient(0, vy0, 0, Math.max(VIEW_H, vy1));
    bleed.addColorStop(0, theme.skyTop);
    bleed.addColorStop(1, theme.skyBot);
    ctx.fillStyle = bleed;
    ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);

    this.drawSky(ctx, theme, vx0, vy0, vx1, vy1);

    if (attract) {
      this.drawHills(ctx, theme, camX, vx0, vx1, vy1);
      this.drawAttract(ctx, theme, camX, vx0, vx1, vy1);
    } else {
      this.drawHills(ctx, theme, camX, vx0, vx1, vy1);
      this.drawWorld(ctx, camX, camY, vx0, vx1, vy1);
    }

    if (this.flash > 0 && !attract) {
      ctx.fillStyle = `rgba(${this.flashColor},${this.flash * 0.35})`;
      ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
    }

    if (!attract && this.titleT > 0) {
      const a = Math.min(1, this.titleT, 2.4 - this.titleT);
      ctx.fillStyle = `rgba(20,22,28,${0.28 * a})`;
      ctx.fillRect(vx0, VIEW_H * 0.36, vx1 - vx0, 88);
      ctx.textAlign = "center";
      ctx.fillStyle = `rgba(243,239,230,${a})`;
      ctx.font = "600 28px Fraunces, Georgia, serif";
      ctx.fillText(this.level.name, VIEW_W / 2, VIEW_H * 0.36 + 38);
      ctx.font = "500 14px Figtree, sans-serif";
      ctx.fillStyle = `rgba(154,160,173,${a})`;
      ctx.fillText(this.level.subtitle, VIEW_W / 2, VIEW_H * 0.36 + 64);
    }

    ctx.restore();
  }

  drawSky(ctx, theme, vx0 = 0, vy0 = 0, vx1 = VIEW_W, vy1 = VIEW_H) {
    const g = ctx.createLinearGradient(0, vy0, 0, Math.max(VIEW_H, vy1));
    g.addColorStop(0, theme.skyTop);
    g.addColorStop(1, theme.skyBot);
    ctx.fillStyle = g;
    ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
    ctx.fillStyle = theme.sun;
    ctx.beginPath();
    ctx.arc(Math.min(vx1 - 90, VIEW_W * 0.82), Math.max(vy0 + 64, 72), 36, 0, Math.PI * 2);
    ctx.fill();
  }

  drawHills(ctx, theme, camX, x0 = 0, x1 = VIEW_W, yBottom = VIEW_H) {
    const layers = [
      { color: theme.hillFar, par: 0.15, y: 280, amp: 28 },
      { color: theme.hillMid, par: 0.28, y: 330, amp: 36 },
      { color: theme.hillNear, par: 0.45, y: 390, amp: 26 },
    ];
    for (const L of layers) {
      ctx.fillStyle = L.color;
      ctx.beginPath();
      ctx.moveTo(x0, yBottom);
      for (let x = x0; x <= x1; x += 16) {
        const wx = x + camX * L.par;
        const y = L.y + Math.sin(wx * 0.01 + L.y) * L.amp + Math.sin(wx * 0.023) * L.amp * 0.4;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(x1, yBottom);
      ctx.closePath();
      ctx.fill();
    }
  }

  drawAttract(ctx, theme, camX, x0 = 0, x1 = VIEW_W, yBottom = VIEW_H) {
    const gy = 430;
    const span = x1 - x0;
    ctx.fillStyle = theme.platEdge;
    ctx.fillRect(x0, gy + 14, span, yBottom - gy);
    ctx.fillStyle = theme.plat;
    ctx.fillRect(x0, gy, span, 18);
    ctx.fillStyle = theme.platTop;
    ctx.fillRect(x0, gy, span, 7);
    // Runs back and forth along the stage instead of scrolling in from off screen,
    // so the character is visible from the very first frame.
    const track = Math.max(120, span * 0.62);
    const t = (this.attractX * 1.5) % (track * 2);
    const dir = t < track ? 1 : -1;
    const x = x0 + span * 0.18 + (dir === 1 ? t : track * 2 - t);
    this.player.x = x;
    this.player.y = gy - this.player.h;
    this.player.grounded = true;
    this.player.facing = dir;
    this.drawPip(ctx, 0, 0);
  }

  drawWorld(ctx, camX, camY, vx0 = 0, vx1 = VIEW_W, vy1 = VIEW_H) {
    const lvl = this.level;
    ctx.save();
    ctx.translate(-camX, -camY);

    const worldLeft = camX + vx0;
    const worldRight = camX + vx1;
    const floorY = 14 * TILE;
    const floorDepth = Math.max(160, vy1 + camY - floorY + 40);

    // Extend outer ground wings smoothly when the display is wider than 16:9
    if (worldLeft < 0) {
      this.drawPlat(ctx, { kind: "solid", x: worldLeft - 4, y: floorY, w: -worldLeft + 8, h: floorDepth }, lvl.theme);
    }
    if (worldRight > lvl.width) {
      this.drawPlat(ctx, { kind: "solid", x: lvl.width - 4, y: floorY, w: worldRight - lvl.width + 8, h: floorDepth }, lvl.theme);
    }

    ctx.fillStyle = lvl.theme.pit;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(worldLeft, lvl.height - 36, vx1 - vx0, Math.max(120, vy1 + camY - (lvl.height - 36) + 40));
    ctx.globalAlpha = 1;

    for (const t of lvl.triggers) {
      if (!t.revealed) continue;
      ctx.fillStyle = "rgba(232,93,76,0.12)";
      ctx.fillRect(t.x, t.y, t.w, t.h);
      ctx.strokeStyle = "rgba(232,93,76,0.35)";
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(t.x, t.y, t.w, t.h);
      ctx.setLineDash([]);
    }

    for (const plat of lvl.platforms) this.drawPlat(ctx, plat, lvl.theme);
    for (const h of lvl.hazards) this.drawHazard(ctx, h, lvl.theme);
    for (const c of this.crates) if (c.alive) this.drawCrate(ctx, c);
    for (const cp of lvl.checkpoints) this.drawCheckpoint(ctx, cp);
    for (const g of lvl.goals) if (!g.used) this.drawGoal(ctx, g, g.fake);
    for (const g of this.ghosts) {
      ctx.globalAlpha = Math.min(0.45, g.life / 7);
      const img = pipFrame("hurt", 2);
      if (img) {
        const gw = 48 * (1 + SPRITE_PAD_X * 2);
        const gh = 48 * (1 + SPRITE_PAD_Y * 2);
        ctx.save();
        ctx.translate(g.x + 11, g.y + 28);
        ctx.scale(g.facing, 1);
        ctx.drawImage(img, -gw / 2, -48 * (1 + SPRITE_PAD_Y), gw, gh);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    for (const q of this.particles) {
      if (!q.alive) continue;
      const a = clamp(q.life / q.max, 0, 1);
      if (q.kind === "ring") {
        const t = 1 - a;
        ctx.globalAlpha = a * 0.85;
        ctx.strokeStyle = q.color;
        ctx.lineWidth = Math.max(1, q.size * (1 - t * 0.7));
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.r0 + (q.r1 - q.r0) * t, 0, Math.PI * 2);
        ctx.stroke();
      } else if (q.kind === "dust") {
        ctx.globalAlpha = a * 0.7;
        ctx.fillStyle = q.color;
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.size * (0.7 + (1 - a) * 1.6), 0, Math.PI * 2);
        ctx.fill();
      } else if (q.kind === "star") {
        paintSpark(ctx, q.x, q.y, q.size * (0.5 + a), q.color, a);
      } else if (q.kind === "streak") {
        ctx.globalAlpha = a * 0.75;
        ctx.strokeStyle = q.color;
        ctx.lineWidth = Math.max(1.2, q.size * 0.7);
        ctx.beginPath();
        ctx.moveTo(q.x, q.y);
        ctx.lineTo(q.x + (q.len || 14), q.y);
        ctx.stroke();
      } else {
        ctx.globalAlpha = a;
        ctx.fillStyle = q.color;
        if (q.rot) {
          ctx.save();
          ctx.translate(q.x, q.y);
          ctx.rotate(q.rot);
          ctx.fillRect(-q.size / 2, -q.size / 2, q.size, q.size);
          ctx.restore();
        } else {
          ctx.fillRect(q.x, q.y, q.size, q.size);
        }
      }
      ctx.globalAlpha = 1;
    }
    this.drawPip(ctx, camX, camY);
    ctx.restore();
  }

  drawPlat(ctx, plat, theme) {
    let alpha = 1;
    if (plat.kind === "fake" && plat.revealed) alpha = 0.42;
    if (plat.kind === "vanish" && plat.gone) alpha = 0.12;
    if (plat.kind === "vanish" && plat.standT > 0 && !plat.gone) {
      alpha = 1 - (plat.standT / plat.vanishDelay) * 0.35;
    }
    ctx.globalAlpha = alpha;
    const shake =
      plat.kind === "vanish" && plat.standT > plat.vanishDelay * 0.45 && !plat.gone
        ? Math.sin(performance.now() / 18) * 2
        : 0;
    const x = plat.x + shake;
    const y = plat.y;
    const r = 6;
    ctx.fillStyle = theme.platEdge;
    roundRect(ctx, x, y, plat.w, plat.h, r);
    ctx.fill();
    ctx.fillStyle = theme.plat;
    roundRect(ctx, x, y, plat.w, Math.max(12, plat.h - 6), r);
    ctx.fill();
    ctx.fillStyle = theme.platTop;
    roundRect(ctx, x, y, plat.w, 8, { tl: r, tr: r, br: 0, bl: 0 });
    ctx.fill();
    if (plat.kind === "oneway") {
      ctx.strokeStyle = "rgba(255,250,240,0.45)";
      ctx.setLineDash([7, 5]);
      ctx.strokeRect(x + 1.5, y + 1.5, plat.w - 3, Math.max(14, plat.h - 3));
      ctx.setLineDash([]);
    }
    if (plat.kind === "fake" && plat.revealed) {
      ctx.strokeStyle = "rgba(232,93,76,0.7)";
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(x + 2, y + 2, plat.w - 4, plat.h - 4);
      ctx.setLineDash([]);
    }
    ctx.globalAlpha = 1;
  }

  drawHazard(ctx, h) {
    paintHazard(ctx, h);
  }

  drawCrate(ctx, c) {
    const img = getCrate();
    if (img) ctx.drawImage(img, c.x - 4, c.y - 4, c.w + 8, c.h + 8);
    else {
      ctx.fillStyle = "#c9a06a";
      ctx.fillRect(c.x, c.y, c.w, c.h);
    }
  }

  drawCheckpoint(ctx, c) {
    const img = getLamp();
    const bob = Math.sin(performance.now() / 400) * 3;
    if (img) ctx.drawImage(img, c.x - 6, c.y + bob - 8, 40, 52);
    if (c.active) {
      ctx.fillStyle = "rgba(243,239,230,0.25)";
      ctx.beginPath();
      ctx.arc(c.x + 14, c.y + 16 + bob, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawGoal(ctx, g, fake) {
    const img = getFlag();
    const wave = Math.sin(performance.now() / 280) * 2;
    if (img) {
      ctx.save();
      if (fake) ctx.globalAlpha = 0.96;
      ctx.drawImage(img, g.x - 4, g.y + wave, 48, 72);
      ctx.restore();
    } else {
      ctx.fillStyle = "#c9a05a";
      ctx.fillRect(g.x + 8, g.y, 5, 70);
      ctx.fillStyle = fake ? "#c45d3c" : "#e85d4c";
      ctx.fillRect(g.x + 13, g.y + 4, 28, 18);
    }
  }

  drawPip(ctx, _camX, _camY) {
    const p = this.player;
    const anim = p.anim;
    let frame = p.frame;
    if (anim === "jump") frame = p.vy < -80 ? 1 : p.vy < 80 ? 2 : 3;
    if (anim === "hurt") frame = Math.min(3, Math.floor(p.deadT * 8));
    const img = pipFrame(anim, frame);
    const dw = 50;
    const dh = 50 * p.squash;
    const dx = p.x + p.w / 2;
    const dy = p.y + p.h;
    // The skin's signature: a light column and aura behind the runner, a halo
    // rolling out of the feet, and orbiting sparks that sweep in front — each
    // layer switched on by price, so an expensive hero looks the part.
    const fx = skinFx();
    if (!p.dead) {
      const now = performance.now();
      const r = 32 + fx.tier * 5;
      paintHalo(ctx, dx, dy, r, fx, now);
      paintAura(ctx, dx, dy - 24, r, fx, now);
      paintGroundFx(ctx, dx, dy, 17 + fx.tier * 3.5, fx, now);
    }
    // soft contact shadow, so the runner sits on the platform
    ctx.fillStyle = "rgba(58,42,36,0.15)";
    ctx.beginPath();
    ctx.ellipse(dx, dy + 2, 15, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(dx, dy);
    ctx.scale(p.facing, 1);
    if (img) {
      const paddedW = dw * (1 + SPRITE_PAD_X * 2);
      const paddedH = dh * (1 + SPRITE_PAD_Y * 2);
      ctx.drawImage(img, -paddedW / 2, -dh * (1 + SPRITE_PAD_Y) + 2, paddedW, paddedH);
    }
    else {
      ctx.fillStyle = "#e8a07c";
      ctx.beginPath();
      ctx.ellipse(0, -16, 13, 14 * p.squash, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1a1c20";
      ctx.beginPath();
      ctx.arc(-4, -19, 2, 0, Math.PI * 2);
      ctx.arc(4, -19, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (!p.dead) {
      paintOrbit(ctx, dx, dy - 24, (32 + fx.tier * 5) * 1.2, fx, performance.now());
    }
  }
}

function roundRect(
  ctx,
  x,
  y,
  w,
  h,
  r,
) {
  const o = typeof r === "number" ? { tl: r, tr: r, br: r, bl: r } : r;
  ctx.beginPath();
  ctx.moveTo(x + o.tl, y);
  ctx.lineTo(x + w - o.tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + o.tr);
  ctx.lineTo(x + w, y + h - o.br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - o.br, y + h);
  ctx.lineTo(x + o.bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - o.bl);
  ctx.lineTo(x, y + o.tl);
  ctx.quadraticCurveTo(x, y, x + o.tl, y);
  ctx.closePath();
}