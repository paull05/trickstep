import { createHash, randomBytes, randomUUID } from 'node:crypto';

export function hashValue(value) {
  return createHash('sha256').update(value).digest('hex');
}

export function createOpaqueToken() {
  return randomBytes(32).toString('base64url');
}

export function createVerificationCode() {
  return String(randomIntSecure(0, 1000000)).padStart(6, '0');
}

function randomIntSecure(min, max) {
  const range = max - min;
  const limit = 0x100000000 - (0x100000000 % range);
  let value;
  do {
    value = randomBytes(4).readUInt32BE(0);
  } while (value >= limit);
  return min + (value % range);
}

export function newId() {
  return randomUUID();
}
