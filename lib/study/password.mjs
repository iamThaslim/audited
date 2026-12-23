import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const key = await derive(password, salt, 64, options);
  return salt + ":" + key.toString("hex");
}

export async function verifyPassword(password, stored = "00000000000000000000000000000000:" + "00".repeat(64)) {
  const [salt, key] = stored.split(":");
  const actual = Buffer.from((await hashPassword(password, salt)).split(":")[1], "hex");
  const expected = Buffer.from(key, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
