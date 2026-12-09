function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } }import { PHYS, TILE, } from "./types";

export const THEMES = {
  meadow: {
    id: "meadow",
    skyTop: "#9fd6ea",
    skyBot: "#e7f4c8",
    hillFar: "#7dbb8a",
    hillMid: "#5ea36f",
    hillNear: "#3f8a58",
    plat: "#c9844a",
    platTop: "#e8c56b",
    platEdge: "#8a542c",
    pit: "#3d2a22",
    accent: "#6ecb8b",
    sun: "#ffe08a",
  },
  hollow: {
    id: "hollow",
    skyTop: "#87c3e0",
    skyBot: "#f3e2b8",
    hillFar: "#8caf72",
    hillMid: "#6e9458",
    hillNear: "#547844",
    plat: "#d0925c",
    platTop: "#f0d08a",
    platEdge: "#8c5a32",
    pit: "#3a241c",
    accent: "#e8a07c",
    sun: "#ffd27a",
  },
  thorn: {
    id: "thorn",
    skyTop: "#f0b7c4",
    skyBot: "#f7dcc6",
    hillFar: "#d47b8c",
    hillMid: "#c45d72",
    hillNear: "#a4465c",
    plat: "#c97858",
    platTop: "#efc39a",
    platEdge: "#8b4a36",
    pit: "#3b1f28",
    accent: "#e85d4c",
    sun: "#ffd0a8",
  },
  cloud: {
    id: "cloud",
    skyTop: "#8ec8f0",
    skyBot: "#d8eefc",
    hillFar: "#9ec9e8",
    hillMid: "#7eb0d6",
    hillNear: "#5d96be",
    plat: "#d9c4a0",
    platTop: "#f4ead4",
    platEdge: "#a89070",
    pit: "#2a3d55",
    accent: "#7eb8d4",
    sun: "#fff6d2",
  },
  grove: {
    id: "grove",
    skyTop: "#6eb8c8",
    skyBot: "#cfe8c6",
    hillFar: "#4f9a8c",
    hillMid: "#3d7f74",
    hillNear: "#2e665e",
    plat: "#4f8f78",
    platTop: "#b7d989",
    platEdge: "#2f5c4c",
    pit: "#1c2e2a",
    accent: "#6ecb8b",
    sun: "#ffe9a8",
  },
  canyon: {
    id: "canyon",
    skyTop: "#f0a06a",
    skyBot: "#f6d09a",
    hillFar: "#d47a48",
    hillMid: "#c05e32",
    hillNear: "#9a4524",
    plat: "#c46a3c",
    platTop: "#e8b06a",
    platEdge: "#7a3418",
    pit: "#3a1c12",
    accent: "#e85d4c",
    sun: "#ffcc77",
  },
  crystal: {
    id: "crystal",
    skyTop: "#6a7ec8",
    skyBot: "#c5b8e8",
    hillFar: "#5b6aad",
    hillMid: "#4a5594",
    hillNear: "#3a4278",
    plat: "#7b6bb0",
    platTop: "#c9b8f0",
    platEdge: "#4a3d78",
    pit: "#1c1738",
    accent: "#a99be8",
    sun: "#f0e4ff",
  },
  gilt: {
    id: "gilt",
    skyTop: "#f0c878",
    skyBot: "#f7e8c4",
    hillFar: "#d4b06a",
    hillMid: "#c4984c",
    hillNear: "#a87a32",
    plat: "#c9a05a",
    platTop: "#f3e0a8",
    platEdge: "#8a6a28",
    pit: "#3a2c14",
    accent: "#e8c56b",
    sun: "#fff1b0",
  },
  moon: {
    id: "moon",
    skyTop: "#1c2a4a",
    skyBot: "#3d4e78",
    hillFar: "#2a3c62",
    hillMid: "#243654",
    hillNear: "#1c2c48",
    plat: "#4a5e88",
    platTop: "#8aa0c8",
    platEdge: "#2c3c5c",
    pit: "#0c1220",
    accent: "#7eb8d4",
    sun: "#e8e4d4",
  },
  peak: {
    id: "peak",
    skyTop: "#e87858",
    skyBot: "#f4c48a",
    hillFar: "#c45a4a",
    hillMid: "#a84438",
    hillNear: "#8a3028",
    plat: "#c45d3c",
    platTop: "#f0c070",
    platEdge: "#7a2c1c",
    pit: "#2a1410",
    accent: "#e85d4c",
    sun: "#ffe0a0",
  },
  frost: {
    id: "frost",
    skyTop: "#a8d8f0",
    skyBot: "#eaf5ff",
    hillFar: "#b8d8e8",
    hillMid: "#96c0d8",
    hillNear: "#6fa4c0",
    plat: "#b8d4e4",
    platTop: "#f2f9ff",
    platEdge: "#7f9cb0",
    pit: "#24384a",
    accent: "#8fd4ff",
    sun: "#fff6e0",
  },
  rust: {
    id: "rust",
    skyTop: "#d9a06a",
    skyBot: "#f2d6b0",
    hillFar: "#b07a4c",
    hillMid: "#96603a",
    hillNear: "#7a4828",
    plat: "#a8663c",
    platTop: "#d9a870",
    platEdge: "#6a3d1e",
    pit: "#2e1a0e",
    accent: "#e08a4c",
    sun: "#ffd9a0",
  },
  jade: {
    id: "jade",
    skyTop: "#8fd8c0",
    skyBot: "#e8f6e2",
    hillFar: "#6fb894",
    hillMid: "#56a07e",
    hillNear: "#3f8466",
    plat: "#4f8f72",
    platTop: "#bfe8c8",
    platEdge: "#2f5c4a",
    pit: "#16281f",
    accent: "#6ee0a8",
    sun: "#f2ffd0",
  },
  ash: {
    id: "ash",
    skyTop: "#9aa0a8",
    skyBot: "#dcdcd4",
    hillFar: "#8a8f96",
    hillMid: "#74797f",
    hillNear: "#5c6167",
    plat: "#7a8088",
    platTop: "#b8bcc2",
    platEdge: "#4e5358",
    pit: "#26292d",
    accent: "#e85d4c",
    sun: "#eee6d8",
  },
};

