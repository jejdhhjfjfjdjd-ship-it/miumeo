// lib/remote.js — lưu trữ bền cho môi trường serverless (Vercel) qua Redis REST.
// Hoạt động với Upstash Redis REST (UPSTASH_REDIS_REST_*) và Vercel KV (KV_REST_API_*).
// Zero dependency: chỉ dùng fetch có sẵn của Node 18+.

const REST_URL =
  process.env.UPSTASH_REDIS_REST_URL ||
  process.env.KV_REST_API_URL ||
  "";
const REST_TOKEN =
  process.env.UPSTASH_REDIS_REST_TOKEN ||
  process.env.KV_REST_API_TOKEN ||
  "";

export const REMOTE_KEY = process.env.DATA_KEY || "edu-formula-hub:db";

export function remoteEnabled() {
  return !!(REST_URL && REST_TOKEN);
}

export async function remoteGet() {
  if (!remoteEnabled()) return null;
  const res = await fetch(REST_URL.replace(/\/+$/, "") + "/get/" + encodeURIComponent(REMOTE_KEY), {
    headers: { authorization: "Bearer " + REST_TOKEN },
    cache: "no-store",
  });
  if (!res.ok) throw new Error("remote get " + res.status);
  const data = await res.json();
  const raw = data && data.result;
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function remoteSet(value) {
  if (!remoteEnabled()) return false;
  const res = await fetch(REST_URL.replace(/\/+$/, "") + "/set/" + encodeURIComponent(REMOTE_KEY), {
    method: "POST",
    headers: {
      authorization: "Bearer " + REST_TOKEN,
      "content-type": "text/plain",
    },
    body: JSON.stringify(value),
  });
  if (!res.ok) throw new Error("remote set " + res.status);
  return true;
}
