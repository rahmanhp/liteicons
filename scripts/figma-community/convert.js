// Figma Community file: converts one uploaded sheet (see sheets.py) into icon component sets.
// Runs inside use_figma as the body of an async function with one argument, ROOT_ID (the uploaded sheet frame).
// Page "2:3" is the Icons page of the Lite Icons (Community) file. See README.md in this folder.
const page = await figma.getNodeByIdAsync("2:3");
await figma.setCurrentPageAsync(page);
await figma.loadFontAsync({ family: "Inter", style: "Regular" });
await figma.loadFontAsync({ family: "Inter", style: "Semi Bold" });
const INK = { r: 10 / 255, g: 10 / 255, b: 10 / 255 };
const MUTED = { r: 97 / 255, g: 97 / 255, b: 97 / 255 };
const STYLES = [["stroke", "Stroke"], ["solid", "Solid"], ["twotone", "Twotone"]];
const root = await figma.getNodeByIdAsync(ROOT_ID);
if (!root) throw new Error("sheet frame missing: " + ROOT_ID);
const sm = root.findChild((n) => n.name.startsWith("@sheet|"));
if (!sm) throw new Error("no @sheet meta in " + root.name);
const [, category, cellStr] = sm.name.split("|");
const SHEET = { category, cell: Number(cellStr), icons: [] };
for (const m of root.findChildren((n) => n.name.startsWith("@meta|"))) {
  const [, slug, name, tags] = m.name.split("|");
  SHEET.icons.push({ slug, name, tags: tags ? tags.split(";") : [], row: Math.round(m.y / Number(cellStr)) });
}
SHEET.icons.sort((a, b) => a.row - b.row);

// Category block: [title, grid]. One per category, stacked in the page column.
let column = page.children.find((n) => n.name === "Lite Icons / Icons");
if (!column) {
  column = figma.createAutoLayout("VERTICAL", { name: "Lite Icons / Icons", itemSpacing: 64, paddingTop: 80, paddingBottom: 80, paddingLeft: 80, paddingRight: 80 });
  column.fills = [{ type: "SOLID", color: { r: 1, g: 1, b: 1 } }];
  column.x = 0; column.y = 0;
  page.appendChild(column);
}
let block = column.children.find((n) => n.name === SHEET.category);
let grid;
if (!block) {
  block = figma.createAutoLayout("VERTICAL", { name: SHEET.category, itemSpacing: 24 });
  block.fills = [];
  column.appendChild(block);
  const title = figma.createText();
  title.fontName = { family: "Inter", style: "Semi Bold" };
  title.characters = SHEET.category;
  title.fontSize = 28;
  title.letterSpacing = { unit: "PERCENT", value: -2 };
  title.fills = [{ type: "SOLID", color: INK }];
  title.name = "Title";
  block.appendChild(title);
  grid = figma.createAutoLayout("HORIZONTAL", { name: "Grid", itemSpacing: 16, counterAxisSpacing: 16 });
  grid.fills = [];
  block.appendChild(grid);
  grid.layoutWrap = "WRAP";
  grid.resize(8 * 160 + 7 * 16, grid.height);
  grid.primaryAxisSizingMode = "FIXED";
  grid.counterAxisSizingMode = "AUTO";
} else grid = block.children.find((n) => n.name === "Grid");