const T = TILE;
const GY = 14;
const GH = 4;
const WORLD_H = 18 * T;

let nid = 0;
const pid = (p = "p") => `${p}${++nid}`;

function px(n) {
  return n * T;
}

function pathTiles(pts) {
  return pts.map(([x, y]) => ({ x: px(x), y: px(y) }));
}

function makePlat(
  kind,
  tx,
  ty,
  tw,
  th,
  extra = {},
) {
  const x = px(tx);
  const y = px(ty);
  const w = px(tw);
  const h = px(th);
  return {
    id: _nullishCoalesce(extra.id, () => ( pid())),
    kind,
    x,
    y,
    w,
    h,
    solid: kind !== "fake",
    ox: x,
    oy: y,
    vanishDelay: _nullishCoalesce(extra.vanishDelay, () => ( 0.36)),
    vanishT: 0,
    gone: false,
    respawnDelay: _nullishCoalesce(extra.respawnDelay, () => ( 1.55)),
    respawnT: 0,
    path: _nullishCoalesce(extra.path, () => ( [])),
    pathI: 0,
    pathU: 0,
    speed: _nullishCoalesce(extra.speed, () => ( 78)),
    alt: _nullishCoalesce(extra.alt, () => ( null)),
    period: _nullishCoalesce(extra.period, () => ( 1.4)),
    phase: _nullishCoalesce(extra.phase, () => ( 0)),
    shifting: false,
    atAlt: false,
    shiftT: 0,
    carryDx: 0,
    carryDy: 0,
    px: x,
    py: y,
    revealed: false,
    standT: 0,
    wait: _nullishCoalesce(extra.wait, () => ( 0)),
  };
}

function ground(tx, tw, ty = GY) {
  return makePlat("solid", tx, ty, tw, GH + (GY - ty));
}

function slab(tx, ty, tw, th = 1, kind = "solid") {
  return makePlat(kind, tx, ty, tw, th);
}

function makeHaz(
  kind,
  tx,
  ty,
  tw,
  th,
  extra = {},
) {
  const x = px(tx);
  const y = px(ty);
  const w = px(tw);
  const h = px(th);
  return {
    id: _nullishCoalesce(extra.id, () => ( pid("h"))),
    kind,
    x,
    y,
    w,
    h,
    ox: x,
    oy: y,
    hidden: kind === "hiddenSpike",
    appearT: 0,
    visible: kind !== "hiddenSpike",
    triggerR: _nullishCoalesce(extra.triggerR, () => ( 78)),
    interval: _nullishCoalesce(extra.interval, () => ( 1.35)),
    timer: _nullishCoalesce(extra.timer, () => ( 0)),
    path: _nullishCoalesce(extra.path, () => ( [])),
    pathI: 0,
    pathU: 0,
    speed: _nullishCoalesce(extra.speed, () => ( 90)),
    armed: _nullishCoalesce(extra.armed, () => ( kind !== "dropper")),
    triggerId: _nullishCoalesce(extra.triggerId, () => ( null)),
    revealed: false,
    wait: _nullishCoalesce(extra.wait, () => ( 0)),
    phase: _nullishCoalesce(extra.phase, () => ( 0)),
    duty: _nullishCoalesce(extra.duty, () => ( 0.55)),
    spin: 0,
    };
    }

function spike(tx, tw, ty = GY - 0.55) {
  return makeHaz("spike", tx, ty, tw, 0.55);
}

function hidden(tx, tw, ty = GY - 0.55, r = 72) {
  return makeHaz("hiddenSpike", tx, ty, tw, 0.55, { triggerR: r });
}

