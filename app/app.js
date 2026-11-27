// Deal Autopsy — the finder itself. Renders the stats, the compare table and
// the deal cards from deals.js, and wires up search plus the category, store,
// discount, verdict and sort filters. Everything runs from local files only:
// no fetch, no network, no cookies, no service worker.

import { deals, COMPARE_GROUPS } from "./deals.js";
import { verdictRank, verdictClass, VERDICT_MEANING } from "./verdicts.js";

const $ = (id) => document.getElementById(id);
const usd = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const checkedLabel = (d) =>
  new Date(d.checked).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" }) + " UTC";
const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const searchEl = $("search");
const categoryEl = $("category");
const storeEl = $("store");
const discountEl = $("discount");
const verdictEl = $("verdict");
const sortEl = $("sort");
const dealsEl = $("deals");
const countEl = $("count");
const modal = $("modal");
const modalBody = $("modal-body");

function fillSelect(el, values) {
  for (const v of values) {
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = v;
    el.appendChild(opt);
  }
}

fillSelect(categoryEl, [...new Set(deals.map((d) => d.category))].sort());
fillSelect(storeEl, [...new Set(deals.map((d) => d.store))].sort());

function renderStats() {
  const trueLows = deals.filter((d) => d.verdict === "TRUE LOW").length;
  const totalSaved = deals.reduce((sum, d) => sum + saved(d), 0);
  const best = [...deals].sort((a, b) => pctOff(b) - pctOff(a))[0];
  $("stats").innerHTML = `
    <div class="stat"><b>${deals.length}</b><span>deals checked today</span></div>
    <div class="stat hot"><b>${trueLows}</b><span>true lows</span></div>
    <div class="stat"><b>${usd(totalSaved)}</b><span>total savings on this board</span></div>
    <div class="stat"><b>${pctOff(best)}% off</b><span>deepest cut: ${escape(best.title)}</span></div>`;
}

function renderCompare() {
  const rows = COMPARE_GROUPS.map((group) => {
    const items = group.ids.map((id) => deals.find((d) => d.id === id)).filter(Boolean);
    const cheapest = Math.min(...items.map((d) => d.price));
    const body = items
      .map(
        (d) => `<tr class="${d.price === cheapest ? "winner" : ""}">
          <td>${escape(d.store)}${d.price === cheapest ? " ★ cheapest" : ""}</td>
          <td>${usd(d.price)}</td>
          <td>${usd(d.was)}</td>
          <td>${pctOff(d)}% off</td>
          <td><a href="${escape(d.url)}" target="_blank" rel="noopener">Shop at ${escape(d.store)}</a></td>
        </tr>`,
      )
      .join("");
    return `<h3>${escape(group.name)}</h3>
      <p class="note">${escape(group.note)}</p>
      <table>
        <thead><tr><th>Store</th><th>Sale price</th><th>Usual</th><th>Off</th><th>Link</th></tr></thead>
        <tbody>${body}</tbody>
      </table>`;
  }).join("");
  $("compare").innerHTML = `<h2>Same product, two stores — the cross-check</h2>
    <p>Three products sold at two stores each. The cheapest row wins; ties are called out.</p>${rows}`;
}

function cardHtml(d) {
  return `<article class="card" data-id="${escape(d.id)}" tabindex="0" role="button" aria-label="Autopsy: ${escape(d.title)}">
    <div class="row"><span class="meta">${escape(d.store)} &middot; ${escape(d.category)}</span>
    <span class="badge ${verdictClass(d)}">${escape(d.verdict)}</span></div>
    <h3>${escape(d.title)}</h3>
    <p class="price-line"><span class="price">${usd(d.price)}</span>
    <span class="was">${usd(d.was)}</span>
    <span class="off">${pctOff(d)}% off</span>
    <span class="save">Save ${usd(saved(d))}</span></p>
    <p class="evidence">${escape(d.evidence)}</p>
    <p class="checked">Price checked ${checkedLabel(d)}</p>
    <p class="source">Source: ${escape(d.source)}</p>
    <a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">Shop at ${escape(d.store)} &rarr;</a>
  </article>`;
}

function currentFilters() {
  return {
    q: searchEl.value.trim().toLowerCase(),
    category: categoryEl.value,
    store: storeEl.value,
    minPct: Number(discountEl.value),
    verdict: verdictEl.value,
    sort: sortEl.value,
  };
}

