import { isAdmin } from "../_auth.js";
const J = { "content-type": "application/json", "cache-control": "no-store" };
const clip = (s, n) => String(s || "").slice(0, n);
const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: J });

// Public: a visitor sends an enquiry from the website form.
export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return out({ error: "bad json" }, 400); }
  if (b.website) return out({ ok: true }); // honeypot: bots fill this hidden field
  const name = clip(b.name, 80).trim(), phone = clip(b.phone, 20).trim();
  if (name.length < 2 || !/^\+?[\d\s\-()]{7,16}$/.test(phone)) return out({ error: "invalid" }, 400);
  const ip = request.headers.get("cf-connecting-ip") || "x";
  const rk = `rl:${ip}:${Math.floor(Date.now() / 3600000)}`;
  const n = +((await env.CONTENT.get(rk)) || 0);
  if (n >= 8) return out({ error: "too many requests" }, 429);
  await env.CONTENT.put(rk, String(n + 1), { expirationTtl: 3700 });
  const t = Date.now();
  const key = `lead:${String(9e12 - t).padStart(15, "0")}-${Math.random().toString(36).slice(2, 6)}`; // newest first
  await env.CONTENT.put(key, JSON.stringify({ name, phone, email: clip(b.email, 120), plot: clip(b.plot, 80), message: clip(b.message, 1000), time: t }));
  return out({ ok: true });
}

// Admin only: list leads
export async function onRequestGet({ request, env }) {
  if (!isAdmin(request, env)) return out({ error: "unauthorized" }, 401);
  const l = await env.CONTENT.list({ prefix: "lead:", limit: 300 });
  const items = await Promise.all(l.keys.map(async (k) => {
    try { return { key: k.name, ...JSON.parse(await env.CONTENT.get(k.name)) }; } catch { return null; }
  }));
  return out(items.filter(Boolean));
}

// Admin only: delete one lead
export async function onRequestDelete({ request, env }) {
  if (!isAdmin(request, env)) return out({ error: "unauthorized" }, 401);
  const key = new URL(request.url).searchParams.get("key") || "";
  if (!key.startsWith("lead:")) return out({ error: "bad key" }, 400);
  await env.CONTENT.delete(key);
  return out({ ok: true });
}
