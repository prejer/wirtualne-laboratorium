/* LaboClass — serwer (Cloudflare Worker przed plikami strony).
   - konta użytkowników (login + hasło, bez rejestracji), sesje w ciasteczku HttpOnly
   - doświadczenia poza darmowym są wydawane tylko zalogowanym z ważnym dostępem
   - panel administratora (/admin) do zakładania kont, przedłużania dostępu i podglądu logowań
   Dane w Workers KV (binding KONTA):  u:<login> → konto,  s:<token> → sesja,  a:<token> → sesja admina,  rl:<ip> → limit prób */

import { EmailMessage } from "cloudflare:email";

const FREE = new Set(["of56-2-led-cd"]);                  // doświadczenia dostępne bez logowania
const PUBLIC_ZAD = new Set(["index.js", "tresci.js"]);    // lista zadań i treści do podglądu są jawne
const DAY = 86400000, SESSION_TTL = 30 * 86400, ADMIN_TTL = 12 * 3600;
const LOG_MAX = 200;

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname;
    try {
      if (p.startsWith("/api/admin/")) return await admin(req, env, url);
      if (p.startsWith("/api/")) return await api(req, env, url);
      if (p.startsWith("/zadania/")) return await zadanie(req, env, url);
      if (p === "/admin" || p.startsWith("/admin/")) {
        const r = await env.ASSETS.fetch(req);
        const h = new Headers(r.headers); h.set("X-Robots-Tag", "noindex, nofollow"); h.set("Cache-Control", "no-store");
        return new Response(r.body, { status: r.status, headers: h });
      }
      return env.ASSETS.fetch(req);
    } catch (e) {
      return json({ error: "server", detail: String(e && e.message || e) }, 500);
    }
  }
};