function filteredDeals() {
  const f = currentFilters();
  const shown = deals.filter(
    (d) =>
      (f.q === "" || `${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().includes(f.q)) &&
      (f.category === "" || d.category === f.category) &&
      (f.store === "" || d.store === f.store) &&
      pctOff(d) >= f.minPct &&
      (f.verdict === "" || d.verdict === f.verdict),
  );
  const sorters = {
    verdict: (a, b) => verdictRank(a) - verdictRank(b) || pctOff(b) - pctOff(a),
    pct: (a, b) => pctOff(b) - pctOff(a),
    saved: (a, b) => saved(b) - saved(a),
    price: (a, b) => a.price - b.price,
  };
  return shown.sort(sorters[f.sort] || sorters.verdict);
}

function renderDeals() {
  const shown = filteredDeals();
  countEl.textContent =
    shown.length === deals.length
      ? `Showing all ${deals.length} deals — sorted best verdict first. Click any card for the full autopsy.`
      : `Showing ${shown.length} of ${deals.length} deals.`;
  dealsEl.innerHTML =
    shown.length === 0
      ? `<p class="empty">No deal matches those filters. Loosen the discount or clear the search.</p>`
      : shown.map(cardHtml).join("");
  window.__shotReady = true;
}

function openAutopsy(id) {
  const d = deals.find((x) => x.id === id);
  if (!d) return;
  const siblings = d.group
    ? deals.filter((x) => x.group === d.group && x.id !== d.id)
    : [];
  modalBody.innerHTML = `
    <h2 id="modal-title">${escape(d.title)}</h2>
    <p><span class="badge ${verdictClass(d)}">${escape(d.verdict)}</span></p>
    <p>${escape(VERDICT_MEANING[d.verdict] || "")}</p>
    <dl>
      <dt>Store</dt><dd>${escape(d.store)}</dd>
      <dt>Category</dt><dd>${escape(d.category)}</dd>
      <dt>Sale price</dt><dd>${usd(d.price)}</dd>
      <dt>Usual price</dt><dd>${usd(d.was)}</dd>
      <dt>Discount</dt><dd>${pctOff(d)}% off — you save ${usd(saved(d))}</dd>
      <dt>Checked</dt><dd>${checkedLabel(d)}</dd>
      <dt>Source</dt><dd>${escape(d.source)}</dd>
    </dl>
    <h3>The evidence</h3>
    <p>${escape(d.evidence)}</p>
    ${siblings.length ? `<h3>Same product elsewhere</h3><p>${siblings.map((s) => `${escape(s.store)}: ${usd(s.price)} (${pctOff(s)}% off)`).join(" &middot; ")}</p>` : ""}
    <p><a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">Shop at ${escape(d.store)} &rarr;</a></p>
    <p class="source">Confirm the price at checkout — Black Friday prices move during the day.</p>`;
  modal.hidden = false;
}

function closeAutopsy() {
  modal.hidden = true;
}

dealsEl.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (link) return;
  const card = event.target.closest(".card");
  if (card) openAutopsy(card.dataset.id);
});

dealsEl.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  const card = event.target.closest(".card");
  if (card) openAutopsy(card.dataset.id);
});

$("modal-close").addEventListener("click", closeAutopsy);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeAutopsy();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeAutopsy();
});

for (const el of [searchEl, categoryEl, storeEl, discountEl, verdictEl, sortEl]) {
  el.addEventListener("input", renderDeals);
  el.addEventListener("change", renderDeals);
}

// Deep links: ?q=airpods, ?verdict=TRUE%20LOW, ?category=TVs, ?sort=pct,
// ?deal=<id> opens that deal's autopsy on load. Plain links into the board.
const params = new URLSearchParams(location.search);
if (params.get("q")) searchEl.value = params.get("q");
if (params.get("category")) categoryEl.value = params.get("category");
if (params.get("store")) storeEl.value = params.get("store");
if (params.get("verdict")) verdictEl.value = params.get("verdict");
if (params.get("sort")) sortEl.value = params.get("sort");

renderStats();
renderCompare();
renderDeals();
if (params.get("deal")) openAutopsy(params.get("deal"));
