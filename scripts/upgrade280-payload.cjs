'use strict';
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const hash = data => crypto.createHash('sha256').update(data).digest('hex');
function once(source, before, after, label) {
  assert.equal(source.split(before).length - 1, 1, label);
  return source.replace(before, () => after);
}

module.exports = out => {
  const htmlPath = path.join(out, 'game.html');
  let html = fs.readFileSync(htmlPath, 'utf8');
  const images = html.match(/<img\b[^>]*\bid="rl62TieOverlay"[^>]*>/g);
  assert.equal(images?.length, 1, 'V280 unique Copper cockpit element');
  const [image] = images;
  const data = / src="data:image\/webp;base64,([A-Za-z0-9+/=]+)"/.exec(image);
  assert(data, 'V280 inline Copper cockpit WebP');
  const imageBytes = Buffer.from(data[1], 'base64');
  assert.equal(imageBytes.subarray(0, 4).toString(), 'RIFF', 'V280 Copper cockpit RIFF signature');
  assert.equal(imageBytes.subarray(8, 12).toString(), 'WEBP', 'V280 Copper cockpit WebP signature');
  assert.equal(imageBytes.toString('base64'), data[1], 'V280 canonical cockpit image payload');
  const imageName = 'assets/cockpit280/copper-' + hash(imageBytes).slice(0, 16) + '.webp';
  const lazyImage = image.replace(data[0], ' data-r280-src="./' + imageName + '"')
    .replace(' decoding="sync"', ' decoding="async"').replace(' fetchpriority="high"', '');
  html = once(html, image, lazyImage, 'V280 replace the one Copper cockpit element');

  const engineName = html.match(/assets\/engine163\/[0-9a-f]{24}\.js/)?.[0];
  assert(engineName, 'V280 game engine reference');
  const enginePath = path.join(out, engineName);
  let engine = fs.readFileSync(enginePath, 'utf8');
  const imageLookup = "const image=document.getElementById('rl62TieOverlay');";
  const anchor = imageLookup + '\n   const referenceReady=';
  // The CSS class is only set after decoding, so observing that class as a
  // request trigger would deadlock. Use the exact live race/FPV and airframe
  // conditions that already select the overlay; its original fallback stays.
  engine = once(engine, anchor, imageLookup + '\n   if(live&&id===\'copper\'&&image?.dataset.r280Src&&!image.getAttribute(\'src\'))image.src=image.dataset.r280Src;\n   const referenceReady=', 'V280 Copper FPV renderer anchor');
  new vm.Script(engine, { filename: 'redline-v280-payload-engine.js' });
  const nextEngineName = 'assets/engine163/' + hash(engine).slice(0, 24) + '.js';
  html = once(html, engineName, nextEngineName, 'V280 replace the game engine URL');
  const imagePath = path.join(out, imageName);
  fs.mkdirSync(path.dirname(imagePath), { recursive: true });
  fs.writeFileSync(imagePath, imageBytes);
  fs.writeFileSync(path.join(out, nextEngineName), engine);
  fs.writeFileSync(htmlPath, html);
  fs.unlinkSync(enginePath);
  console.log('V280_COPPER_LAZY_BUILD_PASS ' + imageBytes.length + ' bytes');
};
