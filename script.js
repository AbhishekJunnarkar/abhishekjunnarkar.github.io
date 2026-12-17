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
  items.slice(0, 3).forEach(item => {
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

    const meta = document.createElement("div");
    meta.className = "article-link";
    meta.textContent = item.date + " · " + item.minutes + " min read →";

    a.append(kicker, title, meta);
    container.appendChild(a);
  });
}

fetch("stories/latest.json")
  .then(res => res.json())
  .then(renderArticles)
  .catch(() => {});
