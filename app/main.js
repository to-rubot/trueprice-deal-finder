// TRUEPRICE router and board controls. Hash routes:
//   #/            the deals board (search + filters live here)
//   #/deal/<id>   one deal, its evidence and check record
//   #/method      the fake-deal test
import { deals } from "./data.js";
import { boardView, dealView, methodView } from "./views.js";

const app = document.getElementById("app");
const state = { q: "", cat: "All", store: "All", disc: "all", verdict: "All", sort: "verdict" };

function render() {
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/(.+)$/);
  if (hash === "#/method") {
    app.innerHTML = methodView();
  } else if (dealMatch) {
    const d = deals.find((x) => x.id === decodeURIComponent(dealMatch[1]));
    app.innerHTML = d ? dealView(d) : boardView(state);
  } else {
    app.innerHTML = boardView(state);
    wireControls();
  }
  app.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function rerenderBoard() {
  app.innerHTML = boardView(state);
  wireControls();
  const q = document.getElementById("q");
  if (q && document.activeElement !== q) q.value = state.q;
}

function wireControls() {
  const q = document.getElementById("q");
  if (q) {
    q.addEventListener("input", () => {
      state.q = q.value;
      const grid = document.getElementById("grid");
      const count = document.getElementById("board-count");
      // Re-render only the grid so typing never loses focus.
      const keep = state.q;
      app.innerHTML = boardView(state);
      wireControls();
      const q2 = document.getElementById("q");
      q2.focus();
      q2.setSelectionRange(keep.length, keep.length);
      void grid; void count;
    });
  }
  const store = document.getElementById("f-store");
  if (store) store.addEventListener("change", () => { state.store = store.value; rerenderBoard(); });
  const disc = document.getElementById("f-disc");
  if (disc) disc.addEventListener("change", () => { state.disc = disc.value; rerenderBoard(); });
  const verdict = document.getElementById("f-verdict");
  if (verdict) verdict.addEventListener("change", () => { state.verdict = verdict.value; rerenderBoard(); });
  const sort = document.getElementById("f-sort");
  if (sort) sort.addEventListener("change", () => { state.sort = sort.value; rerenderBoard(); });
  document.querySelectorAll("[data-cat]").forEach((b) =>
    b.addEventListener("click", () => { state.cat = b.dataset.cat; rerenderBoard(); })
  );
}

window.addEventListener("hashchange", render);
render();