// ---------- pomocnicze ----------
const json = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...h } });
const cookies = req => Object.fromEntries((req.headers.get("Cookie") || "").split(/;\s*/).filter(Boolean).map(c => { const i = c.indexOf("="); return [c.slice(0, i), decodeURIComponent(c.slice(i + 1))]; }));
const setCookie = (n, v, age) => `${n}=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const token = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const normU = u => String(u || "").trim().toLowerCase();
const validU = u => /^[a-z0-9._-]{3,40}$/.test(u);
const ip = req => req.headers.get("CF-Connecting-IP") || "local";
async function body(req) { try { return await req.json(); } catch { return {}; } }

async function hashPw(pw, saltHex) {
  const salt = saltHex ? Uint8Array.from(saltHex.match(/../g).map(h => parseInt(h, 16))) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 100000 }, key, 256);
  return { salt: hex(salt), hash: hex(bits) };
}
function same(a, b) { a = String(a); b = String(b); let d = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return d === 0; }

// limit prób logowania: 10 nieudanych na 15 minut z jednego adresu
async function limited(env, req, kind) { const n = +(await env.KONTA.get(`rl:${kind}:${ip(req)}`)) || 0; return n >= 10; }
async function failed(env, req, kind) { const k = `rl:${kind}:${ip(req)}`; const n = (+(await env.KONTA.get(k)) || 0) + 1; await env.KONTA.put(k, String(n), { expirationTtl: 900 }); }

const getUser = async (env, u) => { const s = await env.KONTA.get("u:" + u); return s ? JSON.parse(s) : null; };
const putUser = (env, U) => env.KONTA.put("u:" + U.u, JSON.stringify(U), { metadata: { e: U.expires } });

// aktualny użytkownik z ciasteczka (null: brak sesji; {expired}: dostęp wygasł)
async function current(req, env) {
  const t = cookies(req).lc_s; if (!t || !/^[0-9a-f]{64}$/.test(t)) return null;
  const u = await env.KONTA.get("s:" + t); if (!u) return null;
  const U = await getUser(env, u); if (!U) return null;
  if (U.expires < Date.now()) return { expired: true, U, t };
  return { U, t };
}

// ---------- API dla strony ----------
async function api(req, env, url) {
  const p = url.pathname;
  if (p === "/api/me") {
    const c = await current(req, env);
    if (!c) return json({ user: null }, 401);
    if (c.expired) return json({ user: null, error: "expired", expires: c.U.expires }, 403);
    return json({ user: c.U.u, expires: c.U.expires });
  }
  if (p === "/api/login" && req.method === "POST") {
    if (await limited(env, req, "u")) return json({ error: "limit" }, 429);
    const b = await body(req), u = normU(b.username), pw = String(b.password || "");
    const U = validU(u) ? await getUser(env, u) : null;
    const ok = U ? same((await hashPw(pw, U.salt)).hash, U.hash) : (await hashPw(pw), false);
    if (!ok) { await failed(env, req, "u"); return json({ error: "bad" }, 401); }
    if (U.expires < Date.now()) return json({ error: "expired", expires: U.expires }, 403);
    const t = token(), now = Date.now();
    await env.KONTA.put("s:" + t, U.u, { expirationTtl: SESSION_TTL });
    U.logins = (U.logins || 0) + 1; U.last = now;
    U.log = [{ t: now, c: req.cf && req.cf.country || "", m: req.cf && req.cf.city || "" }, ...(U.log || [])].slice(0, LOG_MAX);
    await putUser(env, U);
    return json({ user: U.u, expires: U.expires }, 200, { "Set-Cookie": setCookie("lc_s", t, SESSION_TTL) });
  }
  if (p === "/api/contact" && req.method === "POST") return contact(req, env);
  if (p === "/api/logout" && req.method === "POST") {
    const t = cookies(req).lc_s; if (t) await env.KONTA.delete("s:" + t);
    return json({ ok: true }, 200, { "Set-Cookie": setCookie("lc_s", "", 0) });
  }
  return json({ error: "not found" }, 404);
}


// ---------- formularz kontaktowy ----------
// Wiadomość zawsze trafia do bazy (panel admina → Wiadomości); jeśli jest skonfigurowane Email Routing
// (binding MAIL + sekret NOTIFY_TO), dodatkowo idzie powiadomienie e-mailem z „Odpowiedz” do nadawcy.
const clip = (x, n) => String(x || "").replace(/\r/g, "").trim().slice(0, n);
async function contact(req, env) {
  const b = await body(req);
  if (b.www) return json({ ok: true });                                   // pułapka na boty (ukryte pole)
  const k = `rl:c:${ip(req)}`, n = +(await env.KONTA.get(k)) || 0;
  if (n >= 5) return json({ error: "limit" }, 429);
  const m = { imie: clip(b.imie, 120), email: clip(b.email, 160), kto: clip(b.kto, 60), org: clip(b.org, 160), msg: clip(b.msg, 5000) };
  if (!m.imie || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.email) || !m.msg) return json({ error: "bad" }, 400);
  await env.KONTA.put(k, String(n + 1), { expirationTtl: 3600 });
  const t = Date.now(), id = t.toString(36) + "-" + token().slice(0, 6);
  m.t = t; m.read = false; m.c = req.cf && req.cf.country || "";
  await env.KONTA.put("m:" + id, JSON.stringify(m));
  let mailed = false;
  if (env.MAIL && env.NOTIFY_TO) {
    try { await env.MAIL.send(new EmailMessage("formularz@laboclass.com", env.NOTIFY_TO, mime(m))); mailed = true; } catch (e) { console.log("mail:", e && e.message); }
  }
  return json({ ok: true, mailed });
}
const b64 = s => { const u = new TextEncoder().encode(s); let x = ""; for (let i = 0; i < u.length; i++) x += String.fromCharCode(u[i]); return btoa(x); };
function mime(m) {
  const subj = `LaboClass: wiadomość od ${m.imie}${m.org ? " (" + m.org + ")" : ""}`;
  const txt = `${m.msg}\n\n—\n${m.imie}\n${m.kto}${m.org ? ", " + m.org : ""}\n${m.email}\n\nOdpowiedz na tego maila, a odpowiedź trafi do nadawcy.`;
  const safe = m.email.replace(/[\r\n<>"]/g, "");
  return [
    `From: =?UTF-8?B?${b64("Formularz LaboClass")}?= <formularz@laboclass.com>`,
    `Reply-To: <${safe}>`,
    `Subject: =?UTF-8?B?${b64(subj)}?=`,
    `Message-ID: <${Date.now()}.${token().slice(0, 10)}@laboclass.com>`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0", "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "",
    b64(txt).replace(/.{76}/g, "$&\r\n")].join("\r\n");
}

// ---------- pliki doświadczeń ----------
async function zadanie(req, env, url) {
  const f = url.pathname.slice("/zadania/".length);
  const id = f.replace(/\.js$/, "");
  if (PUBLIC_ZAD.has(f) || FREE.has(id) || !f.endsWith(".js")) return env.ASSETS.fetch(req);
  const c = await current(req, env);
  if (!c || c.expired) return new Response("// LaboClass: zaloguj się, aby otworzyć to doświadczenie\n", { status: c ? 403 : 401, headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-store" } });
  // statystyka: które doświadczenia otwiera dane konto
  c.U.opens = c.U.opens || {}; c.U.opens[id] = (c.U.opens[id] || 0) + 1; c.U.seen = Date.now();
  await putUser(env, c.U);
  const r = await env.ASSETS.fetch(req), h = new Headers(r.headers);
  h.set("Cache-Control", "private, no-store");
  return new Response(r.body, { status: r.status, headers: h });
}

// ---------- panel administratora ----------
async function admin(req, env, url) {
  const p = url.pathname.slice("/api/admin/".length);
  if (p === "login" && req.method === "POST") {
    if (!env.ADMIN_PASSWORD) return json({ error: "noadmin" }, 503);
    if (await limited(env, req, "a")) return json({ error: "limit" }, 429);
    const b = await body(req);
    if (!same(String(b.password || ""), env.ADMIN_PASSWORD)) { await failed(env, req, "a"); return json({ error: "bad" }, 401); }
    const t = token(); await env.KONTA.put("a:" + t, "1", { expirationTtl: ADMIN_TTL });
    return json({ ok: true }, 200, { "Set-Cookie": setCookie("lc_a", t, ADMIN_TTL) });
  }
  const t = cookies(req).lc_a;
  if (!t || !/^[0-9a-f]{64}$/.test(t) || !(await env.KONTA.get("a:" + t))) return json({ error: "auth" }, 401);
  if (p === "logout" && req.method === "POST") { await env.KONTA.delete("a:" + t); return json({ ok: true }, 200, { "Set-Cookie": setCookie("lc_a", "", 0) }); }

  if (p === "users" && req.method === "GET") {
    const out = []; let cursor;
    do { const l = await env.KONTA.list({ prefix: "u:", cursor }); cursor = l.list_complete ? null : l.cursor;
      const us = await Promise.all(l.keys.map(k => getUser(env, k.name.slice(2))));
      for (const U of us) if (U) out.push({ u: U.u, note: U.note || "", created: U.created, expires: U.expires, logins: U.logins || 0, last: U.last || null, seen: U.seen || null, log: (U.log || []).slice(0, 30), opens: U.opens || {} });
    } while (cursor);
    out.sort((a, b) => (b.created || 0) - (a.created || 0));
    return json({ users: out, now: Date.now() });
  }
  if (p === "users" && req.method === "POST") {
    const b = await body(req), u = normU(b.username), pw = String(b.password || ""), days = Math.round(+b.days);
    if (!validU(u)) return json({ error: "Login: 3–40 znaków, tylko litery, cyfry, kropka, myślnik i podkreślenie." }, 400);
    if (pw.length < 8) return json({ error: "Hasło musi mieć co najmniej 8 znaków." }, 400);
    if (!(days >= 1 && days <= 3650)) return json({ error: "Podaj liczbę dni dostępu (1–3650)." }, 400);
    if (await getUser(env, u)) return json({ error: "Takie konto już istnieje." }, 409);
    const now = Date.now(), h = await hashPw(pw);
    await putUser(env, { u, ...h, note: String(b.note || "").slice(0, 120), created: now, expires: now + days * DAY, logins: 0, log: [], opens: {} });
    return json({ ok: true });
  }
  if (p === "messages" && req.method === "GET") {
    const out = []; let cursor;
    do { const l = await env.KONTA.list({ prefix: "m:", cursor }); cursor = l.list_complete ? null : l.cursor;
      const ms = await Promise.all(l.keys.map(async k => { const v = await env.KONTA.get(k.name); return v && { id: k.name.slice(2), ...JSON.parse(v) }; }));
      out.push(...ms.filter(Boolean));
    } while (cursor);
    out.sort((a, b) => b.t - a.t);
    return json({ messages: out, mail: !!(env.MAIL && env.NOTIFY_TO) });
  }
  const mm = p.match(/^messages\/([a-z0-9-]{6,40})$/);
  if (mm) {
    const k = "m:" + mm[1], v = await env.KONTA.get(k); if (!v) return json({ error: "Nie ma takiej wiadomości." }, 404);
    if (req.method === "DELETE") { await env.KONTA.delete(k); return json({ ok: true }); }
    if (req.method === "POST") { const M = JSON.parse(v), b = await body(req); M.read = !!b.read; await env.KONTA.put(k, JSON.stringify(M)); return json({ ok: true }); }
  }
  const m = p.match(/^users\/([a-z0-9._-]{3,40})$/);
  if (m) {
    const U = await getUser(env, m[1]); if (!U) return json({ error: "Nie ma takiego konta." }, 404);
    if (req.method === "DELETE") { await env.KONTA.delete("u:" + U.u); return json({ ok: true }); }
    if (req.method === "POST") {
      const b = await body(req);
      if (b.action === "extend") { const d = Math.round(+b.days); if (!(d >= 1 && d <= 3650)) return json({ error: "Zła liczba dni." }, 400); U.expires = Math.max(Date.now(), U.expires) + d * DAY; }
      else if (b.action === "expires") { const e = Date.parse(b.date + "T23:59:59"); if (!e) return json({ error: "Zła data." }, 400); U.expires = e; }
      else if (b.action === "block") U.expires = Date.now() - 1000;
      else if (b.action === "password") { const pw = String(b.password || ""); if (pw.length < 8) return json({ error: "Hasło musi mieć co najmniej 8 znaków." }, 400); Object.assign(U, await hashPw(pw)); }
      else if (b.action === "note") U.note = String(b.note || "").slice(0, 120);
      else return json({ error: "Nieznana akcja." }, 400);
      await putUser(env, U); return json({ ok: true, expires: U.expires });
    }
  }
  return json({ error: "not found" }, 404);
}
