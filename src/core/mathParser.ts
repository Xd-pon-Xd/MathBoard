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

  // Protect already-escaped sequences
  // 1. Common symbols (word-boundary aware where possible)
  for (const [from, to] of Object.entries(SYMBOL_MAP)) {
    if (/^[a-z]+$/i.test(from)) {
      const re = new RegExp(`\\b${from}\\b`, "gi");
      s = s.replace(re, to);
    } else {
      s = s.split(from).join(to);
    }
  }

  // 2. Roots: sqrt(x)  cbrt(x)  root(n,x)
  s = s.replace(/cbrt\(([^)]+)\)/gi, "\\sqrt[3]{$1}");
  s = s.replace(/root\(([^,]+),\s*([^)]+)\)/gi, "\\sqrt[$1]{$2}");
  s = s.replace(/sqrt\(([^)]+)\)/gi, "\\sqrt{$1}");

  // 3. Superscripts and subscripts: x^2  x_1  x^{10} already ok for KaTeX,
  //    but we also support simple a^b and a_b without braces
  s = s.replace(/(\w|\))\^(\w+)/g, "$1^{$2}");
  s = s.replace(/(\w|\))_(\w+)/g, "$1_{$2}");

  // 4. Simple fractions: a/b  →  \frac{a}{b}
  //    We do a conservative pass: only when both sides look like simple expressions
  //    and are not already inside a command.
  s = s.replace(
    /(?<!\\)([a-zA-Z0-9.\\{\\}\\]+)\s*\/\s*([a-zA-Z0-9.\\{\\}\\]+)/g,
    "\\frac{$1}{$2}"
  );

  // 5. Absolute value |x| → \left|x\right|
  s = s.replace(/\|([^|]+)\|/g, "\\left|$1\\right|");

  return s;
}

/** Render raw → HTML via KaTeX (safe for React) */
export function renderKatex(raw: string, displayMode = false): string {
  try {
    // Dynamic import is not needed — katex is a dependency
    // We use the global that will be imported where needed
    const katex = (window as any).__katex || null;
    if (!katex) {
      // Fallback: return escaped text if katex not ready
      return escapeHtml(raw);
    }
    return katex.renderToString(toKatex(raw), {
      throwOnError: false,
      displayMode,
      output: "html",
    });
  } catch {
    return escapeHtml(raw);
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
