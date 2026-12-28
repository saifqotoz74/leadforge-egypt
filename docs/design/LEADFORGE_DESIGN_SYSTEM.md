# Leads4dev — Design System v2 ("Signal")

> **Status:** Authoritative v2 (replaces v1 completely on branch `redesign/signal`)
> **Concept:** «من الضوضاء للفرصة» — From Noise to Qualified Opportunity
> **Priority:** UX → Clarity → Performance → Craft
> **Mode:** Portfolio / Demo (`نسخة تجريبية` / `Demo`) — no real payment collection
> **Backend:** 100% Frozen (zero edits to `prisma/`, `src/app/api/`, scoring/matching/payment engines)

---

## 1. Hard Invariants (Never Violate)

1. **Pure Bilingualism (AR default + EN):** Every user-facing string comes from `src/messages/ar.json` and `src/messages/en.json` with 100% key parity. Zero Latin leaks in Arabic (outside brand/allowlist), zero Arabic in English.
2. **RTL-First Logical Properties:** Use `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`, `border-s`, `border-e`. Never use `ml-*`, `mr-*`, `pl-*`, `pr-*`, `left-*`, `right-*`, `text-left`, `text-right`. Mirror directional icons with `rtl:-scale-x-100`.
3. **Zero AI Policy:** No sparkles, magic wands, robots, brain icons, or "AI / smart" marketing labels. Every score and price is deterministic and explainable.
4. **Palette Discipline:** Deep obsidian-teal surfaces, pure teal brand ramp, neutral cool text, and **one single warm accent (`#F4B266`) exclusively for `HOT` opportunities**. No purple, no violet, no green.
5. **Accessibility (WCAG 2.2 AA):** All text/background pairs ≥ `4.5:1` (`3:1` for large text/UI). Visible keyboard focus rings. Respect `prefers-reduced-motion: reduce`. All interactive controls have accessible names.
6. **Three.js + SVG Only:** No Spline embeds. Single WebGL `<Canvas>` on the marketing landing page only, lazy-loaded with static fallback and off-screen pause. **Zero 3D or ambient glow inside app routes** (`/leads`, `/dashboard`, `/my-leads`, `/subscription`, `/settings`, `/admin`).
7. **Truthful Portfolio / Demo Copy:** Never invent metrics, clients, or testimonials. Label illustrative records clearly (`مثال توضيحي` / `Illustrative example`) and display a persistent `نسخة تجريبية` / `Demo` badge.

---

## 2. Color Tokens (`src/styles/tokens.css`)

### Dark Default (`[data-theme="dark"]` & `:root`)

| Token | Value | Purpose | Contrast vs `#061312` / `#0C201F` |
|---|---|---|---|
| `--bg-page` (`--bg-canvas`) | `#061312` | Primary canvas | — |
| `--bg-surface` | `#0C201F` | Cards, nav surfaces | — |
| `--bg-subtle` | `#122927` | Nested bands, inputs, hovers | — |
| `--brand` | `#62C0BE` | Primary buttons, links, active markers | `8.83:1` / `7.89:1` |
| `--brand-hover` | `#CBF5F4` | Primary hover highlight | `16.14:1` |
| `--brand-deep` | `#1D5857` | Soft structural accents | — |
| `--text-on-brand` | `#061312` | **Dark text on `#62C0BE`** (never white!) | **`8.83:1` (AAA)** |
| `--text-primary` | `#EAF6F5` | Headlines & body | **`17.12:1` / `15.30:1` (AAA)** |
| `--text-secondary` | `#9FC2C0` | Supporting copy | **`9.87:1` / `8.82:1` (AAA)** |
| `--text-muted` | `#729997` | Captions, placeholders, metadata | **`6.06:1` / `5.41:1` (AA)** |
| `--accent-hot` | `#F4B266` | **HOT opportunity tier only** | **`10.28:1` / `9.18:1` (AAA)** |
| `--border-default` | `rgba(98, 192, 190, 0.14)` | Subtle hairlines | — |
| `--border-strong` | `rgba(98, 192, 190, 0.30)` | Interactive borders | — |
| `--danger-bg` / `--danger-text` | `#2A1212` / `#F2A3A3` | Errors & destructive actions | **`8.83:1` (AAA)** |

### Calm Light Mode (`[data-theme="light"]` — toggleable inside App & Style Guide)

| Token | Value | Contrast |
|---|---|---|
| `--bg-page` | `#F4F7F7` | — |
| `--bg-surface` | `#FFFFFF` | — |
| `--bg-subtle` | `#EAF0F0` | — |
| `--brand` | `#1D5857` | `8.12:1` with `#FFFFFF` text |
| `--text-primary` | `#10201F` | `> 15:1` |
| `--text-secondary` | `#3F5453` | `> 7.5:1` |
| `--text-muted` | `#586E6D` | `> 5.2:1` |
| `--tier-hot-bg` / `--tier-hot-fg` | `#FBF0DF` / `#8A4E0B` | `> 5.6:1` |

---

## 3. Typography

- **Primary Font:** `IBM Plex Sans Arabic` (Arabic + Latin), loaded via `next/font/google`, `display: swap`.
- **Mono Font:** `IBM Plex Mono` strictly for IDs & technical codes (`CodeChip`, `IdChip`).
- **Digits:** Western digits (`0–9`) everywhere with `tabular-nums`. Wrap phones, emails, URLs, prices, and signed deltas (`+45`) in `.ltr-iso`.
- **Forbidden:** `letter-spacing` on Arabic, `uppercase` labels, italics, truncating meaningful names without `title`/`Tooltip`.

---

## 4. Motion & 3D Rules

- **Landing Hero & Story:** Single WebGL `<Canvas>` (`THREE.Points` + custom GLSL `ShaderMaterial` morph targets).
  - Desktop: ~15,000 particles · DPR capped at `1.5` (or `Math.min(dpr, 1.5)` on mobile).
  - Mobile (`< 768px`): ~4,000 particles · DPR capped at `1.5`.
  - Off-screen pause via `IntersectionObserver` + `document.visibilitychange`.
  - Lazy loaded via `next/dynamic(..., { ssr: false })` so HTML headline paints immediately (`LCP ≤ 2.5s`, `CLS ≤ 0.1`).
  - `prefers-reduced-motion: reduce`: static CSS/SVG orb fallback, zero animation loop.
- **Scroll Choreography:** GSAP `ScrollTrigger` reading native scroll (`scrub`), zero scroll-jacking, `ignoreMobileResize: true`.
- **App Routes (`/leads`, `/dashboard`, `/my-leads`, `/subscription`, `/settings`, `/admin`):** Fast, quiet UI transitions (`120–200ms`). Zero 3D, zero ambient glow.

---

## 5. Surface Architecture

- **Marketing (`/`, `/pricing`, Auth):** Always Dark Signal with translucent glass sticky header (`--glass-bg` + subtle `backdrop-blur`).
- **App Shell (`/leads`, `/dashboard`, `/my-leads`, `/subscription`, `/settings`, `/admin`):** Opens in **calm Dark** by default; `ThemeToggle` in `TopBar` switches to **Light** and persists in `localStorage` (`lf_theme`).
