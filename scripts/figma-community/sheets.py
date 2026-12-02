"""Builds SVG sheets for the Figma Community file.
Each icon+style becomes <g id="slug__style"> holding layers <g id="L{n}"> with <g id="base"> and optional <g id="cut">.
Mask cut-outs are drawn as plain black paths in "cut" so Figma can subtract them."""
import json, re, sys, os, xml.etree.ElementTree as ET
ROOT, OUT = sys.argv[1], sys.argv[2]
CHUNK = int(sys.argv[3]) if len(sys.argv) > 3 else 60
ONLY = sys.argv[4] if len(sys.argv) > 4 else None
os.makedirs(OUT, exist_ok=True)
SVGNS = "http://www.w3.org/2000/svg"
ET.register_namespace("", SVGNS)
STYLES = ["stroke", "solid", "twotone"]
data = {s: json.load(open(f"{ROOT}/public/data/{s}.json")) for s in STYLES}
icons = json.load(open(f"{ROOT}/public/data/icons.json"))
CELL = 48  # spacing between icons on the sheet
from xml.sax.saxutils import quoteattr
def esc(v): return quoteattr(v)[1:-1]
def strip(tag): return tag.split("}")[-1]
def ser(el):
    el = ET.fromstring(ET.tostring(el))  # copy
    for e in el.iter():
        e.attrib.pop("mask", None)
        if strip(e.tag) == "path": e.attrib.pop("fill", None)
    return ET.tostring(el, encoding="unicode").replace(f' xmlns="{SVGNS}"', "").replace("ns0:", "")
problems = []
def layers(body, key):
    root = ET.fromstring(f'<svg xmlns="{SVGNS}">{body}</svg>')
    masks = {}
    for m in root.iter(f"{{{SVGNS}}}mask"):
        cuts = []
        for e in m:
            fill = (e.get("fill") or "").lower()
            if strip(e.tag) == "rect" and fill in ("#fff", "#ffffff", "white"): continue
            if fill in ("#000", "#000000", "black"): cuts.append(e)
            else: problems.append((key, "mask child " + strip(e.tag) + " " + fill))
        masks[m.get("id")] = cuts
    out, plain = [], []
    for e in root:
        t = strip(e.tag)
        if t == "defs": continue
        mref = e.get("mask")
        if mref:
            mid = re.search(r"#([^)]+)", mref).group(1)
            base = list(e) if t == "g" else [e]
            out.append(("".join(ser(b) for b in base), "".join(ser(c) for c in masks[mid])))
        else: plain.append(ser(e))
    if plain: out.insert(0, ("".join(plain), ""))
    return out
by_cat = {}
for i in icons: by_cat.setdefault(i["category"], []).append(i)
manifest = []
for cat, items in by_cat.items():
    if ONLY and cat != ONLY: continue
    for c0 in range(0, len(items), CHUNK):
        chunk = items[c0:c0 + CHUNK]
        parts, entries = [], []
        for r, icon in enumerate(chunk):
            for col, s in enumerate(STYLES):
                x, y = col * CELL, r * CELL
                ls = layers(data[s][icon["slug"]], icon["slug"] + "/" + s)
                inner = "".join(f'<g id="L{n}"><g id="base">{b}</g>' + (f'<g id="cut" fill="#000">{c}</g>' if c else "") + "</g>" for n, (b, c) in enumerate(ls))
                parts.append(f'<g id="{icon["slug"]}__{s}" transform="translate({x} {y})">{inner}</g>')
            entries.append({"slug": icon["slug"], "name": icon["name"], "tags": icon["tags"], "row": r})
            meta = "@meta|" + icon["slug"] + "|" + icon["name"] + "|" + ";".join(icon["tags"])
            parts.append(f'<rect id="{esc(meta)}" x="{CELL*3 - 8}" y="{r*CELL}" width="4" height="4" fill="#f00"/>')
        W, H = CELL * 3, CELL * len(chunk)
        fname = f"{len(manifest):02d}-{re.sub(r'[^a-z0-9]+','-',cat.lower()).strip('-')}-{c0//CHUNK}.svg"
        sheetmeta = f'<rect id="{esc("@sheet|" + cat + "|" + str(CELL))}" x="{W-4}" y="{H-4}" width="4" height="4" fill="#f00"/>'
        svg = f'<svg xmlns="{SVGNS}" width="{W}" height="{H}" viewBox="0 0 {W} {H}" fill="#0a0a0a">{"".join(parts)}{sheetmeta}</svg>'
        open(f"{OUT}/{fname}", "w").write(svg)
        manifest.append({"file": fname, "category": cat, "part": c0 // CHUNK, "cell": CELL, "icons": entries})
json.dump(manifest, open(f"{OUT}/manifest.json", "w"))
print(len(manifest), "sheets;", sum(len(m["icons"]) for m in manifest), "icons; problems:", problems[:5], len(problems))