function trig(
  id,
  tx,
  ty,
  tw,
  th,
  action,
  targetIds,
) {
  return {
    id,
    x: px(tx),
    y: px(ty),
    w: px(tw),
    h: px(th),
    fired: false,
    once: true,
    action,
    targetIds,
    revealed: false,
  };
}

function spawnAt(tx, ty = GY) {
  return { x: px(tx) + 8, y: px(ty) - PHYS.playerH };
}

// A round blade. Left without a path it only spins in place.
function saw(tx, ty, size, extra = {}) {
  return makeHaz("saw", tx, ty, size, size, extra);
}

// A timed laser wall: deadly while on, safe to cross while off.
function beam(tx, ty, tw, th, extra = {}) {
  return makeHaz("beam", tx, ty, tw, th, extra);
}

function pack(
  index,
  name,
  subtitle,
  mechanic,
  theme,
  widthTiles,
  platforms,
  rest





,
) {
  return {
    index,
    name,
    subtitle,
    mechanic,
    theme,
    width: px(widthTiles),
    height: WORLD_H,
    spawn: spawnAt(_nullishCoalesce(rest.spawnTx, () => ( 2))),
    platforms,
    hazards: _nullishCoalesce(rest.hazards, () => ( [])),
    triggers: _nullishCoalesce(rest.triggers, () => ( [])),
    checkpoints: (_nullishCoalesce(rest.checkpoints, () => ( []))).map((c, i) => ({
      id: `cp${i}`,
      x: px(c.tx),
      y: px((_nullishCoalesce(c.ty, () => ( GY))) - 1.6),
      w: 28,
      h: 48,
      active: false,
    })),
    goals: (_nullishCoalesce(rest.goals, () => ( [{ tx: widthTiles - 4 }]))).map((g, i) => ({
      id: `g${i}`,
      x: px(g.tx),
      y: px((_nullishCoalesce(g.ty, () => ( GY))) - 2.4),
      w: 36,
      h: 72,
      fake: Boolean(g.fake),
      used: false,
    })),
  };
}

function l1() {
  nid = 0;
  const platforms = [
    ground(0, 12),
    slab(12, GY, 6, 1, "vanish"),
    ground(18, 12),
    slab(33, 12, 3, 1, "vanish"),
    slab(38, 10, 3, 1, "vanish"),
    ground(43, 16),
  ];
  return pack(0, "Soft Landing", "Don't linger.", "Vanishing platforms", THEMES.meadow, 59, platforms, {
    checkpoints: [{ tx: 26 }],
    goals: [{ tx: 54 }],
  });
}

function l2() {
  nid = 0;
  const platforms = [
    ground(0, 10),
    makePlat("fake", 10, GY, 4, GH),
    ground(14, 5),
    makePlat("fake", 19, GY, 4, GH),
    ground(23, 8),
    slab(32, 11, 3),
    makePlat("fake", 36, GY, 6, GH),
    slab(38, 10, 3),
    ground(45, 6),
    makePlat("fake", 51, GY, 5, GH),
    ground(56, 8),
  ];
  return pack(1, "Hollow Walk", "Some boards are only paint.", "Fake floors", THEMES.hollow, 64, platforms, {
    checkpoints: [{ tx: 26 }],
    goals: [{ tx: 58 }],
    hazards: [spike(31, 2)],
  });
}

function l3() {
  nid = 0;
  const platforms = [
    ground(0, 14),
    ground(16, 8),
    slab(26, 12, 4),
    ground(32, 10),
    slab(44, 11, 3),
    slab(49, 9, 3),
    ground(54, 16),
  ];
  return pack(2, "Sleeping Thorns", "The path remembers you.", "Hidden spikes", THEMES.thorn, 70, platforms, {
    checkpoints: [{ tx: 35 }],
    goals: [{ tx: 64 }],
    hazards: [
      hidden(8, 3, GY - 0.55, 70),
      hidden(18, 4, GY - 0.55, 74),
      hidden(34, 3, GY - 0.55, 68),
      hidden(57, 4, GY - 0.55, 80),
      hidden(45, 2, 11 - 0.55, 64),
    ],
  });
}

function l4() {
  nid = 0;
  const platforms = [
    ground(0, 10),
    makePlat("moving", 12, GY, 4, 1, {
      path: pathTiles([
        [12, GY],
        [20, GY],
      ]),
      speed: 70,
    }),
    ground(26, 6),
    makePlat("moving", 33, GY, 3, 1, {
      path: pathTiles([
        [33, GY],
        [33, 9],
      ]),
      speed: 64,
    }),
    makePlat("moving", 40, 11, 4, 1, {
      path: pathTiles([
        [40, 11],
        [50, 11],
      ]),
      speed: 82,
    }),
    ground(54, 16),
  ];
  return pack(3, "Drifting Planks", "Ride, then leave.", "Moving platforms", THEMES.cloud, 70, platforms, {
    checkpoints: [{ tx: 28 }],
    goals: [{ tx: 64 }],
    hazards: [spike(22, 4, 17.2)],
  });
}

