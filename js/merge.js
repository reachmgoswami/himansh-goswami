// Merge two copies of the progress (for example one from the iPad and one from the laptop).
// Used by the app (js/app.js) and by the server (functions/api/progress.js). The order of the copies does not matter.
//  - Finished sessions from both copies are kept (matched by id). Stickers and the tracing letter follow from them.
//  - Each skill's level comes from the copy with more answers in that skill, so a new, empty device
//    can never put his levels back to 1.
//  - An unfinished session: the copy that got further.
//  - "Reset all progress" lists the sessions it deleted (`deleted`), so they disappear on every device, while
//    sessions it never knew about (played offline on another device) are kept.

const num = (x) => Number(x) || 0;

export function mergeStates(a, b) {
  if (!a || !b) return a || b || null;
  const newer = num(b.updatedAt) > num(a.updatedAt) ? b : a;
  const older = newer === a ? b : a;
  const sameReset = num(a.resetAt) === num(b.resetAt);
  const main = sameReset ? newer : num(a.resetAt) > num(b.resetAt) ? a : b; // after a reset, levels come from the reset copy
  const other = main === a ? b : a;

  const deleted = [...new Set([...(a.deleted || []), ...(b.deleted || [])])].sort();
  const gone = new Set(deleted);
  const byId = new Map();
  for (const s of [...(older.sessions || []), ...(newer.sessions || [])]) if (!gone.has(s.id) && !byId.has(s.id)) byId.set(s.id, s);
  const order = (s) => `${s.date} ${s.finishedAt || ""} ${s.id}`;
  const sessions = [...byId.values()].sort((x, y) => (order(x) < order(y) ? -1 : 1));

  const skills = {};
  for (const k of Object.keys({ ...other.skills, ...main.skills })) {
    const m = (main.skills || {})[k], o = (other.skills || {})[k];
    skills[k] = !m || (sameReset && o && num(o.attempts) > num(m.attempts)) ? o : m;
  }
  const seen = { ...main.seen };
  if (sameReset) for (const [k, v] of Object.entries(other.seen || {})) if (!seen[k] || v > seen[k]) seen[k] = v;

  // Settings: the copy where "Save settings" was pressed last.
  const mp = main.profile || {}, op = other.profile || {};
  const profile = num(op.savedAt) > num(mp.savedAt) || (!mp.name && op.name) ? { ...op } : { ...mp };
  profile.name = profile.name || mp.name || op.name || "";

  const open = [main.current, other.current].filter((c) => c && !gone.has(c.id) && !byId.has(c.id));
  const further = (x, y) => (x.date !== y.date ? x.date > y.date : num(x.step) !== num(y.step) ? num(x.step) > num(y.step) : num(x.seconds) >= num(y.seconds));
  const current = open.length === 2 ? (further(open[0], open[1]) ? open[0] : open[1]) : open[0] || null;

  return {
    ...main,
    updatedAt: Math.max(num(a.updatedAt), num(b.updatedAt)),
    resetAt: Math.max(num(a.resetAt), num(b.resetAt)),
    profile, skills, seen, sessions, deleted, current,
    stickers: sessions.map((s) => s.sticker).filter(Boolean),
    tracePos: sessions.filter((s) => !s.partial).length,
  };
}
