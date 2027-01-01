import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { downloads } from "../release.mjs";

function release(version) {
  const tag_name = "figureide-" + version;
  const prefix = "FigureIDE-" + version + "-";
  const names = ["SHA256SUMS", prefix + "Windows-x64.zip", prefix + "macOS-Intel.zip",
    prefix + "Linux-x86_64.tar.gz", prefix + "macOS-AppleSilicon.zip"];
  const assets = names.map(name => ({
    name, state: "uploaded", size: 120,
    browser_download_url: "https://github.com/newkor3185-blip/FigureIDE/releases/download/" + tag_name + "/" + name
  }));
  return { tag_name, draft: false, prerelease: false, assets };
}
const sample = release("v1.12.30");
const result = downloads(sample);
assert.equal(result.version, "v1.12.30");
for (const [key, index] of Object.entries({checksums:0, windows:1, intel:2, linux:3, silicon:4})) {
  assert.equal(result.links[key], sample.assets[index].browser_download_url);
}
assert.ok(result.links.notes.endsWith("/tag/figureide-v1.12.30"));
for (const bad of [{ draft: true }, { prerelease: true }, { assets: sample.assets.slice(1) }]) {
  assert.throws(() => downloads({ ...sample, ...bad }));
}
assert.throws(() => downloads(release("v1.13.0-beta.1")));
for (const bad of [{size:0}, {state:"open"}, {browser_download_url:"https://example.org"}]) {
  const invalid = release("v2.0.0");
  Object.assign(invalid.assets[1], bad);
  assert.throws(() => downloads(invalid));
}
if (process.argv[2]) {
  console.log(downloads(JSON.parse(readFileSync(process.argv[2], "utf8"))).version);
}