const made = [];
const issues = [];
const notes = [];
for (const icon of SHEET.icons) {
  if (!root.findChild((n) => n.name === `${icon.slug}__stroke`)) continue; // already converted
  const comps = [];
  STYLES.forEach(([key, label], col) => {
    const g = root.findChild((n) => n.name === `${icon.slug}__${key}`);
    if (!g) { issues.push(`missing ${icon.slug}__${key}`); return; }
    const comp = figma.createComponent();
    comp.name = `Style=${label}`;
    comp.fills = [];
    comp.resize(24, 24);
    root.appendChild(comp);
    comp.x = col * SHEET.cell; comp.y = icon.row * SHEET.cell;
    // Flatten into one vector; if Figma can't, keep copies of the shapes as they are.
    const safeFlatten = (nodes, tag) => {
      const copies = nodes.map((n) => { const c = n.clone(); const ax = n.absoluteTransform[0][2], ay = n.absoluteTransform[1][2]; return [c, ax, ay]; });
      try {
        const r = figma.flatten(nodes, comp);
        copies.forEach(([c]) => c.remove());
        return [r];
      } catch {
        notes.push(tag + " kept " + copies.length + " shape(s)");
        return copies.map(([c, ax, ay]) => { comp.appendChild(c); c.x = ax - comp.absoluteTransform[0][2]; c.y = ay - comp.absoluteTransform[1][2]; return c; });
      }
    };
    for (const L of [...g.children]) {
      const base = L.findChild((n) => n.name === "base");
      const cut = L.findChild((n) => n.name === "cut");
      const baseVecs = base.findAll((n) => n.type === "VECTOR");
      if (cut) {
        const cutVecs = cut.findAll((n) => n.type === "VECTOR");
        let b = baseVecs.length > 1 ? figma.union(baseVecs, comp) : baseVecs[0];
        const sub = figma.subtract([b, ...cutVecs], comp);
        // Figma subtracts every layer from the bottom one: make sure the base shape is at the bottom.
        const bi = sub.children.findIndex((c) => c.id === b.id);
        if (bi > 0) sub.insertChild(0, sub.children[bi]);
        for (const v of safeFlatten([sub], icon.slug + "/" + key)) { v.fills = [{ type: "SOLID", color: INK }]; v.name = "Vector"; }
      } else {
        const byOp = new Map();
        for (const v of baseVecs) {
          const k = Math.round(v.opacity * 100);
          if (!byOp.has(k)) byOp.set(k, []);
          byOp.get(k).push(v);
        }
        for (const [k, vs] of byOp) {
          vs.forEach((v) => (v.opacity = 1));
          for (const f of safeFlatten(vs, icon.slug + "/" + key)) {
            f.fills = [{ type: "SOLID", color: INK }];
            f.opacity = k / 100;
            f.name = k === 100 ? "Vector" : "Fill";
          }
        }
      }
    }
    if (!g.removed) g.remove();
    // Every vector must sit inside the 24px frame.
    for (const v of comp.children) if (v.x < -0.01 || v.y < -0.01 || v.x + v.width > 24.01 || v.y + v.height > 24.01) issues.push(`${icon.slug}/${key} out of bounds`);
    comps.push(comp);
  });
  if (comps.length !== 3) continue;
  const set = figma.combineAsVariants(comps, root);
  set.name = icon.name;
  set.description = `${icon.name} · ${SHEET.category}. Tags: ${icon.tags.join(", ")}. Lite Icons (Rahman HP) · free with credit · liteicons.vercel.app`;
  set.layoutMode = "HORIZONTAL";
  set.itemSpacing = 16;
  set.paddingTop = set.paddingBottom = set.paddingLeft = set.paddingRight = 12;
  set.primaryAxisSizingMode = "AUTO"; set.counterAxisSizingMode = "AUTO";
  set.fills = [];
  set.cornerRadius = 8;
  // Card: the set plus a visible name label.
  const card = figma.createAutoLayout("VERTICAL", { name: icon.name, itemSpacing: 4, counterAxisAlignItems: "CENTER", paddingTop: 8, paddingBottom: 12 });
  card.fills = [{ type: "SOLID", color: { r: 250 / 255, g: 250 / 255, b: 250 / 255 } }];
  card.strokes = [{ type: "SOLID", color: { r: 232 / 255, g: 232 / 255, b: 232 / 255 } }];
  card.cornerRadius = 12;
  grid.appendChild(card);
  card.appendChild(set);
  const label = figma.createText();
  label.fontName = { family: "Inter", style: "Regular" };
  label.characters = icon.name;
  label.fontSize = 12;
  label.fills = [{ type: "SOLID", color: MUTED }];
  label.name = "Name";
  card.appendChild(label);
  card.resize(160, card.height);
  card.primaryAxisSizingMode = "AUTO";
  label.textAutoResize = "HEIGHT";
  label.layoutSizingHorizontal = "FILL";
  label.textAlignHorizontal = "CENTER";
  made.push(set.id);
}
const sheetName = root.name;
if (!issues.length) for (const m of root.findChildren((n) => n.name.startsWith("@"))) m.remove();
const leftover = root.children.length;
if (leftover === 0) root.remove();
return { sheet: sheetName, category: SHEET.category, sets: made.length, firstSet: made[0], leftover, issues: issues.slice(0, 20), nIssues: issues.length, notes, gridChildren: grid.children.length, blockId: block.id, columnId: column.id };
