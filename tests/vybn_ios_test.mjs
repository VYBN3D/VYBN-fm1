import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync(new URL("../docs/index.html", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../docs/vybn.css", import.meta.url), "utf8");
const script = html.match(/<script id="vybn-immersive">([\s\S]*?)<\/script>/)?.[1];
assert.ok(script, "immersive controller exists");
assert.ok(html.includes('id="immersive-toggle"') && html.includes('aria-pressed="false"'), "accessible play control exists");
assert.ok(html.includes('id="rotate-prompt"') && html.includes('role="status"'), "portrait guidance exists");
assert.ok(html.includes('allow="autoplay; midi; fullscreen"') && html.includes('allowfullscreen'), "real emulator permissions remain intact");
assert.ok(css.includes("env(safe-area-inset-top)") && css.includes("100dvh"), "safe-area and dynamic viewport styles are present");
assert.ok(css.includes("body.vybn-immersive .emulator-frame{width:100%;height:100%"), "iframe fills immersive shell");

const makeClassList = () => {
  const s = new Set();
  return { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), contains: x => s.has(x) };
};
const makeNode = id => ({ id, hidden: id === "rotate-prompt", textContent: "", attrs: {}, style: {
  position: "", top: "", left: "", right: "", width: "", overflow: "",
  setProperty(k,v) { this[k]=v; }, removeProperty(k) { delete this[k]; }
}, classList: makeClassList(), listeners: {}, addEventListener(k,fn) { this.listeners[k]=fn; }, setAttribute(k,v) { this.attrs[k]=v; } });
async function simulate({ ios = true, portrait = true } = {}) {
  const nodes = new Map(["immersive-toggle", "emulator-shell", "rotate-prompt", "emulator-frame"].map(id => [id, makeNode(id)]));
  const winListeners = {}, docListeners = {};
  const body = makeNode("body"), root = makeNode("html");
  const document = { body, documentElement: root, fullscreenElement: null,
    getElementById: id => nodes.get(id), addEventListener: (k,fn) => { docListeners[k]=fn; },
    removeEventListener: k => { delete docListeners[k]; } };
  const orientation = { type: portrait ? "portrait-primary" : "landscape-primary", lockCalls: 0, unlockCalls: 0,
    async lock(v) { this.lockCalls++; assert.equal(v,"landscape"); }, unlock() { this.unlockCalls++; } };
  const window = { scrollY: 120, pageYOffset: 120, innerWidth: portrait ? 390 : 844, innerHeight: portrait ? 844 : 390,
    screen: { orientation }, visualViewport: null,
    addEventListener: (k,fn) => { winListeners[k]=fn; }, removeEventListener: k => { delete winListeners[k]; },
    requestAnimationFrame: fn => { fn(); return 1; }, cancelAnimationFrame() {}, scrollTo(x,y) { this.restoredY=y; } };
  const screen = { orientation };
  const navigator = { userAgent: ios ? "Mozilla/5.0 (iPhone)" : "Mozilla/5.0 (Macintosh)", platform: ios ? "iPhone" : "MacIntel", maxTouchPoints: ios ? 5 : 0 };
  vm.runInNewContext(script, { document, window, screen, navigator, requestAnimationFrame: window.requestAnimationFrame, cancelAnimationFrame: window.cancelAnimationFrame });
  await nodes.get("immersive-toggle").listeners.click();
  await new Promise(resolve => setImmediate(resolve));
  return { nodes, body, root, window, orientation, winListeners, docListeners };
}

let t = await simulate({ ios: true, portrait: true });
assert.ok(t.body.classList.contains("vybn-immersive"), "iOS enters pseudo-fullscreen");
assert.equal(t.nodes.get("rotate-prompt").hidden, false, "portrait shows rotate prompt");
assert.equal(t.nodes.get("immersive-toggle").textContent, "Exit fullscreen", "button changes to exit");
assert.equal(t.body.style.position, "fixed", "background page is locked");
t.orientation.type = "landscape-primary"; t.window.innerWidth = 844; t.window.innerHeight = 390;
t.winListeners.orientationchange();
assert.equal(t.nodes.get("rotate-prompt").hidden, true, "landscape dismisses rotate prompt");
await t.nodes.get("immersive-toggle").listeners.click();
assert.ok(!t.body.classList.contains("vybn-immersive"), "exit restores normal page");
assert.equal(t.body.style.position, "", "original body positioning restored");
assert.equal(t.window.restoredY, 120, "scroll position restored");
assert.equal(t.nodes.get("immersive-toggle").textContent, "Play fullscreen", "button resets");

let d = await simulate({ ios: false, portrait: false });
assert.ok(d.body.classList.contains("vybn-immersive"), "desktop enters immersive layout when native fullscreen is unavailable");
assert.equal(d.nodes.get("rotate-prompt").hidden, true, "desktop never shows iOS rotate prompt");
assert.equal(d.orientation.lockCalls, 1, "orientation lock is attempted only after the play tap");
console.log("VYBN iOS: immersive entry/exit, portrait guidance, landscape dismissal, scroll restoration and emulator permissions passed");
