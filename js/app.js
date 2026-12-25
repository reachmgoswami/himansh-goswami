/* Pre-KG Activities: a playful daily learning time for a 5-year-old.
   Everything is read aloud, answers are big picture tiles, and he earns stickers.
   Progress is saved in this browser (localStorage) and online (functions/api/progress.js), so it is the same on
   every device. Family pictures are kept online (functions/api/pictures/),
   and the Parent area opens with a password checked by functions/api/parent.js. */

const STORE_KEY = "preKG.v1";
const $app = document.getElementById("app");

const SKILLS = {
  letters: { name: "Letter Fun", icon: "🔤" },
  numbers: { name: "Number Fun", icon: "🔢" },
  shapes: { name: "Shapes & Colours", icon: "🎨" },
  thinking: { name: "Puzzle Time", icon: "🧩" },
  match: { name: "Match It", icon: "🔗" },
  story: { name: "Story Time", icon: "📚" },
};

// The daily plan: 25 to 30 minutes.
const STEPS = [
  { id: "hello", name: "Hello!", icon: "👋", min: 1, about: "How do you feel today?" },
  { id: "letters", name: "Letter Fun", icon: "🔤", min: 4, about: "Letters and their sounds" },
  { id: "trace", name: "Trace It", icon: "✏️", min: 3, about: "Draw letters with your finger" },
  { id: "numbers", name: "Number Fun", icon: "🔢", min: 4, about: "Count and find numbers" },
  { id: "wiggle", name: "Wiggle Break", icon: "🕺", min: 2, about: "Move like the animals" },
  { id: "shapes", name: "Shapes & Colours", icon: "🎨", min: 3, about: "Find shapes and colours" },
  { id: "thinking", name: "Puzzle Time", icon: "🧩", min: 3, about: "Patterns and odd one out" },
  { id: "match", name: "Match It", icon: "🔗", min: 3, about: "Draw lines to match pictures" },
  { id: "story", name: "Story Time", icon: "📚", min: 5, about: "Listen to a story" },
  { id: "stickers", name: "Sticker Time", icon: "🎁", min: 1, about: "Win a sticker!" },
];
const stepById = (id) => STEPS.find((s) => s.id === id);
const PER_ROUND = { letters: 5, numbers: 5, shapes: 4, thinking: 4, match: 2 }; // match: 2 boards

const MOODS = [
  { id: "happy", emoji: "😊", label: "Happy" },
  { id: "excited", emoji: "🤩", label: "Excited" },
  { id: "tired", emoji: "😴", label: "Tired" },
  { id: "sad", emoji: "😢", label: "Sad" },
  { id: "grumpy", emoji: "😠", label: "Grumpy" },
];
const PRAISE = ["Yay! You got it!", "Super!", "Well done!", "Brilliant!", "Great job!", "You're a star!", "Awesome!", "Fantastic!"];
const RETRY = ["Oops! Try again.", "Not that one. Try again!", "Almost! Have another go."];

/* ---------------- helpers ---------------- */
for (const name of ["append", "replaceChildren"]) {
  const original = Element.prototype[name];
  Element.prototype[name] = function (...kids) { return original.apply(this, kids.flat(Infinity).filter((k) => k != null && k !== false)); };
}
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "html") el.innerHTML = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function dateStr(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const todayStr = () => dateStr();
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- state ---------------- */
function defaultState() {
  return {
    version: 1,
    updatedAt: 0, // when this copy last changed (ms), used to merge progress from different devices
    profile: { name: "", speechRate: 0.9, sounds: true, autoRead: true, textSize: "large" },
    skills: Object.fromEntries(Object.keys(SKILLS).map((k) => [k, { level: 1, history: [], attempts: 0, correct: 0 }])),
    seen: {},
    stickers: [],
    tracePos: 0,
    sessions: [],
    current: null,
  };
}
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
// Fill in defaults, and give progress saved by older versions the ids that merging needs.
function normalize(s) {
  const d = defaultState();
  if (!s || typeof s !== "object") return d;
  const out = { ...d, ...s, profile: { ...d.profile, ...s.profile }, skills: { ...d.skills, ...s.skills } };
  out.sessions = (s.sessions || []).map((x, i) => (x.id ? x : { ...x, id: `old-${i}-${x.date}-${x.minutes}-${x.stars}` }));
  // "seen" used to hold dates and now holds times (ms); letters traced before were only counted.
  out.seen = Object.fromEntries(Object.entries(s.seen || {}).map(([k, v]) => [k, typeof v === "string" ? Date.parse(v) || 1 : v]));
  if (out.tracePos && !Object.keys(out.seen).some((k) => k.startsWith("tr:"))) {
    const letters = Object.keys(CONTENT.letters);
    for (let i = 0; i < out.tracePos; i++) { out.seen[`tr:${letters[i % 26]}`] = i + 1; out.seen[`tr:${(i % 9) + 1}`] = i + 1; }
  }
  // Match It was added before Story Time: a session that was already past that point moves one step along.
  if (out.current && !out.current.v) out.current = { ...out.current, v: 2, step: out.current.step >= 7 ? out.current.step + 1 : out.current.step };
  if (out.current && !out.current.id) out.current = { ...out.current, id: `old-open-${out.current.date}` };
  return out;
}
function load() {
  try { return normalize(JSON.parse(localStorage.getItem(STORE_KEY))); }
  catch (e) { return defaultState(); }
}
let state = load();
function save() {
  state.updatedAt = Date.now();
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
  Sync.soon();
}

/* ---------------- online saving (same progress on every device) ---------------- */
// The server keeps one copy and merges in what each device sends; this device merges the answer the same way
// (js/merge.js), so nothing done here while a save was on its way can get lost.
const Sync = {
  status: "unknown", // unknown | on | off (no online storage) | offline | error
  lastOk: null, timer: null, running: null, again: false, lastPush: 0,
  // Cloudflare's free plan allows 1,000 saves a day, so during a session we save online at most once a minute.
  // Going home, finishing and closing the app save at once.
  soon() {
    clearTimeout(this.timer);
    const gap = currentScreen === "session" ? Math.max(1500, 60000 - (Date.now() - this.lastPush)) : 1500;
    this.timer = setTimeout(() => this.push(), gap);
  },
  push(closing = false) {
    clearTimeout(this.timer);
    if (location.protocol === "file:" || this.status === "off") return Promise.resolve();
    if (this.running) { this.again = true; return this.running; }
    this.lastPush = Date.now();
    this.running = this.send(closing).finally(() => {
      this.running = null;
      if (this.again) { this.again = false; this.soon(); }
      const el = document.getElementById("sync-status");
      if (el) el.replaceWith(syncBadge());
    });
    return this.running;
  },
  async send(closing) {
    try {
      const body = JSON.stringify({ state });
      const r = await fetch("api/progress", {
        method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body,
        keepalive: closing && body.length < 60000, // browsers only allow small requests while closing
      });
      if (r.status === 404 || r.status === 501) { this.status = "off"; return; }
      // Logged out: ask to log in again, but never in the middle of a game (his work is saved on this device).
      if (r.status === 401 && currentScreen === "home") { location.href = "login"; return; }
      if (!r.ok) { this.status = "error"; return; }
      const online = (await r.json()).state;
      const { mergeStates } = await import("./merge.js");
      this.status = "on";
      this.lastOk = new Date();
      if (!online || currentScreen === "session") return; // in a session: picked up when he goes home
      const merged = JSON.stringify(normalize(mergeStates(state, online)));
      if (merged === JSON.stringify(state)) return;
      state = JSON.parse(merged);
      localStorage.setItem(STORE_KEY, merged);
      applyTextSize();
      if (currentScreen === "home") go("home");
    } catch (e) {
      this.status = navigator.onLine ? "error" : "offline";
    }
  },
};
document.addEventListener("visibilitychange", () => Sync.push(document.visibilityState === "hidden"));
window.addEventListener("online", () => Sync.push());
function syncBadge() {
  return h("p", { id: "sync-status", class: "muted" }, {
    on: `☁️ Progress is saved online${Sync.lastOk ? ` (last saved ${Sync.lastOk.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})` : ""}. It is the same on every device.`,
    off: "💾 Progress is saved on this device only. (Online saving is not set up yet: see the README.)",
    offline: "📴 No internet right now. Progress is saved on this device and will go online later.",
    error: "⚠️ Could not save online just now. Progress is saved on this device, and the app will try again.",
    unknown: "☁️ Checking online saving…",
  }[Sync.status]);
}
function applyTextSize() { document.documentElement.dataset.size = state.profile.textSize; }

/* ---------------- voice ---------------- */
const canSpeak = "speechSynthesis" in window;
let voice = null;
function pickVoice() {
  if (!canSpeak) return;
  const voices = speechSynthesis.getVoices();
  voice = voices.find((v) => /^en/i.test(v.lang) && /samantha|karen|serena|libby|sonia|moira|tessa|female/i.test(v.name))
    || voices.find((v) => /^en/i.test(v.lang) && v.localService)
    || voices.find((v) => /^en/i.test(v.lang)) || null;
}
if (canSpeak) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(text, rate) {
  if (!canSpeak || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = rate || state.profile.speechRate;
  u.pitch = 1.1;
  if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}
const autoSay = (text) => { if (state.profile.autoRead) speak(text); };
function stopSpeaking() { if (canSpeak) speechSynthesis.cancel(); }
// Goes on by itself: calls next() once the voice has been quiet for a moment, so nobody has to press a button.
// min: the shortest time to show the screen; max: go on even if the voice never says it has finished.
// Stops when `el` leaves the screen (he pressed Home), and waits while the app is in the background.
function whenQuiet(el, next, { min = 1800, gap = 500, max = 15000 } = {}) {
  let shownFor = 0, quietFor = 0, last = Date.now();
  const timer = setInterval(() => {
    const dt = Math.min(300, Date.now() - last);
    last = Date.now();
    if (!el.isConnected) return clearInterval(timer);
    if (document.visibilityState !== "visible") return;
    shownFor += dt;
    quietFor = canSpeak && (speechSynthesis.speaking || speechSynthesis.pending) ? 0 : quietFor + dt;
    if ((shownFor >= min && quietFor >= gap) || shownFor >= max) { clearInterval(timer); next(); }
  }, 100);
  return () => clearInterval(timer);
}
// Time to read a text without the voice (when read-aloud is off).
const readingTime = (text) => 2000 + text.split(" ").length * 450;

/* ---------------- letter sounds (phonics) ---------------- */
// Written so that the device's voice says the SOUND. Tested with the Apple voices: "mmm" or "sss" are spelled out as
// letter names, and "ih" is read as "eye", so those must not be used. Short a and i have no spelling that every
// voice reads correctly, so they use tiny words that begin with the sound.
const SOUNDS = { B: "buh", C: "kuh", D: "duh", E: "eh", F: "fuh", G: "guh", H: "huh", J: "juh", K: "kuh", L: "luh", M: "muh", N: "nuh",
  O: "ah", P: "puh", Q: "kwuh", R: "ruh", S: "suh", T: "tuh", U: "uh", V: "vuh", W: "wuh", Y: "yuh", Z: "zuh" };
const SOUND_WORDS = { A: "at, add, apple", I: "it, in, insect", X: "fox, box, six" };
function letterSound(letter) {
  const L = letter.toUpperCase();
  if (L === "X") return `You can hear the letter X at the end of: ${SOUND_WORDS.X}.`;
  if (SOUND_WORDS[L]) return `The letter ${L} sounds like this: ${SOUND_WORDS[L]}.`;
  return `The letter ${L} says ${SOUNDS[L]}. ${cap(SOUNDS[L])}, ${CONTENT.letters[L][0][1]}.`;
}
function sayBtn(getText, label = "Say it again") {
  if (!canSpeak) return null;
  return h("button", { class: "speak", type: "button", "aria-label": label, title: label,
    onclick: (e) => { e.stopPropagation(); speak(typeof getText === "function" ? getText() : getText); } }, "🔊");
}

/* ---------------- happy sounds (made in the browser, no files) ---------------- */
let audioCtx = null;
function tone(freq, start, dur, type = "sine", vol = 0.18) {
  if (!state.profile.sounds) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + start;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(t); o.stop(t + dur + 0.05);
  } catch (e) { /* no audio, that's fine */ }
}
const sfx = {
  yes: () => { tone(660, 0, 0.15); tone(880, 0.1, 0.25); },
  no: () => { tone(220, 0, 0.25, "triangle", 0.12); },
  fanfare: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, "triangle", 0.15)); },
  pop: () => tone(520, 0, 0.08, "square", 0.05),
};

function confetti(n = 24, chars = ["⭐", "🎉", "✨", "🌟", "🎈"]) {
  if (reduceMotion()) return;
  const box = h("div", { class: "confetti", "aria-hidden": "true" });
  for (let i = 0; i < n; i++) {
    box.append(h("span", { style: `left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.4}s;font-size:${1 + Math.random() * 1.4}rem` }, pickOne(chars)));
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 2200);
}

/* ---------------- time tracking ---------------- */
let lastInteraction = Date.now();
["click", "keydown", "pointerdown", "touchstart"].forEach((ev) => document.addEventListener(ev, () => { lastInteraction = Date.now(); }, { passive: true }));
setInterval(() => {
  const cur = state.current;
  if (!cur || currentScreen !== "session" || document.visibilityState !== "visible") return;
  if (STEPS[cur.step]?.id === "wiggle" || Date.now() - lastInteraction < 2 * 60 * 1000) {
    cur.seconds = (cur.seconds || 0) + 5;
    if (cur.seconds % 30 === 0) save();
  }
}, 5000);

