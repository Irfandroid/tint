import { ArrowLeft, Check, Copy, Warning } from "@phosphor-icons/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PRESETS, contrast, makePalette, normalizeHex, readableOn } from "../lib/palette";
import { useTitle } from "../lib/useTitle";

type CopyState = "idle" | "ok" | "fail";

const themeOptions = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

export function Tint() {
  useTitle("Tint - Muhamad Irfan Afriyansyah");
  const [seed, setSeed] = useState<string>(PRESETS[1].hex);
  const [draft, setDraft] = useState<string>(PRESETS[1].hex);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const preRef = useRef<HTMLPreElement>(null);

  const palette = useMemo(() => makePalette(seed), [seed]);
  const tokens = palette[theme];
  const validDraft = normalizeHex(draft) !== null;

  useEffect(() => {
    setDraft(seed);
  }, [seed]);

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = window.setTimeout(() => setCopyState("idle"), 2400);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  const commit = () => {
    const normalized = normalizeHex(draft);
    if (normalized) setSeed(normalized);
    else setDraft(seed);
  };

  const css = useMemo(() => {
    const block = (selector: string, values: typeof palette.light) =>
      `${selector} {
${palette.scale.map((swatch) => `  --color-primary-${swatch.step}: ${swatch.hex};`).join("\n")}
  --color-bg: ${values.bg};
  --color-surface: ${values.surface};
  --color-text: ${values.text};
  --color-muted: ${values.muted};
  --color-border: ${values.border};
  --color-primary: ${values.primary};
  --color-primary-text: ${values.primaryText};
  --color-tint: ${values.tint};
  --color-tint-text: ${values.tintText};
}`;

    return `/* Seed ${palette.seed} */\n${block(":root", palette.light)}\n\n${block(".dark", palette.dark)}`;
  }, [palette]);

  const selectCode = () => {
    if (!preRef.current) return;
    const range = document.createRange();
    range.selectNodeContents(preRef.current);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  };

  const copyCss = () => {
    setCopyState("ok");
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      navigator.clipboard.writeText(css).catch(() => {
        setCopyState("fail");
        selectCode();
      });
    } catch {
      setCopyState("fail");
      selectCode();
    }
  };

  const pairs = [
    { label: "Button label", fg: tokens.primaryText, bg: tokens.primary },
    { label: "Body text", fg: tokens.text, bg: tokens.bg },
    { label: "Muted text", fg: tokens.muted, bg: tokens.bg },
    { label: "Badge text", fg: tokens.tintText, bg: tokens.tint },
  ];

  return (
    <main className="shell py-8 md:py-12">
      <Link to="https://irfandroid.github.io/#work" className="inline-flex items-center gap-2 text-sm text-ink link-quiet">
        <ArrowLeft size={14} weight="regular" />
        Back to work
      </Link>

      <header className="mt-8 border-b border-line pb-8 md:mt-10">
        <p className="meta">Live tool</p>
        <h1 className="mt-3 text-[clamp(2rem,4.4vw,3.2rem)] leading-[1.02] tracking-[-0.035em]">
          Tint
        </h1>
        <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-muted">
          One seed becomes a ten-step scale, light and dark tokens, and a contrast report. Change
          the seed; every swatch and token follows.
        </p>
        <p className="meta mt-4">React, TypeScript, CSS</p>
      </header>

      <section aria-label="Palette lab" className="mt-8 border border-line">
        <div className="flex flex-wrap items-end gap-x-8 gap-y-5 border-b border-line p-4 md:p-6">
          <div>
            <label htmlFor="seed" className="meta block">
              Seed color
            </label>
            <div className="mt-2 flex items-center gap-2">
              <input
                id="seed"
                type="color"
                value={seed}
                onChange={(event) => setSeed(event.target.value.toUpperCase())}
                className="h-11 w-12 cursor-pointer border border-line-strong bg-transparent p-1"
              />
              <input
                type="text"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onBlur={commit}
                onKeyDown={(event) => {
                  if (event.key === "Enter") commit();
                }}
                aria-label="Hex value"
                aria-invalid={!validDraft}
                aria-describedby={!validDraft ? "hex-error" : undefined}
                className={`h-11 w-28 border bg-transparent px-3 font-mono text-sm ${
                  validDraft ? "border-line-strong" : "border-danger"
                }`}
              />
            </div>
            {!validDraft ? (
              <p id="hex-error" className="mt-1 text-xs text-danger">
                Use 6 hex digits.
              </p>
            ) : null}
          </div>

          <div>
            <p className="meta">Presets</p>
            <div role="group" aria-label="Seed presets" className="mt-2 flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  aria-pressed={seed === preset.hex}
                  onClick={() => setSeed(preset.hex)}
                  className={`inline-flex h-11 items-center gap-2 border px-3 text-sm transition-colors duration-150 ease-out ${
                    seed === preset.hex
                      ? "border-ink bg-ink text-paper"
                      : "border-line-strong text-ink hover:border-ink"
                  }`}
                >
                  <span
                    aria-hidden
                    className="h-3 w-3"
                    style={{ backgroundColor: preset.hex }}
                  />
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <div className="md:ml-auto">
            <p className="meta">Preview theme</p>
            <div role="group" aria-label="Preview theme" className="mt-2 flex">
              {themeOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={theme === option.value}
                  onClick={() => setTheme(option.value)}
                  className={`h-11 border px-4 text-sm transition-colors duration-150 ease-out ${
                    theme === option.value
                      ? "border-ink bg-ink text-paper"
                      : "border-line-strong text-ink hover:border-ink"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-8 p-4 md:grid-cols-12 md:p-6">
          <div className="md:col-span-7">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-base">Scale</h2>
              <span className="meta">10 steps</span>
            </div>
            <div className="mt-3 grid grid-cols-5 gap-1 sm:grid-cols-10">
              {palette.scale.map((swatch) => (
                <div
                  key={swatch.step}
                  className="flex h-24 flex-col justify-end gap-0.5 p-2"
                  style={{ backgroundColor: swatch.hex, color: readableOn(swatch.hex) }}
                >
                  <span className="font-mono text-[10px]">{swatch.step}</span>
                  <span className="font-mono text-[9px] opacity-75">{swatch.hex}</span>
                </div>
              ))}
            </div>
            <p className="meta mt-3">
              Seed {palette.seed}. Steps follow the Radix use-case model: backgrounds, borders,
              solid, then text.
            </p>
          </div>

          <div className="md:col-span-5">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-base">Preview</h2>
              <span className="meta">{theme}</span>
            </div>
            <div
              className="mt-3 border p-4"
              style={{ backgroundColor: tokens.bg, borderColor: tokens.border }}
            >
              <div
                className="border p-5"
                style={{ backgroundColor: tokens.surface, borderColor: tokens.border }}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px]" style={{ color: tokens.muted }}>
                    Component preview
                  </span>
                  <span
                    className="px-2 py-1 font-mono text-[10px]"
                    style={{ backgroundColor: tokens.tint, color: tokens.tintText }}
                  >
                    New
                  </span>
                </div>
                <p className="mt-6 text-lg font-semibold" style={{ color: tokens.text }}>
                  Release notes
                </p>
                <p className="mt-2 max-w-[34ch] text-sm leading-relaxed" style={{ color: tokens.muted }}>
                  Palette tokens applied to a real card. Change the seed and the card follows.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <span
                    className="inline-flex h-10 items-center px-4 text-sm"
                    style={{ backgroundColor: tokens.primary, color: tokens.primaryText }}
                  >
                    Publish
                  </span>
                  <span
                    className="inline-flex h-10 items-center border px-4 text-sm"
                    style={{ borderColor: tokens.border, color: tokens.text }}
                  >
                    Preview
                  </span>
                </div>
                <div className="mt-6 flex h-10 items-end gap-1" aria-hidden>
                  {[30, 55, 42, 70, 58, 88, 76].map((height, index) => (
                    <span
                      key={height}
                      className="flex-1"
                      style={{
                        height: `${height}%`,
                        backgroundColor: palette.scale[index + 2].hex,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-line p-4 md:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-base">Contrast</h2>
            <span className="meta">{theme} preview, WCAG 2.2</span>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {pairs.map((pair) => {
              const ratio = contrast(pair.fg, pair.bg);
              const level = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "Fail";
              return (
                <div key={pair.label} className="border border-line p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="meta">{pair.label}</span>
                    <span
                      className={`border px-1.5 py-0.5 font-mono text-[10px] ${
                        level === "Fail" ? "border-danger text-danger" : "border-line"
                      }`}
                    >
                      {level}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <span
                      className="flex h-8 w-8 items-center justify-center font-mono text-[10px]"
                      style={{ backgroundColor: pair.bg, color: pair.fg }}
                    >
                      Aa
                    </span>
                    <span className="font-mono text-xs">{ratio.toFixed(2)}:1</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-t border-line p-4 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base">CSS</h2>
              <p className="meta mt-1">Both themes, ready for :root and .dark</p>
            </div>
            <button type="button" onClick={copyCss} className="btn btn-secondary">
              {copyState === "ok" ? (
                <Check size={15} weight="regular" />
              ) : copyState === "fail" ? (
                <Warning size={15} weight="regular" />
              ) : (
                <Copy size={15} weight="regular" />
              )}
              {copyState === "ok" ? "Copied" : copyState === "fail" ? "Copy failed" : "Copy CSS"}
            </button>
          </div>
          <p role="status" className="meta mt-2">
            {copyState === "ok"
              ? "Copied to clipboard."
              : copyState === "fail"
                ? "Clipboard blocked. The code is selected; copy it manually."
                : ""}
          </p>
          <pre
            ref={preRef}
            className="mt-4 max-h-64 overflow-auto border border-line bg-surface p-4 font-mono text-[11px] leading-relaxed"
          >
            {css}
          </pre>
        </div>
      </section>

      <p className="mt-6 max-w-[64ch] text-xs leading-relaxed text-muted">
        Built from Figma's variable modes for light and dark, and the Radix color scale model for
        step roles. Contrast is computed against WCAG 2.2, not eyeballed.
      </p>
    </main>
  );
}
