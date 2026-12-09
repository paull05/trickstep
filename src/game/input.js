 function _nullishCoalesce(lhs, rhsFn) { if (lhs != null) { return lhs; } else { return rhsFn(); } } function _optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }

const GAME_CODES = new Set([
  "KeyA",
  "KeyD",
  "KeyW",
  "KeyS",
  "KeyP",
  "KeyR",
  "Space",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Escape",
  "Enter",
]);

const keys = new Set();
let injected = null;
const pointers = new Map();
let jumpLatch = false;
let pauseLatch = false;
let restartLatch = false;
let prevJump = false;
let prevPause = false;
let prevRestart = false;

function activeCodes() {
  if (injected) return new Set(injected);
  return keys;
}

function onKeyDown(e) {
  if (GAME_CODES.has(e.code)) e.preventDefault();
  keys.add(e.code);
}

function onKeyUp(e) {
  keys.delete(e.code);
}

function clearKeys() {
  keys.clear();
}

export function bindInput() {
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", clearKeys);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearKeys();
  });
}

export function unbindInput() {
  window.removeEventListener("keydown", onKeyDown);
  window.removeEventListener("keyup", onKeyUp);
  window.removeEventListener("blur", clearKeys);
}

export function setInjectedKeys(codes) {
  injected = codes.length === 0 ? null : codes;
}

export function setTouch(id, action) {
  if (action) pointers.set(id, action);
  else pointers.delete(id);
}

export function clearTouches() {
  pointers.clear();
}

function padAxis() {
  const pads = _nullishCoalesce(_optionalChain([navigator, 'access', _ => _.getGamepads, 'optionalCall', _2 => _2()]), () => ( []));
  for (const pad of pads) {
    if (!pad) continue;
    const lx = _nullishCoalesce(pad.axes[0], () => ( 0));
    const mag = Math.abs(lx);
    const dz = 0.18;
    let x = 0;
    if (mag > dz) x = ((mag - dz) / (1 - dz)) * Math.sign(lx);
    if (_optionalChain([pad, 'access', _3 => _3.buttons, 'access', _4 => _4[14], 'optionalAccess', _5 => _5.pressed])) x = -1;
    if (_optionalChain([pad, 'access', _6 => _6.buttons, 'access', _7 => _7[15], 'optionalAccess', _8 => _8.pressed])) x = 1;
    if (x) return x;
  }
  return 0;
}

function padJump() {
  const pads = _nullishCoalesce(_optionalChain([navigator, 'access', _9 => _9.getGamepads, 'optionalCall', _10 => _10()]), () => ( []));
  for (const pad of pads) {
    if (!pad) continue;
    if (_optionalChain([pad, 'access', _11 => _11.buttons, 'access', _12 => _12[0], 'optionalAccess', _13 => _13.pressed]) || _optionalChain([pad, 'access', _14 => _14.buttons, 'access', _15 => _15[1], 'optionalAccess', _16 => _16.pressed])) return true;
  }
  return false;
}

function padPause() {
  const pads = _nullishCoalesce(_optionalChain([navigator, 'access', _17 => _17.getGamepads, 'optionalCall', _18 => _18()]), () => ( []));
  for (const pad of pads) {
    if (!pad) continue;
    if (_optionalChain([pad, 'access', _19 => _19.buttons, 'access', _20 => _20[9], 'optionalAccess', _21 => _21.pressed])) return true;
  }
  return false;
}

export function sampleActions() {
  const codes = activeCodes();
  let moveX = 0;
  if (codes.has("KeyA") || codes.has("ArrowLeft")) moveX -= 1;
  if (codes.has("KeyD") || codes.has("ArrowRight")) moveX += 1;
  for (const a of pointers.values()) {
    if (a === "left") moveX -= 1;
    if (a === "right") moveX += 1;
  }
  moveX += padAxis();
  moveX = Math.max(-1, Math.min(1, moveX));

  const jumpDown =
    codes.has("Space") ||
    codes.has("KeyW") ||
    codes.has("ArrowUp") ||
    [...pointers.values()].includes("jump") ||
    padJump() ||
    jumpLatch;

  const pauseDown = codes.has("Escape") || codes.has("KeyP") || padPause() || pauseLatch;
  const restartDown = codes.has("KeyR") || restartLatch;

  const jumpPressed = jumpDown && !prevJump;
  const pause = pauseDown && !prevPause;
  const restart = restartDown && !prevRestart;
  prevJump = jumpDown;
  prevPause = pauseDown;
  prevRestart = restartDown;
  jumpLatch = false;
  pauseLatch = false;
  restartLatch = false;

  return { moveX, jump: jumpDown, jumpPressed, pause, restart };
}

export function pulseJump() {
  jumpLatch = true;
}

export function pulsePause() {
  pauseLatch = true;
}

export function pulseRestart() {
  restartLatch = true;
}

export function debugHeldMoveX() {
  const codes = activeCodes();
  let moveX = 0;
  if (codes.has("KeyA") || codes.has("ArrowLeft")) moveX -= 1;
  if (codes.has("KeyD") || codes.has("ArrowRight")) moveX += 1;
  return moveX;
}