/* ---------------- pictures ---------------- */
function shapeSvg(id, colour = "#7e57c2") { // its size comes from style.css
  const star = (cx, cy, R, r, n = 5) => Array.from({ length: n * 2 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / n, rr = i % 2 ? r : R;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  const hex = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i;
    return `${(50 + 44 * Math.cos(a)).toFixed(1)},${(50 + 44 * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  const body = {
    circle: `<circle cx="50" cy="50" r="42"/>`,
    square: `<rect x="12" y="12" width="76" height="76" rx="3"/>`,
    triangle: `<polygon points="50,8 94,88 6,88"/>`,
    star: `<polygon points="${star(50, 53, 46, 19)}"/>`,
    heart: `<path d="M50 88 C22 66 6 48 6 31 C6 16 17 8 30 8 C40 8 46 14 50 22 C54 14 60 8 70 8 C83 8 94 16 94 31 C94 48 78 66 50 88Z"/>`,
    rectangle: `<rect x="4" y="24" width="92" height="52" rx="3"/>`,
    oval: `<ellipse cx="50" cy="50" rx="46" ry="30"/>`,
    diamond: `<polygon points="50,4 88,50 50,96 12,50"/>`,
    hexagon: `<polygon points="${hex}"/>`,
  }[id];
  return h("span", { class: "shape",
    html: `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="${colour}" stroke="rgba(0,0,0,.18)" stroke-width="2">${body}</g></svg>` });
}
const T = {
  big: (s, cls = "") => h("span", { class: `tile-big ${cls}` }, s),
  emoji: (s) => h("span", { class: "tile-emoji" }, s),
  pic: (emo, word) => h("span", { class: "tile-pic" }, h("span", { class: "tile-emoji" }, emo), h("span", { class: "tile-word" }, word)),
  group: (emo, n, cls = "") => h("span", { class: `tile-group ${cls}` }, Array.from({ length: n }, () => h("span", {}, emo))),
  // Things to count in Match It: up to 3 in one row, more in two rows, as big as the box allows.
  matchGroup: (emo, n) => h("span", { class: `match-group c${n <= 3 ? n : Math.ceil(n / 2)} ${n <= 3 ? "one-row" : "two-rows"}` }, Array.from({ length: n }, () => h("span", {}, emo))),
  blob: (hex) => h("span", { class: "blob", style: `background:${hex}` }),
};

/* ---------------- questions ----------------
   make() returns { prompt, say, visual, options:[{view,label,log}], explain, hint, note }.
   The FIRST option is always the right one (they get mixed before showing).
   "note" and "log" are only for the session details in the Parent area. */
const C = CONTENT;
const LETTERS = Object.keys(C.letters);
const PIC_LETTERS = LETTERS.filter((l) => !["X", "Q"].includes(l));
const others = (pool, n, not) => shuffle(pool.filter((x) => !not.includes(x))).slice(0, n);
const nearNumbers = (ans, lo, hi, n = 3) => {
  const pool = [];
  for (let k = lo; k <= hi; k++) if (k !== ans) pool.push(k);
  return pool.sort((a, b) => Math.abs(a - ans) - Math.abs(b - ans) + (Math.random() - 0.5) * 2.5).slice(0, n);
};
const numOptions = (ans, lo, hi) => [ans, ...nearNumbers(ans, lo, hi)].map((x) => ({ view: T.big(String(x)), label: String(x) }));

const SETS = [["🔴", "🔵", "🟡", "🟢"], ["🐶", "🐱", "🐰", "🐸"], ["🍎", "🍌", "🍇", "🍓"], ["⭐", "🌙", "☀️", "☁️"], ["🚗", "🚌", "🚲", "✈️"]];
const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

/* Helpers for the Match It boards. A pair has a left and a right picture, each with a name. */
const chunk = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n));
const side = (lv, la, ln, rv, ra, rn) => ({ left: () => lv(...la), ln, right: () => rv(...ra), rn });
const board = (id, level, title, pairs) => ({ key: `mt:${id}`, topic: title, levels: [level], make: () => ({ title, pairs }) });
const countBoard = (ns, level, i) => board(`cn:${ns.join("")}`, level, "Count and match the number", ns.map((n, k) => {
  const [emo, word] = C.countables[(i * 4 + k) % C.countables.length];
  return side(T.big, [String(n)], String(n), T.matchGroup, [emo, n], `${n} ${n === 1 ? "picture" : word}`);
}));

/* Every question a game can ask, as a fixed list, so the app can go through all of them before any comes again.
   key: names the question (never change one: it is how the app remembers what he has seen).
   topic: questions with the same topic are kept apart where possible.  levels: where it is used.
   make(level): builds it; the wrong answers and their places are different each time. */
const DECKS = {
  letters: [
    ...LETTERS.map((t) => ({ key: `fu:${t}`, topic: t, levels: [1, 2], make: () => ({
      prompt: `Find the letter ${t}`, say: `Can you find the letter ${t}? ${letterSound(t)}`,
      options: [t, ...others(LETTERS, 3, [t])].map((x) => ({ view: T.big(x), label: x })),
      explain: `That's the letter ${t}!` }) })),
    ...PIC_LETTERS.map((t) => ({ key: `lp:${t}`, topic: t, levels: [1], make() {
      const [emo, word] = C.letters[t][0];
      return { prompt: `${t} is for ${word}. Find ${t}!`, say: `${t} is for ${word}. ${letterSound(t)} Can you find the letter ${t}?`,
        visual: h("div", { class: "visual" }, T.pic(emo, word)),
        options: [t, ...others(LETTERS, 2, [t])].map((x) => ({ view: T.big(x), label: x })),
        explain: `${t} is for ${word}!` };
    } })),
    ...PIC_LETTERS.flatMap((t) => C.letters[t].map(([emo, word]) => ({ key: `bs:${word}`, topic: t, levels: [2, 3], make: () => ({
      prompt: `What letter does ${word} start with?`, say: `${word}. What letter does ${word} start with?`,
      visual: h("div", { class: "visual" }, T.pic(emo, word)),
      options: [t, ...others(LETTERS, 3, [t, t === "C" ? "K" : t === "K" ? "C" : t])].map((x) => ({ view: T.big(x), label: x })),
      explain: `${cap(word)} starts with ${t}!`, hint: `Say it slowly: ${word}.` }) }))),
    ...LETTERS.map((t) => ({ key: `ml:${t}`, topic: t, levels: [2, 3], make: () => ({
      prompt: `This is big ${t}. Find small ${t.toLowerCase()}.`, say: `This is big ${t}. Can you find small ${t}? ${letterSound(t)}`,
      visual: h("div", { class: "visual" }, T.big(t, "huge")),
      options: [t, ...others(LETTERS, 3, [t])].map((x) => ({ view: T.big(x.toLowerCase()), label: x.toLowerCase() })),
      explain: `Big ${t} and small ${t.toLowerCase()} are the same letter!` }) })),
    ...PIC_LETTERS.flatMap((t) => C.letters[t].map(([emo, word]) => ({ key: `pl:${word}`, topic: t, levels: [3], make() {
      const wrong = others(PIC_LETTERS, 3, [t, t === "C" ? "K" : "", t === "K" ? "C" : ""]).map((l) => pickOne(C.letters[l]));
      return { prompt: `Which picture starts with ${t}?`, say: `${letterSound(t)} Which picture starts with the letter ${t}?`,
        visual: h("div", { class: "visual" }, T.big(t, "huge")),
        options: [[emo, word], ...wrong].map(([e, w]) => ({ view: T.pic(e, w), label: w })),
        explain: `${cap(word)} starts with ${t}!` };
    } }))),
    ...C.cvc.map(([emo, word]) => ({ key: `cv:${word}`, topic: word[0].toUpperCase(), levels: [3], make() {
      const f = word[0];
      return { prompt: `What is the first letter of ${word}?`, say: `${word}. What letter is missing at the start of ${word}?`,
        visual: h("div", { class: "visual" }, T.emoji(emo), h("span", { class: "cvc" }, h("span", { class: "gap" }, "?"), word.slice(1))),
        options: [f, ...others("abcdefghijklmnoprstuvwz".split(""), 3, [f, f === "c" ? "k" : f])].map((x) => ({ view: T.big(x), label: x })),
        explain: `${f.toUpperCase()}, ${word}! ${cap(word)} starts with ${f.toUpperCase()}.`, hint: `Say it slowly: ${word}.` };
    } })),
    // Reading: the word is not read aloud until he has answered, and the pictures have no words.
    ...C.cvc.map(([emo, word]) => ({ key: `rd:${word}`, topic: "read", letter: word[0].toUpperCase(), levels: [3], make: () => ({
      prompt: "Read the word. Find the picture.", say: "Can you read this word? Find the picture.", note: `“${word}”`,
      visual: h("div", { class: "visual" }, h("span", { class: "cvc" }, word)),
      options: [[emo, word], ...others(C.cvc.filter(([, w]) => w !== word), 3, [])].map(([e, w]) => ({ view: T.emoji(e), log: w })),
      explain: `${cap(word)}! You read ${word}.`, hint: "Say each letter's sound, then push the sounds together." }) })),
    ...C.rhymes.flatMap((row) => row.map(([emo, word]) => ({ key: `rh:${word}`, topic: "rhyme", levels: [2, 3], make() {
      const right = pickOne(row.filter((x) => x[1] !== word)), wrong = others(C.rhymes, 2, [row]).map(pickOne);
      return { prompt: `What rhymes with ${word}?`, say: `${word}. Which one rhymes with ${word}? Is it ${shuffle([right, ...wrong]).map((x) => x[1]).join(", or ")}?`,
        visual: h("div", { class: "visual" }, T.pic(emo, word)),
        options: [right, ...wrong].map(([e, w]) => ({ view: T.pic(e, w), label: w })),
        explain: `${cap(word)}, ${right[1]}! They rhyme.`, hint: "Rhyming words sound the same at the end." };
    } }))),
  ],

  numbers: [
    ...range(1, 10).flatMap((n) => C.countables.map(([emo, word]) => ({ key: `cn:${n}:${word}`, topic: `cn${n}`, look: word, levels: n <= 5 ? [1, 2] : [2], make: (level) => ({
      prompt: `How many ${word}?`, note: emo.repeat(n), say: `Let's count the ${word}. How many are there?`,
      visual: h("div", { class: "visual" }, T.group(emo, n, "count")),
      options: numOptions(n, 1, level === 1 ? 5 : 10), explain: n === 1 ? "There is just 1!" : `There are ${n} ${word}!`,
      hint: "Touch each one and count: one, two, three…" }) }))),
    ...range(1, 10).map((n) => ({ key: `fn:${n}`, topic: `fn${n}`, levels: n <= 5 ? [1, 2] : [2], make: (level) => ({
      prompt: `Find the number ${n}`, say: `Can you find the number ${n}?`,
      options: numOptions(n, 0, level === 1 ? 5 : 10), explain: `That's number ${n}!` }) })),
    // 11 to 20 (level 3). Each number is counted with a few different pictures.
    ...range(11, 20).flatMap((n) => C.countables.filter((_, i) => (i + n) % 4 === 0).map(([emo, word]) => ({ key: `cn:${n}:${word}`, topic: "count to 20", look: word, levels: [3], make: () => ({
      prompt: `How many ${word}?`, note: emo.repeat(n), say: `Let's count the ${word}. How many are there?`,
      visual: h("div", { class: "visual" }, T.group(emo, n, "count many")),
      options: numOptions(n, 8, 20), explain: `There are ${n} ${word}!`, hint: "Touch each one and count. Go along one row, then the next." }) }))),
    ...range(11, 20).map((n) => ({ key: `fn:${n}`, topic: "find to 20", levels: [3], make: () => ({
      prompt: `Find the number ${n}`, say: `Can you find the number ${n}?`,
      options: numOptions(n, 10, 20), explain: `That's number ${n}!` }) })),
    ...range(1, 7).flatMap((a) => range(a + 1, 8).flatMap((b) => [true, false].map((more) => ({ key: `${more ? "mo" : "fe"}:${a}:${b}`, topic: more ? "more" : "fewer", levels: [2, 3], make() {
      const [emo, word] = pickOne(C.countables), ans = more ? b : a, other = more ? a : b;
      return { prompt: `Which group has ${more ? "MORE" : "FEWER"} ${word}?`, say: `Which group has ${more ? "more" : "fewer"} ${word}?`,
        options: [ans, other].map((x) => ({ view: T.group(emo, x, "small"), label: String(x) })),
        explain: `${ans} is ${more ? "more" : "fewer"} than ${other}.` };
    } })))),
    ...range(1, 19).map((n) => ({ key: `af:${n}`, topic: "after", levels: n <= 9 ? [2, 3] : [3], make: () => ({
      prompt: `What number comes after ${n}?`, say: `What number comes after ${n}?`,
      visual: h("div", { class: "visual number-line" }, T.big(String(n)), T.big("➜"), T.big("?", "gap")),
      options: numOptions(n + 1, 0, n <= 9 ? 11 : 20), explain: `${n}, ${n + 1}! ${n + 1} comes after ${n}.`, hint: "Count up: one, two, three…" }) })),
    ...range(2, 10).map((n) => ({ key: `be:${n}`, topic: "before", levels: [3], make: () => ({
      prompt: `What number comes before ${n}?`, say: `What number comes before ${n}?`,
      visual: h("div", { class: "visual number-line" }, T.big("?", "gap"), T.big("➜"), T.big(String(n))),
      options: numOptions(n - 1, 0, 11), explain: `${n - 1}, ${n}! ${n - 1} comes before ${n}.`, hint: "Count up: one, two, three…" }) })),
    ...range(1, 5).flatMap((a) => range(1, 5).map((b) => ({ key: `ad:${a}:${b}`, topic: "add", levels: [3], make() {
      const [emo, word] = pickOne(C.countables), start = a === 1 ? `1 ${emo}` : `${a} ${word}`;
      return { prompt: `${start} and ${b} more. How many altogether?`, say: `${a}, and ${b} more. How many altogether?`,
        visual: h("div", { class: "visual" }, T.group(emo, a, "small"), T.big("➕"), T.group(emo, b, "small")),
        options: numOptions(a + b, 1, 10), explain: `${a} and ${b} makes ${a + b}!`, hint: "Count them all together." };
    } }))),
    ...range(3, 7).flatMap((a) => range(1, a - 1).map((b) => ({ key: `sb:${a}:${b}`, topic: "take away", levels: [3], make: () => ({
      prompt: `${a} balloons. ${b} fly away. How many are left?`, say: `There are ${a} balloons. ${b} fly away! How many are left?`,
      visual: h("div", { class: "visual" }, h("span", { class: "tile-group count" },
        Array.from({ length: a }, (_, i) => h("span", { class: i >= a - b ? "gone" : "" }, "🎈")))),
      options: numOptions(a - b, 0, 7), explain: `${a} take away ${b} leaves ${a - b}.`, hint: "Count the balloons that are still here." }) }))),
  ],

  shapes: [
    ...C.shapes.filter((s) => s.level <= 2).flatMap((s) => C.colours.slice(0, 6).map((c) => ({ key: `fs:${s.id}:${c.id}`, topic: `fs${s.id}`, levels: s.level === 1 ? [1, 2] : [2], make: (level) => ({
      prompt: `Find the ${s.name}`, say: `Can you find the ${s.name}?`,
      options: [s, ...others(C.shapes.filter((x) => x.level <= level), 3, [s])].map((x) => ({ view: shapeSvg(x.id, c.hex), label: x.name })),
      explain: `That's the ${s.name}!` }) }))),
    ...C.colours.map((c, i) => ({ key: `fc:${c.id}`, topic: `fc${c.id}`, levels: i < 6 ? [1, 2] : [2], make: (level) => ({
      prompt: `Tap the ${c.name} one`, say: `Can you find ${c.name}? Tap the ${c.name} one.`,
      options: [c, ...others(C.colours.slice(0, level === 1 ? 6 : 9), 3, [c])].map((x) => ({ view: T.blob(x.hex), label: x.name })),
      explain: `Yes, that's ${c.name}!` }) })),
    ...C.shapes.flatMap((s) => C.colours.slice(0, 6).map((c) => ({ key: `cs:${s.id}:${c.id}`, topic: `cs${s.id}`, levels: s.level <= 2 ? [2, 3] : [3], make(level) {
      const s2 = pickOne(C.shapes.filter((x) => x.level <= level && x !== s)), c2 = pickOne(C.colours.slice(0, 6).filter((x) => x !== c));
      return { prompt: `Find the ${c.name} ${s.name}`, say: `Can you find the ${c.name} ${s.name}?`,
        options: [[s, c], [s2, c], [s, c2], [s2, c2]].map(([sh, co]) => ({ view: shapeSvg(sh.id, co.hex), label: `${co.name} ${sh.name}` })),
        explain: `That's the ${c.name} ${s.name}!` };
    } }))),
    ...C.shapeThings.map(([shape, emo, word]) => ({ key: `st:${word}`, topic: `st${shape}`, levels: [3], make() {
      const wrong = shuffle(C.shapeThings.filter((t) => t[0] !== shape)).filter((t, i, a) => a.findIndex((x) => x[0] === t[0]) === i).slice(0, 2);
      const a = shape === "oval" ? "an" : "a";
      return { prompt: `Which one looks like ${a} ${shape}?`, say: `Which one is shaped like ${a} ${shape}?`,
        visual: h("div", { class: "visual small" }, shapeSvg(shape, "#b39ddb")),
        options: [[emo, word], ...wrong.map((t) => [t[1], t[2]])].map(([e, w]) => ({ view: T.pic(e, w), label: w })),
        explain: `The ${word} is shaped like ${a} ${shape}!` };
    } })),
    ...C.countables.flatMap(([emo, word]) => [true, false].map((big) => ({ key: `${big ? "bg" : "sm"}:${word}`, topic: big ? "biggest" : "smallest", levels: [3], make() {
      const sizes = shuffle([1, 1.6, 2.3, 3.1]).slice(0, 3).sort((x, y) => (big ? y - x : x - y));
      return { prompt: `Tap the ${big ? "BIGGEST" : "SMALLEST"} one`, say: `Which one is the ${big ? "biggest" : "smallest"}?`, note: emo,
        options: sizes.map((x, i) => ({ view: h("span", { class: "sized", style: `font-size:${x}rem` }, emo), log: [big ? "biggest" : "smallest", "middle size", big ? "smallest" : "biggest"][i] })),
        explain: big ? "That's the biggest one!" : "That's the smallest one!" };
    } }))),
    ...C.shapes.filter((x) => x.sides >= 3).map((s) => ({ key: `sd:${s.id}`, topic: "sides", levels: [3], make: () => ({
      prompt: `How many sides does a ${s.name} have?`, say: `Look at the ${s.name}. How many sides does it have?`,
      visual: h("div", { class: "visual small" }, shapeSvg(s.id, "#4fc3f7")),
      options: numOptions(s.sides, 2, 7), explain: `A ${s.name} has ${s.sides} sides.`, hint: "Count the straight edges." }) })),
  ],

  match: [
    ...C.matches.map((b) => board(b.id, b.level, b.title || "What goes together?", b.pairs.map(([e1, w1, e2, w2]) => side(T.pic, [e1, w1], w1, T.pic, [e2, w2], w2)))),
    ...[[1, 2, 3], [2, 3, 4], [1, 3, 5], [2, 4, 5]].map((ns, i) => countBoard(ns, 1, i)),
    ...[[3, 4, 5, 6], [1, 4, 6, 8], [2, 5, 7, 9], [5, 6, 7, 8]].map((ns, i) => countBoard(ns, 2, i + 4)),
    ...chunk(PIC_LETTERS.filter((l) => l !== "K"), 4).map((ls) => board(`lp:${ls.join("")}`, 2, "Match the letter to its picture", ls.map((l) => ({ ...side(T.big, [l], l, T.pic, C.letters[l][0], C.letters[l][0][1]), sound: letterSound(l) })))),
    ...chunk(["A", "H", "Q", "R", "B", "E", "G", "M", "D", "F", "N", "T", "I", "J", "K", "Y", "L", "P", "U", "Z", "C", "O", "S", "V", "W", "X"], 4).map((ls) => board(`ml:${ls.join("")}`, 2, "Match the big and small letters", ls.map((l) => ({ ...side(T.big, [l], `big ${l}`, T.big, [l.toLowerCase()], `small ${l.toLowerCase()}`), sound: letterSound(l) })))),
    ...chunk(C.opposites, 4).map((ps, i) => board(`op:${i}`, 3, "Match the opposites", ps.map(([a, z]) => side(T.pic, a, a[1], T.pic, z, z[1])))),
    ...chunk(C.rhymes, 4).map((rows, i) => board(`rh:${i}`, 3, "Match the words that rhyme", rows.map(([a, z]) => side(T.pic, a, a[1], T.pic, z, z[1])))),
    ...chunk(C.cvc, 4).map((ws, i) => board(`rd:${i}`, 3, "Read the word. Match the picture.", ws.map(([e, w]) => side(T.big, [w, "word"], w, T.emoji, [e], `the picture of ${w}`)))),
    ...[[[1, 1], [2, 1], [2, 2], [3, 2]], [[1, 2], [4, 1], [3, 3], [2, 2]], [[4, 3], [5, 1], [1, 3], [4, 4]]].map((ps, i) => board(`ad:${i}`, 3, "Match the sum to its answer", ps.map(([a, b]) => side(T.big, [`${a} + ${b}`, "sum"], `${a} plus ${b}`, T.big, [String(a + b)], String(a + b))))),
  ],

  thinking: [
    ...SETS.flatMap((set) => {
      const pat = (unit, level) => ({ key: `pt:${unit.join("")}`, topic: "pattern", levels: [level], make() {
        const len = unit.length * 2 + rand(0, unit.length - 1), seq = range(0, len - 1).map((i) => unit[i % unit.length]), ans = unit[len % unit.length];
        const wrong = [...new Set([...unit, ...shuffle(set)])].filter((x) => x !== ans).slice(0, 2);
        return { prompt: "What comes next?", say: "Look at the pattern. What comes next?", note: seq.join(" "),
          visual: h("div", { class: "visual pattern" }, seq.map((x) => h("span", {}, x)), h("span", { class: "gap" }, "?")),
          options: [ans, ...wrong].map((x) => ({ view: T.emoji(x) })),
          explain: "You found the pattern!", hint: "Say the pattern out loud. What comes after the last one?" };
      } });
      return set.flatMap((a) => set.filter((b) => b !== a).flatMap((b) => [pat([a, b], 1), pat([a, b, b], 2), pat([a, a, b], 2),
        ...set.filter((c) => c !== a && c !== b).map((c) => pat([a, b, c], 3))]));
    }),
    ...C.opposites.flatMap((pair) => [pair, [pair[1], pair[0]]].map(([a, z]) => ({ key: `op:${a[1]}`, topic: "opposites", levels: [2, 3], make: () => ({
      prompt: `What is the opposite of ${a[1]}?`, say: `What is the opposite of ${a[1]}?`,
      visual: h("div", { class: "visual" }, T.pic(a[0], a[1])),
      options: [z, ...others(C.opposites, 2, [pair]).map(pickOne)].map(([e, w]) => ({ view: T.pic(e, w), label: w })),
      explain: `${cap(a[1])} and ${z[1]} are opposites!`, hint: "Opposites are as different as can be." }) }))),
    // (Not "animals" with a sea animal as the odd one: a fish is an animal too.)
    ...C.groups.flatMap((g1) => C.groups.filter((g2) => g2 !== g1 && !(g1.name === "animals" && g2.name === "sea animals")).map((g2) => ({ key: `oo:${g1.name}:${g2.name}`, topic: "odd one out", levels: [1, 2, 3], make() {
      const same = shuffle(g1.items).slice(0, 3), odd = pickOne(g2.items);
      return { prompt: "Which one does not belong?", say: "Three of these go together. Which one does not belong?", note: same.join(" "),
        options: [odd, ...same].map((x) => ({ view: T.emoji(x) })),
        explain: `The others are all ${g1.name}!`, hint: `Look! Three of them are ${g1.name}.` };
    } }))),
    ...C.pairs.map((p) => ({ key: `gw:${p[1]}`, topic: "goes with", levels: [3], make() {
      const wrong = shuffle(C.pairs.filter((x) => x !== p && x[3] !== p[3])).filter((x, i, arr) => arr.findIndex((y) => y[3] === x[3]) === i).slice(0, 2);
      return { prompt: `What goes with the ${p[1]}?`, say: `What goes with the ${p[1]}?`,
        visual: h("div", { class: "visual" }, T.pic(p[0], p[1])),
        options: [[p[2], p[3]], ...wrong.map((x) => [x[2], x[3]])].map(([e, w]) => ({ view: T.pic(e, w), label: w })),
        explain: `The ${p[1]} goes with the ${p[3]}!` };
    } })),
    ...C.groups.flatMap((g) => g.items.map((right) => ({ key: `ig:${g.name}:${right}`, topic: "same group", levels: [2, 3], make() {
      const wrong = others(C.groups.filter((x) => !(g.name === "animals" && x.name === "sea animals")), 2, [g]).map((x) => pickOne(x.items));
      const what = g.name === "fruit" ? "a fruit" : `in the ${g.name} group`;
      return { prompt: `Which one is ${what}?`, say: `Here are some ${g.name}. Which one is also ${what}?`,
        visual: h("div", { class: "visual pattern" }, shuffle(g.items.filter((x) => x !== right)).slice(0, 3).map((x) => h("span", {}, x))),
        options: [right, ...wrong].map((x) => ({ view: T.emoji(x) })),
        explain: `Yes, that's ${g.name} too!` };
    } }))),
  ],
};

/* ---------------- nothing comes again until everything has been used ---------------- */
// state.seen remembers when each question, story, move and letter was last shown (on any device).
// Things he has never seen come first. When there are none left, the one shown longest ago comes next,
// so the list starts again from the beginning, and nothing repeats before all the others have come round.
function pickNext(items, n, { far = () => 0, inOrder = false } = {}) {
  const at = (x) => state.seen[x.key] || 0, topicOf = (x) => x.topic || x.key;
  const topicAt = {}, inRound = {}, looks = {}; // look: the picture used, so one round does not count the same thing twice
  for (const x of items) topicAt[topicOf(x)] = Math.max(topicAt[topicOf(x)] || 0, at(x));
  const pool = items.map((x, i) => ({ x, seen: at(x), far: far(x), tie: inOrder ? i : Math.random() }));
  const out = [];
  while (out.length < n && pool.length) {
    pool.sort((a, b) => a.seen - b.seen || a.far - b.far || (looks[a.x.look] || 0) - (looks[b.x.look] || 0)
      || (inRound[topicOf(a.x)] || 0) - (inRound[topicOf(b.x)] || 0) || topicAt[topicOf(a.x)] - topicAt[topicOf(b.x)] || a.tie - b.tie);
    const { x } = pool.shift();
    inRound[topicOf(x)] = (inRound[topicOf(x)] || 0) + 1;
    if (x.look) looks[x.look] = (looks[x.look] || 0) + 1;
    out.push(x);
  }
  return out;
}
let lastSeenAt = 0;
function markSeen(key) {
  lastSeenAt = Math.max(Date.now(), lastSeenAt + 1);
  state.seen[key] = lastSeenAt;
  save();
}
// Questions for one game: his level first, then anything he has not seen from easier levels.
// Harder levels are not used, so he never gets questions that are too difficult.
function makeRound(skill, level, n) {
  const fits = (q) => Math.max(...q.levels.filter((l) => l <= level));
  const items = DECKS[skill].filter((q) => q.levels[0] <= level);
  return pickNext(items, n, { far: (q) => level - fits(q) })
    .map((q) => ({ key: q.key, letter: skill === "letters" ? q.letter || (/^[A-Z]$/.test(q.topic) ? q.topic : null) : null, ...q.make(fits(q)) }));
}
// All stories are used before one comes again, starting with the ones at his level.
function pickStory(level) {
  return pickNext(C.stories.map((s) => ({ key: s.id, s })), 1, { far: (x) => Math.abs(x.s.level - level) })[0].s.id;
}
const TRACE_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n) => ({ key: `tr:${n}`, ch: String(n) }));
function traceItems() {
  const L = pickNext(LETTERS.map((ch) => ({ key: `tr:${ch}`, ch })), 1, { inOrder: true })[0].ch;
  return [L, L.toLowerCase(), pickNext(TRACE_NUMBERS, 1, { inOrder: true })[0].ch];
}

