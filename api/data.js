// The tracker's shared copy.
// GET: anyone with the link reads the tracker (professors, stages, notes). Your profile is sent only with the password.
// PUT: needs the password (APP_PASSWORD in Vercel). Changes are merged, so two devices never wipe each other out.
import { load, save } from "../lib/store.js";
import { authorized } from "../lib/auth.js";

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const empty = () => ({ v: 0, savedAt: 0, track: {}, profs: {}, deleted: { track: {}, profs: {} }, profile: {} });

// Each item carries `updated` (last edit time); the newer edit wins.
// Deleted ids are remembered with the time, so an old copy cannot bring them back.
function mergeKind(a, b, delA, delB) {
  const deleted = { ...obj(delA) };
  for (const [id, t] of Object.entries(obj(delB))) deleted[id] = Math.max(Number(deleted[id]) || 0, Number(t) || 0);
  const out = {};
  for (const src of [obj(a), obj(b)]) {
    for (const [id, x] of Object.entries(src)) {
      if (!x || typeof x !== "object") continue;
      if (!out[id] || (Number(x.updated) || 0) > (Number(out[id].updated) || 0)) out[id] = { ...x, id };
    }
  }
  for (const id of Object.keys(out)) if ((deleted[id] || 0) >= (Number(out[id].updated) || 0)) delete out[id];
  return { items: out, deleted };
}

function merge(cur, inc) {
  const t = mergeKind(cur.track, inc.track, cur.deleted?.track, inc.deleted?.track);
  const p = mergeKind(cur.profs, inc.profs, cur.deleted?.profs, inc.deleted?.profs);
  const cp = obj(cur.profile), ip = obj(inc.profile);
  return {
    v: cur.v || 0,
    savedAt: cur.savedAt || 0,
    track: t.items,
    profs: p.items,
    deleted: { track: t.deleted, profs: p.deleted },
    profile: (Number(ip.u) || 0) > (Number(cp.u) || 0) ? ip : cp,
  };
}

function view(doc, canEdit) {
  const { profile, ...rest } = doc;
  return canEdit ? { ...rest, profile, canEdit, ready: true } : { ...rest, owner: String(obj(profile).name || "").trim(), canEdit, ready: !!String(process.env.APP_PASSWORD || "").trim() };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const hasPassword = !!String(process.env.APP_PASSWORD || "").trim();
  const canEdit = hasPassword && authorized(req);
  try {
    if (req.method === "GET") {
      if (req.headers.authorization && !canEdit) return res.status(401).json({ error: hasPassword ? "Wrong password" : "APP_PASSWORD is not set in Vercel yet" });
      const doc = { ...empty(), ...((await load()) || {}) };
      return res.status(200).json(view(doc, canEdit));
    }
    if (req.method === "PUT") {
      if (!hasPassword) return res.status(500).json({ error: "APP_PASSWORD is not set. Add it in Vercel: Settings, Environment Variables, then redeploy." });
      if (!canEdit) return res.status(401).json({ error: "Wrong password" });
      const inc = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      if (!inc || typeof inc !== "object" || typeof inc.track !== "object") return res.status(400).json({ error: "Bad data" });
      const cur = { ...empty(), ...((await load()) || {}) };
      const merged = merge(cur, inc);
      merged.v = (cur.v || 0) + 1;
      merged.savedAt = Date.now();
      await save(merged);
      return res.status(200).json(view(merged, true));
    }
    res.setHeader("Allow", "GET, PUT");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (e) {
    return res.status(500).json({ error: e.message || "Server error" });
  }
}
