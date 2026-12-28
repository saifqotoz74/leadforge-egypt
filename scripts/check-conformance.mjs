#!/usr/bin/env node
/**
 * Leads4dev — Design System v2 ("Signal") Conformance Checker
 *
 * Enforces v2 invariants ONLY:
 *  1. No default Tailwind palette leaks (purple, violet, green, slate, gray, etc.)
 *  2. No raw white/black utilities (use semantic fg/bg tokens)
 *  3. No raw hex/rgb/hsl colors in UI components (allowed in tokens.css and 3D shader/scene modules)
 *  4. No physical direction utilities (RTL-first: use ms/me/ps/pe/start/end/text-start/text-end)
 *  5. No forbidden AI icons (Sparkles, Wand, Bot, Brain, Stars)
 *  6. No uppercase classes (Arabic readability invariant)
 *  7. Undefined CSS variables var(--*)
 *  8. truncate requires title or aria-label
 *  9. Dead Tailwind utility class detection
 *
 * Intentionally ALLOWED in v2:
 *  - Dark-first Signal palette (`--bg-canvas`, `--accent-hot`, etc.)
 *  - Subtle glassmorphism (`backdrop-blur`, `bg-glass`) on sticky nav / marketing panels
 *  - Custom radial signal glow via token (`--signal-glow`)
 *  - Three.js GLSL shader files under src/features/landing/signal/
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src');

function shouldExcludeFile(relPath) {
  const normalized = relPath.replace(/\\/g, '/');
  if (normalized === 'src/styles/tokens.css') return true;
  if (normalized === 'src/app/design-system/page.tsx') return true; // Docs page displays hex token labels
  if (normalized === 'src/app/manifest.ts') return true;
  if (normalized.startsWith('src/features/landing/signal/')) return true; // WebGL / GLSL shaders
  if (normalized.startsWith('src/features/lab/')) return true; // Experimental WebGL / GLSL shaders
  if (normalized.startsWith('src/lib/')) return true;
  if (normalized.startsWith('src/app/api/')) return true;
  if (normalized.startsWith('src/messages/')) return true;
  if (normalized.includes('.test.') || normalized.includes('.spec.')) return true;
  if (normalized.startsWith('tests/')) return true;
  return false;
}

function getAllSourceFiles(dir, fileList = []) {
  const items = fs.readdirSync(dir);
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      getAllSourceFiles(fullPath, fileList);
    } else if (/\.(ts|tsx|css)$/.test(item)) {
      const relPath = path.relative(ROOT_DIR, fullPath).replace(/\\/g, '/');
      if (!shouldExcludeFile(relPath)) {
        fileList.push({ fullPath, relPath });
      }
    }
  }
  return fileList;
}

const PALETTE_REGEX =
  /\b(bg|text|border|ring|fill|stroke|divide|outline|decoration|placeholder|accent|caret|shadow)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g;
const RAW_BW_REGEX = /\b(bg|text|border)-(white|black)\b/g;
const RAW_COLOR_REGEX = /(#[0-9a-fA-F]{3,8}\b|rgb\(|rgba\(|hsl\()/g;
const PHYSICAL_DIR_REGEX =
  /\b(ml|mr|pl|pr)-\d|\b(left|right)-\d|text-(left|right)|border-(l|r)\b|rounded-(l|r|tl|tr|bl|br)\b|space-[xy]-reverse|flex-row-reverse/g;
const FORBIDDEN_ICONS_REGEX =
  /import\s+{[^}]*\b(Sparkles|Sparkle|Wand|Wand2|Stars|Bot|BrainCircuit|Brain)\b[^}]*}\s+from\s+['"]lucide-react['"]/g;
const UPPERCASE_REGEX = /\buppercase\b/g;
const TRUNCATE_REGEX = /\btruncate\b/g;

const TOKENS_CSS_PATH = path.join(SRC_DIR, 'styles', 'tokens.css');
const DEFINED_CSS_TOKENS = new Set();
if (fs.existsSync(TOKENS_CSS_PATH)) {
  const tokensContent = fs.readFileSync(TOKENS_CSS_PATH, 'utf8');
  const tokenRegex = /(--[a-zA-Z0-9_-]+)\s*:/g;
  let m;
  while ((m = tokenRegex.exec(tokensContent)) !== null) {
    DEFINED_CSS_TOKENS.add(m[1]);
  }
}

const CUSTOM_EXCLUSIONS = new Set([
  'ltr-iso',
  'tabular',
  'tabular-nums',
  'no-scrollbar',
  'signal-glow-bg',
  'glass-nav',
  'glass-card',
  'glass-card-highlight',
  'glass-card-hot',
  'glass-pill',
  'wash-hero',
  'wash-sweep',
  'wash-bento',
  'wash-pricing',
  'wash-hot',
  'cta-solid-card',
  'type-display',
  'type-h2',
  'type-h3',
  'type-body',
  'type-small',
  'landing-section',
  'container-1200',
  'scroll-progress-bar',
  'score-bar-fill',
]);

const TAILWIND_PREFIXES = [
  'bg-', 'text-', 'border-', 'divide-', 'ring-', 'rounded-', 'shadow-',
  'p-', 'px-', 'py-', 'pt-', 'pb-', 'ps-', 'pe-', 'pl-', 'pr-',
  'm-', 'mx-', 'my-', 'mt-', 'mb-', 'ms-', 'me-', 'ml-', 'mr-',
  'gap-', 'grid-', 'flex-', 'w-', 'h-', 'min-w-', 'min-h-', 'max-w-', 'max-h-',
  'top-', 'bottom-', 'start-', 'end-', 'left-', 'right-', 'z-', 'opacity-',
  'transition-', 'duration-', 'ease-', 'font-', 'leading-', 'tracking-',
  'cursor-', 'overflow-', 'line-clamp-', 'items-', 'justify-', 'content-',
  'self-', 'col-', 'row-', 'space-', 'whitespace-', 'break-', 'select-',
  'scale-', 'rotate-', 'animate-', 'blur-', 'backdrop-blur-', 'aspect-',
  'outline-', 'decoration-', 'stroke-', 'fill-', 'inset-', 'size-',
];

const TAILWIND_STANDALONE = new Set([
  'flex', 'inline-flex', 'grid', 'inline-grid', 'block', 'inline-block', 'inline',
  'hidden', 'absolute', 'relative', 'fixed', 'sticky', 'static',
  'container', 'sr-only', 'not-sr-only', 'truncate', 'border',
  'capitalize', 'uppercase', 'lowercase', 'italic', 'not-italic',
  'underline', 'no-underline', 'line-through',
  'transition', 'grow', 'shrink', 'shrink-0', 'grow-0',
]);

function isTailwindLike(token) {
  if (!token || typeof token !== 'string') return false;
  if (token.includes('${') || token.includes('}') || token.includes('?') || token.includes('`')) return false;
  if (['true', 'false', 'null', 'undefined', '&&', '||', '===', '!==', '==', '!='].includes(token)) return false;
  if (/^[0-9]+$/.test(token)) return false;
  const parts = token.split(':');
  const base = parts[parts.length - 1];
  return TAILWIND_PREFIXES.some((p) => base.startsWith(p)) || TAILWIND_STANDALONE.has(base);
}

function getCompiledTailwindClasses() {
  const tmpCssPath = path.join(ROOT_DIR, '.tmp-conformance-tailwind.css');
  const compiledClasses = new Set();
  try {
    execSync(`npx tailwindcss -i src/app/globals.css -o "${tmpCssPath}"`, {
      cwd: ROOT_DIR,
      stdio: 'pipe',
    });
    if (fs.existsSync(tmpCssPath)) {
      const css = fs.readFileSync(tmpCssPath, 'utf8');
      const classRegex = /\.((?:\\.|[a-zA-Z0-9_\-\/\[\]%#])+)/g;
      let m;
      while ((m = classRegex.exec(css)) !== null) {
        compiledClasses.add(m[1].replace(/\\(.)/g, (_, c) => c));
      }
      fs.unlinkSync(tmpCssPath);
    }
  } catch (err) {
    console.warn('Warning: Tailwind dead-class check skipped:', err.message);
  }
  return compiledClasses;
}

function checkFile(fileObj, compiledClasses) {
  const content = fs.readFileSync(fileObj.fullPath, 'utf8');
  const lines = content.split('\n');
  const violations = [];

  lines.forEach((line, index) => {
    const lineNum = index + 1;
    const trimmed = line.trim();
    const isComment =
      trimmed.startsWith('//') ||
      trimmed.startsWith('/*') ||
      trimmed.startsWith('*') ||
      trimmed.startsWith('{/*');

    if (isComment) return;

    let match;
    while ((match = PALETTE_REGEX.exec(line)) !== null) {
      violations.push({ rule: 'Palette', line: lineNum, match: match[0] });
    }
    while ((match = RAW_BW_REGEX.exec(line)) !== null) {
      violations.push({ rule: 'Raw B/W', line: lineNum, match: match[0] });
    }
    if (!fileObj.relPath.endsWith('icon.svg')) {
      while ((match = RAW_COLOR_REGEX.exec(line)) !== null) {
        if (!line.includes('/* v2-allow-color:')) {
          violations.push({ rule: 'Raw color', line: lineNum, match: match[0] });
        }
      }
    }
    while ((match = PHYSICAL_DIR_REGEX.exec(line)) !== null) {
      violations.push({ rule: 'Physical RTL', line: lineNum, match: match[0] });
    }
    while ((match = UPPERCASE_REGEX.exec(line)) !== null) {
      violations.push({ rule: 'Uppercase', line: lineNum, match: match[0] });
    }

    const varRegex = /var\(\s*(--[a-zA-Z0-9_-]+)/g;
    while ((match = varRegex.exec(line)) !== null) {
      if (!DEFINED_CSS_TOKENS.has(match[1])) {
        violations.push({ rule: 'Undefined token', line: lineNum, match: match[1] });
      }
    }

    while ((match = TRUNCATE_REGEX.exec(line)) !== null) {
      const surrounding = lines.slice(Math.max(0, index - 3), Math.min(lines.length, index + 4)).join(' ');
      if (!/title=|Tooltip|tooltip|aria-label/i.test(surrounding)) {
        violations.push({ rule: 'Truncate without label', line: lineNum, match: match[0] });
      }
    }

    if (compiledClasses.size > 0 && !fileObj.relPath.endsWith('.css') && !/^\s*(transition|animation|background|boxShadow|transform)\s*:/.test(line)) {
      const stringMatches = line.match(/(?:className\s*=\s*|cn\(|clsx\(|cva\(|["'`])([^"'`]+)["'`]/g);
      if (stringMatches) {
        for (const sm of stringMatches) {
          const raw = sm.replace(/^(?:className\s*=\s*|cn\(|clsx\(|cva\()?\s*["'`]|["'`]$/g, '');
          const tokens = raw.split(/\s+/).map((t) => t.trim()).filter(Boolean);
          for (const token of tokens) {
            if (CUSTOM_EXCLUSIONS.has(token)) continue;
            if (token.startsWith('[')) continue;
            if (isTailwindLike(token) && !compiledClasses.has(token)) {
              violations.push({ rule: 'Dead Tailwind class', line: lineNum, match: token });
            }
          }
        }
      }
    }
  });

  let iconMatch;
  while ((iconMatch = FORBIDDEN_ICONS_REGEX.exec(content)) !== null) {
    violations.push({ rule: 'Forbidden AI icon', line: 1, match: iconMatch[1] });
  }

  return { file: fileObj.relPath, violations };
}

function main() {
  console.log('Leads4dev v2 (Signal) — Running Conformance Checker...');
  const files = getAllSourceFiles(SRC_DIR);
  const compiledClasses = getCompiledTailwindClasses();
  const reports = files.map((f) => checkFile(f, compiledClasses)).filter((r) => r.violations.length > 0);

  let total = 0;
  for (const r of reports) {
    total += r.violations.length;
    console.log(`\n[FILE] ${r.file} (${r.violations.length}):`);
    for (const v of r.violations) {
      console.log(`  Line ${v.line}: [${v.rule}] -> "${v.match}"`);
    }
  }

  console.log(`\nScanned ${files.length} files. Total violations: ${total} across ${reports.length} files.`);
  if (total > 0 && !process.argv.includes('--report-only')) {
    process.exit(1);
  }
}

main();
