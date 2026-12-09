import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { hashValue } from './security.js';

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function generateBase32Secret(byteLength = 20) {
  const bytes = randomBytes(byteLength);
  let bits = 0;
  let value = 0;
  let output = '';

  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

export function decodeBase32(secret) {
  const clean = String(secret || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const out = [];

  for (const char of clean) {
    const idx = BASE32_ALPHABET.indexOf(char);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export function generateTotpCode(secret, stepOffset = 0, timestampMs = Date.now()) {
  const key = decodeBase32(secret);
  const counter = Math.floor(timestampMs / 1000 / 30) + stepOffset;
  const buf = Buffer.alloc(8);
  buf.writeUInt32BE(Math.floor(counter / 0x100000000), 0);
  buf.writeUInt32BE(counter >>> 0, 4);

  const hmac = createHmac('sha1', key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24)
    | ((hmac[offset + 1] & 0xff) << 16)
    | ((hmac[offset + 2] & 0xff) << 8)
    | (hmac[offset + 3] & 0xff);

  return String(binary % 1000000).padStart(6, '0');
}

export function verifyTotpCode(secret, code, window = 1) {
  const clean = String(code || '').trim();
  if (!secret || !/^\d{6}$/.test(clean)) return false;

  const target = Buffer.from(clean);
  for (let offset = -window; offset <= window; offset += 1) {
    const candidate = Buffer.from(generateTotpCode(secret, offset));
    if (candidate.length === target.length && timingSafeEqual(candidate, target)) {
      return true;
    }
  }
  return false;
}

export function buildOtpAuthUri({ email, secret, issuer = 'Trickstep' }) {
  const label = `${issuer}:${email}`;
  const params = new URLSearchParams({
    secret,
    issuer,
    algorithm: 'SHA1',
    digits: '6',
    period: '30',
  });
  return `otpauth://totp/${encodeURIComponent(label)}?${params.toString()}`;
}

export function generateRecoveryCodes(count = 6) {
  const raw = [];
  const hashes = [];
  for (let i = 0; i < count; i += 1) {
    const part = randomBytes(4).toString('hex').toUpperCase();
    const formatted = `${part.slice(0, 4)}-${part.slice(4, 8)}`;
    raw.push(formatted);
    hashes.push(hashValue(formatted));
  }
  return { raw, hashes };
}

export function normalizeRecoveryCode(code) {
  const clean = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (clean.length !== 8) return '';
  return `${clean.slice(0, 4)}-${clean.slice(4, 8)}`;
}
