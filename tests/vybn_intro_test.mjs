import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync(new URL("../docs/index.html", import.meta.url), "utf8");
const introScript = html.match(/<script id="vybn-intro">([\s\S]*?)<\/script>/)?.[1];
assert.ok(introScript, "the page has its intro script");
assert.ok(html.indexOf("<script>") < html.indexOf('<script id="vybn-intro">'),
  "the release loader stays the first script (other tests match it)");

// --- static structure checks -------------------------------------------------
assert.ok(html.includes('id="intro"'), "the intro overlay exists");
assert.ok(/<div class="intro"[^>]*\bhidden\b/.test(html),
  "the intro starts hidden so the page works without JavaScript");
assert.ok(html.includes('role="dialog"'), "the intro is an accessible dialog");
assert.ok(html.includes(">ENTER VYBN</button>"), "a single Enter control drives the intro");
assert.ok(html.includes("assets/vybn-mandala.svg"), "the intro uses the original mandala artwork");
assert.ok(fs.existsSync(new URL("../docs/assets/vybn-mandala.svg", import.meta.url)),
  "the mandala asset is committed next to the page");
assert.ok(html.includes("prefers-reduced-motion"), "reduced motion is handled");
assert.ok(html.includes("vybn-intro-done"), "session persistence uses a sessionStorage key");
assert.ok(html.includes("<main id=\"top\" tabindex=\"-1\">"), "the main page can take focus after the intro");

// the real emulator must stay intact inside the shell
const shell = html.slice(html.indexOf('id="emulator-shell"'), html.indexOf('id="emulator-shell"') + 4000);
assert.ok(shell.includes('id="emulator-frame-wrap"') && shell.includes('id="emulator-frame"'),
  "the emulator shell wraps the real frame");
assert.ok(shell.includes('allow="autoplay; midi; fullscreen"') && shell.includes("allowfullscreen"),
  "the shell does not strip the iframe's audio and interaction permissions");
assert.ok(shell.includes('id="emulator-placeholder"'), "the shell keeps the no-build placeholder");
assert.ok(shell.includes("legend-chip") && shell.includes("START"),
  "the shell adds a truthful control legend");

// --- runtime behaviour --------------------------------------------------------
function fakeClassList() {
  const set = new Set();
  return {
    add: (...c) => c.forEach((x) => set.add(x)),
    remove: (...c) => c.forEach((x) => set.delete(x)),
    contains: (x) => set.has(x),
    get size() { return set.size; },
  };
}

function runIntro({ seen = false, reduced = false } = {}) {
  const timeouts = [];
  const nodes = new Map();
  const makeNode = (id) => {
    const node = {
      id, hidden: false, inert: false, removed: false,
      classList: fakeClassList(),
      listeners: {},
      focused: false,
      addEventListener(name, cb) { this.listeners[name] = cb; },
      remove() { this.removed = true; },
      focus() { this.focused = true; },
    };
    nodes.set(id, node);
    return node;
  };
  const intro = makeNode("intro");
  const main = makeNode("top");
  const button = makeNode("intro-enter");
  const body = { classList: fakeClassList() };
  const docListeners = {};
  const document = {
    getElementById: (id) => nodes.get(id) || null,
    body,
    addEventListener(name, cb) { docListeners[name] = cb; },
  };
  const storage = { data: seen ? { "vybn-intro-done": "1" } : {} };
  const window = {
    matchMedia: (q) => ({ matches: q.includes("prefers-reduced-motion") && reduced }),
    setTimeout: (cb, ms) => { timeouts.push({ cb, ms }); return timeouts.length; },
  };
  const sessionStorage = {
    getItem: (k) => storage.data[k] ?? null,
    setItem: (k, v) => { storage.data[k] = String(v); },
  };
  vm.runInNewContext(introScript, { document, window, sessionStorage });
  return { intro, main, button, body, docListeners, timeouts, storage };
}

// 1. first visit: overlay shows, locks the page, and the Enter control unlocks it
let t = runIntro();
assert.equal(t.intro.hidden, false, "first visit shows the intro");
assert.ok(t.body.classList.contains("intro-open"), "the page is scroll-locked under the intro");
assert.equal(t.main.inert, true, "the main page is inert while the intro plays");
assert.ok(t.button.focused, "the Enter control takes focus for keyboard users");
assert.equal(t.timeouts.length, 0, "nothing is dismissed before interaction");

t.button.listeners.click();
assert.equal(t.storage.data["vybn-intro-done"], "1", "entering records the session flag");
assert.ok(!t.body.classList.contains("intro-open"), "the scroll lock is lifted");
assert.equal(t.main.inert, false, "the main page is reachable again");
assert.ok(t.intro.classList.contains("leaving"), "the dissolve animation starts");
assert.equal(t.main.focused, true, "focus moves into the revealed page");
assert.equal(t.timeouts.length, 1, "the overlay removal is scheduled");
assert.equal(t.timeouts[0].ms, 900, "the dissolve waits for its animation");
t.timeouts[0].cb();
assert.ok(t.intro.removed, "the overlay is removed after the transition");

// 2. Escape key works like the Enter control
t = runIntro();
t.docListeners.keydown({ key: "Escape" });
assert.equal(t.storage.data["vybn-intro-done"], "1", "Escape also records the session flag");
assert.ok(t.intro.classList.contains("leaving"), "Escape triggers the same dissolve");
t.timeouts[0].cb();
assert.ok(t.intro.removed, "Escape removes the overlay");

// 3. reduced motion: instant dismissal, no timed animation
t = runIntro({ reduced: true });
t.button.listeners.click();
assert.ok(t.intro.removed, "reduced motion removes the overlay at once");
assert.equal(t.timeouts.length, 0, "no dissolve timer under reduced motion");
assert.equal(t.storage.data["vybn-intro-done"], "1", "the session flag is still recorded");

// 4. already seen this session: the intro never replays
t = runIntro({ seen: true });
assert.ok(t.intro.removed, "a returning visitor skips the intro entirely");
assert.ok(!t.body.classList.contains("intro-open"), "no scroll lock on a replayed-free visit");
assert.equal(t.main.inert, false, "the main page is immediately reachable");
assert.equal(t.timeouts.length, 0, "no animation on return");
assert.ok(!t.button.focused, "focus is not stolen from the page");

// 5. a storage failure (e.g. blocked cookies) must not break the page
t = runIntro();
t.storage.data = null; // getItem/setItem will throw
assert.doesNotThrow(() => t.button.listeners.click(), "a storage error does not block dismissal");
assert.ok(t.intro.classList.contains("leaving"), "dismissal still proceeds");

console.log("VYBN intro: unlock, Escape, reduced motion, session persistence and emulator shell passed");