/* ---------------- sessions & progress ---------------- */
const todaysRounds = () => state.sessions.filter((s) => s.date === todayStr() && !s.partial);
function streak() {
  const days = new Set(state.sessions.filter((s) => !s.partial).map((s) => s.date));
  let count = 0;
  const d = new Date();
  if (!days.has(dateStr(d))) d.setDate(d.getDate() - 1);
  while (days.has(dateStr(d))) { count++; d.setDate(d.getDate() - 1); }
  return count;
}
function totalStars() { return state.sessions.reduce((a, s) => a + (s.stars || 0), 0); }

function startOrResume() {
  const t = todayStr();
  if (state.current && state.current.date !== t) {
    if ((state.current.seconds || 0) > 60) {
      state.sessions.push({ id: state.current.id, date: state.current.date, partial: true, minutes: Math.round(state.current.seconds / 60), stars: 0,
        results: summarize(state.current.results), mood: state.current.mood, story: state.current.story, log: state.current.log || [] });
    }
    state.current = null;
  }
  if (!state.current) {
    state.current = { id: newId(), v: 2, date: t, step: 0, results: {}, log: [], traced: 0, seconds: 0, mood: null, moodEnd: null, sticker: null };
  }
  save();
  go("session");
}
function summarize(results) {
  const out = {};
  for (const [k, arr] of Object.entries(results || {})) out[k] = { correct: arr.filter(Boolean).length, total: arr.length };
  return out;
}
const sessionStars = (cur) => Object.values(cur.results).flat().filter(Boolean).length + (cur.traced || 0);

