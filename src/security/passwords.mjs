import { pbkdf2Sync, randomBytes, timingSafeEqual } from "node:crypto";

const ITERATIONS = 120000;
const KEY_LENGTH = 32;
const DIGEST = "sha256";

export function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const hash = pbkdf2Sync(password, salt, ITERATIONS, KEY_LENGTH, DIGEST).toString("hex");
  return `pbkdf2$${ITERATIONS}$${salt}$${hash}`;
}

export function verifyPassword(password, storedHash = "") {
  const [scheme, rawIterations, salt, expectedHash] = storedHash.split("$");
  if (scheme !== "pbkdf2" || !rawIterations || !salt || !expectedHash) return false;

  const actual = pbkdf2Sync(password, salt, Number(rawIterations), KEY_LENGTH, DIGEST);
  const expected = Buffer.from(expectedHash, "hex");
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}
