#!/usr/bin/env python3
"""Build the sample metrics dashboard used in the Enterprise AI Access story.

Every row is invented here from a fixed random seed. Nothing comes from a real
system. Run it again to rebuild _includes/sample-mcp-dashboard.html:

    python3 tools/sample_mcp_dashboard.py
"""
import math
import pathlib
import random
from collections import Counter, defaultdict

OUT = pathlib.Path(__file__).resolve().parent.parent / "_includes" / "sample-mcp-dashboard.html"
LIMIT = 30  # requests per user per minute, a made-up limit
LOOP, SNOOP, SCRIPT = "user-08", "user-17", "user-31"
BLUE, ORANGE, AQUA, GREY = "#257de0", "#f47230", "#00b894", "#a6b0c3"
RAMP = ["#eef2f8", "#cfe1f8", "#9cc3f1", "#5f9fe8", "#257de0", "#123f78"]


def simulate():
    """Return a list of (minute of day, user, workspace, status)."""
    rng = random.Random(2027)
    rows = []
    hours = [0, 0, 0, 0, 0, 0, .2, .8, 2, 5, 6, 6, 3, 4, 6, 6, 5, 3, 1.2, .6, .4, .2, .1, 0]

    def status(denied=.012):
        x = rng.random()
        if x < .003:
            return 500
        if x < .003 + denied:
            return 403
        return 404 if x < .025 + denied else 401 if x < .033 + denied else 200

    for n in range(1, 61):
        user = f"user-{n:02d}"
        if user == SCRIPT:
            continue
        own = rng.sample(range(1, 200), rng.randint(1, 9))
        for _ in range(max(6, int(rng.lognormvariate(3.9, .55)))):
            hour = rng.choices(range(24), hours)[0]
            rows.append((hour * 60 + rng.randrange(60), user, rng.choice(own), status()))
    for minute in range(3, 1440, 10):  # a script: one call every ten minutes, day and night
        rows.append((minute, SCRIPT, 1 + minute % 2, status(0)))
    rows = [r for r in rows if r[1] != LOOP or not 845 <= r[0] < 890]
    for minute in range(14 * 60 + 5, 14 * 60 + 50):  # a client stuck in a retry loop
        for i in range(rng.randint(42, 54)):
            rows.append((minute, LOOP, 12, 429 if i >= LIMIT else status(0)))
    for minute in range(2 * 60, 4 * 60):  # someone exploring at night, under the limit
        for _ in range(3):
            rows.append((minute, SNOOP, rng.randint(1, 90), 403 if rng.random() < .46 else 200))
    return sorted(rows)


def svg(label, body, h=190):
    return f'<svg viewBox="0 0 340 {h}" role="img" aria-label="{label}">{body}</svg>'


def grid(ticks, y, x0=34, x1=336, fmt="{:,}"):
    return "".join(
        f'<path class="g" d="M{x0},{y(t):.1f}H{x1}"/><text x="{x0 - 5}" y="{y(t) + 3.5:.1f}" class="e">{fmt.format(t)}</text>'
        for t in ticks)


def bar(x, top, w, h, fill, cap):
    if h <= 0:
        return ""
    r = min(3, h, w / 2) if cap else 0
    return (f'<path fill="{fill}" d="M{x:.1f},{top + h:.1f}V{top + r:.1f}q0,{-r:.1f} {r:.1f},{-r:.1f}'
            f'h{w - 2 * r:.1f}q{r:.1f},0 {r:.1f},{r:.1f}V{top + h:.1f}z"/>')


def hit(x, y, w, h, tip):
    return f'<rect class="h" x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" data-tip="{tip}"/>'


def hours_axis(x, y):
    return "".join(f'<text x="{x(h):.1f}" y="{y}" class="m">{h:02d}:00</text>' for h in (0, 6, 12, 18))


