// lib/auth.js — token ký HMAC + hash PIN (scrypt). Không lưu PIN thô.
import crypto from "node:crypto";

const SECRET =
  process.env.APP_SECRET || "change-me-" + (process.env.ADMIN_PIN || "2026");

export function adminPin() {
  return process.env.ADMIN_PIN || "2026";
}

// ---------- PIN ----------
export function hashPin(pin) {
  const salt = crypto.randomBytes(16);
  const dk = crypto.scryptSync(String(pin), salt, 32);
  return "s2$" + salt.toString("hex") + "$" + dk.toString("hex");
}

export function verifyPin(pin) {
  const stored = process.env.ADMIN_PIN_HASH;
  if (stored) {
    try {
      const [, saltHex, dkHex] = stored.split("$");
      const salt = Buffer.from(saltHex, "hex");
      const want = Buffer.from(dkHex, "hex");
      const got = crypto.scryptSync(String(pin), salt, want.length);
      return crypto.timingSafeEqual(want, got);
    } catch {
      return false;
    }
  }
  const a = Buffer.from(String(pin));
  const b = Buffer.from(String(adminPin()));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// ---------- Token ----------
function b64url(buf) {
  return Buffer.from(buf).toString("base64url");
}

export function makeToken(hours = 12) {
  const payload = { sub: "admin", iat: Date.now(), exp: Date.now() + hours * 3600e3 };
  const body = b64url(JSON.stringify(payload));
  const sig = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  return body + "." + sig;
}

export function verifyToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const want = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(want);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function sameSecret(a, b) {
  const x = Buffer.from(String(a || ""));
  const y = Buffer.from(String(b || ""));
  if (x.length !== y.length) return false;
  return crypto.timingSafeEqual(x, y);
}
