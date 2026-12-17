// simple scroll animation placeholder


document.querySelectorAll(".toggle-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const content = btn.nextElementSibling;
    const isOpen = content.style.display === "block";

    content.style.display = isOpen ? "none" : "block";
    btn.textContent = isOpen ? "View Details" : "Hide Details";
  });
});

let articles = [
  {
    title: "Articles on agentic AI, MCP and enterprise architecture",
    link: "https://medium.com/@abhishekjunnarkar"
  }
];

function renderArticles() {
  const container = document.getElementById("articles");
  container.innerHTML = "";

  articles.forEach(article => {
    const div = document.createElement("div");
    div.className = "article-card";

    const title = document.createElement("div");
    title.className = "article-title";
    title.textContent = article.title;

    const link = document.createElement("a");
    link.href = article.link;
    link.target = "_blank";
    link.rel = "noopener";
    link.className = "article-link";
    link.textContent = "Read →";

    div.append(title, link);
    container.appendChild(div);
  });
}

renderArticles();

fetch("https://api.rss2json.com/v1/api.json?rss_url=https://medium.com/feed/@abhishekjunnarkar")
  .then(res => res.json())
  .then(data => {
    if (!data.items || !data.items.length) return;
    articles = data.items.slice(0, 6).map(item => ({
      title: item.title,
      link: item.link
    }));
    renderArticles();
  })
  .catch(() => {});
