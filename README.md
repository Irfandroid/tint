# Tint

A seed-to-token palette lab. Enter an HSL seed, get a ten-step scale, light and dark tokens, WCAG contrast checks, and copyable CSS.

Live demo: https://irfandroid.github.io/demos/tint/

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, Phosphor icons.

## Run

```bash
npm install
npm run dev
npm run build
```

## What it does

- Generates ten palette steps from one HSL seed.
- Shows contrast ratios against the readable text color and flags failures.
- Exports copyable CSS tokens for light and dark themes.
- Handles invalid hex input without crashing.

Palette math lives in `src/lib/palette.ts`.
