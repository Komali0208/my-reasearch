// Public: what the /tracker page shows. Professor, institute, department, stage and dates only.
// Never emails, notes, saved drafts or your profile.
import { load } from "../lib/store.js";

const KEEP = ["name", "inst", "dept", "status", "type", "pri", "mailed", "followed", "follow", "added", "updated"];

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const doc = (await load()) || {};
    const items = Object.values(doc.track || {})
      .filter((x) => x && typeof x === "object" && x.name)
      .map((x) => Object.fromEntries(KEEP.filter((k) => x[k] != null && x[k] !== "").map((k) => [k, x[k]])));
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=10, stale-while-revalidate=30");
    return res.status(200).json({
      owner: String((doc.profile && doc.profile.name) || "").trim(),
      savedAt: doc.savedAt || 0,
      items,
    });
  } catch (e) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(500).json({ error: e.message || "Server error" });
  }
}