let pending = [];
let pendingLog = []; // what he did in this step, for the Parent area; kept once the step is finished
function nextStep() {
  const cur = state.current;
  const step = STEPS[cur.step];
  if (SKILLS[step.id]) cur.results[step.id] = pending;
  cur.log = (cur.log || []).concat(pendingLog);
  pending = [];
  pendingLog = [];
  cur.step++;
  save();
  stopSpeaking();
  renderSession();
  window.scrollTo(0, 0);
}

function finishSession() {
  const cur = state.current;
  const changes = [];
  for (const [skill, arr] of Object.entries(cur.results)) {
    const sk = state.skills[skill];
    sk.attempts += arr.length;
    sk.correct += arr.filter(Boolean).length;
    sk.history = sk.history.concat(arr).slice(-20);
    const recent = sk.history.slice(-12);
    if (recent.length >= 8) {
      const acc = recent.filter(Boolean).length / recent.length;
      if (acc >= 0.8 && sk.level < 3) { sk.level++; sk.history = []; changes.push({ skill, dir: "up", level: sk.level }); }
      else if (acc < 0.5 && sk.level > 1) { sk.level--; sk.history = []; changes.push({ skill, dir: "down", level: sk.level }); }
    }
  }
  state.tracePos++;
  if (cur.sticker) state.stickers.push(cur.sticker);
  const record = {
    id: cur.id, finishedAt: new Date().toISOString(), date: cur.date, minutes: Math.max(1, Math.round((cur.seconds || 0) / 60)), stars: sessionStars(cur),
    results: summarize(cur.results), traced: cur.traced || 0, mood: cur.mood, moodEnd: cur.moodEnd,
    story: cur.story, sticker: cur.sticker, levelChanges: changes, log: cur.log || [],
  };
  state.sessions.push(record);
  state.current = null;
  save();
  renderCelebration(record);
  Sync.push();
}

/* ---------------- routing ---------------- */
let currentScreen = "home";
// The Parent area is unlocked with a password, and locks again as soon as you leave it.
let parentUnlocked = false;
let parentNoPassword = false; // no parent password set up yet (the area stays open, with a note)
let parentDetail = null;      // the session being looked at
let parentPassword = "";      // kept only while the Parent area is open, to allow changing pictures
function go(screen) {
  const leftSession = currentScreen === "session" && screen !== "session";
  if (screen !== "parent") { parentUnlocked = false; parentPassword = ""; parentDetail = null; }
  currentScreen = screen;
  stopSpeaking();
  if (!state.profile.name && screen !== "parent") return renderSetup();
  ({ home: renderHome, session: renderSession, parent: () => (!parentUnlocked ? renderParentLock() : parentDetail ? renderSessionDetail(parentDetail) : renderParent()), stickers: renderStickerBook })[screen]();
  window.scrollTo(0, 0);
  if (leftSession) Sync.push();
}
const brand = () => `${state.profile.name ? state.profile.name + "’s" : "My"} Fun Learning`;

// The live site has a login (and Log out); the local copy (npm start) does not.
const logoutLink = () => (location.protocol === "https:" ? h("a", { class: "link", href: "logout" }, "Log out") : null);

/* ---------------- screen: parent area lock ---------------- */
function renderParentLock() {
  const input = h("input", { type: "password", id: "parent-pw", autocomplete: "off" });
  const msg = h("p", { class: "lock-msg", "aria-live": "polite" });
  const btn = h("button", { class: "btn primary", type: "submit" }, "Open the Parent area");
  const say = (text) => msg.replaceChildren(text);
  const form = h("form", { class: "form", onsubmit: async (e) => {
    e.preventDefault();
    btn.disabled = true;
    say("Checking…");
    let r = null;
    try {
      r = await fetch("api/parent", { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: input.value }) });
    } catch { /* no internet: handled below */ }
    if (!form.isConnected) return; // he pressed Home while we were checking
    if (r && r.status === 401) { location.href = "login"; return; }
    // 501/404: no password (or no server) is set up, so the area opens with a note.
    if (r && (r.ok || r.status === 501 || r.status === 404)) {
      const typed = input.value;
      say("Getting the latest progress…");
      await Promise.race([Sync.push(), new Promise((ok) => setTimeout(ok, 3000))]);
      if (!form.isConnected) return;
      parentUnlocked = true; parentNoPassword = !r.ok; parentPassword = typed;
      return go("parent");
    }
    say(!r ? "Could not check the password. Check the internet connection and try again."
      : r.status === 403 ? "That password is not right. Please try again." : "Something went wrong. Please try again.");
    btn.disabled = false;
    input.select();
  } }, h("label", { for: "parent-pw" }, "Parent password", input), btn, msg);
  $app.replaceChildren(
    h("header", { class: "top" }, h("div", { class: "brand" }, "🌈 ", brand()), h("button", { class: "link", onclick: () => go("home") }, "🏠 Home")),
    h("main", { class: "card narrow" },
      h("h1", {}, "🔒 Parent area"),
      h("p", { class: "muted" }, "This part is for grown-ups. Please type the parent password."),
      form));
  input.focus();
}

/* ---------------- everything fits on the screen (no scrolling in the games) ---------------- */
// All sizes in style.css are in rem, so making the page's font a little smaller shrinks the whole screen evenly.
const FIT_SCREENS = ["home", "session", "free", "celebration"];
const MIN_FONT = 10;
function fitScreen(fresh = true) {
  const root = document.documentElement, on = FIT_SCREENS.includes(currentScreen);
  document.body.classList.toggle("fit", on);
  const now = parseFloat(getComputedStyle(root).fontSize);
  root.style.fontSize = "";
  if (!on) return;
  const full = parseFloat(getComputedStyle(root).fontSize);
  const fits = (px) => { root.style.fontSize = `${px}px`; return root.scrollHeight <= root.clientHeight + 1; };
  const top = fresh ? full : Math.min(full, now); // while he answers, never grow: that would make things jump
  if (fits(top)) return;
  let lo = MIN_FONT, hi = top;
  while (hi - lo > 0.25) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
  fits(lo);
}
new MutationObserver((list) => fitScreen(list.some((m) => m.target === $app || m.target.id === "stage"))).observe($app, { childList: true, subtree: true });
window.addEventListener("resize", () => fitScreen());

/* ---------------- screens: setup & home ---------------- */
function renderSetup() {
  const name = h("input", { id: "name", type: "text", autocomplete: "off", maxlength: "30", placeholder: "Child's first name" });
  $app.replaceChildren(h("main", { class: "card narrow center" },
    h("p", { class: "big-emoji", "aria-hidden": "true" }, "🌈"),
    h("h1", {}, "Welcome to Fun Learning!"),
    h("p", {}, "Letters, numbers, shapes, puzzles, matching and stories: 25 to 30 minutes of play a day for a 5-year-old."),
    h("p", { class: "muted" }, "Parent: type your child's name to begin. You can change settings later in the Parent area."),
    h("label", { for: "name", class: "label" }, "Name"),
    name,
    h("div", {}, h("button", { class: "btn primary big", onclick: () => {
      const v = name.value.trim();
      if (!v) { name.focus(); return; }
      state.profile.name = v; save(); go("home");
    } }, "Save and start"))));
  name.focus();
}

function renderHome() {
  const rounds = todaysRounds(), done = rounds[rounds.length - 1]; // he can play as many rounds a day as he likes
  const starsToday = rounds.reduce((a, r) => a + r.stars, 0);
  const cur = state.current && state.current.date === todayStr() ? state.current : null;
  const s = streak();

  const path = h("ol", { class: "path", "aria-label": "Today's games" }, STEPS.map((st, i) =>
    h("li", { class: cur && i < cur.step ? "done" : cur && i === cur.step ? "now" : "", title: st.about },
      h("span", { class: "path-icon", "aria-hidden": "true" }, cur && i < cur.step ? "✅" : st.icon),
      h("span", { class: "path-name" }, st.name))));

  const main = done && !cur
    ? [h("div", { class: "done-banner" },
        h("p", { class: "big-emoji", "aria-hidden": "true" }, done.sticker || "🌟"),
        h("h2", {}, "You did it today!"),
        h("p", {}, `You won ${starsToday} stars today${rounds.length > 1 ? ` in ${rounds.length} rounds` : ""}!`)),
      h("button", { class: "btn primary huge-btn", onclick: () => { sfx.pop(); startOrResume(); } }, "▶ Play another round"),
      freePlay()]
    : [h("button", { class: "btn primary huge-btn", onclick: () => { sfx.pop(); startOrResume(); } }, cur ? "▶ Keep playing" : "▶ Let's play!"),
      h("p", { class: "muted center" }, "Today's games"), path, freePlay(true)];

  $app.replaceChildren(
    h("header", { class: "top" },
      h("div", { class: "brand" }, "🌈 ", brand()),
      h("div", { class: "top-links" },
        h("button", { class: "link", onclick: () => go("parent") }, "🔒 Parent area"),
        logoutLink())),
    h("main", { class: "card" },
      h("div", { class: "home-hero" },
        familyPhoto("home"),
        h("div", { class: "hero-text" },
          h("div", { class: "hello-row" },
            h("h1", {}, `Hi, ${state.profile.name}! 👋`),
            sayBtn(() => done && !cur ? `Hi ${state.profile.name}! You did a great job today! Press the big green button if you want to play again.` : `Hi ${state.profile.name}! Are you ready to play and learn? Press the big green button!`)),
          h("div", { class: "stats" },
            h("div", { class: "stat" }, h("b", {}, `⭐ ${totalStars()}`), h("span", {}, "stars")),
            h("button", { class: "stat stat-btn", onclick: () => go("stickers") }, h("b", {}, `🎁 ${state.stickers.length}`), h("span", {}, "stickers · open book")),
            h("div", { class: "stat" }, h("b", {}, `🔥 ${s}`), h("span", {}, s === 1 ? "day in a row" : "days in a row"))))),
      main));
}

/* Extra play: single games that do not change levels or stars. */
function freePlay(collapsed) {
  const games = [["letters", "🔤", "Letters"], ["numbers", "🔢", "Numbers"], ["shapes", "🎨", "Shapes"], ["thinking", "🧩", "Puzzles"], ["match", "🔗", "Matching"], ["trace", "✏️", "Tracing"], ["story", "📚", "A story"]];
  const grid = h("div", { class: "play-grid" }, games.map(([id, icon, name]) =>
    h("button", { class: "play-tile", onclick: () => runFreePlay(id) }, h("span", { class: "play-icon" }, icon), name)));
  if (collapsed) return h("details", { class: "free", ontoggle: () => fitScreen() }, h("summary", {}, "🎮 Play one game"), grid);
  return [h("h2", {}, "🎮 Want to play more?"), grid];
}
function runFreePlay(id) {
  currentScreen = "free";
  stopSpeaking();
  const stage = h("main", { class: "card", id: "stage" });
  $app.replaceChildren(h("header", { class: "top session-top" },
    h("button", { class: "link", onclick: () => go("home") }, "🏠 Home"),
    h("span", { class: "step-count" }, "Free play")), stage);
  pending = []; pendingLog = [];
  const onDone = () => {
    stopSpeaking(); sfx.fanfare(); confetti();
    stage.replaceChildren(h("div", { class: "center" },
      h("p", { class: "big-emoji" }, "🎉"), h("h2", {}, "Great playing!"),
      h("div", { class: "row center-row" },
        h("button", { class: "btn primary big", onclick: () => runFreePlay(id) }, "🔁 Play again"),
        h("button", { class: "btn big", onclick: () => go("home") }, "🏠 Home"))));
    autoSay("Great playing!");
  };
  const step = stepById(id);
  if (id === "trace") return stepTrace(stage, { items: traceItems(), onDone, free: true });
  if (id === "match") return stepMatch(stage, onDone);
  if (id === "story") return stepStory(stage, { storyId: pickStory(state.skills.story.level), onDone });
  stepQuiz(stage, step, id, onDone);
}

