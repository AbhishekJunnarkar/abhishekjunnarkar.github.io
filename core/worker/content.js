// The site's content index: a JSON file the static site publishes
// (default <SITE_URL>/mcp/index.json), re-read every few minutes so new pages
// reach search, MCP and the agents without redeploying the Worker.
//
// Expected shape: { site, author, series: [{name, blurb}], documents: [
//   { id, type, title, subtitle, description, url, date, series, tags[],
//     full_text, original_url, text } ] }

const STOP = new Set(
  "a an and are as at be by can do does for from has have how i in is it its me my of on or should the this to was what when where which who why will with you your about into than that them then there these they".split(" "),
);

export function tokens(s) {
  return String(s)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .split(" ")
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map(stem);
}

function stem(t) {
  if (t.length > 4 && t.endsWith("ies")) return t.slice(0, -3) + "y";
  if (t.length > 3 && t.endsWith("s") && !t.endsWith("ss")) return t.slice(0, -1);
  return t;
}

function termFreq(list) {
  const m = new Map();
  for (const t of list) m.set(t, (m.get(t) || 0) + 1);
  return m;
}

// Returns loadIndex(env) for one site. `indexPath` is relative to the site URL;
// env.INDEX_URL overrides the whole address (handy for local testing).
export function createContentIndex({ siteUrl, indexPath = "/mcp/index.json", ttlMs = 5 * 60 * 1000 }) {
  let cached = null; // { at, data }

  return async function loadIndex(env) {
    if (cached && Date.now() - cached.at < ttlMs) return cached.data;
    const src = env.INDEX_URL || `${siteUrl(env)}${indexPath}`;
    let res;
    try {
      res = await fetch(src, { cf: { cacheTtl: 300, cacheEverything: true } });
    } catch (err) {
      if (cached) return cached.data;
      throw new Error("Could not load the site index");
    }
    if (!res.ok) {
      if (cached) return cached.data;
      throw new Error(`Could not load the site index (HTTP ${res.status})`);
    }
    const data = prepare(await res.json());
    cached = { at: Date.now(), data };
    return data;
  };
}

function prepare(raw) {
  const documents = (raw.documents || []).map((d) => {
    const doc = {
      id: String(d.id || ""),
      type: String(d.type || "story"),
      title: String(d.title || ""),
      subtitle: String(d.subtitle || ""),
      description: String(d.description || ""),
      url: String(d.url || ""),
      date: String(d.date || ""),
      series: String(d.series || ""),
      tags: Array.isArray(d.tags) ? d.tags.map(String) : [],
      full_text: d.full_text !== false,
      original_url: String(d.original_url || ""),
      text: String(d.text || ""),
    };
    doc._title = tokens(`${doc.title} ${doc.subtitle}`);
    doc._tags = tokens(doc.tags.join(" "));
    doc._desc = tokens(`${doc.description} ${doc.series}`);
    doc._text = termFreq(tokens(doc.text));
    doc._lower = `${doc.title} ${doc.subtitle} ${doc.text}`.toLowerCase();
    return doc;
  });
  return { site: raw.site || {}, author: raw.author || {}, series: raw.series || [], documents };
}

// Keyword search with title/tag/description boosts and IDF weighting.
export function search(index, query, type, limit) {
  const q = [...new Set(tokens(query))];
  const phrase = query.toLowerCase().trim();
  const docs = index.documents.filter((d) => type === "any" || d.type === type);
  const n = docs.length || 1;
  const scored = [];
  for (const d of docs) {
    let score = 0;
    let matched = 0;
    for (const t of q) {
      const df = docs.reduce((acc, x) => acc + (x._text.has(t) || x._title.includes(t) ? 1 : 0), 0);
      const idf = Math.log(1 + n / (1 + df));
      let s = 0;
      if (d._title.includes(t)) s += 6;
      if (d._tags.includes(t)) s += 4;
      if (d._desc.includes(t)) s += 2.5;
      const tf = d._text.get(t) || 0;
      if (tf) s += 1 + Math.log(tf);
      if (s > 0) matched++;
      score += s * idf;
    }
    if (!score) continue;
    if (q.length > 1) score *= 0.5 + matched / q.length; // reward covering more of the query
    if (phrase.length > 3 && d._lower.includes(phrase)) score *= 1.5;
    if (d.type === "topic_summary") score *= 0.6; // prefer written pieces over plans
    scored.push({ d, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ d, score }) => ({
    id: d.id,
    title: d.title,
    url: d.url,
    type: d.type,
    date: d.date || undefined,
    series: d.series,
    snippet: snippet(d, q),
    score: Math.round(score * 10) / 10,
  }));
}

function snippet(d, q) {
  const text = d.text || d.description;
  const lower = text.toLowerCase();
  let at = -1;
  for (const t of q) {
    const i = lower.indexOf(t);
    if (i >= 0 && (at < 0 || i < at)) at = i;
  }
  if (at < 0) return d.description || text.slice(0, 240);
  const start = Math.max(0, at - 100);
  return (start > 0 ? "…" : "") + text.slice(start, start + 260).trim() + (start + 260 < text.length ? "…" : "");
}

// Finds a document by id, by page URL or path, or by the part after "type:".
export function findDoc(index, id) {
  if (!id) return null;
  const want = id.trim();
  const byId = index.documents.find((d) => d.id === want);
  if (byId) return byId;
  const norm = (u) => u.replace(/^https?:\/\/[^/]+/, "").replace(/[#?].*$/, "").replace(/\/+$/, "");
  const path = norm(want);
  return (
    index.documents.find((d) => d.type !== "topic_summary" && norm(d.url) === path) ||
    index.documents.find((d) => d.id.split(":")[1] === want) ||
    null
  );
}
