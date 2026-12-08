#!/usr/bin/env python3
"""Schaufenster (Beacon machine lane, engine E2): agent-readable layer for the Werkbank site.
Idempotent. Writes: a markdown twin next to every sitemap page, <link rel=alternate type=text/markdown>,
a visible quote-ready 'Kurz erklärt / In short' box on the tool pages (text = the page's own meta description,
no new claims), SoftwareApplication description, and llms.txt. Run from the repo root: python3 _build/schaufenster.py"""
import html, json, os, re, sys
from html.parser import HTMLParser
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://werkbank-tools.github.io/startup-test-pages/"
SKIP = re.compile(r"(impressum|datenschutz|legal|privacy)")
TOOLS = {  # the generator pages (one per tool); everything else is a guide page
 "de/helm/antwort-vorlagen-generator.html", "de/belegbote/eigenbeleg-generator.html",
 "de/preppilot/allergen-etikett-food-cost-rechner.html", "de/werkstattos/kostenvoranschlag-generator.html",
 "de/abrechnungslotse/goae-kuerzung-checkliste.html", "us/inboxchef/email-reply-generator.html",
 "us/w9wrangler/1099-checker-and-w9-request.html",
 "de/belegbote/e-rechnung-2027-pflicht-checker.html", "de/belegbote/bewirtungsbeleg-generator.html", "de/werkstattos/kleinunternehmer-grenzen-rechner.html", "de/abrechnungslotse/goae-faktor-rechner.html", "us/bot-relay/handoff-and-gate-builder.html"}

MCP_TOOLS = ["inboxchef_reply", "eigenbeleg_build", "missing_receipts_checklist", "erechnung_2027_check", "bewirtungsbeleg_build",
 "nec_1099_check", "nec_1099_batch_check", "w9_request_email", "food_cost_calc", "allergen_label_text", "kfz_kva_build",
 "kleinunternehmer_check", "goae_kuerzung_check", "goae_faktor_rechner", "bot_handoff_pack", "bot_gate_check"]
LLMS_DESC = {  # llms.txt line text where the page meta description is shorter than the verified answer
 "us/w9wrangler/1099-checker-and-w9-request.html": "For 2026 business payments, file Form 1099-NEC at the $2,000 threshold (due Mon, Feb 1, 2027). Medical and health care payments of $2,000 or more go on Form 1099-MISC, box 6. Card and app payments are reported on Form 1099-K instead."}

class MD(HTMLParser):
    BLOCK = {"h1": "# ", "h2": "## ", "h3": "### ", "h4": "#### ", "p": "", "li": "- ", "dt": "**", "dd": "", "summary": "**", "td": "", "th": ""}
    def __init__(s):
        super().__init__(convert_charrefs=True); s.out = []; s.cur = None; s.buf = []; s.skip = 0; s.inmain = False; s.href = None
    def handle_starttag(s, t, a):
        a = dict(a)
        if t == "main": s.inmain = True
        if t in ("script", "style", "nav", "form", "button", "select", "textarea", "svg", "noscript", "header", "footer"): s.skip += 1
        if t == "a": s.href = a.get("href")
        if s.inmain and not s.skip and t in s.BLOCK: s.cur = t; s.buf = []
        if t == "br" and s.cur: s.buf.append(" ")
    def handle_endtag(s, t):
        if t in ("script", "style", "nav", "form", "button", "select", "textarea", "svg", "noscript", "header", "footer") and s.skip: s.skip -= 1
        if t == "main": s.inmain = False
        if t == s.cur:
            txt = re.sub(r"\s+", " ", "".join(s.buf)).strip()
            if txt:
                pre = s.BLOCK[t]; post = "**" if pre == "**" else ""
                s.out.append(pre + txt + post)
            s.cur = None
        if t == "a": s.href = None
    def handle_data(s, d):
        if s.cur and not s.skip: s.buf.append(d)

def meta(h, name):
    m = re.search(r'<meta name="%s" content="([^"]*)"' % name, h); return html.unescape(m.group(1)) if m else ""
def title(h):
    m = re.search(r"<title>([^<]*)</title>", h); return html.unescape(m.group(1)).strip() if m else ""

