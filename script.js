// simple scroll animation placeholder


document.querySelectorAll(".toggle-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const content = btn.nextElementSibling;
    const isOpen = content.style.display === "block";

    content.style.display = isOpen ? "none" : "block";
    btn.textContent = isOpen ? "View Details" : "Hide Details";
  });
});

// Latest stories, built by Jekyll into /stories/latest.json
function renderArticles(items) {
  const container = document.getElementById("articles");
  if (!container) return;
  container.innerHTML = "";
  // Stories already teased in the hero panel are left out, so nothing shows twice
  const teased = new Set(Array.from(document.querySelectorAll(".hk"), a => a.pathname));
  items.filter(item => !teased.has(item.url)).slice(0, 6).forEach(item => {
    const a = document.createElement("a");
    a.className = "article-card";
    a.href = item.url;
    a.style.textDecoration = "none";

    const kicker = document.createElement("div");
    kicker.className = "card-tag";
    kicker.textContent = item.series;

    const title = document.createElement("div");
    title.className = "article-title";
    title.textContent = item.title;

    const sub = document.createElement("div");
    sub.className = "article-sub";
    sub.textContent = item.subtitle;

    const meta = document.createElement("div");
    meta.className = "article-link";
    meta.textContent = item.date + " · " + item.minutes + " min read →";

    a.append(kicker, title, sub, meta);
    container.appendChild(a);
  });
}

fetch("stories/latest.json")
  .then(res => res.json())
  .then(renderArticles)
  .catch(() => {});

// Moments reel: buttons, counter and arrow keys for the swipeable film strip
(function () {
  const reel = document.querySelector(".reel");
  if (!reel) return;
  const frames = Array.from(reel.querySelectorAll(".frame"));
  const now = document.getElementById("reel-now");
  const total = document.getElementById("reel-total");
  const prev = document.querySelector('.reel-btn[data-dir="-1"]');
  const next = document.querySelector('.reel-btn[data-dir="1"]');
  if (total) total.textContent = frames.length;
  let current = 0;

  let lock = null;

  function show(i) {
    current = i;
    if (now) now.textContent = i + 1;
    if (prev) prev.disabled = i === 0;
    if (next) next.disabled = i === frames.length - 1;
  }

  function update() {
    if (lock) return;
    const pad = parseFloat(getComputedStyle(reel).scrollPaddingLeft) || 0;
    const atEnd = reel.scrollLeft + reel.clientWidth >= reel.scrollWidth - 4;
    let best = 0, dist = Infinity;
    frames.forEach((f, i) => {
      const d = Math.abs(f.offsetLeft - pad - reel.scrollLeft);
      if (d < dist) { dist = d; best = i; }
    });
    if (atEnd && best < frames.length - 1) {
      // Last frames can't snap to the start edge; count the end as the last frame.
      best = frames.length - 1;
    }
    show(best);
  }

  function go(i) {
    i = Math.max(0, Math.min(frames.length - 1, i));
    const f = frames[i];
    show(i);
    clearTimeout(lock);
    lock = setTimeout(() => { lock = null; }, 700);
    const pad = parseFloat(getComputedStyle(reel).scrollPaddingLeft) || 0;
    reel.scrollTo({ left: f.offsetLeft - pad, behavior: "smooth" });
  }

  let ticking = false;
  reel.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { update(); ticking = false; });
  }, { passive: true });
  [prev, next].forEach(b => b && b.addEventListener("click", () => go(current + Number(b.dataset.dir))));
  reel.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(current + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(current - 1); }
  });
  window.addEventListener("resize", update);
  update();
})();

// Selected Work: open a card's diagram at a larger size
(function () {
  const dialog = document.getElementById("diagram-dialog");
  if (!dialog || !dialog.showModal) return;
  const title = dialog.querySelector("#diagram-title");
  const body = dialog.querySelector(".diagram-body");
  const note = dialog.querySelector(".diagram-note");

  document.querySelectorAll(".card-diagram").forEach(btn => {
    btn.addEventListener("click", () => {
      title.textContent = btn.closest(".card").querySelector("h3").textContent;
      note.textContent = btn.dataset.note;
      body.replaceChildren(btn.querySelector("svg").cloneNode(true));
      dialog.showModal();
    });
  });
  dialog.querySelector(".diagram-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
})();

// "Meet Abhishek": open the spoken introduction (without dialog support, the link goes to About)
(function () {
  const dialog = document.getElementById("intro-dialog");
  const link = document.querySelector("[data-intro]");
  if (!dialog || !link || !dialog.showModal) return;
  link.addEventListener("click", e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    dialog.showModal();
  });
  dialog.querySelector(".diagram-close").addEventListener("click", () => dialog.close());
  dialog.querySelector(".intro-foot a").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
})();

// Hero story hooks: rotate every 8 seconds, with dots and a pause button.
// Pauses under the pointer or keyboard focus; never auto-rotates for reduced motion.
(function () {
  const panel = document.querySelector(".hooks");
  if (!panel) return;
  const hooks = Array.from(panel.querySelectorAll(".hk"));
  const dots = Array.from(panel.querySelectorAll(".hk-dot"));
  const pause = panel.querySelector(".hk-pause");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;
  let paused = false;

  function show(i) {
    current = (i + hooks.length) % hooks.length;
    hooks.forEach((h, n) => h.classList.toggle("is-on", n === current));
    dots.forEach((d, n) => n === current ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current"));
  }
  function setPaused(value) {
    paused = value;
    pause.classList.toggle("is-paused", paused);
    pause.setAttribute("aria-label", paused ? "Play the stories" : "Pause the stories");
  }

  dots.forEach((d, n) => d.addEventListener("click", () => { show(n); setPaused(true); }));
  pause.addEventListener("click", () => setPaused(!paused));
  const sync = () => { pause.hidden = reduced.matches; };
  reduced.addEventListener("change", sync);
  sync();
  setInterval(() => {
    if (paused || reduced.matches || document.hidden || panel.matches(":hover") || panel.querySelector(":focus-visible")) return;
    show(current + 1);
  }, 8000);
})();
