#!/usr/bin/env node
/**
 * fable-filament prototype inspector — dependency-free Phase 0 helper.
 *
 * Parses static HTML prototype file(s) and inventories the structure so you can
 * build the editability matrix: sections, repeated components, images, links,
 * text density, and design tokens pulled from inline CSS variables.
 *
 * Usage:
 *   node scripts/inspect-prototype.mjs <file-or-dir> [--json]
 *   node scripts/inspect-prototype.mjs ./prototype/index.html
 *   node scripts/inspect-prototype.mjs ./prototype --json > audit.json
 *
 * No build step, no dependencies — pure Node.
 */

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, extname, relative, basename } from "node:path";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const inputArg = args.find((a) => !a.startsWith("--"));

if (!inputArg) {
  console.error("Usage: node scripts/inspect-prototype.mjs <file-or-dir> [--json]");
  process.exit(1);
}

const input = inputArg.replace(/\\/g, "/");

function collectHtmlFiles(target) {
  if (!existsSync(target)) {
    console.error(`Path not found: ${target}`);
    process.exit(1);
  }
  const st = statSync(target);
  if (st.isFile()) return [target];
  const out = [];
  const SKIP = new Set(["node_modules", ".git", "vendor", "dist", "build"]);
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) {
        if (!SKIP.has(e.name)) walk(p);
      } else if ([".html", ".htm"].includes(extname(e.name).toLowerCase())) {
        out.push(p);
      }
    }
  };
  walk(target);
  return out;
}

const SECTION_RE = /<(section|header|footer|nav|main|article|aside)\b([^>]*)>/gi;
const HEADING_RE = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
const IMG_RE = /<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi;
const BG_IMG_RE = /background(?:-image)?\s*:\s*url\(\s*['"]?([^'")]+)['"]?\s*\)/gi;
const LINK_RE = /<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
const FORM_RE = /<form\b([^>]*)>/gi;
const CSS_VAR_RE = /(--[\w-]+)\s*:\s*([^;{}]+);/g;
const CLASS_RE = /class\s*=\s*["']([^"']+)["']/gi;
const ID_ATTR_RE = /\bid\s*=\s*["']([^"']+)["']/i;
const CLASS_ATTR_RE = /\bclass\s*=\s*["']([^"']+)["']/i;
const TAG_STRIP_RE = /<[^>]+>/g;

function attr(fragment, re) {
  const m = fragment.match(re);
  return m ? m[1] : null;
}

function textOf(html) {
  return html.replace(TAG_STRIP_RE, " ").replace(/\s+/g, " ").trim();
}

function countMatches(str, re) {
  const r = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
  let c = 0;
  while (r.exec(str) !== null) c++;
  return c;
}

function detectRepeatedComponents(html) {
  // Heuristic: class tokens that repeat many times signal a card/list/grid component.
  const counts = new Map();
  let m;
  CLASS_RE.lastIndex = 0;
  while ((m = CLASS_RE.exec(html)) !== null) {
    for (const cls of m[1].split(/\s+/)) {
      if (!cls) continue;
      counts.set(cls, (counts.get(cls) || 0) + 1);
    }
  }
  const CARD_HINT = /(card|item|tile|cell|entry|post|product|dish|hall|slide|grid__|col-|list-item|feature)/i;
  return [...counts.entries()]
    .filter(([cls, n]) => n >= 3 && CARD_HINT.test(cls))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([cls, n]) => ({ class: cls, occurrences: n, likely: "collection (Filament resource)" }));
}