/* ---------------- session shell ---------------- */
function renderSession() {
  const cur = state.current;
  if (!cur) return go("home");
  if (cur.step >= STEPS.length) return go("home");
  const step = STEPS[cur.step];

  const path = h("ol", { class: "chips", "aria-label": "Today's games" }, STEPS.map((st, i) =>
    h("li", { class: i < cur.step ? "done" : i === cur.step ? "now" : "", title: st.name, "aria-current": i === cur.step ? "step" : null },
      h("span", { "aria-hidden": "true" }, i < cur.step ? "✅" : st.icon))));

  const stage = h("main", { class: "card", id: "stage" });
  $app.replaceChildren(
    h("header", { class: "top session-top" },
      h("button", { class: "link", onclick: () => go("home") }, "🏠 Home"),
      path,
      h("span", { class: "star-count" }, `⭐ ${sessionStars(cur)}`)),
    stage);
  pending = []; pendingLog = [];
  ({
    hello: () => stepHello(stage),
    letters: () => stepQuiz(stage, step, "letters", nextStep),
    trace: () => {
      cur.traced = 0; // starting this step again must not count the same stars twice
      cur.trace = cur.trace || traceItems();
      stepTrace(stage, { items: cur.trace, onDone: nextStep });
    },
    numbers: () => stepQuiz(stage, step, "numbers", nextStep),
    wiggle: () => stepWiggle(stage),
    shapes: () => stepQuiz(stage, step, "shapes", nextStep),
    thinking: () => stepQuiz(stage, step, "thinking", nextStep),
    match: () => stepMatch(stage, nextStep),
    story: () => {
      cur.story = cur.story || pickStory(state.skills.story.level);
      stepStory(stage, { storyId: cur.story, onDone: nextStep, onChange: (id) => { cur.story = id; save(); } });
    },
    stickers: () => stepStickers(stage),
  })[step.id]();
}

function stepTitle(step) {
  return h("p", { class: "step-label" }, h("span", { class: "step-icon", "aria-hidden": "true" }, step.icon), step.name);
}
function progressDots(total, idx) {
  return h("div", { class: "dots", "aria-label": `${idx + 1} of ${total}` },
    Array.from({ length: total }, (_, i) => h("span", { class: i < idx ? "dot done" : i === idx ? "dot now" : "dot" })));
}
function bumpStars() {
  const el = document.querySelector(".star-count");
  if (el && state.current) { el.textContent = `⭐ ${sessionStars(state.current) + pending.filter(Boolean).length}`; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
}

/* ---------------- the picture question ---------------- */
// A quick extra tap as the screen changes must not answer the new screen: ignore taps for its first half second.
function ignoreEarlyTaps(el) {
  const until = Date.now() + 500;
  for (const ev of ["pointerdown", "click"]) el.addEventListener(ev, (e) => { if (Date.now() < until) { e.stopPropagation(); e.preventDefault(); } }, true);
  return el;
}

function askQuestion(container, q, done) {
  const order = shuffle(q.options.map((_, i) => i));
  let wrong = 0, finished = false;
  const nameOf = (o) => o.log || o.label || o.view.textContent;
  const wrongPicks = [];
  const feedback = h("div", { class: "feedback", "aria-live": "polite" });
  const sound = q.letter ? ` ${letterSound(q.letter)}` : ""; // in letter games he always hears the letter's sound
  const tiles = order.map((i) => h("button", { class: "tile", type: "button", "aria-label": q.options[i].label || null,
    onclick: (e) => choose(i, e.currentTarget) }, q.options[i].view));

  let shown = false;
  // One line for the session details: the question, the right answer, his wrong picks, and how it went.
  const entry = () => ({ q: q.note ? `${q.prompt} ${q.note}` : q.prompt, a: nameOf(q.options[0]),
    ...(wrongPicks.length ? { w: wrongPicks } : {}), r: shown ? "shown" : wrong ? "later" : "first" });
  function finish() {
    finished = true;
    tiles.forEach((b) => (b.disabled = true));
    if (q.onAnswered) q.onAnswered();
    whenQuiet(section, () => done(wrong === 0, entry()), { min: shown ? 3000 : 1800 });
  }
  function choose(i, b) {
    if (finished || b.disabled) return;
    if (i === 0) {
      b.classList.add("correct");
      sfx.yes();
      const praise = wrong === 0 ? pickOne(PRAISE) : "Yes! You got it!";
      feedback.replaceChildren(h("p", { class: "good" }, "🎉 ", praise), q.explain ? h("p", {}, q.explain) : null);
      speak(`${praise} ${q.explain || ""}${sound}`);
      if (wrong === 0) { confetti(14); setTimeout(bumpStars, 0); }
      finish();
    } else {
      wrong++;
      wrongPicks.push(nameOf(q.options[i]));
      sfx.no();
      b.classList.add("wrong");
      b.disabled = true;
      const left = tiles.filter((t) => !t.disabled);
      if (wrong >= 2 || left.length === 1) {
        shown = true;
        tiles[order.indexOf(0)].classList.add("correct", "show");
        feedback.replaceChildren(h("p", { class: "gentle" }, "👀 Here it is!"), q.explain ? h("p", {}, q.explain) : null);
        speak(`Here it is! ${q.explain || ""}${sound}`);
        finish();
      } else {
        const msg = pickOne(RETRY);
        feedback.replaceChildren(h("p", { class: "gentle" }, msg), q.hint ? h("p", { class: "hint" }, "💡 ", q.hint) : null);
        const picked = nameOf(q.options[i]);
        speak(q.letter && /^[a-z]$/i.test(picked) ? `That is ${picked.toUpperCase()}. ${letterSound(picked)} ${msg}` : `${msg} ${q.hint || ""}`);
      }
    }
  }

  const section = h("section", { class: "question" },
    h("div", { class: "q-head" }, h("h2", {}, q.prompt), sayBtn(q.say || q.prompt)),
    q.visual || null,
    ignoreEarlyTaps(h("div", { class: `tiles n${tiles.length}` }, tiles)),
    feedback);
  container.append(section);
  autoSay(q.say || q.prompt);
}

function stepQuiz(stage, step, skill, onDone) {
  const level = state.skills[skill].level;
  const items = makeRound(skill, level, PER_ROUND[skill]);
  let idx = 0;
  const show = () => {
    stage.replaceChildren(stepTitle(step), progressDots(items.length, idx));
    markSeen(items[idx].key);
    askQuestion(stage, items[idx], (ok, entry) => {
      pending.push(ok);
      pendingLog.push({ step: skill, ...entry });
      idx++;
      if (idx < items.length) { show(); window.scrollTo(0, 0); } else onDone();
    });
  };
  show();
}

/* ---------------- step: match it (draw a line) ---------------- */
function stepMatch(stage, onDone) {
  const step = stepById("match");
  const boards = makeRound("match", state.skills.match.level, PER_ROUND.match);
  let idx = 0;
  const show = () => {
    const b = boards[idx], n = b.pairs.length;
    markSeen(b.key);
    const say = `${b.title}. Draw a line from each one on this side to its partner on the other side.`;
    const wrong = b.pairs.map(() => []), hinted = b.pairs.map(() => false), lines = b.pairs.map(() => null);
    let right = shuffle(b.pairs.map((_, i) => i));
    while (n > 1 && right.every((v, i) => v === i)) right = shuffle(right); // never simply straight across
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "match-lines");
    const item = (i, s) => h("button", { class: "match-item", type: "button", "data-i": i, "data-s": s, "aria-label": s === "l" ? b.pairs[i].ln : b.pairs[i].rn },
      s === "l" ? b.pairs[i].left() : b.pairs[i].right());
    const L = b.pairs.map((_, i) => item(i, "l")), R = [];
    right.forEach((i) => { R[i] = item(i, "r"); });
    const box = ignoreEarlyTaps(h("div", { class: `match n${n}` }, h("div", { class: "match-col" }, L), h("div", { class: "match-col" }, right.map((i) => R[i]))));
    if (box.querySelector(".match-group")) box.classList.add("counting"); // wider boxes
    box.append(svg);
    const feedback = h("div", { class: "feedback", "aria-live": "polite" });

    // Where a line starts or ends: the inner edge of the picture.
    const anchor = (el) => {
      const a = el.getBoundingClientRect(), o = box.getBoundingClientRect();
      return [(el.dataset.s === "l" ? a.right : a.left) - o.left, a.top + a.height / 2 - o.top];
    };
    const place = (line, [x1, y1], [x2, y2]) => { for (const [k, v] of Object.entries({ x1, y1, x2, y2 })) line.setAttribute(k, v); };
    const newLine = (cls) => { const l = document.createElementNS(NS, "line"); l.setAttribute("class", cls); svg.append(l); return l; };
    new ResizeObserver(() => lines.forEach((l, i) => l && place(l, anchor(L[i]), anchor(R[i])))).observe(box);

    let from = null, line = null, moved = false, picked = null;
    const pick = (el) => { if (picked) picked.classList.remove("picked"); picked = el; if (el) el.classList.add("picked"); };
    const isOpen = (el) => el && !lines[el.dataset.i];
    // The picture under his finger, or the nearest one if he let go close to it.
    const target = (e) => {
      const other = from.dataset.s === "l" ? R : L, o = box.getBoundingClientRect();
      const under = document.elementFromPoint(e.clientX, e.clientY)?.closest(".match-item");
      if (under && other.includes(under)) return isOpen(under) ? under : null;
      const across = (e.clientX - o.left) / o.width;
      if (from.dataset.s === "l" ? across < 0.55 : across > 0.45) return null;
      const near = other.filter(isOpen).map((el) => { const r = el.getBoundingClientRect(); return { el, d: Math.abs(r.top + r.height / 2 - e.clientY), max: r.height * 0.7 }; }).sort((a, z) => a.d - z.d)[0];
      return near && near.d <= near.max ? near.el : null;
    };
    box.addEventListener("pointerdown", (e) => {
      const el = e.target.closest(".match-item");
      if (!isOpen(el) || from) return;
      e.preventDefault();
      box.setPointerCapture(e.pointerId);
      from = el; moved = false;
      el.classList.add("picked");
      line = newLine("draw");
      place(line, anchor(el), anchor(el));
    });
    box.addEventListener("pointermove", (e) => {
      if (!from) return;
      const o = box.getBoundingClientRect(), p = [e.clientX - o.left, e.clientY - o.top], a = anchor(from);
      if (Math.hypot(p[0] - a[0], p[1] - a[1]) > 12 && !from.contains(document.elementFromPoint(e.clientX, e.clientY))) moved = true;
      if (moved) place(line, a, p);
    });
    const end = (e) => {
      if (!from) return;
      const start = from, to = e.type === "pointerup" && moved ? target(e) : null;
      line.remove(); line = null; from = null;
      start.classList.remove("picked");
      if (to) { pick(null); return join(start, to); }
      if (moved || e.type !== "pointerup") return pick(null);
      tap(start);
    };
    box.addEventListener("pointerup", end);
    box.addEventListener("pointercancel", end);
    // Tapping one picture and then its partner works too (and with a keyboard).
    const tap = (el) => {
      if (!isOpen(el)) return;
      if (picked && picked !== el && picked.dataset.s !== el.dataset.s) { const start = picked; pick(null); return join(start, el); }
      pick(picked === el ? null : el);
      if (picked) speak(el.dataset.s === "l" ? b.pairs[el.dataset.i].ln : b.pairs[el.dataset.i].rn);
    };
    box.addEventListener("click", (e) => { if (e.detail === 0) tap(e.target.closest(".match-item")); }); // keyboard only

    function join(a, z) {
      const i = +a.dataset.i, p = b.pairs[i], ok = a.dataset.i === z.dataset.i;
      if (!ok) {
        wrong[i].push(a.dataset.s === "l" ? b.pairs[z.dataset.i].rn : b.pairs[z.dataset.i].ln);
        const bad = newLine("bad");
        place(bad, anchor(a), anchor(z));
        setTimeout(() => bad.remove(), 700);
        sfx.no();
        const msg = pickOne(RETRY);
        feedback.replaceChildren(h("p", { class: "gentle" }, msg));
        if (wrong[i].length >= 2) { hinted[i] = true; (a.dataset.s === "l" ? R : L)[i].classList.add("hint-glow"); }
        return speak(wrong[i].length >= 2 ? `Look! ${cap(p.ln)} goes with ${p.rn}.` : msg);
      }
      lines[i] = newLine("good");
      place(lines[i], anchor(L[i]), anchor(R[i]));
      for (const el of [L[i], R[i]]) { el.classList.remove("hint-glow", "picked"); el.classList.add("matched"); el.disabled = true; }
      sfx.yes();
      const first = !wrong[i].length;
      pending.push(first);
      pendingLog.push({ step: "match", q: `${b.title}: ${p.ln}`, a: p.rn, ...(first ? {} : { w: wrong[i] }), r: hinted[i] ? "shown" : first ? "first" : "later" });
      if (first) { confetti(8); setTimeout(bumpStars, 0); }
      const all = lines.every(Boolean);
      feedback.replaceChildren(h("p", { class: "good" }, all ? "🎉 You matched them all!" : `${cap(p.ln)} – ${p.rn}`));
      speak(`${cap(p.ln)} and ${p.rn}!${p.sound ? ` ${p.sound}` : ""}${all ? ` ${pickOne(PRAISE)} You matched them all!` : ""}`);
      if (all) whenQuiet(box, () => { idx++; idx < boards.length ? show() : onDone(); });
    }

    stage.replaceChildren(stepTitle(step), progressDots(boards.length, idx),
      h("div", { class: "q-head" }, h("h2", {}, b.title), sayBtn(say)), box, feedback);
    autoSay(say);
  };
  show();
}