def columns(series, ticks, label, tip):
    """Stacked hourly columns. series = [(fill, [24 values])], bottom first."""
    top, base = 12, 164
    y = lambda v: base - v / ticks[-1] * (base - top)
    step = 302 / 24
    out = grid(ticks, y)
    for h in range(24):
        level = base
        live = [(f, v[h]) for f, v in series if v[h]]
        for i, (fill, v) in enumerate(live):
            tall = v / ticks[-1] * (base - top)
            gap = 1 if i < len(live) - 1 and tall > 2 else 0
            out += bar(34 + h * step + 1.5, level - tall + gap, step - 3, tall - gap, fill, i == len(live) - 1)
            level -= tall
        out += hit(34 + h * step, top, step, base - top, tip(h))
    return svg(label, out + hours_axis(lambda h: 34 + (h + .5) * step, 181))


def build(rows):
    total, codes = len(rows), Counter(r[3] for r in rows)
    ok = codes[200]
    c4 = sum(v for k, v in codes.items() if 400 <= k < 500)
    users = defaultdict(list)
    for r in rows:
        users[r[1]].append(r)
    hour = lambda test: [sum(1 for r in rows if r[0] // 60 == h and test(r)) for h in range(24)]
    h2, h403, h429 = hour(lambda r: r[3] == 200), hour(lambda r: r[3] == 403), hour(lambda r: r[3] == 429)
    hoth = hour(lambda r: r[3] in (401, 404))
    uniq = [len({r[1] for r in rows if r[0] // 60 == h}) for h in range(24)]
    pct = lambda a, b: f"{a / b * 100:.1f}%"

    tiles = "".join(f"<div><span>{a}</span><b>{b}</b><small>{c}</small></div>" for a, b, c in [
        ("Requests", f"{total:,}", "in one day"),
        ("Succeeded (2XX)", pct(ok, total), f"{ok:,} requests"),
        ("Client errors (4XX)", pct(c4, total), f"{c4:,} requests"),
        ("Rate limited (429)", f"{codes[429]:,}", f"{len({r[1] for r in rows if r[3] == 429})} user"),
        ("Server errors (5XX)", f"{codes[500]:,}", pct(codes[500], total)),
        ("Unique users", f"{len(users)}", f"busiest hour: {max(uniq)}"),
    ])
    key = lambda *xs: '<p class="k">' + "".join(f'<span><i style="background:{c}"></i>{t}</span>' for c, t in xs) + "</p>"

    a = columns([(BLUE, h2)], [0, 500, 1000, 1500, 2000], "Successful requests by hour. Traffic follows the working day and peaks at 14:00.",
                lambda h: f"{h:02d}:00 · {h2[h]:,} succeeded")
    b = columns([(AQUA, h403), (GREY, hoth), (ORANGE, h429)], [0, 300, 600, 900],
                "Client errors by hour. 403 refusals rise at 02:00 and 03:00. 429 responses spike at 14:00.",
                lambda h: f"{h:02d}:00 · 403: {h403[h]} · 429: {h429[h]} · other 4XX: {hoth[h]}")

    # one user's requests per minute against the limit
    start, end = 13 * 60 + 55, 15 * 60
    sent, cut = Counter(), Counter()
    for r in users[LOOP]:
        sent[r[0]] += 1
        cut[r[0]] += r[3] == 429
    y = lambda v: 164 - v / 60 * 152
    w = 302 / (end - start)
    c = grid([0, 20, 40, 60], y)
    for m in range(start, end):
        x, good = 34 + (m - start) * w, sent[m] - cut[m]
        c += bar(x + .6, y(good), w - 1.2, 164 - y(good), BLUE, not cut[m])
        if cut[m]:
            c += bar(x + .6, y(sent[m]), w - 1.2, y(good) - y(sent[m]) - 1, ORANGE, True)
        c += hit(x, 12, w, 152, f"{m // 60}:{m % 60:02d} · {good} allowed · {cut[m]} refused")
    c += f'<path class="r" d="M34,{y(LIMIT):.1f}H336"/><text x="336" y="{y(LIMIT) - 5:.1f}" class="e s">limit {LIMIT}</text>'
    for m in (14 * 60, 14 * 60 + 20, 14 * 60 + 40, 15 * 60):
        c += f'<text x="{min(34 + (m - start) * w, 322):.1f}" y="181" class="m">{m // 60}:{m % 60:02d}</text>'
    c = svg(f"Requests per minute from {LOOP}. From 14:05 to 14:49 it sends 42 to 54 a minute and everything above {LIMIT} is refused.", c)

    # requests against workspaces opened
    X = lambda n: 34 + (math.log10(n) - 1) / (math.log10(3000) - 1) * 296
    Y = lambda n: 164 - n / 100 * 152
    reach = {u: len({r[2] for r in rs}) for u, rs in users.items()}
    d = grid([0, 25, 50, 75, 100], Y)
    for t in (10, 100, 1000):
        d += f'<text x="{X(t):.1f}" y="181" class="m">{t:,}</text>'
    for u, rs in sorted(users.items(), key=lambda kv: kv[0] in (LOOP, SNOOP)):
        odd = u in (LOOP, SNOOP)
        n, k = max(len(rs), 10), reach[u]
        fill = {LOOP: ORANGE, SNOOP: AQUA}.get(u, BLUE)
        d += (f'<circle cx="{X(n):.1f}" cy="{Y(k):.1f}" r="{6 if odd else 4}" fill="{fill}" fill-opacity="{1 if odd else .55}" stroke="#fff" stroke-width="1.5"/>'
              + hit(X(n) - 8, Y(k) - 8, 16, 16, f"{u} · {len(rs):,} requests · {k} workspaces"))
    d += (f'<text x="{X(len(users[SNOOP])) - 11:.1f}" y="{Y(reach[SNOOP]) + 4:.1f}" class="e s">{SNOOP}</text>'
          f'<text x="{X(len(users[LOOP])):.1f}" y="{Y(reach[LOOP]) - 12:.1f}" class="m s">{LOOP}</text>'
          f'<text x="{X(60):.1f}" y="{Y(17):.1f}" class="m">most users</text>')
    d = svg(f"Each dot is a user. Most send under 150 requests and try fewer than 10 workspaces. {LOOP} sends far more requests. {SNOOP} tries {reach[SNOOP]} workspaces.", d)

    e = columns([(BLUE, uniq)], [0, 20, 40, 60], "Unique users by hour. Most are active from 09:00 to 17:00, and one to two overnight.",
                lambda h: f"{h:02d}:00 · {uniq[h]} unique user{'s' * (uniq[h] != 1)}")

    # busiest users by hour
    busiest = sorted(users, key=lambda u: -len(users[u]))[:8]
    f, cw = "", 274 / 24
    step = lambda v: 0 if v == 0 else 1 if v < 5 else 2 if v < 15 else 3 if v < 50 else 4 if v < 200 else 5
    for i, u in enumerate(busiest):
        f += f'<text x="56" y="{12 + i * 19 + 12}" class="e">{u}</text>'
        per = Counter(r[0] // 60 for r in users[u])
        for h in range(24):
            f += (f'<rect x="{62 + h * cw + .8:.1f}" y="{12 + i * 19}" width="{cw - 1.6:.1f}" height="17" rx="2" fill="{RAMP[step(per[h])]}"/>'
                  + hit(62 + h * cw, 11 + i * 19, cw, 19, f"{u} · {h:02d}:00 · {per[h]:,} requests"))
    f = svg(f"Requests by hour for the eight busiest users. Most work in office hours. {SCRIPT} calls at the same rate all day and night.",
            f + hours_axis(lambda h: 62 + (h + .5) * cw, 181))

    charts = [
        ("Successful requests (2XX) by hour", "One user causes the jump at 14:00.", "", a),
        ("Client errors (4XX) by hour", "Two spikes, with two different causes.", key((AQUA, "403 refused access"), (ORANGE, "429 rate limited"), (GREY, "other 4XX")), b),
        (f"Rate limit: {LOOP}, requests per minute", "Everything above the limit is refused.", key((BLUE, "allowed"), (ORANGE, "refused (429)")), c),
        ("Anomalies: requests and workspaces per user", "Across: requests, on a log scale. Up: workspaces tried.", "", d),
        ("Unique users by hour", "Who is active, whatever the request count.", "", e),
        ("Busiest users, hour by hour", "Organic use has gaps. A script doesn’t.", '<p class="k"><span>fewer</span>' + "".join(f'<i style="background:{c}"></i>' for c in RAMP) + "<span>more</span></p>", f),
    ]
    cards = "".join(f'<div class="md-c"><p class="md-h">{t}</p><p>{s}</p>{k}{g}</div>' for t, s, k, g in charts)

    audit = [
        ("02:00:04", "Sign in", "new client", "200"),
        ("02:00:21", "List workspaces", "all it can see", "200"),
        ("02:00:41", "Read run log", "workspace-014", "200"),
        ("02:01:02", "Read run log", "workspace-015", "403"),
        ("02:01:21", "Read variables", "workspace-016", "403"),
        ("02:01:43", "Read run log", "workspace-017", "200"),
    ]
    trail = ('<div class="md-c md-w"><p class="md-h">Audit trail: ' + SNOOP + '</p><p>The first few rows, filtered to one user.</p><div class="md-s"><table><thead><tr>'
             "<th>Time</th><th>Action</th><th>Target</th><th>Result</th></tr></thead><tbody>"
             + "".join(f'<tr><td>{t}</td><td>{x}</td><td>{g}</td><td>{s}</td></tr>' for t, x, g, s in audit)
             + "</tbody></table></div></div>")
    table = ('<details class="fm-q md-t"><summary>See the hourly numbers as a table</summary><div><div class="md-s"><table><thead><tr><th>Hour</th><th>2XX</th><th>403</th><th>429</th><th>Other 4XX</th><th>Unique users</th></tr></thead><tbody>'
             + "".join(f"<tr><td>{h:02d}:00</td><td>{h2[h]:,}</td><td>{h403[h]}</td><td>{h429[h]}</td><td>{hoth[h]}</td><td>{uniq[h]}</td></tr>" for h in range(24))
             + "</tbody></table></div></div></details>")
    s403 = sum(r[3] == 403 for r in users[SNOOP])
    print(dict(total=total, codes=dict(codes), users=len(users), loop=len(users[LOOP]), snoop=len(users[SNOOP]), snoop403=s403,
               reach=reach[SNOOP], next_reach=sorted(reach.values())[-2], uniq=uniq, h2=h2, h4=list(zip(h403, h429, hoth)),
               busiest=[(u, len(users[u])) for u in busiest]))
    return ("<!-- Generated by tools/sample_mcp_dashboard.py. Every figure is invented. -->\n"
            '<figure class="md" id="sample-dashboard"><div class="md-b"><b>Sample data</b> Invented for this story. Not from a real system.</div>'
            f'<div class="md-k">{tiles}</div><div class="md-g">{cards}{trail}</div><div class="md-tip" hidden></div>'
            "<figcaption>A sample dashboard for one made-up day. Point at or tap a chart to see its numbers.</figcaption></figure>\n" + table + "\n"
            "<script>(function(){var f=document.getElementById('sample-dashboard'),t=f.querySelector('.md-tip');"
            "function s(e){var m=e.target.getAttribute&&e.target.getAttribute('data-tip');if(!m){t.hidden=true;return}"
            "t.textContent=m;t.hidden=false;var b=f.getBoundingClientRect(),x=e.clientX-b.left,w=t.offsetWidth;"
            "t.style.left=Math.max(4,Math.min(x-w/2,b.width-w-4))+'px';t.style.top=(e.clientY-b.top-44)+'px'}"
            "f.addEventListener('pointermove',s);f.addEventListener('pointerdown',s);f.addEventListener('pointerleave',function(){t.hidden=true})})();</script>\n")


if __name__ == "__main__":
    OUT.write_text(build(simulate()))