function l5() {
  nid = 0;
  const platforms = [
    ground(0, 10),
    makePlat("shift", 12, GY, 4, 1, {
      alt: { x: px(12), y: px(10) },
      period: 1.35,
      phase: 0,
    }),
    makePlat("shift", 18, 10, 3, 1, {
      alt: { x: px(22), y: px(10) },
      period: 1.5,
      phase: 0.4,
    }),
    ground(28, 7),
    makePlat("shift", 36, GY, 3, 1, {
      alt: { x: px(42), y: px(GY) },
      period: 1.2,
      phase: 0,
    }),
    makePlat("shift", 46, 12, 3, 1, {
      alt: { x: px(46), y: px(9) },
      period: 1.1,
      phase: 0.2,
    }),
    ground(52, 16),
  ];
  return pack(4, "Two Places", "Wait for the floor to arrive.", "Shifting platforms", THEMES.grove, 68, platforms, {
    checkpoints: [{ tx: 30 }],
    goals: [{ tx: 62 }],
  });
}

function l6() {
  nid = 0;
  const dropA = "dropA";
  const dropB = "dropB";
  const dropC = "dropC";
  const platforms = [
    ground(0, 8),
    slab(8, 12, 4),
    ground(14, 8),
    slab(24, 12, 5),
    ground(32, 8),
    slab(42, 12, 4),
    ground(48, 18),
  ];
  const hazards = [
    makeHaz("dropper", 9, 0.2, 2, 1, { id: dropA, interval: 1.7, timer: 0.2, armed: true }),
    makeHaz("dropper", 16, 0.2, 2, 1, { id: dropB, interval: 1.6, timer: 0.5, armed: true }),
    makeHaz("dropper", 25, 0.2, 2, 1, { id: dropC, interval: 1.7, timer: 0, armed: true }),
    makeHaz("dropper", 50, 0.2, 3, 1, { interval: 1.55, timer: 0.3, armed: true }),
    makeHaz("dropper", 54, 0.2, 3, 1, { interval: 1.6, timer: 0.75, armed: true }),
  ];
  return pack(5, "Cargo Weather", "Look up. Then hide.", "Falling crates", THEMES.canyon, 66, platforms, {
    checkpoints: [{ tx: 18 }, { tx: 34 }],
    goals: [{ tx: 60 }],
    hazards,
  });
}

function l7() {
  nid = 0;
  const crushA = "crushA";
  const crushB = "crushB";
  const crushC = "crushC";
  const platforms = [
    ground(0, 12),
    slab(14, GY, 3),
    slab(19, 12, 3),
    slab(24, 10, 3),
    ground(30, 11),
    slab(43, 12, 3),
    ground(49, 13),
    slab(64, 12, 3),
    ground(70, 22),
  ];
  const hazards = [
    makeHaz("crusher", 33.5, 2, 3, 3, {
      id: crushA,
      path: pathTiles([
        [33.5, 2],
        [33.5, 11],
      ]),
      speed: 70,
      wait: 0.85,
    }),
    makeHaz("crusher", 53, 2, 3, 3, {
      id: crushB,
      path: pathTiles([
        [53, 2],
        [53, 11],
      ]),
      speed: 68,
      wait: 1,
    }),
    makeHaz("crusher", 76, 2, 3, 3, {
      id: crushC,
      path: pathTiles([
        [76, 2],
        [76, 11],
      ]),
      speed: 74,
      wait: 0.65,
    }),
    hidden(38, 2),
    hidden(59, 2),
    makeHaz("dropper", 80, 0.2, 3, 1, { interval: 1.8, timer: 0.4, armed: true }),
  ];
  return pack(6, "The Press", "Narrow, then narrower.", "Crushers, spikes & falling crates", THEMES.crystal, 92, platforms, {
    checkpoints: [{ tx: 21 }, { tx: 51 }, { tx: 72 }],
    goals: [{ tx: 86 }],
    hazards,
  });
}

function l8() {
  nid = 0;
  const decoy = pid("dec");
  const platforms = [
    ground(0, 20),
    makePlat("solid", 9, 11, 4, 1, { id: decoy }),
    slab(23, GY, 6),
    ground(32, 6),
    makePlat("vanish", 41, GY, 5, 1, { vanishDelay: 0.95 }),
    ground(49, 28),
  ];
  return pack(7, "Liar's Ribbon", "Not every flag is a finish.", "Fake goals & falling crates", THEMES.gilt, 78, platforms, {
    spawnTx: 2,
    checkpoints: [{ tx: 19 }, { tx: 50 }],
    goals: [
      { tx: 10.5, ty: 11, fake: true },
      { tx: 74 },
    ],
    triggers: [trig("fake1", 9.4, 9.6, 3.6, 2.6, "vanish", [decoy])],
    hazards: [
      makeHaz("dropper", 25, 0.2, 3, 1, { interval: 1.9, timer: 0.3, armed: true }),
      hidden(35, 2),
      hidden(52, 2),
      makeHaz("dropper", 57, 0.2, 3, 1, { interval: 1.9, timer: 0.6, armed: true }),
      makeHaz("crusher", 63, 2, 3, 3, {
        path: pathTiles([
          [63, 2],
          [63, 11],
        ]),
        speed: 66,
        wait: 1.1,
      }),
    ],
  });
}

