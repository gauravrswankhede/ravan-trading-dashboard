(function () {
  "use strict";
  const C = window.DASH_CONFIG;
  const $ = (id) => document.getElementById(id);
  const TF_LABEL = { 5: "5m", 15: "15m", 30: "30m", 60: "1h" };
  const tfLabel = (m) => TF_LABEL[m] || m + "m";
  const EXITS = {
    PLAN: "Old plan: 0.25% / 0.40%, stop 0.40%",
    WIDE_STOP: "Old targets, stop 1.0%",
    RUNNER: "Let it run: trail 1% after +1.5%",
    REVERSE: "Wait for the reverse signal"
  };
  const GROUPS = { AA: "New rules: AA 1h", UT: "New rules: UT Bot 1h", OLD: "Old rules (to 29 Dec)" };
  const SHORT = { AA: "AA 1h", UT: "UT Bot 1h", OLD: "Old rules" };
  const groupOf = (t) => t.p.st ? (t.version === "UT" ? "UT" : "AA") : "OLD";
  const state = { trades: [], lab: [], acct: {}, decisions: [], prices: {}, shown: 50 };
  let eqChart;
  const gridColor = "rgba(142,152,189,.12)", tickColor = "#8e98bd";

  // ---------- helpers ----------
  const csvUrl = (gid) => "https://docs.google.com/spreadsheets/d/e/" + C.publishedId + "/pub?single=true&output=csv&gid=" + gid + "&t=" + Date.now();
  function parseCSV(text) {
    const rows = []; let row = [], f = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
        else f += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(f); f = ""; }
      else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; }
      else if (c !== "\r") f += c;
    }
    if (f !== "" || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  const num = (s) => { if (s == null || s === "" || s === "-") return null; const n = parseFloat(String(s).replace(/[$,%\s]/g, "")); return isNaN(n) ? null : n; };
  const money = (n, sign = true) => n == null ? "–" : (n < 0 ? "−$" : (sign && n > 0 ? "+$" : "$")) + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money0 = (n) => n == null ? "–" : (n < 0 ? "−$" : n > 0 ? "+$" : "$") + Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 0 });
  const pct = (n) => n == null ? "–" : (n * 100).toFixed(1) + "%";
  const cls = (n) => n > 0 ? "pos" : n < 0 ? "neg" : "";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  function parseTime(s) {
    if (!s) return null;
    let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?/);
    if (m) return new Date(+m[3], +m[1] - 1, +m[2], +m[4], +m[5], +(m[6] || 0));
    m = s.match(/^(\d{1,2})-(\w{3})-(\d{4})\s+(\d{1,2}):(\d{2})/);
    if (m) return new Date(+m[3], MON[m[2]], +m[1], +m[4], +m[5]);
    const d = new Date(s); return isNaN(d) ? null : d;
  }
  const fmtTime = (d) => d ? d.toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }) : "–";
  const coinOf = (sym) => String(sym).replace(/^.*:/, "").replace(/USDT$|USD$/, "");

  async function fetchCSV(gid) {
    const r = await fetch(csvUrl(gid), { cache: "no-store" });
    if (!r.ok) throw new Error("Sheet tab " + gid + " returned " + r.status);
    return parseCSV(await r.text());
  }

  // ---------- load ----------
  async function load() {
    $("updated").textContent = "Updating…";
    try {
      const [tr, lab, acc, dec] = await Promise.all([C.tradesGid, C.labGid, C.accountGid, C.decisionsGid].map(fetchCSV));
      state.trades = tr.slice(1).filter((r) => r[0] && r[2]).map(trade);
      state.lab = lab.slice(1).filter((r) => r[0] && r[2]).map(trade);
      state.acct = Object.fromEntries(acc.slice(1).filter((r) => r[0]).map((r) => [r[0], r[1]]));
      state.decisions = dec.slice(1).filter((r) => r[0]);
      await loadPrices();
      render();
      $("error").hidden = true;
      $("updated").textContent = "Updated " + new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      $("error").hidden = false;
      $("error").textContent = "Could not load the sheet: " + e.message;
      $("updated").textContent = "Update failed";
    }
  }
  function trade(r) {
    let p = {}; try { p = JSON.parse(r[22] || "{}"); } catch (e) { /* settings optional */ }
    return { id: r[0], side: r[1], symbol: r[2], coin: coinOf(r[2]), tf: num(r[3]), entryTime: parseTime(r[4]), entry: num(r[5]),
      exitTime: parseTime(r[6]), exit: num(r[7]), move: num(r[8]), pnl: num(r[9]), status: r[11],
      margin: num(r[12]), notional: num(r[13]), half: !!r[14], stop: num(r[15]), stage: r[17], reason: r[18], raw: r[19], p, version: r[23] };
  }
  async function loadPrices() {
    const syms = [...new Set(state.trades.filter((t) => t.status === "open").map((t) => t.coin + "USDT"))];
    if (!syms.length) return;
    try {
      const j = await (await fetch(C.livePriceUrl + "?symbols=" + encodeURIComponent(JSON.stringify(syms)))).json();
      (Array.isArray(j) ? j : []).forEach((p) => (state.prices[p.symbol] = parseFloat(p.price)));
    } catch (e) { /* prices optional */ }
  }
  function unreal(t) {
    const price = state.prices[t.coin + "USDT"];
    if (price == null || !t.entry) return null;
    const mv = (t.side === "LONG" ? 1 : -1) * (price - t.entry) / t.entry * 100;
    const f = t.half ? (t.p.frac || 0) / 100 : 0, all = f * (t.p.tp1 || 0) + (1 - f) * mv;
    return { price, move: mv, pnl: t.notional * (all - C.feePct) / 100 };
  }

  // ---------- numbers ----------
  const closedOf = (l) => l.filter((t) => t.status === "closed" && t.pnl != null);
  function stats(list) {
    const c = closedOf(list), sum = (l) => l.reduce((a, t) => a + t.pnl, 0);
    const w = c.filter((t) => t.pnl > 0), l = c.filter((t) => t.pnl <= 0), gl = -sum(l);
    return { n: c.length, wins: w.length, pnl: sum(c), wr: c.length ? w.length / c.length : null, pf: gl > 0 ? sum(w) / gl : null,
      per: c.length ? c.reduce((a, t) => a + t.pnl / t.notional * 100, 0) / c.length : null,
      avgW: w.length ? sum(w) / w.length : null, avgL: l.length ? sum(l) / l.length : null };
  }
  const p2 = (n) => n == null ? "–" : (n < 0 ? "−" : n > 0 ? "+" : "") + Math.abs(n).toFixed(2) + "%";
  const td = (v, c) => `<td class="num ${c || ""}">${v}</td>`;

  // ---------- render ----------
  function render() {
    const ac = state.acct, s = stats(state.trades), open = state.trades.filter((t) => t.status === "open");
    const ur = open.map(unreal).filter(Boolean).reduce((a, u) => a + u.pnl, 0);
    const value = C.start + s.pnl + ur, ret = (value / C.start - 1) * 100, max = ac["Max open trades"] || 10;
    const peak = Math.max(num(ac["Peak value"]) || C.start, C.start), brake = peak * (1 - (num(ac["Safety brake %"]) || 10) / 100);
    $("note").textContent = "Test started " + fmtTime(parseTime(C.startedAt)) + " IST. " + (ac.Status === "ACTIVE" ? "Taking new trades." : "PAUSED by the safety brake: no new trades.") +
      " Rules changed " + fmtTime(parseTime(C.rulesChangedAt)) + " IST. Targets and stops checked " + fmtTime(parseTime(ac["Last run"])) + ".";
    $("rules").textContent = C.rules;
    $("kpis").innerHTML = [
      ["Account value", money(value, false), "", p2(ret) + " on " + money0(C.start).replace("+", "")],
      ["Closed P&L after fees", money(s.pnl), cls(s.pnl), s.n + " closed trades"],
      ["Win rate", pct(s.wr), "", s.wins + " wins · " + (s.n - s.wins) + " losses"],
      ["Profit factor", s.pf == null ? "–" : s.pf.toFixed(2), s.pf == null ? "" : s.pf >= 1 ? "pos" : "neg", "Avg win " + money(s.avgW) + " · avg loss " + money(s.avgL)],
      ["Open trades", open.length + " of " + max, "", "Unrealised " + money(ur)],
      ["Safety brake", money(brake, false), ac.Status === "ACTIVE" ? "" : "neg", "New trades pause at this value"]
    ].map(([l, v, c, x]) => `<div class="kpi"><div class="l">${l}</div><div class="v ${c}">${v}</div><div class="s">${x}</div></div>`).join("");
    renderEquity(); renderLab(); renderTf(); renderHeat(); renderOpen(open); renderFilters(); renderTrades(); renderDecisions();
  }

  function renderEquity() {
    const c = closedOf(state.trades).sort((a, b) => a.exitTime - b.exitTime);
    let run = C.start; const data = [run], labels = ["Start"];
    c.forEach((t) => { run += t.pnl; data.push(+run.toFixed(2)); labels.push(fmtTime(t.exitTime)); });
    const col = run >= C.start ? "#22c55e" : "#f43f5e";
    if (eqChart) eqChart.destroy();
    eqChart = new Chart($("equity"), {
      type: "line",
      data: { labels, datasets: [{ data, borderColor: col, backgroundColor: col + "22", fill: true, pointRadius: data.length < 2 ? 3 : 0, borderWidth: 2 }] },
      options: { responsive: true, maintainAspectRatio: false, animation: false, interaction: { mode: "index", intersect: false },
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (x) => "Balance " + money(x.parsed.y, false) } } },
        scales: { x: { ticks: { color: tickColor, maxTicksLimit: 5 }, grid: { color: gridColor } },
          y: { ticks: { color: tickColor, callback: (v) => "$" + Number(v).toLocaleString("en-US") }, grid: { color: gridColor } } } }
    });
  }

  function renderLab() {
    const by = {}, keys = Object.keys(EXITS), sets = Object.fromEntries(keys.map((k) => [k, []]));
    state.lab.forEach((t) => { (by[t.raw] = by[t.raw] || {})[t.version] = t; });
    const groups = Object.values(by), done = groups.filter((g) => keys.every((k) => g[k] && g[k].status === "closed" && g[k].pnl != null));
    done.forEach((g) => keys.forEach((k) => sets[k].push(g[k])));
    $("lab").innerHTML = "<tr><th>Exit</th><th class='num'>Win rate</th><th class='num'>P&amp;L</th><th class='num'>Avg / trade</th><th class='num'>Backtest avg</th></tr>" +
      keys.map((k) => { const s = stats(sets[k]); return `<tr><td>${EXITS[k]}</td>${td(pct(s.wr))}${td(s.n ? money(s.pnl) : "–", cls(s.pnl))}${td(p2(s.per), cls(s.per))}${td(p2(C.backtest[k]), cls(C.backtest[k]))}</tr>`; }).join("");
    $("lab-note").textContent = done.length + " of " + groups.length + " signals have finished under all four exits; only those are compared. Averages are % of the position, after fees.";
  }

  function renderTf() {
    $("bytf").innerHTML = "<tr><th>Rules and signal</th><th class='num'>Closed</th><th class='num'>Open</th><th class='num'>Win rate</th><th class='num'>Profit factor</th><th class='num'>Avg / trade</th><th class='num'>P&amp;L</th></tr>" +
      Object.keys(GROUPS).map((g) => { const l = state.trades.filter((t) => groupOf(t) === g), s = stats(l);
        return `<tr><td>${GROUPS[g]}</td>${td(s.n)}${td(l.length - s.n)}${td(pct(s.wr))}${td(s.pf == null ? "–" : s.pf.toFixed(2))}${td(p2(s.per), cls(s.per))}${td(s.n ? money(s.pnl) : "–", cls(s.pnl))}</tr>`; }).join("");
  }

  function renderHeat() {
    $("heat").innerHTML = "<tr><th></th>" + Object.values(SHORT).map((t) => `<th>${t}</th>`).join("") + "</tr>" + C.coins.map((coin) =>
      `<tr><th class="coin">${coin}</th>` + Object.keys(GROUPS).map((g) => {
        const l = state.trades.filter((t) => t.coin === coin && groupOf(t) === g), s = stats(l), op = l.length - s.n;
        const c = !s.n ? "c-new" : s.pnl >= 0 ? "c-pos" : "c-neg";
        return `<td class="${c}" data-coin="${coin}" data-tf="${g}">${s.n ? money0(s.pnl) : op ? "open" : "–"}<span class="sub">${s.n ? s.n + " · " + Math.round(s.wr * 100) + "%" : op ? op + " open" : g === "OLD" ? "no trades" : "waiting"}</span></td>`;
      }).join("") + "</tr>").join("");
  }

  const chart = (t) => `<td>${esc(t.coin)} ${tfLabel(t.tf)} ${t.version === "UT" ? "UT Bot" : "AA"}</td><td><span class="tag ${t.side === "LONG" ? "long" : "short"}">${esc(t.side)}</span></td>`;
  const px = (n) => n == null ? "–" : +n.toPrecision(7);
  function renderOpen(open) {
    $("open-note").textContent = "Margin in use " + money(num(state.acct["Margin in use"]) || 0, false) + " · latest Binance price";
    open.sort((a, b) => b.entryTime - a.entryTime);
    $("open").innerHTML = open.length ? "<tr><th>Chart</th><th>Side</th><th>Opened</th><th class='num'>Position</th><th class='num'>Entry</th><th class='num'>Now</th><th class='num'>Stop</th><th>Stage</th><th class='num'>Move</th><th class='num'>Unrealised</th></tr>" +
      open.map((t) => { const u = unreal(t); return `<tr>${chart(t)}<td>${fmtTime(t.entryTime)}</td>${td(money(t.notional, false))}${td(px(t.entry))}${td(u ? px(u.price) : "–")}${td(px(t.stop))}<td><span class="tag ${t.half || /moved/.test(t.stage) ? "lock" : "paused"}">${esc(t.stage)}</span></td>${td(u ? p2(u.move) : "–", u ? cls(u.move) : "")}${td(u ? money(u.pnl) : "–", u ? cls(u.pnl) : "")}</tr>`; }).join("")
      : `<tr><td class="empty">No open trades right now</td></tr>`;
  }

  function renderFilters() {
    const keep = (id, first, opts) => { const v = $(id).value; $(id).innerHTML = `<option value="">${first}</option>` + opts.map(([a, b]) => `<option value="${esc(a)}">${esc(b)}</option>`).join(""); if (opts.some((o) => String(o[0]) === v)) $(id).value = v; };
    keep("f-coin", "All coins", C.coins.map((c) => [c, c]));
    keep("f-tf", "All rules", Object.entries(GROUPS));
    keep("f-why", "All reasons", [...new Set(closedOf(state.trades).map((t) => t.reason))].sort().map((r) => [r, r]));
  }
  function renderTrades() {
    const fc = $("f-coin").value, ft = $("f-tf").value, fw = $("f-why").value;
    const list = closedOf(state.trades).filter((t) => (!fc || t.coin === fc) && (!ft || groupOf(t) === ft) && (!fw || t.reason === fw)).sort((a, b) => b.exitTime - a.exitTime);
    const s = stats(list);
    $("trades-sum").innerHTML = `${s.n} trades · win rate ${pct(s.wr)} · P&amp;L after fees <b class="${cls(s.pnl)}">${money(s.pnl)}</b>`;
    $("trades").innerHTML = list.length ? "<tr><th>Chart</th><th>Side</th><th>Entry</th><th>Exit</th><th class='num'>Entry price</th><th class='num'>Average exit</th><th>Why it closed</th><th class='num'>Move</th><th class='num'>P&amp;L</th></tr>" +
      list.slice(0, state.shown).map((t) => `<tr>${chart(t)}<td>${fmtTime(t.entryTime)}</td><td>${fmtTime(t.exitTime)}</td>${td(px(t.entry))}${td(px(t.exit))}<td>${esc(t.reason)}</td>${td(p2(t.move), cls(t.move))}${td(money(t.pnl), cls(t.pnl))}</tr>`).join("")
      : `<tr><td class="empty">No closed trades yet</td></tr>`;
    $("more").hidden = list.length <= state.shown;
  }
  function renderDecisions() {
    const d = state.decisions.slice().reverse();
    $("decisions").innerHTML = d.map((r) => `<li><div class="d-h"><span class="muted small">${esc(r[0])}</span>
      <span class="d-a">${esc(r[1])}</span><span class="d-w">${esc(r[2])}${r[3] || r[4] ? " · " + esc(r[3]) + " → " + esc(r[4]) : ""}</span></div>
      <div class="d-e">${esc(r[5])}</div></li>`).join("");
  }

  // ---------- events ----------
  $("refresh").addEventListener("click", load);
  ["f-coin", "f-tf", "f-why"].forEach((id) => $(id).addEventListener("change", () => { state.shown = 50; renderTrades(); }));
  $("more").addEventListener("click", () => { state.shown += 100; renderTrades(); });
  $("heat").addEventListener("click", (e) => {
    const c = e.target.closest("td[data-coin]"); if (!c) return;
    $("f-coin").value = c.dataset.coin; $("f-tf").value = c.dataset.tf; $("f-why").value = ""; state.shown = 50; renderTrades();
    $("trades").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("title").textContent = C.title; document.title = C.title; $("subtitle").textContent = C.subtitle;
  if (window.Chart) { Chart.defaults.font.family = "Inter, system-ui, sans-serif"; Chart.defaults.color = tickColor; }
  load();
  setInterval(load, (C.refreshSeconds || 60) * 1000);
})();
