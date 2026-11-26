/* HomeLedger charts: small SVG builders, no libraries, no network.
   Donut shows spending share by category; bars compare monthly income
   against spending. Both render as plain inline SVG. */
(function () {
  'use strict';

  function polar(cx, cy, r, deg) {
    var rad = (deg - 90) * Math.PI / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  }

  function donutSegments(values, total) {
    // values: [{label, value, color}] — returns one SVG path per slice.
    var cx = 90, cy = 90, r = 70, inner = 46;
    var out = '';
    var start = 0;
    values.forEach(function (v) {
      var frac = total > 0 ? v.value / total : 0;
      var end = start + frac * 360;
      var large = (end - start) > 180 ? 1 : 0;
      var p1 = polar(cx, cy, r, start);
      var p2 = polar(cx, cy, r, end);
      var q2 = polar(cx, cy, inner, end);
      var q1 = polar(cx, cy, inner, start);
      if (frac > 0.001) {
        out += '<path d="M ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) +
          ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) +
          ' L ' + q2[0].toFixed(1) + ' ' + q2[1].toFixed(1) +
          ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + q1[0].toFixed(1) + ' ' + q1[1].toFixed(1) +
          ' Z" fill="' + v.color + '"><title>' + v.label + ': ' + v.value.toFixed(2) + '</title></path>';
      }
      start = end;
    });
    return out;
  }

  function donutSVG(values, total, centerLabel, centerSub) {
    var inner = '<svg class="donut" width="180" height="180" viewBox="0 0 180 180" role="img" aria-label="Spending by category">' +
      '<circle cx="90" cy="90" r="70" fill="none" stroke="#eee7d8" stroke-width="24"/>' +
      donutSegments(values, total) +
      '<text class="donut-center" x="90" y="88" text-anchor="middle">' + centerLabel + '</text>' +
      '<text class="donut-sub" x="90" y="106" text-anchor="middle">' + centerSub + '</text>' +
      '</svg>';
    return inner;
  }

  function barsSVG(months) {
    // months: [{month, income, spent}] — grouped bars, income green, spent terracotta.
    var W = 640, H = 260, padL = 52, padB = 28, padT = 14;
    var maxV = 0;
    months.forEach(function (m) { maxV = Math.max(maxV, m.income, m.spent); });
    maxV = Math.ceil(maxV / 1000) * 1000;
    var chartW = W - padL - 12, chartH = H - padT - padB;
    var groupW = chartW / months.length;
    var barW = Math.min(34, (groupW - 18) / 2);
    var out = '<svg width="100%" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Monthly income versus spending">';
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      var y = padT + chartH * (1 - f);
      out += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - 12) + '" y2="' + y.toFixed(1) + '" stroke="#eee7d8"/>' +
        '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#68786d">$' +
        Math.round(maxV * f / 1000) + 'k</text>';
    });
    months.forEach(function (m, i) {
      var gx = padL + i * groupW + (groupW - barW * 2 - 6) / 2;
      var hI = chartH * m.income / maxV;
      var hS = chartH * m.spent / maxV;
      out += '<rect x="' + gx.toFixed(1) + '" y="' + (padT + chartH - hI).toFixed(1) + '" width="' + barW + '" height="' + hI.toFixed(1) + '" rx="3" fill="#1e5c46"><title>' + m.month + ' income $' + m.income.toFixed(0) + '</title></rect>' +
        '<rect x="' + (gx + barW + 6).toFixed(1) + '" y="' + (padT + chartH - hS).toFixed(1) + '" width="' + barW + '" height="' + hS.toFixed(1) + '" rx="3" fill="#c2410c"><title>' + m.month + ' spent $' + m.spent.toFixed(0) + '</title></rect>' +
        '<text x="' + (padL + i * groupW + groupW / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="12" fill="#1d2b23">' + m.month + '</text>';
    });
    out += '</svg>';
    return out;
  }

  window.HomeLedgerCharts = {
    donutSVG: donutSVG,
    barsSVG: barsSVG
  };
})();
