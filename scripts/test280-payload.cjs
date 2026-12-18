'use strict';
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { gzipSync } = require('node:zlib');

const dst = path.resolve(process.argv[2] || 'dist159');
const html = fs.readFileSync(path.join(dst, 'game.html'), 'utf8');
const image = html.match(/<img\b[^>]*\bid="rl62TieOverlay"[^>]*>/)?.[0];
assert(image, 'Copper Wraith cockpit image element remains');
assert(!/(?:^|\s)src=/.test(image), 'unused Copper Wraith cockpit must not request bytes on startup');
assert(!image.includes('data:image/'), 'unused Copper Wraith cockpit must not inflate the game document');
assert(!image.includes('fetchpriority="high"'), 'unused cockpit must not compete with race startup');
const resource = image.match(/\bdata-r280-src="\.\/(assets\/cockpit280\/copper-[a-f0-9]{16}\.webp)"/)?.[1];
assert(resource, 'cockpit is a content-addressed same-origin asset');
const bytes = fs.readFileSync(path.join(dst, resource));
assert.equal(bytes.subarray(0, 4).toString(), 'RIFF');
assert.equal(bytes.subarray(8, 12).toString(), 'WEBP');
const hash = data => crypto.createHash('sha256').update(data).digest('hex');
assert(resource.endsWith(hash(bytes).slice(0, 16) + '.webp'), 'filename and bytes hash agree');
const engineAsset = html.match(/assets\/engine163\/[0-9a-f]{24}\.js/)?.[0];
assert(engineAsset, 'game engine URL exists');
const e = fs.readFileSync(path.join(dst, engineAsset), 'utf8');
assert(engineAsset.endsWith(hash(e).slice(0, 24) + '.js'), 'engine filename and bytes hash agree');
const marker = "const image=document.getElementById('rl62TieOverlay');";
const at = e.indexOf(marker);
assert(at >= 0, 'flight view updates the cockpit element');
const stop = e.indexOf('const spiritViewport=', at);
assert(stop > at, 'test locates Copper gating in production engine');
const evaluate = new vm.Script(e.slice(at, stop) + '\ntieViewport;');
let assigned = 0, decoded = false, src;
const element = {
  dataset: { r280Src: './' + resource },
  getAttribute: name => name === 'src' ? src ?? null : null,
  set src(value) { assigned++; src = value; },
  get complete() { return decoded; },
  get naturalWidth() { return decoded ? 740 : 0; },
};
const check = (live, id, el = element) => evaluate.runInNewContext({document:{ getElementById: () => el }, live, id });
assert.equal(check(false, 'copper'), false, 'Copper chase and menu do not load FPV art');
assert.equal(check(true, 'kestrel'), false, 'Kestrel FPV does not load Copper art');
assert.equal(check(true, 'copper', null), false, 'missing element fails closed');
assert.equal(assigned, 0, 'unrelated views never assign src');
assert.equal(check(true, 'copper'), false, '3D fallback visible until image decoded');
assert.equal(assigned, 1, 'Copper FPV requests art');
assert.equal(src, './' + resource);
assert.equal(check(true, 'copper'), false, 'pending art does not re-request');
assert.equal(assigned, 1, 'image is only assigned once');
decoded = true;
assert.equal(check(true, 'copper'), true, 'Copper FPV overlay appears when image decoded');
assert.equal(check(false, 'copper'), false, 'overlay disappears when leaving Copper FPV');
assert.equal(check(true, 'copper'), true, 'reentry uses decoded image');
assert.equal(assigned, 1);
const result = { htmlBytes: Buffer.byteLength(html), htmlGzipBytes: gzipSync(html).length, cockpitBytes: bytes.length };
if(process.argv[3]) {
  const before = fs.readFileSync(path.join(path.resolve(process.argv[3]), 'game.html'), 'utf8');
  const original = before.match(/<img\b[^>]*\bid="rl62TieOverlay"[^>]*>/)?.[0].match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/)?.[1];
  assert(original, 'baseline contains source image');
  assert.deepEqual(bytes, Buffer.from(original, 'base64'), 'all cockpit image bytes were preserved');
  result.baselineHtmlBytes = Buffer.byteLength(before);
  result.baselineGzipBytes = gzipSync(before).length;
  assert(result.htmlGzipBytes < result.baselineGzipBytes * .4, 'compressed document shrank by at least 60%');
}
console.log('V280_PAYLOAD_PASS ' + JSON.stringify(result));