function inspectFile(file) {
  const html = readFileSync(file, "utf8");

  const sections = [];
  let m;
  SECTION_RE.lastIndex = 0;
  while ((m = SECTION_RE.exec(html)) !== null) {
    const tag = m[1].toLowerCase();
    const openTag = m[0];
    sections.push({
      tag,
      id: attr(openTag, ID_ATTR_RE),
      class: attr(openTag, CLASS_ATTR_RE),
    });
  }

  const headings = [];
  HEADING_RE.lastIndex = 0;
  while ((m = HEADING_RE.exec(html)) !== null) {
    headings.push({ level: Number(m[1]), text: textOf(m[2]).slice(0, 120) });
  }

  const images = [];
  IMG_RE.lastIndex = 0;
  while ((m = IMG_RE.exec(html)) !== null) images.push(m[1]);
  BG_IMG_RE.lastIndex = 0;
  while ((m = BG_IMG_RE.exec(html)) !== null) images.push(`(bg) ${m[1]}`);

  const links = [];
  LINK_RE.lastIndex = 0;
  while ((m = LINK_RE.exec(html)) !== null) {
    links.push({ href: m[1], text: textOf(m[2]).slice(0, 60) });
  }

  const cssVars = {};
  CSS_VAR_RE.lastIndex = 0;
  while ((m = CSS_VAR_RE.exec(html)) !== null) {
    const key = m[1].trim();
    const val = m[2].trim();
    if (!(key in cssVars)) cssVars[key] = val;
  }

  const bodyText = textOf(html);

  return {
    file: relative(process.cwd(), file).replace(/\\/g, "/") || basename(file),
    counts: {
      sections: sections.length,
      headings: headings.length,
      images: images.length,
      links: links.length,
      forms: countMatches(html, FORM_RE),
      approxWords: bodyText ? bodyText.split(/\s+/).length : 0,
    },
    sections,
    headings,
    images: [...new Set(images)],
    navLinks: links.filter((l) => l.href.startsWith("#") || l.href.startsWith("/") || l.href.startsWith("./")).slice(0, 40),
    repeatedComponents: detectRepeatedComponents(html),
    designTokens: cssVars,
    suggestedModel: suggestModel(sections, detectRepeatedComponents(html), Object.keys(cssVars).length),
  };
}

function suggestModel(sections, repeated, tokenCount) {
  const notes = [];
  if (repeated.length) {
    notes.push(`Repeated components detected (${repeated.map((r) => r.class).join(", ")}) -> model each as a Filament resource collection.`);
  }
  const hasHeader = sections.some((s) => s.tag === "header" || /nav/i.test(s.class || ""));
  const hasFooter = sections.some((s) => s.tag === "footer");
  if (hasHeader || hasFooter) {
    notes.push("Header/footer present -> global chrome belongs in a Settings singleton (logo, nav, contact, hours).");
  }
  const contentSections = sections.filter((s) => s.tag === "section").length;
  if (contentSections) {
    notes.push(`${contentSections} <section> blocks -> candidate Page + Builder flexible content blocks.`);
  }
  if (tokenCount) {
    notes.push(`${tokenCount} CSS custom properties -> carry into Tailwind v4 theme to preserve design fidelity.`);
  }
  notes.push("Classify each section in the editability matrix: static | singleton | collection | flexible-block.");
  return notes;
}

const files = collectHtmlFiles(input);
const report = {
  inspector: "fable-filament/inspect-prototype.mjs",
  inspectedAt: new Date().toISOString(),
  input,
  fileCount: files.length,
  files: files.map(inspectFile),
};

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
} else {
  for (const f of report.files) {
    console.log(`\n=== ${f.file} ===`);
    console.log(
      `sections=${f.counts.sections} headings=${f.counts.headings} images=${f.counts.images} links=${f.counts.links} forms=${f.counts.forms} words=~${f.counts.approxWords}`,
    );
    if (f.sections.length) {
      console.log("\nSections:");
      for (const s of f.sections) {
        console.log(`  <${s.tag}> id=${s.id || "-"} class="${(s.class || "").slice(0, 60)}"`);
      }
    }
    if (f.repeatedComponents.length) {
      console.log("\nRepeated components (likely collections):");
      for (const r of f.repeatedComponents) {
        console.log(`  .${r.class} x${r.occurrences} -> ${r.likely}`);
      }
    }
    if (Object.keys(f.designTokens).length) {
      console.log("\nDesign tokens (CSS vars):");
      for (const [k, v] of Object.entries(f.designTokens)) {
        console.log(`  ${k}: ${v}`);
      }
    }
    console.log("\nModeling suggestions:");
    for (const n of f.suggestedModel) console.log(`  - ${n}`);
  }
  console.log("\nTip: re-run with --json to capture a machine-readable audit for the editability matrix.");
}
