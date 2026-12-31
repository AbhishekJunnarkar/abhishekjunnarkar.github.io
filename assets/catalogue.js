// Search, sort and shelf filter for /catalogue/. The page works without it.
(() => {
  const $ = (id) => document.getElementById(id);
  const shelves = [...document.querySelectorAll(".ct-shelf")];
  const chips = [...document.querySelectorAll(".ct-chips button")];
  const items = [...document.querySelectorAll(".ct-item")];
  let shelf = "";
  let subject = "";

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
        const ok = words.every((w) => it.dataset.text.includes(w)) &&
          (!subject || it.dataset.subjects.split(" ").includes(subject));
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
    shelf = "";
    study("");
    pick("");
  }

  // ── Study one subject: only its pieces, with their recordings in a row ──
  const audio = $("ct-audio");
  const memory = {
    get(k) { try { return JSON.parse(localStorage.getItem("study." + k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem("study." + k, JSON.stringify(v)); } catch { /* private mode */ } },
  };
  const minutes = (s) => Math.max(1, Math.round(s / 60));
  let tracks = [];
  let at = 0;
  let saved = 0;
  let startAt = 0;

  function study(id) {
    const option = [...$("ct-subject").options].find((o) => o.value === id);
    id = option ? id : "";
    if (id === subject) return;
    remember();
    audio.pause();
    subject = id;
    $("ct-subject").value = id;
    $("ct-clear").hidden = !id;
    document.querySelector(".ct-wall").hidden = !!id;
    const url = new URL(location.href);
    if (id) url.searchParams.set("subject", id);
    else url.searchParams.delete("subject");
    history.replaceState(null, "", url);

    const own = id ? items.filter((it) => it.dataset.subjects.split(" ").includes(id)) : [];
    // A subject can name the shelf that its listening order starts with.
    const first = option && option.dataset.first;
    if (first) own.sort((a, b) => (b.closest(".ct-shelf").dataset.shelf === first) - (a.closest(".ct-shelf").dataset.shelf === first));
    tracks = own.filter((it) => it.dataset.audio).map((it) => ({
      title: it.dataset.title, src: it.dataset.audio, secs: +it.dataset.secs,
      page: "along" in it.dataset ? it.href : "",
    }));
    $("ct-player").hidden = !tracks.length;
    if (!id) {
      $("ct-sum").textContent = "See only what belongs to it, and listen where there is a recording.";
      audio.removeAttribute("src");
      return;
    }
    const read = own.reduce((n, it) => n + +it.dataset.mins, 0);
    const heard = tracks.reduce((n, t) => n + t.secs, 0);
    $("ct-sum").textContent = `${own.length} ${own.length === 1 ? "piece" : "pieces"}, about ${read} minutes to read` +
      (tracks.length ? `. ${tracks.length === own.length ? "All" : tracks.length} recorded, ${minutes(heard)} minutes to hear.`
        : ". Open one to use its Listen button.");
    if (!tracks.length) return;
    $("ct-tracks").replaceChildren(...tracks.map((t, i) => {
      const li = document.createElement("li");
      const b = document.createElement("button");
      const len = document.createElement("span");
      b.type = "button";
      b.textContent = t.title;
      len.textContent = `${minutes(t.secs)} min`;
      b.append(len);
      b.addEventListener("click", () => load(i, 0, true));
      li.append(b);
      return li;
    }));
    // Pick up where the last session on this subject stopped.
    const last = memory.get(id);
    const i = last ? tracks.findIndex((t) => t.src === last.src) : -1;
    load(Math.max(0, i), i < 0 ? 0 : last.time, false);
  }

  function load(i, time, play) {
    at = i;
    const t = tracks[i];
    audio.src = t.src;
    audio.playbackRate = audio.defaultPlaybackRate = +$("ct-rate").value;
    startAt = time;
    $("ct-now").textContent = (time > 5 ? `Continue at ${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, "0")}: ` : "") + t.title;
    $("ct-save").href = t.src;
    // The story page follows this recording with a highlight; see assets/listen.js.
    $("ct-along").hidden = !t.page;
    $("ct-along").href = t.page;
    $("ct-prev").disabled = i === 0;
    $("ct-next").disabled = i === tracks.length - 1;
    [...$("ct-tracks").children].forEach((li, n) => li.firstChild.toggleAttribute("aria-current", n === i));
    // Shows the title and next/previous on the lock screen and in the car.
    if ("mediaSession" in navigator && window.MediaMetadata) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: t.title, artist: "Abhishek Junnarkar", album: $("ct-subject").selectedOptions[0].textContent,
        artwork: [{ src: "/images/profile.png" }],
      });
      navigator.mediaSession.setActionHandler("previoustrack", i > 0 ? () => load(i - 1, 0, true) : null);
      navigator.mediaSession.setActionHandler("nexttrack", i < tracks.length - 1 ? () => load(i + 1, 0, true) : null);
    }
    if (play) audio.play().catch(() => {});
  }

  function remember() {
    if (subject && tracks[at] && audio.currentTime) memory.set(subject, { src: tracks[at].src, time: audio.currentTime });
  }

  audio.addEventListener("loadedmetadata", () => { if (startAt) audio.currentTime = startAt; startAt = 0; });
  audio.addEventListener("playing", () => { $("ct-now").textContent = tracks[at].title; });
  audio.addEventListener("pause", remember);
  audio.addEventListener("timeupdate", () => {
    if (Math.abs(audio.currentTime - saved) > 5) { saved = audio.currentTime; remember(); }
  });
  audio.addEventListener("ended", () => {
    if (at < tracks.length - 1) load(at + 1, 0, true);
    else memory.set(subject, null);
  });
  addEventListener("pagehide", remember);
  $("ct-along").addEventListener("click", () => {
    $("ct-along").href = `${tracks[at].page}#listen=${Math.floor(startAt || audio.currentTime)}`;
  });
  $("ct-prev").addEventListener("click", () => load(at - 1, 0, !audio.paused));
  $("ct-next").addEventListener("click", () => load(at + 1, 0, !audio.paused));
  $("ct-rate").addEventListener("change", () => {
    audio.playbackRate = audio.defaultPlaybackRate = +$("ct-rate").value;
    memory.set("rate", $("ct-rate").value);
  });
  $("ct-subject").addEventListener("change", () => { $("ct-q").value = ""; study($("ct-subject").value); pick(""); });
  $("ct-clear").addEventListener("click", reset);

  $("ct-bar").hidden = false;
  $("ct-q").addEventListener("input", filter);
  $("ct-sort").addEventListener("change", sort);
  $("ct-reset").addEventListener("click", reset);
  for (const c of chips) c.addEventListener("click", () => pick(c.dataset.shelf));
  // A spine jumps to its entry, so make sure no filter is hiding it.
  document.querySelector(".ct-spines").addEventListener("click", (e) => {
    const spine = e.target.closest(".ct-spine");
    const it = spine && document.querySelector(spine.getAttribute("href"));
    if (it && !it.getClientRects().length) reset();
  });
  // Subjects with nothing published yet stay out of the list.
  for (const o of [...$("ct-subject").options]) {
    if (!o.value) continue;
    const n = items.filter((it) => it.dataset.subjects.split(" ").includes(o.value)).length;
    if (n) o.textContent += ` (${n})`; else o.remove();
  }
  if (memory.get("rate")) $("ct-rate").value = memory.get("rate");
  $("ct-study").hidden = false;
  const asked = new URLSearchParams(location.search).get("subject");
  if (asked) study(asked);
  if ($("ct-q").value || subject) filter();
  if ($("ct-sort").value !== "n") sort();
})();
