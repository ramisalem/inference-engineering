/* Inference Engineering course: interactive stacked bar chart (horizontal).
 *
 * Declarative markup, upgraded on load:
 *   <script type="application/json" id="demog-data">{ "bios": { chart }, "pronouns": { chart } }</script>
 *   <figure class="barchart" data-src="demog-data" data-key="bios" data-upload>
 *     <figcaption>…</figcaption>
 *   </figure>
 *
 *   data-src     id of the JSON script
 *   data-key     which chart inside it (leave out if the JSON is one chart)
 *   data-ref     index of the reference line shown first (default 0; "none" for no line)
 *   data-upload  adds "Load my JSON": a file saved by labs/tools/data_demographics.py --json
 *                (read in the browser; the file never leaves it)
 *
 * A chart is { title, series: [{key, label}] (2–3), rows: [{label, values: {key: count}, n?}],
 *              summary?: {label, values}, references?: [{value, label}] }.
 * Rows are drawn in the order given. Controls switch between shares (100% bars) and raw
 * counts, re-sort the rows and pick the reference line. Hover or tap a row to read it;
 * "Show as a table" gives the same numbers as text.
 */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const svgEl = (tag, attrs = {}) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return n;
  };
  const el = (tag, attrs = {}, text) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) { if (k === "class") n.className = v; else n.setAttribute(k, v); }
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const int = (x) => Math.round(x).toLocaleString("en-US");
  const pc = (x) => (x < 10 ? x.toFixed(1) : x.toFixed(0)) + "%";
  const total = (r, series) => series.reduce((s, x) => s + (r.values[x.key] || 0), 0);
  const nOf = (r, series) => r.n ?? total(r, series);
  const niceMax = (v) => {
    const p = Math.pow(10, Math.floor(Math.log10(v || 1)));
    return [1, 2, 2.5, 5, 10].map((m) => m * p).find((m) => m >= v);
  };
  const compact = (v) => (v >= 1e6 ? v / 1e6 + "M" : v >= 1e3 ? v / 1e3 + "k" : String(v));

  function draw(svg, chart, opts, width) {
    const { series } = chart;
    const rows = opts.rows;
    const showSummary = chart.summary && !opts.counts;
    const labelW = Math.min(150, Math.max(84, width * 0.34));
    const valueW = opts.counts ? 62 : 96;
    const x0 = labelW, plotW = Math.max(60, width - labelW - valueW);
    const rowH = 21, barH = 13, top = 22, sumGap = showSummary ? rowH + 12 : 0;
    const H = top + sumGap + rows.length * rowH + 26;
    svg.setAttribute("viewBox", `0 0 ${width} ${H}`);
    svg.setAttribute("width", width);
    svg.setAttribute("height", H);
    svg.innerHTML = "";

    const max = opts.counts ? niceMax(Math.max(...rows.map((r) => total(r, series)))) : 100;
    const sx = (v) => x0 + (v / max) * plotW;
    const yEnd = top + sumGap + rows.length * rowH;

    // recessive grid + axis labels
    const steps = plotW < 200 ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1]; // fewer ticks on narrow screens so labels don't collide
    const ticks = steps.map((t) => t * max);
    ticks.forEach((t) => {
      svg.appendChild(svgEl("line", { x1: sx(t), x2: sx(t), y1: top - 4, y2: yEnd, class: "bc-grid" }));
      const lab = svgEl("text", { x: sx(t), y: yEnd + 15, "text-anchor": t === 0 ? "start" : t === max ? "end" : "middle", class: "bc-axis" });
      lab.textContent = opts.counts ? compact(t) : t + "%";
      svg.appendChild(lab);
    });

    const drawRow = (r, y, i) => {
      const g = svgEl("g", { class: "bc-row", "data-i": i, tabindex: 0 });
      g.appendChild(svgEl("rect", { x: 0, y: y - 3, width, height: rowH, class: "bc-hit" }));
      const name = svgEl("text", { x: x0 - 8, y: y + barH / 2 + 4, "text-anchor": "end", class: "bc-label" });
      name.textContent = r.label;
      g.appendChild(name);
      const T = total(r, series);
      let acc = 0;
      series.forEach((s, k) => {
        const v = r.values[s.key] || 0;
        const a = opts.counts ? acc : (100 * acc) / T, b = opts.counts ? acc + v : (100 * (acc + v)) / T;
        const last = k === series.length - 1;
        const w = Math.max(0, sx(b) - sx(a) - (last ? 0 : 2)); // 2px surface gap between segments
        if (w > 0) g.appendChild(svgEl("rect", { x: sx(a), y, width: w, height: barH, rx: 2, class: "bc-seg bc-s" + (k + 1) }));
        acc += v;
      });
      const val = svgEl("text", { x: (opts.counts ? sx(T) : sx(100)) + 6, y: y + barH / 2 + 4, class: "bc-value" });
      val.textContent = opts.counts ? compact(nOf(r, series)) : pc((100 * (r.values[series[0].key] || 0)) / T) + "  n " + compact(nOf(r, series));
      g.appendChild(val);
      svg.appendChild(g);
    };

    if (showSummary) {
      drawRow(chart.summary, top, "summary");
      svg.appendChild(svgEl("line", { x1: 0, x2: width, y1: top + rowH + 3, y2: top + rowH + 3, class: "bc-divider" }));
    }
    rows.forEach((r, i) => drawRow(r, top + sumGap + i * rowH, i));

    const ref = !opts.counts && chart.references && chart.references[opts.ref];
    if (ref) {
      svg.appendChild(svgEl("line", { x1: sx(ref.value), x2: sx(ref.value), y1: top - 6, y2: yEnd, class: "bc-ref" }));
      const t = svgEl("text", { x: sx(ref.value), y: top - 9, "text-anchor": "middle", class: "bc-ref-label" });
      t.textContent = `${ref.label} ${ref.value}%`;
      svg.appendChild(t);
    }

    // narrow screens: shorten labels that don't fit, keep the full name as a tooltip
    if (svg.isConnected) svg.querySelectorAll(".bc-label").forEach((t) => {
      const full = t.textContent;
      if (t.getComputedTextLength() <= labelW - 12) return;
      let s = full;
      while (s.length > 3 && t.getComputedTextLength() > labelW - 12) { s = s.slice(0, -1); t.textContent = s.trimEnd() + "…"; }
      t.appendChild(svgEl("title", {})).textContent = full;
    });
  }

  function tableOf(chart, rows) {
    const { series } = chart;
    const t = el("table");
    const head = el("tr");
    ["", ...series.map((s) => s.label), "n", series[0].label + " %"].forEach((h) => head.appendChild(el("th", {}, h)));
    t.appendChild(el("thead")).appendChild(head);
    const body = t.appendChild(el("tbody"));
    (chart.summary ? [chart.summary, ...rows] : rows).forEach((r) => {
      const tr = el("tr");
      const T = total(r, series);
      [r.label, ...series.map((s) => int(r.values[s.key] || 0)), int(nOf(r, series)), pc((100 * (r.values[series[0].key] || 0)) / T)]
        .forEach((c, i) => tr.appendChild(el("td", i ? { class: "num" } : {}, c)));
      body.appendChild(tr);
    });
    return t;
  }

  function init(fig) {
    let chart = null;
    const pick = (d) => (fig.dataset.key && d[fig.dataset.key]) || d;
    const src = fig.dataset.src && document.getElementById(fig.dataset.src);
    if (src) { try { chart = pick(JSON.parse(src.textContent)); } catch (e) { console.error("barchart: bad JSON in #" + fig.dataset.src, e); } }
    const opts = { counts: false, sort: "given", ref: fig.dataset.ref === "none" ? -1 : Number(fig.dataset.ref || 0), rows: [] };

    const controls = el("div", { class: "hm-controls" });
    const countsBtn = el("button", { type: "button", class: "hm-toggle", "aria-pressed": "false" }, "Show counts");
    countsBtn.addEventListener("click", () => { opts.counts = !opts.counts; countsBtn.setAttribute("aria-pressed", String(opts.counts)); render(); });
    const sortSel = el("select", { "aria-label": "Sort rows" });
    [["given", "Sort: as given"], ["size", "Sort: biggest first"], ["az", "Sort: A–Z"]].forEach(([v, t]) => sortSel.appendChild(el("option", { value: v }, t)));
    sortSel.addEventListener("change", () => { opts.sort = sortSel.value; render(); });
    const refSel = el("select", { "aria-label": "Reference line" });
    refSel.addEventListener("change", () => { opts.ref = Number(refSel.value); render(); });
    controls.append(countsBtn, sortSel, refSel);

    if (fig.hasAttribute("data-upload")) {
      const lab = el("label", { class: "hm-upload" }, "Load my JSON ");
      const file = el("input", { type: "file", accept: ".json,application/json" });
      lab.appendChild(file);
      controls.appendChild(lab);
      file.addEventListener("change", () => {
        const f = file.files[0];
        if (!f) return;
        f.text().then((txt) => {
          const d = pick(JSON.parse(txt));
          if (!Array.isArray(d.series) || !Array.isArray(d.rows)) throw new Error("missing series/rows");
          chart = d;
          fillRefs();
          render();
        }).catch((e) => { readout.textContent = "Couldn't read that file. Save it with data_demographics.py --json. (" + e.message + ")"; });
      });
    }

    const title = el("div", { class: "hm-title" });
    const legend = el("div", { class: "bc-legend" });
    const wrap = el("div", { class: "bc-wrap" });
    const svg = svgEl("svg", { role: "img", class: "bc-svg" });
    wrap.appendChild(svg);
    const readout = el("div", { class: "hm-readout", role: "status", "aria-live": "polite" });
    const details = el("details", { class: "bc-table" });
    details.appendChild(el("summary", {}, "Show as a table"));
    const tableWrap = el("div", { class: "table-wrap" });
    details.appendChild(tableWrap);
    const cap = fig.querySelector("figcaption");
    [controls, title, legend, wrap, readout, details].forEach((n) => fig.insertBefore(n, cap || null));

    const fillRefs = () => {
      refSel.innerHTML = "";
      refSel.appendChild(el("option", { value: -1 }, "No reference line"));
      (chart.references || []).forEach((r, i) => refSel.appendChild(el("option", { value: i }, `Line: ${r.label} (${r.value}%)`)));
      if (opts.ref >= (chart.references || []).length) opts.ref = -1;
      refSel.value = String(opts.ref);
    };

    const hint = "Hover or tap a bar to read it.";
    const show = (i) => {
      const r = i === "summary" ? chart.summary : opts.rows[Number(i)];
      if (!r) return;
      const T = total(r, chart.series);
      readout.innerHTML = `<strong>${r.label}</strong>: ` + chart.series.map((s) => {
        const v = r.values[s.key] || 0;
        return `${s.label} ${int(v)} (<strong>${pc((100 * v) / T)}</strong>)`;
      }).join(" · ") + ` <span class="hm-dim">· n = ${int(nOf(r, chart.series))}</span>`;
      svg.querySelectorAll(".bc-row.on").forEach((g) => g.classList.remove("on"));
      svg.querySelector(`.bc-row[data-i="${i}"]`)?.classList.add("on");
    };
    const target = (e) => e.target.closest && e.target.closest(".bc-row");
    svg.addEventListener("pointerover", (e) => { const g = target(e); if (g) show(g.dataset.i); });
    svg.addEventListener("click", (e) => { const g = target(e); if (g) show(g.dataset.i); });
    svg.addEventListener("focusin", (e) => { const g = target(e); if (g) show(g.dataset.i); });

    function render() {
      if (!chart) { readout.textContent = "No data."; return; }
      const rows = chart.rows.slice();
      if (opts.sort === "size") rows.sort((a, b) => total(b, chart.series) - total(a, chart.series));
      if (opts.sort === "az") rows.sort((a, b) => a.label.localeCompare(b.label));
      opts.rows = rows;
      title.textContent = chart.title || "";
      legend.innerHTML = "";
      chart.series.forEach((s, k) => {
        const item = el("span", { class: "bc-key" });
        item.appendChild(el("i", { class: "bc-sw bc-s" + (k + 1) }));
        item.appendChild(document.createTextNode(s.label));
        legend.appendChild(item);
      });
      refSel.disabled = opts.counts;
      svg.setAttribute("aria-label", `${chart.title}. Stacked bars, ${rows.length} rows, ${opts.counts ? "counts" : "shares"}. A table view follows.`);
      draw(svg, chart, opts, Math.max(280, Math.floor(wrap.clientWidth)));
      readout.textContent = hint;
      tableWrap.innerHTML = "";
      tableWrap.appendChild(tableOf(chart, rows));
    }
    if (chart) fillRefs();
    render();
    let w = wrap.clientWidth;
    if (window.ResizeObserver) new ResizeObserver(() => { if (wrap.clientWidth !== w) { w = wrap.clientWidth; render(); } }).observe(wrap);
  }

  const start = () => document.querySelectorAll("figure.barchart").forEach(init);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
