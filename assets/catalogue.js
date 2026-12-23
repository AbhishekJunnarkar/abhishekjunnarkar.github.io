// Search, sort and shelf filter for /catalogue/. The page works without it.
(() => {
  const $ = (id) => document.getElementById(id);
  const shelves = [...document.querySelectorAll(".ct-shelf")];
  const chips = [...document.querySelectorAll(".ct-chips button")];
  const items = [...document.querySelectorAll(".ct-item")];
  let shelf = "";

  const compare = {
    n: (a, b) => a.n - b.n,
    title: (a, b) => a.title.localeCompare(b.title),
    date: (a, b) => b.date.localeCompare(a.date) || a.n - b.n,
    mins: (a, b) => a.mins - b.mins || a.n - b.n,
  };

  function filter() {
    const words = $("ct-q").value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const s of shelves) {
      let n = 0;
      for (const it of s.querySelectorAll(".ct-item")) {
        const ok = words.every((w) => it.dataset.text.includes(w));
        it.hidden = !ok;
        if (ok) n++;
      }
      s.hidden = !n || (shelf && s.dataset.shelf !== shelf);
      if (!s.hidden) shown += n;
    }
    $("ct-none").hidden = shown > 0;
    $("ct-count").textContent = `${shown} of ${items.length} shown`;
  }

  function sort() {
    const by = compare[$("ct-sort").value];
    for (const s of shelves) {
      const list = s.querySelector(".ct-cards, .ct-rows");
      list.append(...[...list.children].sort((a, b) => by(a.dataset, b.dataset)));
    }
  }

  function pick(id) {
    shelf = id;
    for (const c of chips) c.setAttribute("aria-pressed", String(c.dataset.shelf === id));
    filter();
  }

  function reset() {
    $("ct-q").value = "";
    pick("");
  }

  $("ct-bar").hidden = false;
  $("ct-q").addEventListener("input", filter);
  $("ct-sort").addEventListener("change", sort);
  $("ct-reset").addEventListener("click", reset);
  for (const c of chips) c.addEventListener("click", () => pick(c.dataset.shelf));
  // A spine jumps to its entry, so make sure no filter is hiding it.
  document.querySelector(".ct-spines").addEventListener("click", (e) => {
    if (e.target.closest(".ct-spine")) reset();
  });
  if ($("ct-q").value) filter();
  if ($("ct-sort").value !== "n") sort();
})();