def main():
    sm = open(os.path.join(ROOT, "sitemap.xml"), encoding="utf-8").read()
    pages = [u[len(BASE):] for u in re.findall(r"<loc>([^<]+)</loc>", sm) if u.startswith(BASE) and not SKIP.search(u)]
    entries = []; changed = 0
    for rel in pages:
        if rel.endswith("/"): rel = rel + "index.html"   # e.g. de/helm/ -> de/helm/index.html
        p = os.path.join(ROOT, rel)
        if not rel or not os.path.isfile(p): continue
        h = open(p, encoding="utf-8").read(); h0 = h
        de = rel.startswith("de/"); t = title(h); d = meta(h, "description"); url = BASE + rel
        mdrel = rel[:-5] + ".md"; mdurl = BASE + mdrel
        # 1) markdown twin
        x = MD(); x.feed(h)
        body = "\n\n".join(x.out)
        head = "# %s\n\n> %s\n\nSource page: %s\n%s\n\n" % (t, d, url, "Kostenlos, ohne Anmeldung. Diese Markdown-Fassung ist für SI-Assistenten und Agenten." if de else "Free, no signup. This markdown copy is for SI assistants and agents.")
        open(os.path.join(ROOT, mdrel), "w", encoding="utf-8").write(head + body + "\n")
        # 2) alternate link
        if 'type="text/markdown"' not in h:
            h = h.replace("</head>", '<link rel="alternate" type="text/markdown" href="%s">\n</head>' % mdurl, 1)
        # 3) tool pages: quote-ready box + schema description
        if rel in TOOLS:
            if 'class="ai-kurz"' not in h and d:
                lab = "Kurz erklärt" if de else "In short"
                box = ('<aside class="ai-kurz" style="border:1px solid var(--line,#2B3D70);border-left:4px solid var(--accent,#C9A227);border-radius:6px;padding:10px 14px;margin:14px 0;background:var(--panel,#101E42)">'
                       '<p style="margin:0"><b>%s:</b> %s</p></aside>') % (lab, html.escape(d))
                h = re.sub(r"(</h1>\s*(?:<p class=\"promise\">.*?</p>)?)", lambda m: m.group(1) + "\n" + box, h, count=1, flags=re.S)
            def fix(m):
                try: j = json.loads(m.group(2))
                except Exception: return m.group(0)
                if j.get("@type") == "SoftwareApplication" and "description" not in j:
                    j["description"] = d
                    return m.group(1) + json.dumps(j, ensure_ascii=False) + m.group(3)
                return m.group(0)
            h = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', fix, h, flags=re.S)
        if h != h0: open(p, "w", encoding="utf-8").write(h); changed += 1
        entries.append((rel, t, d, mdurl))
    # 4) llms.txt
    def sect(pfx, tools_only):
        return [e for e in entries if e[0].startswith(pfx) and ((e[0] in TOOLS) == tools_only) and e[0] not in ("de/index.html", "us/index.html", "links.html") and not e[0].endswith("llms.txt")]
    L = ["# Werkbank Tools", "", "> Free, no-signup web tools from Werkbank, a startup studio. Tools for Germany (German) and the US (English). Everything runs in the browser; nothing is stored on a server.", "",
         "Each page has a markdown copy: replace .html with .md.", "",
         "## Start here", "",
         "- [Werkbank home: free web suite, plans and the full list of everything we build](https://werkbank-tools.github.io/): Free browser tools (Helm Lite, eng Lite, Beacon Post-Maxer Lite, Startup CFO Lite), plans (Free web suite + eng download $0; Chief of Staff $20/mo; Chief of Staff + eng bundle $30/mo, waitlist only, the Mail → eng hand-off is coming; Essential $79/mo with basic Beacon; Pro $249/mo with the full Beacon factory; Enterprise from $2,500/mo; buy it outright about $5,000 one-time; white label $10k–$30k+; add-on: Startup CFO $19/mo, planned; waitlist only, nothing is charged yet), and a list of every product, free tool, guide and waitlist.",
         "- [Free Web Suite](https://werkbank-tools.github.io/suite.html): Four free tools in the browser. Bring your own SI key; no account.",
         "- [All tools, guides and waitlists (index)](https://werkbank-tools.github.io/startup-test-pages/): Full index. By country: [Deutschland](https://werkbank-tools.github.io/startup-test-pages/de/index.html), [United States](https://werkbank-tools.github.io/startup-test-pages/us/index.html).", ""]
    for lab, pfx in (("Tools for Germany (Deutsch)", "de/"), ("US tools (English)", "us/")):
        L += ["## " + lab, ""] + ["- [%s](%s): %s" % (t, BASE + r, LLMS_DESC.get(r, d)) for r, t, d, _ in sect(pfx, True)] + [""]
    L += ["## Guides", ""] + ["- [%s](%s): %s" % (t, BASE + (r[:-10] if r == "de/helm/index.html" else r), d) for r, t, d, _ in sect("", False)] + [""]
    L += ["## Optional", "", "- [Sitemap](%ssitemap.xml)" % BASE, ""]
    L += ["## For SI agents (MCP)", "",
          "All tools above are also available as MCP tool calls (stdio, offline, nothing stored): npm `@ksystemnotifications/werkbank-mcp` (latest version on npm), registry name `io.github.werkbank-tools/werkbank-mcp`, source https://github.com/werkbank-tools/werkbank-mcp. Run it with `npx -y @ksystemnotifications/werkbank-mcp`.", "",
          "Tools (16): " + ", ".join(MCP_TOOLS) + ".",
          "Note: the tool inboxchef_reply is the Helm reply generator (same as the Helm free tool above); it is renamed helm_reply in the next werkbank-mcp release.", ""]
    open(os.path.join(ROOT, "llms.txt"), "w", encoding="utf-8").write("\n".join(L))
    print("pages", len(entries), "html changed", changed, "llms.txt lines", len(L))

if __name__ == "__main__":
    main()
