#!/usr/bin/env python3
"""Restore the manual Werkbank waitlist route after a site build."""
from pathlib import Path
import re
import sys

FETCH = "fetch(CAPTURE_URL,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(rec),referrerPolicy:'origin',credentials:'omit'})"
READ = r"\s*\.then\(function\(r\)\{return r\.json\(\)\.catch\(function\(\)\{return \{\};\}\);\}\)"
INCLUDE = '<script src="/startup-test-pages/waitlist-delivery-v1.js"></script>\n'

def patch(root):
    changed = []
    for lang in ("de", "us"):
        for path in sorted((root/lang).rglob("*.html")):
            src = path.read_text()
            if FETCH not in src or "status:'pending-double-opt-in'" not in src:
                continue
            src = re.sub(r"  /\* Backup when the form service is down:.*?  function failWaitlist\(rec\)\{[^\n]*\}\n", "  var btn, label;\n", src, flags=re.S)
            src = src.replace("failWaitlist(rec);", "window.WerkbankWaitlist.fallback(err, rec, btn, label);")
            src = re.sub(r"btn\.disabled=false;\s*btn\.textContent=label;\s*err\.textContent=MSG\.net;", "window.WerkbankWaitlist.fallback(err, rec, btn, label);", src)
            src = re.sub(r"(?:if\(btn\)\{btn\.disabled=false;btn\.textContent=label;\}\s*if\(err\)\s*|btn\.disabled=false;\s*btn\.textContent=label;\s*)err\.textContent='Das Senden hat leider nicht geklappt\.[^'\n]*';", "window.WerkbankWaitlist.fallback(err, rec, btn, label);", src)
            src = re.sub(re.escape(FETCH)+READ, "window.WerkbankWaitlist.send(CAPTURE_URL, rec)", src)
            assert src.count("window.WerkbankWaitlist.fallback(") == 2, path
            assert src.count("window.WerkbankWaitlist.send(") == 1, path
            # Insert before the script that calls the helper, without touching the other tool logic.
            pos = src.rfind("<script>", 0, src.index("window.WerkbankWaitlist.send("))
            assert pos >= 0, path
            src = src[:pos] + INCLUDE + src[pos:]
            path.write_text(src)
            changed.append(path.relative_to(root).as_posix())
    return changed

if __name__ == "__main__":
    print("\n".join(patch(Path(sys.argv[1] if len(sys.argv)>1 else "."))))