/* ---------------- step: hello ---------------- */
function moodPicker(onPick) {
  return ignoreEarlyTaps(h("div", { class: "moods" }, MOODS.map((m) =>
    h("button", { class: "mood", type: "button", onclick: (e) => {
      e.currentTarget.parentElement.querySelectorAll(".mood").forEach((x) => x.classList.remove("picked"));
      e.currentTarget.classList.add("picked");
      sfx.pop();
      onPick(m);
    } }, h("span", { class: "mood-emoji", "aria-hidden": "true" }, m.emoji), m.label))));
}
function stepHello(stage) {
  const step = stepById("hello");
  const reply = h("div", { class: "feedback", "aria-live": "polite" });
  const ask = `Hello ${state.profile.name}! How do you feel today?`;
  stage.append(stepTitle(step),
    h("div", { class: "q-head" }, h("h2", {}, "How do you feel today?"), sayBtn(ask)),
    moodPicker((m) => {
      state.current.mood = m.id; save();
      const msg = {
        happy: "Yay! I'm happy too! Let's have fun.",
        excited: "Woo-hoo! Let's play and learn!",
        tired: "You feel tired. That's okay. We will go slowly, and there is a wiggle break soon.",
        sad: "You feel sad. Thank you for telling me. Maybe a big hug helps. Let's play together.",
        grumpy: "You feel grumpy. That's okay. Take a big breath in… and out. Let's try a fun game.",
      }[m.id];
      const line = h("p", {}, msg);
      reply.replaceChildren(line); // choosing another face replaces the line, and the wait starts again
      speak(msg);
      whenQuiet(line, nextStep, { min: 2500 });
    }), reply);
  autoSay(ask);
}

/* ---------------- step: trace it ---------------- */
function traceBoard(ch) {
  const wrap = h("div", { class: "trace-wrap" });
  const guide = h("canvas", { class: "trace-guide", "aria-hidden": "true" });
  const ink = h("canvas", { class: "trace-ink", "aria-label": `Trace the ${ch} with your finger` });
  wrap.append(guide, ink);
  let S = 0, dpr = 1, mask = null, dil = null, ictx = null, inked = 0;
  const hues = [350, 25, 50, 140, 200, 265];
  let hueI = 0;

  function glyph(ctx, fill, strokeW) {
    ctx.font = `bold ${S * (/[a-z]/.test(ch) ? 0.82 : 0.74)}px "Arial Rounded MT Bold", "Arial", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const m = ctx.measureText(ch);
    const y = S / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    if (fill) { ctx.fillStyle = fill; ctx.fillText(ch, S / 2, y); }
    if (strokeW) { ctx.lineWidth = strokeW; ctx.lineJoin = "round"; ctx.strokeText(ch, S / 2, y); }
  }
  function makeCanvas() {
    const c = document.createElement("canvas");
    c.width = c.height = Math.round(S * dpr);
    const x = c.getContext("2d", { willReadFrequently: true });
    x.scale(dpr, dpr);
    return x;
  }
  function init() {
    S = wrap.getBoundingClientRect().width;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    for (const c of [guide, ink]) { c.width = c.height = Math.round(S * dpr); }
    const g = guide.getContext("2d");
    g.scale(dpr, dpr);
    glyph(g, "#efe8fb");
    g.setLineDash([S * 0.02, S * 0.025]);
    g.strokeStyle = "#9c88d6";
    glyph(g, null, Math.max(2, S * 0.008));
    mask = makeCanvas(); glyph(mask, "#000");
    dil = makeCanvas(); dil.strokeStyle = "#000"; glyph(dil, "#000", S * 0.09);
    ictx = ink.getContext("2d", { willReadFrequently: true });
    ictx.scale(dpr, dpr);
    ictx.lineCap = ictx.lineJoin = "round";
    ictx.lineWidth = S * 0.075;
  }
  let drawing = false, last = null;
  const pos = (e) => { const r = ink.getBoundingClientRect(); return [(e.clientX - r.left) * (S / r.width), (e.clientY - r.top) * (S / r.height)]; };
  ink.addEventListener("pointerdown", (e) => {
    e.preventDefault(); ink.setPointerCapture(e.pointerId);
    drawing = true; last = pos(e);
    ictx.strokeStyle = `hsl(${hues[hueI++ % hues.length]} 80% 55%)`;
    ictx.beginPath(); ictx.arc(last[0], last[1], ictx.lineWidth / 2, 0, Math.PI * 2); ictx.fillStyle = ictx.strokeStyle; ictx.fill();
    inked++;
  });
  ink.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    const p = pos(e);
    ictx.beginPath(); ictx.moveTo(last[0], last[1]); ictx.lineTo(p[0], p[1]); ictx.stroke();
    last = p; inked++;
  });
  let restedAt = Date.now();
  const up = () => { drawing = false; restedAt = Date.now(); };
  ink.addEventListener("pointerup", up);
  ink.addEventListener("pointercancel", up);

  function clear() { ictx.clearRect(0, 0, S, S); inked = 0; }
  function score() {
    const W = ink.width;
    const a = ictx.getImageData(0, 0, W, W).data, m = mask.getImageData(0, 0, W, W).data, d = dil.getImageData(0, 0, W, W).data;
    let target = 0, hit = 0, drawn = 0, outside = 0;
    const st = Math.max(2, Math.round(3 * dpr));
    for (let y = 0; y < W; y += st) for (let x = 0; x < W; x += st) {
      const i = (y * W + x) * 4 + 3;
      if (m[i] > 128) { target++; if (a[i] > 0) hit++; }
      if (a[i] > 0) { drawn++; if (d[i] < 128) outside++; }
    }
    return { cover: target ? hit / target : 0, out: drawn ? outside / drawn : 1 };
  }
  return { el: wrap, init, clear, score, get inked() { return inked; }, get rested() { return drawing ? 0 : Date.now() - restedAt; } };
}

function stepTrace(stage, { items, onDone, free }) {
  const step = stepById("trace");
  let i = 0;
  const show = () => {
    const ch = items[i];
    markSeen(`tr:${ch}`); // (small letters are remembered too, but only the big ones decide what comes next)
    const isNum = /\d/.test(ch);
    const what = isNum ? `the number ${ch}` : ch === ch.toUpperCase() ? `big ${ch}` : `small ${ch}`;
    const sound = isNum ? "" : ` ${letterSound(ch)}`;
    const say = `Let's trace ${what}.${sound} Follow the dotted line with your finger.`;
    let tries = 0, checkedInk = 0, finished = false;
    const board = traceBoard(ch);
    const fb = h("div", { class: "feedback", "aria-live": "polite" });
    const clearBtn = h("button", { class: "btn", onclick: () => { board.clear(); checkedInk = 0; fb.replaceChildren(); } }, "🧽 Clear");
    const skipBtn = h("button", { class: "link", onclick: () => finish("skipped") }, "Skip");
    const goOn = () => { i++; i < items.length ? show() : onDone(); };

    // The app looks at the tracing by itself each time he lifts his finger, so there is no "done" button.
    const watch = setInterval(() => {
      if (!board.el.isConnected || finished) return clearInterval(watch);
      if (board.inked < 3 || board.inked === checkedInk || board.rested < 900) return;
      const r = board.score(), neat = r.out < 0.5;
      // Well covered: finished. Partly covered: give him time to add the next line first.
      if (neat && (r.cover >= 0.6 || (r.cover >= 0.4 && board.rested > 4000))) return finish(tries ? "later" : "first");
      if (board.rested < 5000) return;
      tries++;
      checkedInk = board.inked;
      if (tries >= 2) return finish("tried");
      sfx.no();
      const m = neat ? "Keep going! Trace all of it." : "Try to stay on the dotted line. Let's try again!";
      fb.replaceChildren(h("p", { class: "gentle" }, m));
      speak(m);
      if (!neat) { board.clear(); checkedInk = 0; }
    }, 200);

    function finish(r) {
      if (finished) return;
      finished = true;
      clearBtn.disabled = true; skipBtn.hidden = true;
      if (r === "skipped") return goOn();
      const good = r !== "tried";
      const m = good ? pickOne(["Beautiful tracing!", "Wow, great tracing!", "Super tracing!"]) : "Good try! Tracing gets easier every day.";
      fb.replaceChildren(h("p", { class: good ? "good" : "gentle" }, good ? `🎉 ${m} ⭐` : `👍 ${m}`));
      if (good) {
        sfx.yes(); confetti(16);
        if (!free && state.current) { state.current.traced = (state.current.traced || 0) + 1; save(); bumpStars(); }
      }
      speak(m + sound);
      pendingLog.push({ step: "trace", q: `Trace ${what}`, r });
      whenQuiet(board.el, goOn);
    }

    stage.replaceChildren(stepTitle(step), progressDots(items.length, i),
      h("div", { class: "q-head" }, h("h2", {}, `Trace ${what}`), sayBtn(say)),
      h("div", { class: "trace-row" }, board.el,
        h("div", { class: "trace-side" }, fb, h("div", { class: "row center-row" }, clearBtn, skipBtn))));
    board.init();
    autoSay(say);
  };
  show();
}

/* ---------------- step: wiggle break ---------------- */
function stepWiggle(stage) {
  const step = stepById("wiggle");
  const moves = pickNext(C.moves.map((m) => ({ ...m, key: `mv:${m.pic}` })), 3);
  const photo = familyPhoto("break"); // the same photo stays for all three moves
  let i = 0;
  const show = () => {
    const mv = moves[i];
    markSeen(mv.key);
    const dots = h("div", { class: "count-dots" }, Array.from({ length: mv.count }, () => h("span", {})));
    const clock = h("div", { class: "move-clock", role: "timer" }, "5");
    const label = h("p", { class: "move-label" }, "Get ready…");
    // One tick after another; stops when he leaves this screen, and waits while the app is in the background.
    const every = (ms, times, tick, end) => {
      let k = 0;
      const run = () => {
        if (!clock.isConnected) return;
        if (document.visibilityState !== "visible") return setTimeout(run, 300);
        if (k >= times) return end();
        tick(k++);
        setTimeout(run, ms);
      };
      run();
    };
    const count = () => {
      clock.classList.add("go");
      label.textContent = "Go! Do it with me!";
      every(mv.every, mv.count, (k) => {
        clock.textContent = String(k + 1);
        dots.children[k].classList.add("on");
        sfx.pop();
        speak(k === 0 ? "Go! 1" : String(k + 1), 1);
      }, () => {
        clock.textContent = "⭐";
        label.textContent = "Well done!";
        sfx.yes(); confetti(12); speak("Well done!");
        pendingLog.push({ step: "wiggle", q: `${mv.pic} ${mv.say}`, r: "done" });
        whenQuiet(clock, () => { i++; i < moves.length ? show() : nextStep(); }, { min: 1500 });
      });
    };
    stage.replaceChildren(stepTitle(step), progressDots(moves.length, i),
      h("div", { class: "q-head center-row" }, h("span", { class: "move-pic", "aria-hidden": "true" }, mv.pic), h("h2", {}, mv.say), sayBtn(mv.say)),
      h("div", { class: "move" },
        h("div", { class: "move-stage" }, MOVE_ART.figure(mv.art, mv.every * mv.loop)),
        h("div", { class: "move-side" }, label, clock, dots, photo)));
    autoSay(i === 0 ? `Wiggle break! Stand up. ${mv.say}` : mv.say);
    every(1000, 5, (k) => { clock.textContent = String(5 - k); tone(440, 0, 0.12, "sine", 0.06); },
      () => whenQuiet(clock, count, { min: 0, gap: 0, max: 4000 })); // let the voice finish the instruction
  };
  show();
}

/* ---------------- step: story time ---------------- */
function stepStory(stage, { storyId, onDone, onChange }) {
  const step = stepById("story");
  const story = C.stories.find((s) => s.id === storyId) || C.stories[0];
  let page = 0, paused = false;
  markSeen(story.id);
  // For a story he already knows: go to the next one he has not heard. (This one now counts as heard.)
  const otherBtn = () => h("button", { class: "btn small", onclick: () => {
    sfx.pop(); stopSpeaking();
    const id = pickStory(state.skills.story.level);
    if (onChange) onChange(id);
    stepStory(stage, { storyId: id, onDone, onChange });
  } }, "🔄 Different story");
  const read = () => {
    const pg = story.pages[page];
    const last = page === story.pages.length - 1;
    const box = h("div", { class: "page" },
      h("p", { class: "page-pic", "aria-hidden": "true" }, pg.pic),
      h("div", { class: "page-text" }, h("p", {}, pg.text), sayBtn(pg.text, "Read this page again")));
    const turn = (to) => { stopSpeaking(); sfx.pop(); if (to >= story.pages.length) quizIntro(); else { page = to; read(); } };
    // The page turns by itself after it has been read. He can stop it to look at the picture for longer.
    let stop = null;
    const wait = () => { stop = whenQuiet(box, () => turn(page + 1), { min: state.profile.autoRead && canSpeak ? 3000 : readingTime(pg.text), gap: 1500, max: 40000 }); };
    const pauseBtn = h("button", { class: "btn small", onclick: () => {
      paused = !paused;
      if (paused) stop(); else wait();
      pauseBtn.textContent = paused ? "▶ Go on" : "⏸ Wait";
    } }, paused ? "▶ Go on" : "⏸ Wait");
    stage.replaceChildren(h("div", { class: "story-top" }, stepTitle(step), otherBtn()),
      h("h2", { class: "center" }, story.title),
      box,
      h("div", { class: "row center-row story-nav" },
        h("button", { class: "btn small", disabled: page === 0, "aria-label": "Page before", onclick: () => turn(page - 1) }, "⬅"),
        pauseBtn,
        h("span", { class: "muted" }, `Page ${page + 1} of ${story.pages.length}`),
        h("button", { class: "btn small", "aria-label": last ? "The end" : "Next page", onclick: () => turn(page + 1) }, "➡")));
    autoSay(page === 0 ? `${story.title}. ${pg.text}` : pg.text);
    if (!paused) wait();
  };
  const quizIntro = () => {
    const msg = "Did you like the story? Now let's answer some questions about it!";
    const box = h("div", { class: "q-head center-row" }, h("h2", {}, msg), sayBtn(msg));
    stage.replaceChildren(stepTitle(step), h("p", { class: "big-emoji center" }, "🤔"), box,
      h("div", { class: "row center-row" },
        h("button", { class: "btn big", onclick: () => { page = 0; read(); } }, "📖 Hear it again")));
    autoSay(msg);
    whenQuiet(box, questions, { min: 5000, gap: 1500 });
  };
  // While answering, he can look at the story again and come back to the same question. It does not count as a mistake.
  // Here the pages do not turn by themselves: he looks for the answer at his own speed.
  const lookBack = (q) => {
    const kept = [...stage.childNodes];
    const show = (to) => {
      page = to;
      const pg = story.pages[page];
      stopSpeaking();
      stage.replaceChildren(
        h("div", { class: "story-top" }, h("h2", {}, "❓ ", q.q), h("button", { class: "btn primary", onclick: back }, "Back to the question")),
        h("div", { class: "page" },
          h("p", { class: "page-pic", "aria-hidden": "true" }, pg.pic),
          h("div", { class: "page-text" }, h("p", {}, pg.text), sayBtn(pg.text, "Read this page again"))),
        h("div", { class: "row center-row story-nav" },
          h("button", { class: "btn", disabled: page === 0, "aria-label": "Page before", onclick: () => { sfx.pop(); show(page - 1); } }, "⬅"),
          h("span", { class: "muted" }, `Page ${page + 1} of ${story.pages.length}`),
          h("button", { class: "btn", disabled: page === story.pages.length - 1, "aria-label": "Next page", onclick: () => { sfx.pop(); show(page + 1); } }, "➡")));
      autoSay(pg.text);
    };
    const back = () => { sfx.pop(); stopSpeaking(); stage.replaceChildren(...kept); ignoreEarlyTaps(stage); autoSay(q.q); };
    sfx.pop();
    show(page);
  };
  const questions = () => {
    let idx = 0;
    page = 0;
    const show = () => {
      const q = story.questions[idx];
      const lookBtn = h("button", { class: "btn small", onclick: () => lookBack(q) }, "📖 Look at the story");
      stage.replaceChildren(h("div", { class: "story-top" }, stepTitle(step), lookBtn), progressDots(story.questions.length, idx));
      askQuestion(stage, {
        prompt: q.q, say: q.q,
        options: q.o.map(([e, w]) => ({ view: T.pic(e, w), label: w })),
        explain: `${cap(q.o[0][1])}!`, hint: "Tap the book to look at the story again.",
        onAnswered: () => { lookBtn.disabled = true; },
      }, (ok, entry) => {
        pending.push(ok);
        pendingLog.push({ step: "story", ...entry });
        idx++;
        if (idx < story.questions.length) { show(); window.scrollTo(0, 0); } else onDone();
      });
    };
    show();
  };
  read();
}

