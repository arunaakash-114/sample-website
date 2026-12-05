# Premium Garage Equipment — Digital Dent Puller Machine

A premium, fully responsive product showcase website for **Premium Garage Equipment**, built with
HTML5, CSS3, Bootstrap 5, TypeScript and Bootstrap Icons. No frontend frameworks.

## Project structure

```
premium-garage/
├── index.html
├── css/
│   └── style.css
├── ts/
│   └── main.ts
├── js/
│   └── main.js          ← compiled output of ts/main.ts (already included, ready to run)
└── assets/
    ├── images/
    │   ├── logo-mark.svg
    │   ├── product-dent-puller.svg
    │   ├── product-control-panel.svg
    │   ├── product-accessories.svg
    │   └── product-trolley.svg
    └── icons/
```

## Running

No build step is required — `js/main.js` is already compiled and committed.

1. Open `index.html` in a browser, **or** serve the folder:
   ```bash
   npx serve premium-garage
   ```
2. That's it.

## Recompiling TypeScript (optional)

If you edit `ts/main.ts`, regenerate `js/main.js`:

```bash
npm install -g typescript
tsc ts/main.ts --target ES2017 --lib ES2017,DOM --outFile js/main.js
```

Or add a `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["ES2017", "DOM"],
    "outDir": "js",
    "rootDir": "ts",
    "strict": true,
    "removeComments": false
  },
  "include": ["ts/**/*.ts"]
}
```

## Sections

Hero · Product Features · Technical Specifications · Product Benefits · Gallery (lightbox) ·
About Us · Why Choose Us · Contact & Enquiry · Footer

## Design system

| Token | Value |
|---|---|
| Deep Navy | `#071C38` |
| Royal Blue | `#0756A8` |
| Gold | `#F5B82E` |
| Light Background | `#F4F7FB` |
| Dark Text | `#172337` |

Font: **Poppins** (Google Fonts).

## Features

- Fixed header with scroll shadow; **separate slide-in mobile navigation** (not a scaled desktop nav)
- Scroll-reveal animations via `IntersectionObserver` with staggered delays
- Gallery lightbox with keyboard (← → Esc) and touch-swipe navigation
- Client-side form validation in TypeScript (name, 10-digit mobile, email, product, message)
- Enquiry summary handed off to WhatsApp so the form is genuinely actionable without a backend
- `prefers-reduced-motion` fully respected
- Lazy loading, semantic HTML5, Open Graph + Product JSON-LD, accessible focus states

## Mobile notes

- Tested layout logic for 320 / 360 / 375 / 390 / 414 / 430 px, tablet, laptop and large desktop
- Two-column feature grid with the last card centred
- Specifications render as stacked cards instead of a cramped table
- Animations are transform/opacity only — no layout-shifting or infinite large-element motion
- `overflow-x: hidden` and CSS containment prevent horizontal scroll and jitter

## Images

- The machine artwork (`product-*.svg`) is custom vector illustration of **this** product,
  so no unrelated machinery is presented as the dent puller.
- Workshop / atmosphere photography is loaded live from Unsplash.
- A built-in fallback swaps any failed image for a branded placeholder so the layout never breaks.