function l9() {
  nid = 0;
  const crush = "ghostCrush";
  const spikes = "ghostSpikes";
  const drop = "ghostDrop";
  const platforms = [
    ground(0, 13),
    ground(16, 11),
    slab(30, 12, 4),
    makePlat("vanish", 36, GY, 4, 1, { vanishDelay: 0.7 }),
    ground(42, 11),
    ground(55, 17),
  ];
  const hazards = [
    makeHaz("hiddenSpike", 8, GY - 0.55, 2, 0.55, { id: spikes, armed: false, hidden: true, triggerR: 56 }),
    makeHaz("crusher", 20, 2, 3, 3, {
      id: crush,
      path: pathTiles([
        [20, 2],
        [20, 11],
      ]),
      speed: 65,
      armed: false,
      wait: 1,
    }),
    makeHaz("dropper", 44, 0.2, 3, 1, { id: drop, interval: 1.9, armed: false }),
    makeHaz("hiddenSpike", 50, GY - 0.55, 2, 0.55, { id: "ghostSpikes2", armed: false, triggerR: 52 }),
    makeHaz("hiddenSpike", 57, GY - 0.55, 2, 0.55, { id: "ghostSpikes3", armed: false, triggerR: 54 }),
  ];
  return pack(8, "Unseen Hands", "Empty air still has opinions.", "Invisible triggers", THEMES.moon, 72, platforms, {
    checkpoints: [{ tx: 24 }, { tx: 46 }],
    goals: [{ tx: 66 }],
    hazards,
    triggers: [
      trig("t1", 7.4, 10, 1.2, 4, "spikes", [spikes]),
      trig("t2", 18.2, 10, 1, 4, "arm", [crush]),
      trig("t3", 42.6, 10, 1.4, 4, "drop", [drop]),
      trig("t4", 48.4, 10, 1.2, 4, "spikes", ["ghostSpikes2"]),
      trig("t5", 55.2, 10, 1.2, 4, "spikes", ["ghostSpikes3"]),
    ],
  });
}

function l10() {
  nid = 0;
  const crush = "finalCrush";
  const drop = "finalDrop";
  const platforms = [
    ground(0, 10),
    makePlat("vanish", 11, GY, 5, 1, { vanishDelay: 0.85 }),
    ground(18, 7),
    makePlat("fake", 25, GY, 4, GH),
    slab(27, 12, 5),
    ground(34, 7),
    makePlat("moving", 43, GY, 4, 1, {
      path: pathTiles([
        [43, GY],
        [50, GY],
      ]),
      speed: 72,
    }),
    makePlat("shift", 55, 12, 4, 1, {
      alt: { x: px(61), y: px(12) },
      period: 1.05,
    }),
    ground(68, 10),
    slab(80, 12, 5),
    ground(87, 7),
    slab(96, 12, 4),
    slab(101, 10, 3),
    ground(105, 19),
  ];
  const hazards = [
    hidden(20, 2),
    makeHaz("dropper", 69, 0.2, 4, 1, { id: drop, interval: 1.9, armed: true }),
    makeHaz("dropper", 81.5, 0.2, 2, 1, { interval: 1.7, timer: 0.5, armed: true }),
    hidden(91, 2),
    hidden(106, 2, GY - 0.55, 70),
    makeHaz("crusher", 112, 2, 3, 3, {
      id: crush,
      path: pathTiles([
        [112, 2],
        [112, 11],
      ]),
      speed: 72,
      armed: false,
      wait: 0.8,
    }),
  ];
  return pack(9, "Trickhouse", "Everything you learned, at once.", "All traps, stacked", THEMES.peak, 124, platforms, {
    checkpoints: [{ tx: 20 }, { tx: 70 }, { tx: 104 }],
    goals: [
      { tx: 73, fake: true },
      { tx: 119 },
    ],
    hazards,
    triggers: [trig("c10", 110, 10, 1.2, 4, "arm", [crush])],
  });
}

function l11() {
  nid = 0;
  const platforms = [
    ground(0, 10),
    makePlat("vanish", 11, GY, 4, 1, { vanishDelay: 0.8 }),
    ground(17, 5),
    makePlat("vanish", 24, GY, 3, 1, { vanishDelay: 0.7 }),
    ground(29, 6),
    slab(38, 12, 3),
    slab(43, 11, 3),
    ground(47, 11),
  ];
  return pack(10, "Cold Open", "The floor has no patience left.", "Quick vanishing platforms", THEMES.frost, 58, platforms, {
    checkpoints: [{ tx: 18 }, { tx: 31 }],
    goals: [{ tx: 52 }],
    hazards: [hidden(19, 2), hidden(32, 2)],
  });
}

