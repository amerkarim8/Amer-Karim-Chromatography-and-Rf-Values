// Amer Karim Chromatography and Rf Values - the retention factor of a spot, identifying an unknown against known
// substances, predicting where a spot travels, and whether two spots separate (no DOM)
(function (root) {
  'use strict';

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }
  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  // Rf is how far the spot moved over how far the solvent moved
  function rf(opts) {
    var o = opts || {};
    var spot = num(o.distanceMovedCm, 'مسافة البقعة');
    var front = positive(o.solventFrontCm, 'مسافة مذيب التصعيد');
    if (spot < 0) throw new Error('مسافة البقعة مش ممكن تكون بالسالب');
    if (spot > front) throw new Error('البقعة مش ممكن تسبق مذيب التصعيد: راجع القياس');
    return { rf: spot / front, distanceMovedCm: spot, solventFrontCm: front };
  }

  // where a substance with a known Rf would end up on this plate
  function distanceFrom(opts) {
    var o = opts || {};
    var r = num(o.rf, 'قيمة Rf');
    var front = positive(o.solventFrontCm, 'مسافة مذيب التصعيد');
    if (r < 0 || r > 1) throw new Error('قيمة Rf لازم تكون بين صفر وواحد');
    return { distanceMovedCm: r * front, solventFrontCm: front, rf: r };
  }

  // the closest known substance to a measured spot, inside a tolerance
  function identify(opts) {
    var o = opts || {};
    var measured = num(o.measuredRf, 'قيمة Rf المقاسة');
    if (measured < 0 || measured > 1) throw new Error('قيمة Rf لازم تكون بين صفر وواحد');
    var standards = o.standards;
    if (!Array.isArray(standards) || standards.length === 0) throw new Error('لازم تدخل مادة معروفة واحدة على الأقل');
    var tol = o.tolerance === undefined ? 0.05 : num(o.tolerance, 'السماحية');
    if (tol <= 0) throw new Error('السماحية لازم تكون أكبر من صفر');
    var best = null;
    for (var i = 0; i < standards.length; i++) {
      var s = standards[i] || {};
      var name = String(s.name === undefined ? '' : s.name).trim();
      if (!name) throw new Error('كل مادة معروفة لازم يكون لها اسم');
      var val = num(s.rf, 'قيمة Rf للمادة ' + name);
      var diff = Math.abs(val - measured);
      if (!best || diff < best.difference) best = { name: name, rf: val, difference: diff };
    }
    return {
      matched: best.difference <= tol,
      name: best.name,
      rf: best.rf,
      difference: best.difference,
      tolerance: tol,
      note: best.difference <= tol
        ? 'أقرب مادة معروفة هي ' + best.name + ' بفرق ' + best.difference.toFixed(3)
        : 'مفيش مادة معروفة في حدود السماحية: أقرب واحدة ' + best.name + ' بفرق ' + best.difference.toFixed(3)
    };
  }

  // two spots are treated as separate when their Rf values are far enough apart
  function separation(opts) {
    var o = opts || {};
    var a = num(o.rfA, 'قيمة Rf الأولى');
    var b = num(o.rfB, 'قيمة Rf التانية');
    var need = o.minimumDifference === undefined ? 0.05 : positive(o.minimumDifference, 'أقل فرق للفصل');
    var diff = Math.abs(a - b);
    return { difference: diff, separated: diff >= need, minimumDifference: need };
  }

  var api = { rf: rf, distanceFrom: distanceFrom, identify: identify, separation: separation };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Chromatography = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);