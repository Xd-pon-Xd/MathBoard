/**
 * Simple live math syntax → KaTeX converter.
 * Designed for school-level algebra input.
 */

const SYMBOL_MAP: Record<string, string> = {
  pi: "\\pi",
  inf: "\\infty",
  infinity: "\\infty",
  alpha: "\\alpha",
  beta: "\\beta",
  gamma: "\\gamma",
  delta: "\\delta",
  theta: "\\theta",
  lambda: "\\lambda",
  mu: "\\mu",
  sigma: "\\sigma",
  phi: "\\phi",
  omega: "\\omega",
  "<>": "\\neq",
  "!=": "\\neq",
  "<=": "\\le",
  ">=": "\\ge",
  "=>": "\\Rightarrow",
  "<=>": "\\Leftrightarrow",
  "+-": "\\pm",
  "in": "\\in",
  "notin": "\\notin",
  "approx": "\\approx",
  "cdot": "\\cdot",
  "times": "\\times",
  "div": "\\div",
};

/** Convert a single line of user input into KaTeX source */
export function toKatex(raw: string): string {
  if (!raw.trim()) return "";

  let s = raw;

  // 1. Common symbols
  for (const [from, to] of Object.entries(SYMBOL_MAP)) {
    if (/^[a-z]+$/i.test(from)) {
      const re = new RegExp(`\\b${from}\\b`, "gi");
      s = s.replace(re, to);
    } else {
      s = s.split(from).join(to);
    }
  }

  // 2. Roots
  s = s.replace(/cbrt\(([^)]+)\)/gi, "\\sqrt[3]{$1}");
  s = s.replace(/root\(([^,]+),\s*([^)]+)\)/gi, "\\sqrt[$1]{$2}");
  s = s.replace(/sqrt\(([^)]+)\)/gi, "\\sqrt{$1}");

  // 3. Superscripts / subscripts without braces
  s = s.replace(/(\w|\))\^(\w+)/g, "$1^{$2}");
  s = s.replace(/(\w|\))_(\w+)/g, "$1_{$2}");

  // 4. Simple fractions
  s = s.replace(
    /(?<!\\)([a-zA-Z0-9.\\{\\}\\]+)\s*\/\s*([a-zA-Z0-9.\\{\\}\\]+)/g,
    "\\frac{$1}{$2}"
  );

  // 5. Absolute value
  s = s.replace(/\|([^|]+)\|/g, "\\left|$1\\right|");

  // 6. Spaces → non-breaking math spaces (so "a + b" and "hello world" keep gaps)
  //    But don't touch spaces that are already inside \text{} or commands.
  s = s.replace(/ /g, "~");

  return s;
}

/**
 * Render a multi-line raw string to HTML.
 * Each line is rendered separately so line breaks are preserved.
 */
export function renderKatexLines(raw: string): string {
  if (!raw.trim()) {
    return `<span class="placeholder">Текст / формула</span>`;
  }

  const lines = raw.split("\n");
  return lines
    .map((line) => {
      if (line === "") {
        // Empty line → visible vertical gap
        return `<div class="katex-line katex-empty-line">&nbsp;</div>`;
      }
      try {
        // Dynamic import not needed — katex is imported in components
        const katex = (window as any).__katex;
        // Components import katex directly; this helper is used when available
        if (typeof (globalThis as any).katexRender === "function") {
          return `<div class="katex-line">${(globalThis as any).katexRender(line)}</div>`;
        }
        return `<div class="katex-line">${escapeHtml(line)}</div>`;
      } catch {
        return `<div class="katex-line">${escapeHtml(line)}</div>`;
      }
    })
    .join("");
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