function l12() {
  nid = 0;
  const platforms = [
    ground(0, 12),
    makePlat("vanish", 14, GY, 3, 1, { vanishDelay: 0.9 }),
    ground(19, 8),
    slab(29, 12, 3),
    slab(34, 11, 3),
    ground(39, 8),
    makePlat("vanish", 49, GY, 4, 1, { vanishDelay: 0.75 }),
    ground(55, 9),
  ];
  return pack(11, "Sawmill", "Something is always rolling.", "Rolling saw blades", THEMES.rust, 64, platforms, {
    checkpoints: [{ tx: 20 }, { tx: 40 }],
    goals: [{ tx: 62 }],
    hazards: [
      saw(4.5, GY - 1.2, 1.2, { path: pathTiles([[4.5, GY - 1.2], [9, GY - 1.2]]), speed: 108 }),
      saw(21, GY - 1.2, 1.2, { path: pathTiles([[21, GY - 1.2], [25.5, GY - 1.2]]), speed: 124 }),
      hidden(24, 2),
      saw(41, GY - 1.4, 1.4, { path: pathTiles([[41, GY - 1.4], [45.5, GY - 1.4]]), speed: 148 }),
      saw(55, GY - 1.2, 1.2, { path: pathTiles([[55, GY - 1.2], [59, GY - 1.2]]), speed: 120 }),
    ],
  });
}

function l13() {
  nid = 0;
  const platforms = [
    ground(0, 10),
    ground(12, 6),
    ground(20, 6),
    slab(28, 12, 3),
    ground(33, 7),
    ground(43, 10),
  ];
  return pack(12, "Signal Failure", "Wait for the light to die.", "Timed laser walls", THEMES.ash, 56, platforms, {
    checkpoints: [{ tx: 21 }, { tx: 34 }, { tx: 44 }],
    goals: [{ tx: 50 }],
    hazards: [
      beam(10.5, 6, 1, 8, { interval: 2.0, duty: 0.42 }),
      beam(18.5, 6, 1, 8, { interval: 1.8, duty: 0.45, phase: 0.7 }),
      beam(26.5, 4, 1, 10, { interval: 1.7, duty: 0.42, phase: 0.35 }),
      makeHaz("crusher", 36, 2, 3, 3, {
        path: pathTiles([[36, 2], [36, 11]]),
        speed: 84,
        wait: 0.6,
      }),
      beam(45, 4, 1, 10, { interval: 1.6, duty: 0.37, phase: 0.15 }),
      beam(48, 4, 1, 10, { interval: 1.6, duty: 0.37, phase: 0.95 }),
      hidden(22, 2),
    ],
  });
}

function l14() {
  nid = 0;
  const platforms = [
    ground(0, 8),
    makePlat("vanish", 9, GY, 2, 1, { vanishDelay: 0.6 }),
    makePlat("vanish", 12, GY, 2, 1, { vanishDelay: 0.6 }),
    makePlat("vanish", 15, GY, 2, 1, { vanishDelay: 0.6 }),
    ground(18, 5),
    makePlat("moving", 24, GY, 4, 1, {
      path: pathTiles([[24, GY], [30, GY]]),
      speed: 100,
    }),
    ground(33, 6),
    makePlat("shift", 40, GY, 3, 1, { alt: { x: px(46), y: px(GY) }, period: 1.0 }),
    ground(49, 10),
  ];
  return pack(13, "Glass Bridge", "Keep moving or lose the glass.", "Vanish chain over a moving ride", THEMES.crystal, 60, platforms, {
    checkpoints: [{ tx: 19 }, { tx: 34 }, { tx: 50 }],
    goals: [{ tx: 55 }],
    hazards: [
      hidden(21, 2),
      hidden(36, 2),
      saw(50, GY - 1.3, 1.3, { path: pathTiles([[50, GY - 1.3], [53.5, GY - 1.3]]), speed: 140 }),
    ],
  });
}

function l15() {
  nid = 0;
  const platforms = [
    ground(0, 9),
    slab(9, 12, 3),
    ground(14, 7),
    slab(23, 12, 3),
    slab(28, 10, 3),
    ground(33, 8),
    makePlat("vanish", 43, GY, 3, 1, { vanishDelay: 0.62 }),
    ground(48, 6),
    slab(56, 12, 3),
    ground(61, 12),
  ];
  return pack(14, "Blade Garden", "Every blade is faster here.", "Fast saws and hidden thorns", THEMES.jade, 73, platforms, {
    checkpoints: [{ tx: 15 }, { tx: 34 }, { tx: 49 }, { tx: 62 }],
    goals: [{ tx: 69 }],
    hazards: [
      saw(4.5, GY - 1.3, 1.3, { path: pathTiles([[4.5, GY - 1.3], [7.5, GY - 1.3]]), speed: 140 }),
      // Each hidden pair keeps a two-tile safe gap between them, so there is
      // always ground to land on instead of a blind four-tile trap.
      hidden(16, 1),
      hidden(19, 1),
      saw(35, GY - 1.4, 1.4, { path: pathTiles([[35, GY - 1.4], [39, GY - 1.4]]), speed: 160 }),
      hidden(50, 1),
      hidden(53, 1),
      saw(62.5, GY - 1.5, 1.5, { path: pathTiles([[62.5, GY - 1.5], [67, GY - 1.5]]), speed: 172 }),
    ],
  });
}

