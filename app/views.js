// TRUEPRICE views: the deals board, one page per deal, and the method page.
import { deals, VERDICTS, discount, saving, money } from "./data.js";

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function checkedLabel(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC", timeZoneName: "short" });
}

export function verdictBadge(v, big = false) {
  return `<span class="badge v-${v}${big ? " badge-big" : ""}">${VERDICTS[v].label}</span>`;
}

export function dealCard(d) {
  const pct = discount(d);
  return `<article class="card v-edge-${d.verdict}">
    <div class="card-top">
      ${verdictBadge(d.verdict)}
      <span class="card-off">−${pct}%</span>
    </div>
    <h3 class="card-title"><a href="#/deal/${d.id}">${esc(d.title)}</a></h3>
    <p class="card-meta">${esc(d.store)} · ${esc(d.category)}</p>
    <p class="card-price"><strong>${money(d.price)}</strong> <s>${money(d.was)}</s> <span class="card-save">save ${money(saving(d))}</span></p>
    <p class="card-evidence">${esc(d.evidence)}</p>
    <div class="card-foot">
      <a class="btn-store" href="${d.url}" target="_blank" rel="noopener">See it at ${esc(d.store)} →</a>
      <a class="btn-detail" href="#/deal/${d.id}">Why this verdict?</a>
    </div>
    <p class="card-checked">Checked ${checkedLabel(d.checked)}</p>
  </article>`;
}

export function boardView(state) {
  const cats = [...new Set(deals.map((d) => d.category))].sort();
  const stores = [...new Set(deals.map((d) => d.store))].sort();
  const lows = deals.filter((d) => d.verdict === "low").length;
  const totalSave = deals.reduce((a, d) => a + saving(d), 0);
  const best = Math.max(...deals.map(discount));

  const filtered = deals.filter((d) => {
    if (state.q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(state.q.toLowerCase())) return false;
    if (state.cat !== "All" && d.category !== state.cat) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.disc === "30" && discount(d) < 30) return false;
    if (state.disc === "50" && discount(d) < 50) return false;
    if (state.disc === "under100" && d.price >= 100) return false;
    if (state.verdict !== "All" && d.verdict !== state.verdict) return false;
    return true;
  });
  const rank = { low: 0, real: 1, decent: 2, think: 3 };
  const sorted = [...filtered].sort((a, b) => {
    if (state.sort === "pct") return discount(b) - discount(a);
    if (state.sort === "save") return saving(b) - saving(a);
    if (state.sort === "price") return a.price - b.price;
    return rank[a.verdict] - rank[b.verdict] || discount(b) - discount(a);
  });

  const chip = (name, val, cur) => `<button class="chip${cur === val ? " chip-on" : ""}" data-cat="${esc(val)}">${esc(name)}</button>`;

  return `
  <section class="hero">
    <p class="hero-kicker">BLACK FRIDAY · FRI 27 NOV 2026 · CHECKED TODAY</p>
    <h1>Every deal here is <em>real</em> — and labelled if it isn't much of one.</h1>
    <p class="hero-lede">We read the stores' own Black Friday pages and the deal trackers that name their sources, checked ${deals.length} prices this morning, and threw out the inflated anchors. What survived is below — each with its store link, sale price, usual price, check time, and a verdict with the evidence behind it.</p>
    <div class="hero-stats">
      <div class="stat"><strong>${deals.length}</strong><span>deals checked today</span></div>
      <div class="stat"><strong>${lows}</strong><span>verified all-time lows</span></div>
      <div class="stat"><strong>${best}%</strong><span>deepest honest cut</span></div>
      <div class="stat"><strong>${money(Math.round(totalSave))}</strong><span>total savings on the board</span></div>
    </div>
  </section>

  <section class="controls" aria-label="Search and filters">
    <label class="searchbox">
      <span class="sr">Search deals</span>
      <input id="q" type="search" placeholder="Search headphones, TVs, laptops…" value="${esc(state.q)}" autocomplete="off">
    </label>
    <div class="row">
      <label>Store
        <select id="f-store">
          <option${state.store === "All" ? " selected" : ""}>All</option>
          ${stores.map((s) => `<option${state.store === s ? " selected" : ""}>${esc(s)}</option>`).join("")}
        </select>
      </label>
      <label>Discount
        <select id="f-disc">
          <option value="all"${state.disc === "all" ? " selected" : ""}>Any discount</option>
          <option value="30"${state.disc === "30" ? " selected" : ""}>30% off or more</option>
          <option value="50"${state.disc === "50" ? " selected" : ""}>50% off or more</option>
          <option value="under100"${state.disc === "under100" ? " selected" : ""}>Under $100</option>
        </select>
      </label>
      <label>Verdict
        <select id="f-verdict">
          <option value="All"${state.verdict === "All" ? " selected" : ""}>All verdicts</option>
          ${Object.entries(VERDICTS).map(([k, v]) => `<option value="${k}"${state.verdict === k ? " selected" : ""}>${v.label}</option>`).join("")}
        </select>
      </label>
      <label>Sort
        <select id="f-sort">
          <option value="verdict"${state.sort === "verdict" ? " selected" : ""}>Best verdict first</option>
          <option value="pct"${state.sort === "pct" ? " selected" : ""}>Biggest % off</option>
          <option value="save"${state.sort === "save" ? " selected" : ""}>Biggest $ saving</option>
          <option value="price"${state.sort === "price" ? " selected" : ""}>Lowest price</option>
        </select>
      </label>
    </div>
    <div class="chips" role="group" aria-label="Category">
      ${chip("All categories", "All", state.cat)}
      ${cats.map((c) => chip(c, c, state.cat)).join("")}
    </div>
  </section>

  <section class="board" aria-label="Deals">
    <p class="board-count" id="board-count">${sorted.length} of ${deals.length} deals</p>
    <div class="grid" id="grid">
      ${sorted.length ? sorted.map(dealCard).join("") : `<p class="empty">No deal matches that combination. Loosen a filter — the board itself is never empty.</p>`}
    </div>
  </section>

  <section class="strip">
    <h2>Not sure a “sale” is a sale?</h2>
    <p>Four of the deals above carry a THINK TWICE badge on purpose. <a href="#/method">Run the 10-second fake-deal test →</a></p>
  </section>`;
}

