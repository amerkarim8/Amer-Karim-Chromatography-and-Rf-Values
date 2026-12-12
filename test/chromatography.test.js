const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const C = require('../lib.js');

const STANDARDS = [
  { name: 'A', rf: 0.22 },
  { name: 'B', rf: 0.48 },
  { name: 'C', rf: 0.71 }
];

test('Rf is the distance the spot moved over the distance the solvent moved', () => {
  const r = C.rf({ distanceMovedCm: 4.5, solventFrontCm: 9 });
  assert.ok(Math.abs(r.rf - 0.5) < 1e-12, 'Rf ' + r.rf);
  assert.strictEqual(r.solventFrontCm, 9);
});

test('a spot that reaches the solvent front has an Rf of one', () => {
  const r = C.rf({ distanceMovedCm: 6, solventFrontCm: 6 });
  assert.ok(Math.abs(r.rf - 1) < 1e-12, 'Rf ' + r.rf);
});

test('a spot that has moved further than the solvent is refused', () => {
  assert.throws(() => C.rf({ distanceMovedCm: 7, solventFrontCm: 6 }), /تسبق/);
  assert.throws(() => C.rf({ distanceMovedCm: -1, solventFrontCm: 6 }), /بالسالب/);
  assert.throws(() => C.rf({ distanceMovedCm: 3, solventFrontCm: 0 }), /أكبر من صفر/);
});

test('a known Rf predicts where the spot lands and round-trips with the measurement', () => {
  const d = C.distanceFrom({ rf: 0.65, solventFrontCm: 8 });
  assert.ok(Math.abs(d.distanceMovedCm - 5.2) < 1e-12, 'distance ' + d.distanceMovedCm);
  const back = C.rf({ distanceMovedCm: d.distanceMovedCm, solventFrontCm: 8 });
  assert.ok(Math.abs(back.rf - 0.65) < 1e-12);
  assert.throws(() => C.distanceFrom({ rf: 1.2, solventFrontCm: 8 }), /بين صفر وواحد/);
});

test('an unknown is identified as the closest known substance inside the tolerance', () => {
  const hit = C.identify({ measuredRf: 0.5, standards: STANDARDS });
  assert.strictEqual(hit.matched, true);
  assert.strictEqual(hit.name, 'B');
  assert.ok(Math.abs(hit.difference - 0.02) < 1e-12, 'diff ' + hit.difference);
});

test('a spot far from every known substance is reported as no match', () => {
  const loose = C.identify({ measuredRf: 0.6, standards: STANDARDS });
  assert.strictEqual(loose.matched, false, '0.11 from C is outside the default tolerance');
  assert.strictEqual(loose.name, 'C', 'C at 0.71 is the closest to 0.6, not B at 0.48');
  const wider = C.identify({ measuredRf: 0.6, standards: STANDARDS, tolerance: 0.15 });
  assert.strictEqual(wider.matched, true, 'a wider tolerance takes it');
  const far = C.identify({ measuredRf: 0.95, standards: STANDARDS });
  assert.strictEqual(far.matched, false);
  assert.strictEqual(far.name, 'C');
  assert.ok(far.note.indexOf('مفيش') === 0, 'the note says there is no match: ' + far.note);
});

test('two spots separate once their Rf values are far enough apart', () => {
  const close = C.separation({ rfA: 0.50, rfB: 0.53 });
  assert.strictEqual(close.separated, false);
  const apart = C.separation({ rfA: 0.30, rfB: 0.42 });
  assert.strictEqual(apart.separated, true);
  assert.ok(Math.abs(apart.difference - 0.12) < 1e-12);
  const strict = C.separation({ rfA: 0.30, rfB: 0.42, minimumDifference: 0.2 });
  assert.strictEqual(strict.separated, false);
});

test('bad input for the standards is refused', () => {
  assert.throws(() => C.identify({ measuredRf: 0.4, standards: [] }), /مادة معروفة/);
  assert.throws(() => C.identify({ measuredRf: 0.4, standards: [{ rf: 0.4 }] }), /اسم/);
  assert.throws(() => C.identify({ measuredRf: 1.4, standards: [{ name: 'A', rf: 0.4 }] }), /بين صفر وواحد/);
  assert.throws(() => C.identify({ measuredRf: 0.4, standards: [{ name: 'A', rf: 0.4 }], tolerance: 0 }), /أكبر من صفر/);
});

test('the library works in a bare context with no module object', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'lib.js'), 'utf8');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  assert.strictEqual(typeof ctx.Chromatography.rf, 'function');
  assert.ok(Math.abs(ctx.Chromatography.rf({ distanceMovedCm: 3, solventFrontCm: 12 }).rf - 0.25) < 1e-12);
});

test('the page loads the same library the tests run', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes('lib.js'), 'the page must load lib.js');
  assert.ok(/Chromatography\.(rf|identify|distanceFrom|separation)/.test(html), 'the page must call the library');
});