function l16() {
  nid = 0;
  const platforms = [
    ground(0, 9),
    ground(11, 6),
    slab(20, 12, 4),
    ground(26, 6),
    slab(35, 12, 3),
    ground(40, 7),
    ground(50, 12),
  ];
  return pack(15, "Laser Grid", "Two lights, one gap.", "Laser walls over pits", THEMES.moon, 62, platforms, {
    checkpoints: [{ tx: 12 }, { tx: 27 }, { tx: 41 }, { tx: 51 }],
    goals: [{ tx: 58 }],
    hazards: [
      beam(9.5, 6, 1, 8, { interval: 1.62, duty: 0.42 }),
      beam(17.6, 4, 1, 10, { interval: 1.45, duty: 0.38, phase: 0.5 }),
      beam(24.6, 4, 1, 10, { interval: 1.5, duty: 0.35, phase: 0.6 }),
      makeHaz("crusher", 28, 2, 3, 3, {
        path: pathTiles([[28, 2], [28, 11]]),
        speed: 90,
        wait: 0.55,
      }),
      beam(33.2, 4, 1, 10, { interval: 1.38, duty: 0.36, phase: 0.2 }),
      makeHaz("dropper", 42, 0.2, 2, 1, { interval: 1.35, timer: 0.4, armed: true }),
      makeHaz("dropper", 45, 0.2, 2, 1, { interval: 1.25, timer: 0.9, armed: true }),
      beam(48.6, 4, 1, 10, { interval: 1.3, duty: 0.33, phase: 0.7 }),
      beam(54, 4, 1, 10, { interval: 1.2, duty: 0.32, phase: 0.1 }),
      hidden(13, 2),
    ],
  });
}

function l17() {
  nid = 0;
  const platforms = [
    ground(0, 8),
    slab(10, 12, 4, 1, "oneway"),
    slab(16, 10, 4, 1, "oneway"),
    ground(22, 6),
    slab(30, 12, 5, 1, "oneway"),
    ground(37, 7),
    slab(46, 12, 4, 1, "oneway"),
    ground(52, 10),
  ];
  return pack(16, "Thin Air", "Ledges you can pass through.", "One-way ledges over drops", THEMES.cloud, 62, platforms, {
    checkpoints: [{ tx: 23 }, { tx: 38 }, { tx: 53 }],
    goals: [{ tx: 58 }],
    hazards: [
      makeHaz("dropper", 12, 0.2, 2, 1, { interval: 1.45, timer: 0.3, armed: true }),
      makeHaz("dropper", 18, 0.2, 2, 1, { interval: 1.35, timer: 0.8, armed: true }),
      hidden(24, 2),
      makeHaz("dropper", 32, 0.2, 2, 1, { interval: 1.25, timer: 0.5, armed: true }),
      saw(38, GY - 1.3, 1.3, { path: pathTiles([[38, GY - 1.3], [42, GY - 1.3]]), speed: 150 }),
      makeHaz("dropper", 41, 0.2, 2, 1, { interval: 1.5, timer: 0.1, armed: true }),
      hidden(55, 2),
    ],
  });
}

function l18() {
  nid = 0;
  const platforms = [
    ground(0, 9),
    makePlat("vanish", 11, GY, 3, 1, { vanishDelay: 0.7 }),
    ground(16, 6),
    makePlat("moving", 24, GY, 4, 1, {
      path: pathTiles([[24, GY], [31, GY]]),
      speed: 92,
    }),
    ground(34, 6),
    slab(42, 12, 3),
    makePlat("shift", 47, 12, 3, 1, { alt: { x: px(53), y: px(12) }, period: 1.1 }),
    ground(56, 8),
  ];
  return pack(17, "The Gauntlet", "All the rules at once.", "Saws, lasers, crates & shifting floors", THEMES.canyon, 64, platforms, {
    checkpoints: [{ tx: 17 }, { tx: 35 }, { tx: 57 }],
    goals: [{ tx: 61 }],
    hazards: [
      saw(4.5, GY - 1.3, 1.3, { path: pathTiles([[4.5, GY - 1.3], [7.5, GY - 1.3]]), speed: 140 }),
      beam(9.4, 4, 1, 10, { interval: 1.5, duty: 0.38, phase: 0.3 }),
      hidden(18, 2),
      makeHaz("crusher", 36, 2, 3, 3, {
        path: pathTiles([[36, 2], [36, 11]]),
        speed: 92,
        wait: 0.5,
      }),
      makeHaz("dropper", 38, 0.2, 2, 1, { interval: 1.35, timer: 0.6, armed: true }),
      beam(45.4, 4, 1, 10, { interval: 1.4, duty: 0.35, phase: 0.85 }),
      makeHaz("dropper", 50, 0.2, 2, 1, { interval: 1.25, timer: 0.2, armed: true }),
      saw(56.5, GY - 1.4, 1.4, { path: pathTiles([[56.5, GY - 1.4], [59.5, GY - 1.4]]), speed: 164 }),
    ],
  });
}

