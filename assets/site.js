// LLM Research Journal — small helpers. No dependencies besides KaTeX (loaded per page).
// 1) Renders math written as \( ... \) and \[ ... \] once KaTeX is present.
// 2) Draws horizontal bar charts from a results table, so the table stays the single source of truth.
//    Markup: <div class="chart" data-table="TABLE_ID" data-key="COLUMN_KEY" data-unit="tok/s" data-title="..." data-sub="..."></div>
//    The table's <th> carry data-key; the label column has data-key="config". Rows with data-chart="skip" are left out.
(function () {
  function renderMath() {
    if (window.renderMathInElement) {
      renderMathInElement(document.body, {
        delimiters: [
          { left: "\\[", right: "\\]", display: true },
          { left: "\\(", right: "\\)", display: false }
        ],
        throwOnError: false
      });
    }
  }

  var NS = "http://www.w3.org/2000/svg";
  function el(name, attrs, text) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }
  // Pick a round tick step so the axis has 3-5 ticks at 1/2/2.5/5 x 10^k.
  function niceScale(v) {
    var raw = v / 4, p = Math.pow(10, Math.floor(Math.log10(raw)));
    var step = [1, 2, 2.5, 5, 10].map(function (m) { return m * p; }).find(function (s) { return s >= raw; });
    return { step: step, max: Math.ceil(v / step) * step };
  }

  function drawChart(box) {
    var table = document.getElementById(box.dataset.table);
    if (!table) return;
    var heads = Array.prototype.slice.call(table.querySelectorAll("thead th"));
    var labelIdx = heads.findIndex(function (h) { return h.dataset.key === "config"; });
    var valIdx = heads.findIndex(function (h) { return h.dataset.key === box.dataset.key; });
    if (labelIdx < 0 || valIdx < 0) return;
    var unit = box.dataset.unit || "";
    var rows = Array.prototype.slice.call(table.querySelectorAll("tbody tr"))
      .filter(function (r) { return r.dataset.chart !== "skip"; })
      .map(function (r) {
        var cells = r.children;
        var raw = cells[valIdx].textContent.trim();
        return { label: cells[labelIdx].textContent.trim(), value: parseFloat(raw), raw: raw };
      })
      .filter(function (d) { return !isNaN(d.value); });
    if (!rows.length) return;

    var title = document.createElement("h3"); title.textContent = box.dataset.title || "";
    box.appendChild(title);
    if (box.dataset.sub) { var sub = document.createElement("p"); sub.className = "sub"; sub.textContent = box.dataset.sub; box.appendChild(sub); }

    var W = 420, labelW = 120, right = 56, barH = 20, gap = 14, top = 4, axisH = 22;
    var H = top + rows.length * (barH + gap) - gap + axisH + 6;
    var plotW = W - labelW - right;
    var sc = niceScale(Math.max.apply(null, rows.map(function (d) { return d.value; }))), max = sc.max, nT = Math.round(max / sc.step);
    var x = function (v) { return labelW + (v / max) * plotW; };
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": (box.dataset.title || "") + ". Values are in the table below." });

    for (var t = 0; t <= nT; t++) {
      var tv = sc.step * t, gx = x(tv);
      svg.appendChild(el("line", { x1: gx, x2: gx, y1: top - 2, y2: H - axisH, "class": t === 0 ? "baseline" : "gridline" }));
      svg.appendChild(el("text", { x: gx, y: H - 6, "text-anchor": "middle", "class": "axis" }, (+tv.toFixed(2)) + (t === nT ? " " + unit : "")));
    }

    var tip = document.createElement("div"); tip.className = "tooltip"; box.appendChild(tip);

    rows.forEach(function (d, i) {
      var y = top + i * (barH + gap);
      var w = Math.max(2, x(d.value) - labelW), r = Math.min(4, w / 2);
      // Square at the baseline, rounded at the data end.
      var path = "M" + labelW + "," + y + " h" + (w - r) + " a" + r + "," + r + " 0 0 1 " + r + "," + r +
        " v" + (barH - 2 * r) + " a" + r + "," + r + " 0 0 1 " + -r + "," + r + " h" + -(w - r) + " Z";
      svg.appendChild(el("text", { x: labelW - 10, y: y + barH / 2 + 4, "text-anchor": "end" }, d.label));
      var hit = el("rect", { x: 0, y: y - gap / 2, width: W, height: barH + gap, fill: "transparent", "class": "hit" });
      var bar = el("path", { d: path, "class": "bar" });
      svg.appendChild(hit); svg.appendChild(bar);
      svg.appendChild(el("text", { x: labelW + w + 6, y: y + barH / 2 + 4 }, d.value.toFixed(d.value < 10 ? 2 : 1)));
      function show(ev) {
        tip.textContent = d.label + ": " + d.raw + " " + unit;
        var b = box.getBoundingClientRect();
        tip.style.left = Math.min(ev.clientX - b.left + 12, b.width - tip.offsetWidth - 4) + "px";
        tip.style.top = (ev.clientY - b.top - 34) + "px";
        tip.style.opacity = 1;
      }
      [hit, bar].forEach(function (n) {
        n.addEventListener("mousemove", show);
        n.addEventListener("mouseleave", function () { tip.style.opacity = 0; });
      });
    });
    box.appendChild(svg);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".chart[data-table]").forEach(drawChart);
    renderMath();
  });
})();
