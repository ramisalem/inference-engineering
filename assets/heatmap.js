/* Inference Engineering course: interactive attention heat map.
 *
 * Declarative markup, upgraded on load:
 *   <script type="application/json" id="attn-data">[{ "id", "label", "tokens": [...], "m": [[row], ...] }, ...]</script>
 *   <figure class="heatmap" data-src="attn-data" data-views="id1,id2" data-view="id1" data-upload>
 *     <figcaption>…</figcaption>
 *   </figure>
 *
 *   data-src     id of the JSON script with the views (rows = query tokens, columns = key tokens)
 *   data-views   which views to offer in the picker (default: all); data-view = the first one shown
 *   data-upload  adds "Load my JSON": a file saved by labs/tools/attention_map.py --json,
 *                with layer and head pickers (needs no server; the file never leaves the browser)
 *
 * Hover or tap a cell to read its weight; the readout also shows the row's sum and its top key.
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
  const short = (t, n = 9) => (t.length <= n ? t : t.slice(0, n - 1) + "…");
  const fmt = (x) => x.toFixed(2);

  function draw(svg, view, opts) {
    const { tokens, m } = view;
    const n = tokens.length;
    const cell = 26, pad = 74, top = 74;
    const W = pad + n * cell + 4, H = top + n * cell + 4;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = "";
    const vmax = Math.max(...m.flat()) || 1;
    const shade = (v) => {
      const t = Math.min(1, v / vmax);
      return opts.boost ? Math.sqrt(t) : t;
    };
    tokens.forEach((t, i) => {
      const row = svgEl("text", { x: pad - 6, y: top + i * cell + cell / 2 + 4, "text-anchor": "end", "font-size": 11, class: "hm-label", "data-row": i });
      row.textContent = short(t);
      svg.appendChild(row);
      const cx = pad + i * cell + cell / 2, cy = top - 6;
      const col = svgEl("text", { x: cx, y: cy, "font-size": 11, transform: `rotate(-55 ${cx} ${cy})`, class: "hm-label", "data-col": i });
      col.textContent = short(t);
      svg.appendChild(col);
    });
    const g = svgEl("g");
    m.forEach((row, i) => row.forEach((v, j) => {
      const r = svgEl("rect", { x: pad + j * cell, y: top + i * cell, width: cell - 1.5, height: cell - 1.5, rx: 2, class: "hm-cell", "fill-opacity": Math.max(0.035, shade(v)).toFixed(3), "data-i": i, "data-j": j, tabindex: -1 });
      g.appendChild(r);
      if (opts.numbers && v >= 0.005) {
        const txt = svgEl("text", { x: pad + j * cell + cell / 2 - 0.75, y: top + i * cell + cell / 2 + 3.5, "text-anchor": "middle", "font-size": 8.5, class: shade(v) > 0.55 ? "hm-num hm-num-on" : "hm-num" });
        txt.textContent = v >= 0.995 ? "1" : v.toFixed(2).replace(/^0/, "");
        g.appendChild(txt);
      }
    }));
    svg.appendChild(g);
    svg.appendChild(Object.assign(svgEl("text", { x: 4, y: 12, "font-size": 9.5, class: "t-muted" }), { textContent: "query ↓  key →" }));
  }

  function init(fig) {
    let views = [];
    const src = fig.dataset.src && document.getElementById(fig.dataset.src);
    if (src) { try { views = JSON.parse(src.textContent); } catch (e) { console.error("heatmap: bad JSON in #" + fig.dataset.src, e); } }
    if (fig.dataset.views) {
      const want = fig.dataset.views.split(",").map((s) => s.trim());
      views = want.map((id) => views.find((v) => v.id === id)).filter(Boolean);
    }
    const opts = { boost: false, numbers: false };
    let current = views.find((v) => v.id === fig.dataset.view) || views[0];
    let upload = null; // { tokens, layers, model }

    const controls = el("div", { class: "hm-controls" });
    const picker = el("select", { "aria-label": "Which attention map" });
    const fillPicker = () => {
      picker.innerHTML = "";
      views.forEach((v) => picker.appendChild(el("option", { value: v.id }, v.label)));
      if (current) picker.value = current.id;
    };
    if (views.length > 1) { fillPicker(); controls.appendChild(picker); }
    picker.addEventListener("change", () => { current = views.find((v) => v.id === picker.value); render(); });

    const toggle = (label, key) => {
      const b = el("button", { type: "button", class: "hm-toggle", "aria-pressed": "false" }, label);
      b.addEventListener("click", () => { opts[key] = !opts[key]; b.setAttribute("aria-pressed", String(opts[key])); render(); });
      controls.appendChild(b);
    };
    toggle("Show numbers", "numbers");
    toggle("Boost faint cells", "boost");

    let layerSel, headSel;
    if (fig.hasAttribute("data-upload")) {
      const lab = el("label", { class: "hm-upload" }, "Load my JSON ");
      const file = el("input", { type: "file", accept: ".json,application/json" });
      lab.appendChild(file);
      controls.appendChild(lab);
      layerSel = el("select", { "aria-label": "Layer", hidden: "" });
      headSel = el("select", { "aria-label": "Head", hidden: "" });
      controls.appendChild(layerSel); controls.appendChild(headSel);
      const pickUploaded = () => {
        const L = Number(layerSel.value), Hh = headSel.value;
        const heads = upload.layers[L];
        const m = Hh === "mean"
          ? heads[0].map((row, i) => row.map((_, j) => heads.reduce((s, h) => s + h[i][j], 0) / heads.length))
          : heads[Number(Hh)];
        current = { id: "mine", label: `${upload.model} · layer ${L}, ${Hh === "mean" ? "mean of heads" : "head " + Hh}`, tokens: upload.tokens, m };
        render();
      };
      file.addEventListener("change", () => {
        const f = file.files[0];
        if (!f) return;
        f.text().then((txt) => {
          const d = JSON.parse(txt);
          if (!Array.isArray(d.tokens) || !Array.isArray(d.layers)) throw new Error("missing tokens/layers");
          upload = d;
          layerSel.innerHTML = ""; headSel.innerHTML = "";
          d.layers.forEach((_, i) => layerSel.appendChild(el("option", { value: i }, "layer " + i)));
          d.layers[0].forEach((_, i) => headSel.appendChild(el("option", { value: i }, "head " + i)));
          headSel.appendChild(el("option", { value: "mean" }, "mean of heads"));
          layerSel.hidden = false; headSel.hidden = false; picker.hidden = true;
          pickUploaded();
        }).catch((e) => { readout.textContent = "Couldn't read that file. Save it with attention_map.py --json. (" + e.message + ")"; });
      });
      layerSel.addEventListener("change", pickUploaded);
      headSel.addEventListener("change", pickUploaded);
    }

    const title = el("div", { class: "hm-title" });
    const svg = svgEl("svg", { role: "img", class: "hm-svg" });
    const readout = el("div", { class: "hm-readout", role: "status", "aria-live": "polite" }, "Hover or tap a cell.");
    const cap = fig.querySelector("figcaption");
    fig.insertBefore(controls, cap || null);
    fig.insertBefore(title, cap || null);
    fig.insertBefore(svg, cap || null);
    fig.insertBefore(readout, cap || null);

    const show = (i, j) => {
      const { tokens, m } = current;
      const row = m[i], sum = row.reduce((a, b) => a + b, 0);
      const top = row.indexOf(Math.max(...row));
      readout.innerHTML = `“<strong>${tokens[i]}</strong>” → “<strong>${tokens[j]}</strong>”: <strong>${fmt(m[i][j])}</strong>` +
        ` <span class="hm-dim">· row sum ${fmt(sum)} · this row looks hardest at “${tokens[top]}” (${fmt(row[top])})</span>`;
      svg.querySelectorAll(".hm-cell.hm-row").forEach((c) => c.classList.remove("hm-row"));
      svg.querySelectorAll(`.hm-cell[data-i="${i}"]`).forEach((c) => c.classList.add("hm-row"));
      svg.querySelectorAll(".hm-label.on").forEach((t) => t.classList.remove("on"));
      svg.querySelector(`[data-row="${i}"]`)?.classList.add("on");
      svg.querySelector(`[data-col="${j}"]`)?.classList.add("on");
    };
    svg.addEventListener("pointerover", (e) => { const c = e.target.closest(".hm-cell"); if (c) show(+c.dataset.i, +c.dataset.j); });
    svg.addEventListener("click", (e) => { const c = e.target.closest(".hm-cell"); if (c) show(+c.dataset.i, +c.dataset.j); });

    function render() {
      if (!current) { readout.textContent = "No data."; return; }
      title.textContent = current.label;
      svg.setAttribute("aria-label", `Attention heat map: ${current.label}. ${current.tokens.length} tokens.`);
      draw(svg, current, opts);
      readout.textContent = "Hover or tap a cell.";
    }
    render();
  }

  const start = () => document.querySelectorAll("figure.heatmap").forEach(init);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