function l19() {
  nid = 0;
  const platforms = [
    ground(0, 8),
    makePlat("fake", 8, GY, 3, GH),
    ground(11, 5),
    makePlat("vanish", 18, GY, 3, 1, { vanishDelay: 0.55 }),
    slab(23, 12, 3),
    ground(28, 5),
    makePlat("fake", 33, GY, 3, GH),
    ground(36, 6),
    slab(44, 12, 3),
    makePlat("shift", 49, 12, 3, 1, { alt: { x: px(55), y: px(12) }, period: 1.05 }),
    ground(58, 10),
  ];
  return pack(18, "No Mercy", "Everything lies to you now.", "Fake floors, fast timers, a liar's flag", THEMES.gilt, 68, platforms, {
    checkpoints: [{ tx: 12 }, { tx: 29 }, { tx: 37 }, { tx: 59 }],
    goals: [{ tx: 30, fake: true }, { tx: 65 }],
    hazards: [
      hidden(5, 2),
      hidden(13, 2),
      hidden(45, 2, 12 - 0.55, 64),
      makeHaz("crusher", 38, 2, 3, 3, {
        path: pathTiles([[38, 2], [38, 11]]),
        speed: 96,
        wait: 0.45,
      }),
      makeHaz("dropper", 29, 0.2, 2, 1, { interval: 1.25, timer: 0.4, armed: true }),
      beam(47.2, 4, 1, 10, { interval: 1.35, duty: 0.35, phase: 0.5 }),
      beam(16.4, 4, 1, 10, { interval: 1.5, duty: 0.32, phase: 0.15 }),
      saw(59, GY - 1.5, 1.5, { path: pathTiles([[59, GY - 1.5], [62.5, GY - 1.5]]), speed: 174 }),
      hidden(63, 2),
    ],
  });
}

function l20() {
  nid = 0;
  const platforms = [
    ground(0, 9),
    makePlat("fake", 9, GY, 3, GH),
    ground(12, 5),
    makePlat("vanish", 19, GY, 3, 1, { vanishDelay: 0.62 }),
    ground(24, 6),
    makePlat("moving", 33, GY, 4, 1, {
      path: pathTiles([[33, GY], [40, GY]]),
      speed: 122,
    }),
    slab(44, 12, 3),
    makePlat("shift", 49, 12, 3, 1, { alt: { x: px(55), y: px(12) }, period: 0.9 }),
    ground(58, 7),
    makePlat("fake", 65, GY, 3, GH),
    ground(68, 8),
    makePlat("vanish", 78, GY, 4, 1, { vanishDelay: 0.5 }),
    ground(84, 14),
  ];
  return pack(19, "Trickstep", "The whole house, one last time.", "Every trap, back to back", THEMES.peak, 98, platforms, {
    checkpoints: [{ tx: 13 }, { tx: 25 }, { tx: 45 }, { tx: 59 }, { tx: 69 }, { tx: 85 }],
    goals: [{ tx: 72, fake: true }, { tx: 92 }],
    hazards: [
      hidden(14, 2),
      saw(26, GY - 1.3, 1.3, { path: pathTiles([[26, GY - 1.3], [28.5, GY - 1.3]]), speed: 160 }),
      makeHaz("dropper", 60, 0.2, 2, 1, { interval: 1.35, timer: 0.3, armed: true }),
      makeHaz("crusher", 70, 2, 3, 3, {
        path: pathTiles([[70, 2], [70, 11]]),
        speed: 94,
        wait: 0.45,
      }),
      makeHaz("dropper", 74, 0.2, 2, 1, { interval: 1.25, timer: 0.8, armed: true }),
      beam(76.4, 4, 1, 10, { interval: 1.35, duty: 0.35, phase: 0.4 }),
      beam(82.4, 4, 1, 10, { interval: 1.22, duty: 0.33, phase: 0.8 }),
      saw(85.5, GY - 1.4, 1.4, { path: pathTiles([[85.5, GY - 1.4], [90, GY - 1.4]]), speed: 174 }),
      hidden(90, 2),
    ],
  });
}

export const LEVELS = [
  l1(), l2(), l3(), l4(), l5(), l6(), l7(), l8(), l9(), l10(),
  l11(), l12(), l13(), l14(), l15(), l16(), l17(), l18(), l19(), l20(),
];

export function cloneLevel(index) {
  const src = _nullishCoalesce(LEVELS[index], () => ( LEVELS[0]));
  return structuredClone(src);
}