export function dealView(d) {
  const pct = discount(d);
  const others = deals.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  return `
  <section class="deal">
    <p class="crumb"><a href="#/">← All deals</a> · ${esc(d.category)} · ${esc(d.store)}</p>
    <div class="deal-head">
      <div>
        ${verdictBadge(d.verdict, true)}
        <h1>${esc(d.title)}</h1>
        <p class="deal-store">Sold by <strong>${esc(d.store)}</strong> · Category: ${esc(d.category)}</p>
      </div>
      <div class="deal-pricebox">
        <p class="deal-now">${money(d.price)}</p>
        <p class="deal-was">usual price <s>${money(d.was)}</s></p>
        <p class="deal-off">−${pct}% · you save ${money(saving(d))}</p>
        <a class="btn-store btn-big" href="${d.url}" target="_blank" rel="noopener">See it at ${esc(d.store)} →</a>
      </div>
    </div>

    <div class="deal-cols">
      <article class="panel">
        <h2>Why the verdict is ${VERDICTS[d.verdict].label}</h2>
        <p>${esc(d.evidence)}</p>
        <p class="panel-note">${VERDICTS[d.verdict].blurb}</p>
      </article>
      <article class="panel">
        <h2>How this price was checked</h2>
        <dl class="facts">
          <dt>Sale price</dt><dd>${money(d.price)}</dd>
          <dt>Usual price</dt><dd>${money(d.was)}</dd>
          <dt>Checked</dt><dd>${checkedLabel(d.checked)} (Black Friday, 27 Nov 2026)</dd>
          <dt>Read from</dt><dd>${esc(d.source)}</dd>
          <dt>Store link</dt><dd><a href="${d.url}" target="_blank" rel="noopener">${esc(d.store)} listing →</a></dd>
        </dl>
        <p class="panel-note">Prices were read this morning and can move or sell out during Black Friday. The store link is the live truth; this page is the checked snapshot.</p>
      </article>
    </div>

    ${others.length ? `<section class="more"><h2>More ${esc(d.category)} deals checked today</h2><div class="grid">${others.map(dealCard).join("")}</div></section>` : ""}
  </section>`;
}

export function methodView() {
  return `
  <section class="method">
    <p class="crumb"><a href="#/">← All deals</a></p>
    <h1>The 10-second fake-deal test</h1>
    <p class="hero-lede">Most Black Friday percentages are theatre. A 2025 Which? study that tracked 175 products for a full year found 83% were the same price or cheaper at some point outside Black Friday. Here is the test every verdict on this board was graded with — run it on any deal, anywhere.</p>
    <ol class="steps">
      <li><h2>Ignore the percentage. Read the final price.</h2><p>A “50% off” games console accessory can still cost more than it should. The only number that leaves your account is the sale price.</p></li>
      <li><h2>Ask what the anchor really is.</h2><p>“Was”, “list” and “comparable value” are three different things. A comparable value — like the $1,999.99 beside the LG OLED on our board — is not a price anyone necessarily paid. We flag those THINK TWICE.</p></li>
      <li><h2>Compare the same product across stores today.</h2><p>Beats Solo 4 were $129.99 at Best Buy and $79.99 at Target on the same morning. The second store's price is often the real deal.</p></li>
      <li><h2>Check it against its own recent past.</h2><p>The Ryzen 7 9800X3D earned ALL-TIME LOW not from its list price but because $400 sits $44 below its own 90-day average. A deal that beats the product's own history is a deal; one that only beats a list price may not be.</p></li>
      <li><h2>Notice the routine sales in costume.</h2><p>Kindle, Pixel and small appliances repeat the same sale price every event. Genuine, but never urgent — buy them when you need them, not because a countdown says so.</p></li>
    </ol>
    <div class="strip">
      <h2>Our four verdicts</h2>
      ${Object.entries(VERDICTS).map(([k, v]) => `<p>${verdictBadge(k)} &nbsp;${v.blurb}</p>`).join("")}
      <p><a href="#/">Back to the board →</a></p>
    </div>
  </section>`;
}