/* ---------------- step: sticker time ---------------- */
function stepStickers(stage) {
  const step = stepById("stickers");
  const cur = state.current;
  const stars = sessionStars(cur);
  // Only stickers he does not have yet; when the book is full, a second set starts.
  const times = (s) => state.stickers.filter((x) => x === s).length;
  const fewest = Math.min(...C.stickers.map(times));
  const choices = shuffle(C.stickers.filter((s) => times(s) === fewest)).slice(0, 3);
  const say = `Amazing! You won ${stars} stars today! Pick a present to win a sticker.`;
  const finish = () => { sfx.fanfare(); finishSession(); };
  // Second part: the sticker he won, and how he feels now. Then today is finished by itself.
  const feeling = () => {
    const ask = "How do you feel now?";
    const line = h("div", { class: "feedback" });
    const moods = moodPicker((m) => {
      cur.moodEnd = m.id; save();
      const bye = h("p", { class: "good" }, "Thank you for telling me!");
      line.replaceChildren(bye);
      speak("Thank you for telling me!");
      whenQuiet(bye, finish, { min: 1500 });
    });
    stage.replaceChildren(stepTitle(step),
      h("p", { class: "big-emoji center" }, cur.sticker),
      h("div", { class: "q-head center-row" }, h("h2", {}, ask), sayBtn(ask)), moods, line);
    autoSay(ask);
    setTimeout(() => { if (moods.isConnected && !cur.moodEnd) finish(); }, 45000); // he has gone: finish without it
  };
  if (cur.sticker) return feeling();
  const giftRow = ignoreEarlyTaps(h("div", { class: "gifts" }, choices.map((s) =>
    h("button", { class: "gift", type: "button", "aria-label": "Mystery present", onclick: (e) => {
      if (cur.sticker) return;
      cur.sticker = s; save();
      e.currentTarget.classList.add("open");
      e.currentTarget.textContent = s;
      giftRow.querySelectorAll(".gift").forEach((g) => (g.disabled = true));
      sfx.fanfare(); confetti(30, [s, "✨", "⭐"]);
      speak("Wow! A new sticker for your sticker book!");
      whenQuiet(giftRow, feeling, { min: 2500 });
    } }, "🎁"))));
  stage.append(stepTitle(step),
    h("p", { class: "stars-big center" }, `⭐ ${stars}`),
    h("div", { class: "q-head center-row" }, h("h2", {}, "Pick a present!"), sayBtn(say)),
    giftRow);
  autoSay(say);
}

function renderCelebration(record) {
  currentScreen = "celebration";
  confetti(40);
  const s = streak();
  $app.replaceChildren(h("main", { class: "card narrow center" },
    familyPhoto("celebration"),
    h("p", { class: "big-emoji bounce", "aria-hidden": "true" }, record.sticker || "🌟"),
    h("h1", {}, `Well done, ${state.profile.name}!`),
    h("p", { class: "stars-big" }, `⭐ ${record.stars} stars`),
    h("p", {}, s > 1 ? `🔥 You played ${s} days in a row!` : "🔥 You started your streak!"),
    record.levelChanges.filter((c) => c.dir === "up").map((c) =>
      h("p", { class: "levelup" }, `🚀 Level up! ${SKILLS[c.skill].icon} ${SKILLS[c.skill].name} is now Level ${c.level}!`)),
    h("div", { class: "row center-row" },
      h("button", { class: "btn big", onclick: () => go("stickers") }, "🎁 My sticker book"),
      h("button", { class: "btn big", onclick: () => go("home") }, "🏠 Home"),
      h("button", { class: "btn primary big", onclick: () => { sfx.pop(); startOrResume(); } }, "▶ Play again"))));
  speak(`Well done ${state.profile.name}! You won ${record.stars} stars!`);
}

function renderStickerBook() {
  const counts = {};
  state.stickers.forEach((s) => { counts[s] = (counts[s] || 0) + 1; });
  $app.replaceChildren(
    h("header", { class: "top" }, h("div", { class: "brand" }, "🌈 ", brand()), h("button", { class: "link", onclick: () => go("home") }, "🏠 Home")),
    h("main", { class: "card" },
      h("h1", {}, "🎁 My Sticker Book"),
      h("p", { class: "muted" }, `${Object.keys(counts).length} of ${C.stickers.length} stickers. Play every day to fill the book!`),
      h("div", { class: "book" }, C.stickers.map((s) => h("div", { class: counts[s] ? "slot got" : "slot" },
        counts[s] ? s : "?", counts[s] > 1 ? h("span", { class: "times" }, `×${counts[s]}`) : null)))));
}

/* ---------------- family pictures (uploaded in the Parent area) ---------------- */
const PLACE_NAMES = { login: "Login screen", home: "Home screen", break: "Wiggle Break", celebration: "“Well done” screen" };
const Pics = {
  list: [],
  off: false, // no picture storage set up
  loading: null,
  load() {
    this.loading = this.loading || fetch("api/pictures", { cache: "no-store" }).then(async (r) => {
      if (r.ok) this.list = (await r.json()).pictures || [];
      else if (r.status === 501 || r.status === 404) this.off = true;
      else throw new Error();
    }).catch(() => { this.loading = null; }); // no internet: try again next time
    return this.loading;
  },
};
// A random picture chosen for this place, or nothing. It appears once it has loaded.
function familyPhoto(place) {
  const box = h("figure", { class: `family-photo photo-${place}`, hidden: true });
  Pics.load().then(() => {
    const p = pickOne(Pics.list.filter((x) => x.places.includes(place)));
    if (!p) return;
    const img = h("img", { src: `api/pictures/${p.id}`, alt: "", width: p.width, height: p.height });
    img.onload = () => { box.hidden = false; fitScreen(); };
    box.replaceChildren(img);
  });
  return box;
}
// Make a photo smaller before uploading: at most 1600 px on its longest side, JPEG, usually 200–450 KB.
// Redrawing it also removes hidden details such as the place where the photo was taken.
async function shrinkPicture(file) {
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); }
  catch { throw new Error("This picture type can't be read here. Please choose a JPG or PNG photo."); }
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const width = Math.max(1, Math.round(bmp.width * scale)), height = Math.max(1, Math.round(bmp.height * scale));
  const canvas = h("canvas", { width, height });
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, width, height); // see-through PNGs get a white background
  ctx.drawImage(bmp, 0, 0, width, height);
  bmp.close();
  const toBlob = (q) => new Promise((res) => canvas.toBlob(res, "image/jpeg", q));
  let q = 0.82, blob = await toBlob(q);
  while (blob && blob.size > 450 * 1024 && q > 0.5) { q -= 0.1; blob = await toBlob(q); }
  if (!blob) throw new Error("Sorry, this picture could not be prepared.");
  return { blob, width, height };
}

// The "Pictures" part of the Parent area.
function parentPicturesSection() {
  const password = parentPassword; // a change still being saved must work even if the area is locked meanwhile
  const send = async (url, options, type) => {
    let r;
    try { r = await fetch(url, { ...options, headers: { "X-Parent-Password": password, ...(type ? { "Content-Type": type } : {}) } }); }
    catch { throw new Error("No internet connection. Please try again."); }
    if (r.status === 401) throw new Error("Please log in again, then try once more.");
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "That did not work. Please try again.");
    return j;
  };
  const status = h("p", { class: "pics-status", "aria-live": "polite" });
  const say = (cls, text) => status.replaceChildren(h("span", { class: cls }, text));
  const grid = h("div", { class: "pics-grid" });
  const placeChecks = (places, onChange) => h("div", { class: "place-checks" }, Object.entries(PLACE_NAMES).map(([k, label]) =>
    h("label", { class: "place-check" }, h("input", { type: "checkbox", checked: places.includes(k), onchange: (e) =>
      onChange(Object.keys(PLACE_NAMES).filter((x) => (x === k ? e.target.checked : places.includes(x)))) }), label)));

  function card(p) {
    // Save a moment after the last tick, so several quick ticks are saved once.
    let timer = null, chosen = p.places;
    const checks = h("div", {});
    const draw = () => checks.replaceChildren(placeChecks(chosen, (places) => {
      chosen = places; draw();
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const sending = chosen;
        try {
          await send(`api/pictures/${p.id}`, { method: "POST", body: JSON.stringify({ places: sending }) }, "application/json");
          p.places = sending;
          say("good", "✅ Saved.");
        } catch (e) { say("gentle", e.message); if (chosen === sending) { chosen = p.places; draw(); } }
      }, 1200);
    }), chosen.length ? null : h("p", { class: "muted" }, "Not shown anywhere yet."));
    draw();
    const del = h("button", { class: "btn small danger", onclick: async () => {
      if (!confirm("Delete this picture? This cannot be undone.")) return;
      clearTimeout(timer);
      del.disabled = true;
      try {
        await send(`api/pictures/${p.id}`, { method: "DELETE" });
        Pics.list = Pics.list.filter((x) => x !== p);
        say("good", "Picture deleted.");
        fill();
      } catch (e) { say("gentle", e.message); del.disabled = false; }
    } }, "Delete");
    return h("div", { class: "pic-card" }, h("img", { src: `api/pictures/${p.id}`, alt: "", loading: "lazy" }), checks, del);
  }
  const fill = () => grid.replaceChildren(Pics.list.length ? Pics.list.slice().reverse().map(card) : h("p", { class: "muted" }, "No pictures yet."));

  let newPlaces = ["home"];
  const newChecks = h("div", {});
  const drawNew = () => newChecks.replaceChildren(placeChecks(newPlaces, (places) => { newPlaces = places; drawNew(); }));
  drawNew();
  const upBtn = h("button", { class: "btn primary", onclick: () => fileIn.click() }, "📷 Upload pictures");
  const fileIn = h("input", { type: "file", accept: "image/*", multiple: true, hidden: true, "aria-label": "Choose pictures", onchange: async () => {
    const files = [...fileIn.files], places = newPlaces.join(","), problems = [];
    fileIn.value = "";
    upBtn.disabled = true;
    let done = 0;
    for (const [i, file] of files.entries()) {
      say("muted", `Uploading picture ${i + 1} of ${files.length}…`);
      try {
        const { blob, width, height } = await shrinkPicture(file);
        const { picture } = await send(`api/pictures?places=${places}&w=${width}&h=${height}`, { method: "POST", body: blob }, "image/jpeg");
        Pics.list.push(picture);
        done++;
      } catch (e) { problems.push(`${file.name}: ${e.message}`); }
    }
    upBtn.disabled = false;
    status.replaceChildren(
      done ? h("span", { class: "good" }, `✅ ${done} ${done === 1 ? "picture" : "pictures"} added. `) : null,
      problems.map((t) => h("span", { class: "gentle" }, t, " ")));
    fill();
  } });

  const box = h("div", {}, h("p", { class: "muted" }, "Loading pictures…"));
  Pics.load().then(() => {
    if (Pics.off) return box.replaceChildren(h("p", { class: "notice" }, "Picture storage is not set up yet. See “Family pictures” in the README."));
    if (!Pics.loading) return box.replaceChildren(h("p", { class: "notice" }, "Could not load the pictures. Check the internet connection and open the Parent area again."));
    fill();
    box.replaceChildren(
      h("div", { class: "pics-upload" },
        h("p", { class: "label" }, "New pictures will show on:"), newChecks, upBtn, fileIn,
        h("p", { class: "muted" }, "You can choose several at once. Any size is fine: the app makes each photo smaller first.")),
      status, grid);
  });
  return box;
}

