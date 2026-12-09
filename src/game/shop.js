import { DEFAULT_SKIN_ID, SKINS, skinById } from "./skins";

export const STARTING_SKIN = DEFAULT_SKIN_ID;

export function ownedSkins(record) {
  const list = Array.isArray(record?.skins) ? record.skins : [];
  const valid = list.filter((id) => SKINS.some((skin) => skin.id === id));
  return Array.from(new Set([DEFAULT_SKIN_ID, ...valid]));
}

export function equippedSkinId(record) {
  return skinById(record?.skin).id;
}

async function shopRequest(path, skinId) {
  const response = await fetch(`/api/shop/${path}`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ skinId }),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(body?.error?.message || 'Shop request failed');
    error.code = body?.error?.code || 'SHOP_REQUEST_FAILED';
    error.status = response.status;
    throw error;
  }
  return body?.data ?? body;
}

export async function buySkin({ skinId }) {
  const skin = SKINS.find((entry) => entry.id === skinId);
  if (!skin) throw new Error("That skin no longer exists.");
  return shopRequest('purchase', skinId);
}

export async function equipSkin({ skinId }) {
  return shopRequest('equip', skinId);
}

// Admins unlock and wear any skin without spending coins, so they can check the
// whole wardrobe against the game.
export async function grantSkin({ skinId }) {
  const skin = SKINS.find((entry) => entry.id === skinId);
  if (!skin) throw new Error("That skin no longer exists.");
  return shopRequest('equip', skinId);
}