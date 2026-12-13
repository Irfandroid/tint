export type Theme = "light" | "dark";

export type Swatch = {
  step: number;
  hex: string;
};

export type Tokens = {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  primary: string;
  primaryText: string;
  tint: string;
  tintText: string;
};

export type Palette = {
  seed: string;
  scale: Swatch[];
  light: Tokens;
  dark: Tokens;
};

export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const;

const LIGHTNESS = [97, 93, 86, 78, 68, 57, 47, 38, 29, 20];
const SATURATION_FACTOR = [0.55, 0.7, 0.82, 0.9, 0.97, 1, 1, 0.97, 0.92, 0.85];

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function normalizeHex(value: string): string | null {
  let hex = value.trim().replace(/^#/, "");
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((char) => char + char)
      .join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;
  return `#${hex.toUpperCase()}`;
}

export function hexToRgb(hex: string): [number, number, number] {
  const value = normalizeHex(hex) ?? "#000000";
  return [
    parseInt(value.slice(1, 3), 16),
    parseInt(value.slice(3, 5), 16),
    parseInt(value.slice(5, 7), 16),
  ];
}

export function rgbToHsl([r, g, b]: [number, number, number]): [number, number, number] {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const lightness = (max + min) / 2;

  let hue = 0;
  if (delta !== 0) {
    if (max === red) hue = ((green - blue) / delta) % 6;
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }

  const saturation =
    delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));

  return [hue, saturation * 100, lightness * 100];
}

export function hslToHex(hue: number, saturation: number, lightness: number): string {
  const h = ((hue % 360) + 360) % 360;
  const s = clamp(saturation, 0, 100) / 100;
  const l = clamp(lightness, 0, 100) / 100;
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const segment = h / 60;
  const x = chroma * (1 - Math.abs((segment % 2) - 1));

  let red = 0;
  let green = 0;
  let blue = 0;
  if (segment < 1) [red, green, blue] = [chroma, x, 0];
  else if (segment < 2) [red, green, blue] = [x, chroma, 0];
  else if (segment < 3) [red, green, blue] = [0, chroma, x];
  else if (segment < 4) [red, green, blue] = [0, x, chroma];
  else if (segment < 5) [red, green, blue] = [x, 0, chroma];
  else [red, green, blue] = [chroma, 0, x];

  const match = l - chroma / 2;
  const toHex = (value: number) =>
    Math.round((value + match) * 255)
      .toString(16)
      .padStart(2, "0");

  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`.toUpperCase();
}

export function relativeLuminance(hex: string): number {
  const channels = hexToRgb(hex).map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function contrast(a: string, b: string): number {
  const first = relativeLuminance(a);
  const second = relativeLuminance(b);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

export function readableOn(background: string): string {
  return contrast(background, "#FFFFFF") >= contrast(background, "#101010")
    ? "#FFFFFF"
    : "#101010";
}

export function makePalette(seedInput: string): Palette {
  const seed = normalizeHex(seedInput) ?? "#1B36D6";
  const [hue, seedSaturation] = rgbToHsl(hexToRgb(seed));
  const saturation = clamp(seedSaturation, 38, 82);

  const scale: Swatch[] = STEPS.map((step, index) => ({
    step,
    hex: hslToHex(hue, saturation * SATURATION_FACTOR[index], LIGHTNESS[index]),
  }));

  const at = (step: number) => scale.find((swatch) => swatch.step === step)!.hex;

  // Mid steps can sit in the contrast valley; step down until the label passes AA.
  const pickPrimary = (steps: number[]) => {
    for (const step of steps) {
      const hex = at(step);
      const text = readableOn(hex);
      if (contrast(hex, text) >= 4.5) return { hex, text };
    }
    const hex = at(steps[steps.length - 1]);
    return { hex, text: readableOn(hex) };
  };

  const lightPrimary = pickPrimary([600, 700, 800]);
  const darkPrimary = pickPrimary([400, 300, 200]);

  const light: Tokens = {
    bg: hslToHex(hue, 8, 97),
    surface: hslToHex(hue, 6, 99.5),
    text: hslToHex(hue, 14, 11),
    muted: hslToHex(hue, 8, 42),
    border: hslToHex(hue, 9, 88),
    primary: lightPrimary.hex,
    primaryText: lightPrimary.text,
    tint: at(100),
    tintText: at(900),
  };

  const dark: Tokens = {
    bg: hslToHex(hue, 16, 8),
    surface: hslToHex(hue, 14, 11),
    text: hslToHex(hue, 10, 94),
    muted: hslToHex(hue, 8, 70),
    border: hslToHex(hue, 10, 22),
    primary: darkPrimary.hex,
    primaryText: darkPrimary.text,
    tint: hslToHex(hue, 30, 18),
    tintText: at(200),
  };

  return { seed, scale, light, dark };
}

export const PRESETS = [
  { name: "Cobalt", hex: "#1B36D6" },
  { name: "Clay", hex: "#B4552D" },
  { name: "Forest", hex: "#2F6B4F" },
  { name: "Plum", hex: "#6D3B8E" },
] as const;