/* ---------------- parent area: sessions and what he did in each one ---------------- */
const RESULTS = {
  first: ["✅", "Right first time"], later: ["🟡", "Right after another try"], shown: ["🔴", "Needed to be shown the answer"],
  tried: ["🟠", "Tried, needs more practice"], done: ["🎵", "Did it"],
};
const moodLabel = (id) => { const m = MOODS.find((x) => x.id === id); return m ? `${m.emoji} ${m.label}` : "–"; };
const niceDate = (ds) => { const [y, m, d] = ds.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" }); };
const openSession = () => (state.current && (state.current.step > 0 || state.current.mood) ? state.current : null);
let sessionsShown = 10;
function sessionTable() {
  const box = h("div", {});
  const draw = () => {
    const open = openSession(), all = state.sessions.slice().reverse();
    if (!open && !all.length) return box.replaceChildren(h("p", { class: "muted" }, "No sessions yet."));
    const row = (x, isOpen) => h("tr", {},
      h("td", {}, niceDate(x.date), isOpen || x.partial ? h("div", { class: "level-note" }, isOpen ? "Still open" : "Not finished") : null),
      h("td", {}, isOpen ? Math.round((x.seconds || 0) / 60) : x.minutes), h("td", {}, isOpen ? sessionStars(x) : x.stars),
      h("td", {}, `${moodLabel(x.mood)} → ${moodLabel(x.moodEnd)}`), h("td", {}, x.sticker || "–"),
      h("td", {}, h("button", { class: "btn small", onclick: () => { parentDetail = x.id; go("parent"); } }, "Details")));
    box.replaceChildren(
      h("div", { class: "table-scroll" }, h("table", { class: "skills" },
        h("thead", {}, h("tr", {}, ["Date", "Min", "Stars", "Mood start → end", "Sticker", ""].map((t) => h("th", {}, t)))),
        h("tbody", {}, open ? row(open, true) : null, all.slice(0, sessionsShown).map((x) => row(x))))),
      all.length > sessionsShown ? h("button", { class: "btn small", onclick: () => { sessionsShown += 20; draw(); } }, `Show older sessions (${all.length - sessionsShown} more)`) : null);
  };
  draw();
  return box;
}
function renderSessionDetail(id) {
  const isOpen = !!state.current && state.current.id === id;
  const x = isOpen ? state.current : state.sessions.find((s) => s.id === id);
  if (!x) { parentDetail = null; return renderParent(); }
  const back = () => { parentDetail = null; go("parent"); document.getElementById("sessions").scrollIntoView(); };
  const log = x.log || [], results = isOpen ? summarize(x.results) : x.results || {};
  const story = C.stories.find((s) => s.id === x.story);
  const line = (e) => h("li", {},
    h("span", { class: "d-icon", title: (RESULTS[e.r] || [])[1] }, (RESULTS[e.r] || ["•"])[0]),
    h("div", {}, h("p", { class: "d-q" }, e.q),
      e.w ? h("p", { class: "d-more" }, "He chose: ", h("span", { class: "d-wrong" }, e.w.join(", ")), e.r === "later" ? [", then ", h("b", {}, e.a)] : null) : null,
      e.a && e.r !== "later" ? h("p", { class: "d-more" }, e.r === "first" ? "He chose: " : "Right answer: ", h("b", {}, e.a)) : null));
  const games = STEPS.filter((st) => !["hello", "stickers"].includes(st.id)).map((st) => {
    const lines = log.filter((e) => e.step === st.id), res = results[st.id];
    return h("section", { class: "d-game" },
      h("h3", {}, `${st.icon} ${st.name}`, res && res.total ? h("span", { class: "d-score" }, `${res.correct} of ${res.total} right first time`) : null),
      st.id === "story" && story && (lines.length || res) ? h("p", { class: "d-more" }, `Story: “${story.title}”`) : null,
      lines.length ? h("ul", { class: "d-list" }, lines.map(line)) : h("p", { class: "muted" }, "Not done."));
  });
  $app.replaceChildren(
    h("header", { class: "top" }, h("button", { class: "link", onclick: back }, "⬅ Parent area"),
      h("button", { class: "link", onclick: () => go("home") }, "🔒 Lock and go back")),
    h("main", { class: "card" },
      h("h1", {}, niceDate(x.date)),
      h("p", {}, isOpen ? "Still open: this shows the games he has finished so far." : x.partial ? "He did not finish this session." : "Finished session.",
        ` ${isOpen ? Math.round((x.seconds || 0) / 60) : x.minutes} min · ⭐ ${isOpen ? sessionStars(x) : x.stars}${x.sticker ? ` · sticker ${x.sticker}` : ""}`),
      h("p", {}, `Mood: ${moodLabel(x.mood)} → ${moodLabel(x.moodEnd)}`),
      (x.levelChanges || []).map((c) => h("p", {}, `${c.dir === "up" ? "🚀 Moved up" : "↘ Moved down"} to Level ${c.level} in ${SKILLS[c.skill].name}`)),
      log.length || isOpen ? [h("p", { class: "d-key" }, Object.values(RESULTS).map(([i, t]) => h("span", {}, `${i} ${t}`))), games]
        : [h("p", { class: "notice" }, "The single answers were not kept for this session (they are kept from 23 December 2026, for the newest 100 sessions). These are the scores:"),
          h("ul", {}, Object.entries(results).filter(([k]) => SKILLS[k]).map(([k, v]) => h("li", {}, `${SKILLS[k].icon} ${SKILLS[k].name}: ${v.correct} of ${v.total} right first time`)))],
      h("button", { class: "btn", onclick: back }, "⬅ Back")));
}

/* ---------------- parent area ---------------- */
function renderParent() {
  const sessions = state.sessions.filter((x) => !x.partial);
  const totalMin = state.sessions.reduce((a, x) => a + (x.minutes || 0), 0);

  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const ds = dateStr(d);
    const min = state.sessions.filter((x) => x.date === ds).reduce((a, x) => a + x.minutes, 0);
    days.push({ min, label: d.toLocaleDateString(undefined, { weekday: "narrow" }), title: d.toLocaleDateString() });
  }
  const maxMin = Math.max(30, ...days.map((d) => d.min));

  const nameInput = h("input", { type: "text", value: state.profile.name, maxlength: "30" });
  const sizeSel = h("select", {}, [["medium", "Medium"], ["large", "Large"], ["xlarge", "Extra large"]].map(([v, l]) =>
    h("option", { value: v, selected: state.profile.textSize === v }, l)));
  const rateSel = h("select", {}, [[0.75, "Slow"], [0.9, "Normal"], [1.05, "A bit faster"]].map(([v, l]) =>
    h("option", { value: v, selected: Math.abs(state.profile.speechRate - v) < 0.01 }, l)));
  const autoChk = h("input", { type: "checkbox", checked: state.profile.autoRead });
  const soundChk = h("input", { type: "checkbox", checked: state.profile.sounds });

  const levelSelect = (k) => h("select", { "aria-label": `${SKILLS[k].name} level`, onchange: (e) => { state.skills[k].level = +e.target.value; state.skills[k].history = []; save(); } },
    [1, 2, 3].map((l) => h("option", { value: l, selected: state.skills[k].level === l }, `Level ${l}`)));
  const LEVEL_NOTES = {
    letters: "1: find capital letters · 2: first sounds, small letters, rhymes · 3: picture ↔ letter, reading short words",
    numbers: "1: count and find 1–5 · 2: count to 10, more/fewer, before/after · 3: numbers to 20, simple adding and taking away",
    shapes: "1: basic shapes and colours · 2: more shapes, colour + shape · 3: shapes in real things, sizes, counting sides",
    match: "1: what goes together, colours, counting to 5 · 2: letters, homes, jobs, counting to 9 · 3: opposites, rhymes, reading, sums",
    thinking: "1: AB patterns, odd one out · 2: AAB/ABB patterns, groups, opposites · 3: ABC patterns, what goes together",
    story: "1: who/what/where · 2: order of events, feelings · 3: why, and what might happen next",
  };

  $app.replaceChildren(
    h("header", { class: "top" }, h("div", { class: "brand" }, "🌈 ", brand(), " · Parent area"), h("div", { class: "top-links" }, h("button", { class: "link", onclick: () => go("home") }, "🔒 Lock and go back"), logoutLink())),
    h("main", { class: "card" },
      h("h1", {}, "Progress"),
      parentNoPassword ? h("p", { class: "notice" }, "🔓 The Parent area has no password yet, so anyone can open it. To add one, set PARENT_PASSWORD (see the README).") : null,
      syncBadge(),
      h("div", { class: "stats" },
        h("div", { class: "stat" }, h("b", {}, sessions.length), h("span", {}, "sessions completed")),
        h("div", { class: "stat" }, h("b", {}, streak()), h("span", {}, "day streak")),
        h("div", { class: "stat" }, h("b", {}, totalMin >= 60 ? `${Math.floor(totalMin / 60)}h ${totalMin % 60}m` : `${totalMin} min`), h("span", {}, "total play time")),
        h("div", { class: "stat" }, h("b", {}, state.stickers.length), h("span", {}, "stickers won"))),

      h("h2", {}, "Minutes per day (last 14 days)"),
      h("div", { class: "bars", role: "img", "aria-label": "Minutes played per day for the last 14 days" }, days.map((d) =>
        h("div", { class: "bar-col", title: `${d.title}: ${d.min} min` },
          h("span", { class: "bar-val" }, d.min || ""),
          h("div", { class: "bar", style: `height:${Math.round((d.min / maxMin) * 100)}%` }),
          h("span", { class: "bar-label" }, d.label)))),

      h("h2", {}, "Skills"),
      h("p", { class: "muted" }, "Each skill has 3 levels. It moves up by itself when he gets about 8 in 10 right on the first try, and down if it is too hard. You can also set it here."),
      h("table", { class: "skills" },
        h("thead", {}, h("tr", {}, h("th", {}, "Skill"), h("th", {}, "Level"), h("th", {}, "Recent"), h("th", {}, "All-time"))),
        h("tbody", {}, Object.entries(SKILLS).map(([k, sk]) => {
          const s = state.skills[k];
          const recent = s.history.slice(-12);
          const acc = recent.length ? Math.round((recent.filter(Boolean).length / recent.length) * 100) + "%" : "–";
          const all = s.attempts ? `${Math.round((s.correct / s.attempts) * 100)}% of ${s.attempts}` : "–";
          return h("tr", {}, h("td", {}, `${sk.icon} ${sk.name}`, h("div", { class: "level-note" }, LEVEL_NOTES[k])), h("td", {}, levelSelect(k)), h("td", {}, acc), h("td", {}, all));
        }))),
      h("p", { class: "muted" }, `Tracing: next letter is ${traceItems()[0]} (a new letter each time, A to Z).`),

      h("h2", { id: "sessions" }, "Sessions"),
      h("p", { class: "muted" }, "Press Details to see every question, what he chose and how it went."),
      sessionTable(),

      h("h2", {}, "Pictures"),
      h("p", { class: "muted" }, "Add family pictures and choose where each one shows. When a place has several, a different one is picked each time."),
      h("p", { class: "muted" }, "⚠️ Pictures for the Login screen can be seen by anyone who has the site's address, because that screen shows before logging in. All other pictures are only seen after logging in."),
      parentPicturesSection(),

      h("h2", {}, "Settings"),
      h("div", { class: "form" },
        h("label", {}, "Child's name", nameInput),
        h("label", {}, "Text size", sizeSel),
        canSpeak ? h("label", {}, "Voice speed", rateSel) : null,
        h("label", { class: "check" }, autoChk, "Read every question aloud automatically"),
        h("label", { class: "check" }, soundChk, "Play happy sounds"),
        h("button", { class: "btn primary", onclick: () => {
          state.profile.name = nameInput.value.trim() || state.profile.name;
          state.profile.textSize = sizeSel.value;
          state.profile.speechRate = +rateSel.value;
          state.profile.autoRead = autoChk.checked;
          state.profile.sounds = soundChk.checked;
          state.profile.savedAt = Date.now();
          save(); applyTextSize(); alert("Settings saved.");
        } }, "Save settings")),

      h("h2", {}, "Start again from zero"),
      h("p", { class: "muted" }, "Progress is saved online by itself, so it is the same on every device. This button deletes ALL progress on EVERY device."),
      h("div", { class: "row" },
        h("button", { class: "btn danger", onclick: () => {
          if (!confirm("Delete ALL progress, on EVERY device? This cannot be undone.")) return;
          // Remember what was deleted, so other devices delete it too. His name and settings stay.
          const deleted = [...(state.deleted || []), ...state.sessions.map((x) => x.id), ...(state.current ? [state.current.id] : [])];
          state = { ...defaultState(), profile: state.profile, deleted, resetAt: Date.now() };
          save(); go("home");
        } }, "Reset all progress")),

      h("h2", {}, "Tips for parents"),
      h("ul", { class: "tips" },
        h("li", {}, "Play at the same time each day, for example after a snack. Short and happy beats long and tired."),
        h("li", {}, "Sit with him the first few times. Let him tap; you cheer."),
        h("li", {}, "For tracing, a finger works well on a tablet. Show him to start at the top."),
        h("li", {}, "After Story Time, ask: “What was your favourite part?” and “What happens next?”"),
        h("li", {}, "Spot letters, numbers and shapes outside: on signs, plates, cars and food."),
        h("li", {}, "If he is tired or grumpy, stop. The session continues where it stopped, the same day.")))
  );
}

/* ---------------- start ---------------- */
applyTextSize();
if (state.profile.name) { go("home"); Sync.push(); }
else {
  // A new device: look for his progress online first, before asking for a name.
  $app.replaceChildren(h("p", { class: "big-emoji center" }, "🌈"));
  Promise.race([Sync.push(), new Promise((ok) => setTimeout(ok, 4000))]).then(() => { if (!state.profile.name) go("home"); });
}
