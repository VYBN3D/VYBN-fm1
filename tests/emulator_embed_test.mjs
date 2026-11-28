import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync(new URL("../docs/index.html", import.meta.url), "utf8");
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(script, "the VYBN landing page has its release-loader script");

const elements = new Map();
for (const id of [
  "release-status", "firmware-download", "emulator-status",
  "emulator-frame", "emulator-placeholder", "emulator-open", "emulator-chip"
]) {
  elements.set(id, {
    id, value: "", hidden: false, href: "", src: "", textContent: "",
    attributes: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    removeAttribute(name) { delete this.attributes[name]; },
    addEventListener(name, callback) { this.listeners ??= {}; this.listeners[name] = callback; }
  });
}

const document = {
  baseURI: "https://vybn3d.github.io/VYBN-fm1/",
  getElementById(id) { return elements.get(id); }
};
const fetch = async () => ({
  ok: true,
  async json() {
    return {
      version: "0.1",
      file: "vybn-0.1.fwsc",
      sha256: "test-checksum",
      status: "built"
    };
  }
});

vm.runInNewContext(script, { document, fetch, URL, encodeURIComponent });
await new Promise(resolve => setImmediate(resolve));

const frame = elements.get("emulator-frame");
const placeholder = elements.get("emulator-placeholder");
const chip = elements.get("emulator-chip");
const download = elements.get("firmware-download");
const status = elements.get("release-status");
const emulatorStatus = elements.get("emulator-status");
const open = elements.get("emulator-open");

assert.equal(frame.hidden, false);
assert.equal(placeholder.hidden, true);
assert.equal(download.href, "https://vybn3d.github.io/VYBN-fm1/firmware/vybn-0.1.fwsc");
assert.equal(download.textContent, "Download VYBN firmware 0.1");
assert.match(status.textContent, /SHA-256: test-checksum/);
assert.match(emulatorStatus.textContent, /CI build passed/);

let url = new URL(frame.src);
assert.equal(url.origin, "https://joakimeriksson.github.io");
assert.equal(url.searchParams.get("package"), download.href);
assert.equal(url.searchParams.get("name"), "VYBN 0.1");
assert.equal(url.searchParams.get("embed"), "1");
assert.equal(url.searchParams.get("chip"), null);
assert.equal(open.href, frame.src);

chip.value = "uc25hq80";
chip.listeners.change();
url = new URL(frame.src);
assert.equal(url.searchParams.get("chip"), "uc25hq80");

console.log("VYBN emulator embed: package URL, version, audio-enabled frame, and flash-chip switching passed");
