# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Rule 25 — Frontend UI Design System

> **Scope:** All frontend projects built with EmkayFoundry.
> Applies on top of Rule 20 (Frontend Next.js architecture). Rule 20 covers _structure_. This rule covers _visual design standards_.
>
> _Adapted from production frontend patterns. Original reference: STUNNING FRONTEND GUIDE by Dhruv Tomar._

---

## 1. The Stack

Always default to this combination:

```
Next.js 15 (App Router) + TypeScript + Tailwind CSS + shadcn/ui
```

**Quick start for any new frontend:**

```bash
npx create-next-app@latest my-app --typescript --tailwind --app --src-dir
cd my-app
npx shadcn@latest init
npx shadcn@latest add button card input dialog sheet sidebar
```

---

## 2. Colour System

### Colour Psychology — Pick Based on Product Type

| Colour            | Emotion                    | Use For                    |
| ----------------- | -------------------------- | -------------------------- |
| Blue `#0A66C2`    | Trust, professionalism     | SaaS, enterprise, finance  |
| Purple `#7C3AED`  | Innovation, creativity     | AI products, tech startups |
| Green `#10B981`   | Growth, success            | FinTech, health, eco       |
| Orange `#F97316`  | Energy, urgency            | CTA buttons, sales pages   |
| Black + White     | Elegance, minimalism       | Portfolios, luxury brands  |
| Dark `#0A0A0A` bg | Modern, developer-friendly | Dev tools, AI interfaces   |

### The 60-30-10 Rule

```
60% — Base/background colour (white or dark)
30% — Secondary colour (cards, sections)
10% — Accent colour (buttons, links, highlights)
```

### Dark Mode Colour Palette

| Element        | Light     | Dark      |
| -------------- | --------- | --------- |
| Background     | `white`   | `#0A0A0A` |
| Card bg        | `#F9FAFB` | `#111111` |
| Border         | `#E5E7EB` | `#1F1F1F` |
| Primary text   | `#111827` | `#F9FAFB` |
| Secondary text | `#6B7280` | `#9CA3AF` |
| Accent         | `#7C3AED` | `#A78BFA` |

**Tailwind dark mode setup:**

```js
// tailwind.config.js
module.exports = {
  darkMode: 'class', // use "media" for system preference
};
```

**Usage pattern:**

```tsx
<div className="bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100">
  <p className="text-gray-600 dark:text-gray-400">Secondary text</p>
  <div className="border border-gray-200 dark:border-gray-800">Card</div>
</div>
```

---

## 3. Typography

### Type Scale

```css
--text-xs: 0.75rem; /* 12px — captions */
--text-sm: 0.875rem; /* 14px — secondary text */
--text-base: 1rem; /* 16px — body text */
--text-lg: 1.125rem; /* 18px — large body */
--text-xl: 1.25rem; /* 20px — section headers */
--text-2xl: 1.5rem; /* 24px — card titles */
--text-3xl: 1.875rem; /* 30px — page headers */
--text-4xl: 2.25rem; /* 36px — hero title */
--text-5xl: 3rem; /* 48px — landing hero */
--text-6xl: 3.75rem; /* 60px — big statement */
```

### Font Combinations

| Combination                        | Best For          |
| ---------------------------------- | ----------------- |
| Inter (body) + Cal Sans (headings) | Modern SaaS       |
| Geist (body) + Geist Mono (code)   | Developer tools   |
| Plus Jakarta Sans                  | Friendly, rounded |
| DM Sans                            | Clean, geometric  |

---

## 4. Spacing

**Rule:** Always use multiples of 4px. Never use arbitrary values.

```
4px, 8px, 12px, 16px, 20px, 24px, 32px, 40px, 48px, 64px, 80px, 96px

Tailwind equivalents:
p-1(4px)  p-2(8px)  p-3(12px)  p-4(16px)  p-6(24px)  p-8(32px)
```

---

## 5. Responsive Design

### Breakpoints (Tailwind)

```
sm:  640px  — Large phones
md:  768px  — Tablets
lg:  1024px — Laptops
xl:  1280px — Desktops
2xl: 1536px — Large screens
```

### Mobile-First Patterns

```tsx
{/* Stack on mobile, grid on desktop */}
<div className="flex flex-col md:flex-row gap-6">

{/* Full width on mobile, half on desktop */}
<div className="w-full md:w-1/2">

{/* Hide on mobile, show on desktop */}
<div className="hidden md:block">

{/* Responsive text */}
<h1 className="text-3xl sm:text-5xl lg:text-7xl">

{/* Responsive padding */}
<section className="px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
```

### The Container Pattern

```tsx
{/* All page content wraps in this — never wider than 1280px */}
<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
```

---

## 6. Animations

### Fade-In on Scroll (No Library Needed)

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';

function useFadeIn() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setVisible(true),
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return {
    ref,
    className: `transition-all duration-700 ${
      visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
    }`,
  };
}

// Usage:
function MySection() {
  const fadeIn = useFadeIn();
  return (
    <div ref={fadeIn.ref} className={fadeIn.className}>
      Fades in on scroll
    </div>
  );
}
```

### Gradient Text

```tsx
<span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
  Gradient Text
</span>
```

### Glow on Hover

```tsx
<div className="relative group">
  <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl blur opacity-0 group-hover:opacity-75 transition duration-500" />
  <div className="relative bg-black rounded-2xl p-6">Content</div>
</div>
```

---

## 7. Performance Checklist

- [ ] Images: use `next/image` with `width`, `height`, and `priority` for above-fold
- [ ] Fonts: use `next/font` — no layout shift, self-hosted
- [ ] Components: mark `"use client"` only when using state, effects, or events
- [ ] Lazy load below-fold sections with `dynamic(() => import(...))`
- [ ] Keep page JS bundle under 100KB — check with `next build`
- [ ] Target Lighthouse score 90+ on all 4 metrics
- [ ] Show loading skeletons, not spinners

---

## 8. Rules for AI Assistants (Enforce These)

When building any frontend in this framework, the AI must follow these rules:

1. Always use Next.js 15 App Router + TypeScript + Tailwind CSS
2. Dark mode by default unless the user specifies otherwise
3. Mobile-first — build for phone first, scale up
4. Spacing: always use Tailwind scale (p-4, gap-6) — never arbitrary values
5. Colours: apply the 60-30-10 rule, suggest palette based on product type
6. Animations: subtle only — fade-in on scroll, hover effects. No jarring transitions
7. Icons: use Lucide React (`npm install lucide-react`)
8. Sidebar navigation: use absolute positioning for icons — flex gap breaks alignment
9. Never use inline styles — always Tailwind classes
10. Never hardcode URLs or API endpoints

---

## 9. Recommended Tools

| Tool                     | Use                          |
| ------------------------ | ---------------------------- |
| shadcn/ui                | Copy-paste component library |
| Lucide React             | Icon set                     |
| Framer Motion            | Advanced animations          |
| Swiper.js                | Carousels/sliders            |
| v0.dev                   | AI UI generation             |
| Coolors.co               | Colour palette generator     |
| Google Fonts / next/font | Typography                   |
