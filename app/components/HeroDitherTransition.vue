<template>
  <div ref="containerRef" aria-hidden="true" class="pointer-events-none select-none">
    <canvas ref="canvasRef" class="block h-full w-full" />
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    /** Hero image source to sample pixels from for the dither transition. */
    src: string;
    /** Grid cell size in CSS pixels. */
    cellSize?: number;
  }>(),
  {
    cellSize: 7,
  },
);

const themeStore = useThemeStore();
const personaStore = usePersonaStore();
const $img = useImage();

const containerRef = ref<HTMLDivElement | null>(null);
const canvasRef = ref<HTMLCanvasElement | null>(null);

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const SPARSE_SYMBOLS = [".", "·", ":", "-"];
const MID_SYMBOLS = ["+", ":", "=", "-"];
const DENSE_SYMBOLS = ["#", "%", "*", "+", "="];

const ANSON_LOWER = ["a", "n", "s", "o", "n"];
const ANSON_UPPER = ["A", "N", "S", "O", "N", "5"];
const AUDRYE_LOWER = ["a", "u", "d", "r", "y", "e"];
const AUDRYE_UPPER = ["A", "U", "D", "R", "Y", "E"];

let resizeObserver: ResizeObserver | null = null;
let loadedImg: HTMLImageElement | null = null;
let loadToken = 0;
let rafId = 0;

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

function mix(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function hash2d(x: number, y: number) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function parseHexColor(hex: string): [number, number, number] {
  const clean = hex.trim().replace("#", "");
  if (clean.length === 3) {
    return [
      Number.parseInt(clean[0]! + clean[0]!, 16),
      Number.parseInt(clean[1]! + clean[1]!, 16),
      Number.parseInt(clean[2]! + clean[2]!, 16),
    ];
  }
  return [
    Number.parseInt(clean.slice(0, 2), 16) || 32,
    Number.parseInt(clean.slice(2, 4), 16) || 37,
    Number.parseInt(clean.slice(4, 6), 16) || 39,
  ];
}

function readPalette() {
  const style = getComputedStyle(document.documentElement);
  const surfaceHex = style.getPropertyValue("--bg-surface").trim() || "#f4f2ee";
  const surface = parseHexColor(surfaceHex);
  const elevated = parseHexColor(style.getPropertyValue("--bg-elevated") || surfaceHex);
  const ink = parseHexColor(style.getPropertyValue("--ink-primary") || "#202527");
  const muted = parseHexColor(style.getPropertyValue("--ink-muted") || "#868c8f");
  const accent = parseHexColor(style.getPropertyValue("--accent") || "#1d4ed8");
  return {
    surface,
    elevated,
    ink,
    muted,
    accent,
    isDark: themeStore.isDark,
    isAudrye: personaStore.isAudrye,
  };
}

function sampleHeroPixels(
  img: HTMLImageElement | null,
  heroW: number,
  heroH: number,
  stripH: number,
  cols: number,
  rows: number,
): Uint8ClampedArray | null {
  if (!img || !img.complete || img.naturalWidth === 0 || img.naturalHeight === 0) {
    return null;
  }

  const offscreen = document.createElement("canvas");
  offscreen.width = cols;
  offscreen.height = rows;
  const offCtx = offscreen.getContext("2d", { willReadFrequently: true });
  if (!offCtx) return null;

  // Match CSS `object-cover object-right` (`object-position: 100% 50%`) on the parent hero box
  const scale = Math.max(heroW / img.naturalWidth, heroH / img.naturalHeight);
  const renderedW = img.naturalWidth * scale;
  const renderedH = img.naturalHeight * scale;
  const offsetX = heroW - renderedW;
  const offsetY = (heroH - renderedH) / 2;

  const stripTop = Math.max(0, heroH - stripH);
  const sx = (0 - offsetX) / scale;
  const sy = (stripTop - offsetY) / scale;
  const sw = heroW / scale;
  const sh = stripH / scale;

  offCtx.imageSmoothingEnabled = true;
  offCtx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);

  try {
    return offCtx.getImageData(0, 0, cols, rows).data;
  } catch {
    return null;
  }
}

function pickGlyph(col: number, row: number, weight: number, isAudrye: boolean): string {
  // Subtle inline horizontal whispers of "anson" / "audrye" in the denser core
  if (weight > 0.56) {
    const word = isAudrye ? "audrye" : row % 3 === 0 ? "audrye" : "anson";
    const block = Math.floor(col / 11);
    const localCol = col % 11;
    const whisperSeed = hash2d(block, row * 7 + 3);
    if (whisperSeed > 0.66 && localCol >= 1 && localCol < 1 + word.length) {
      return word[localCol - 1]!;
    }
  }

  const h = hash2d(col, row);

  if (weight < 0.28) {
    return SPARSE_SYMBOLS[Math.floor(h * 97) % SPARSE_SYMBOLS.length]!;
  }

  const useAudrye = isAudrye ? h < 0.74 : h > 0.7;

  if (weight < 0.58) {
    if (h < 0.25) {
      return MID_SYMBOLS[Math.floor(h * 113) % MID_SYMBOLS.length]!;
    }
    const pool = useAudrye ? AUDRYE_LOWER : ANSON_LOWER;
    return pool[Math.floor(h * 131) % pool.length]!;
  }

  if (h < 0.22) {
    return DENSE_SYMBOLS[Math.floor(h * 107) % DENSE_SYMBOLS.length]!;
  }
  const pool = useAudrye ? AUDRYE_UPPER : ANSON_UPPER;
  return pool[Math.floor(h * 149) % pool.length]!;
}

function computeGlyphColor(
  pr: number,
  pg: number,
  pb: number,
  lum: number,
  palette: ReturnType<typeof readPalette>,
  h: number,
  weight: number,
): [number, number, number] {
  const [ir, ig, ib] = palette.ink;
  const [mr, mg, mb] = palette.muted;
  const [ar, ag, ab] = palette.accent;

  // Rare accent glints in the denser band
  if (h > 0.92 && weight > 0.52) {
    return [ar, ag, ab];
  }

  if (palette.isDark) {
    // Keep photo hue/warmth while lifting dark shadows so glyphs stay legible on dark surface
    const lift = lum < 0.36 ? (0.36 - lum) * 1.45 : 0;
    const baseR = mix(pr, ir, 0.22 + lift * 0.45);
    const baseG = mix(pg, ig, 0.22 + lift * 0.45);
    const baseB = mix(pb, ib, 0.22 + lift * 0.45);
    return [
      Math.round(clamp(mix(baseR, mr, 0.18), 0, 255)),
      Math.round(clamp(mix(baseG, mg, 0.18), 0, 255)),
      Math.round(clamp(mix(baseB, mb, 0.18), 0, 255)),
    ];
  }

  // Light mode: preserve photo warmth/color while deepening overly bright highlights toward ink
  const deepen = lum > 0.58 ? (lum - 0.58) * 1.35 : 0;
  const baseR = mix(pr, ir, 0.28 + deepen * 0.55);
  const baseG = mix(pg, ig, 0.28 + deepen * 0.55);
  const baseB = mix(pb, ib, 0.28 + deepen * 0.55);
  return [
    Math.round(clamp(baseR, 0, 255)),
    Math.round(clamp(baseG, 0, 255)),
    Math.round(clamp(baseB, 0, 255)),
  ];
}

function draw() {
  const canvas = canvasRef.value;
  const container = containerRef.value;
  if (!canvas || !container) return;

  const width = Math.max(1, Math.round(container.clientWidth));
  const height = Math.max(1, Math.round(container.clientHeight));
  const parent = container.parentElement;
  const heroW = parent ? Math.max(1, Math.round(parent.clientWidth)) : width;
  const heroH = parent ? Math.max(height, Math.round(parent.clientHeight)) : height;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const palette = readPalette();
  const step = Math.max(props.cellSize, 6);
  const cols = Math.ceil(width / step);
  const rows = Math.ceil(height / step);

  const pixels = sampleHeroPixels(loadedImg, heroW, heroH, height, cols, rows);
  const [sr, sg, sb] = palette.surface;
  const [er, eg, eb] = palette.elevated;
  const [ar, ag, ab] = palette.accent;

  // Smooth surface dissolve backing: photo smoothly hands off to the solid surface by t ≈ 0.64,
  // so there are zero harsh checkerboard blocks while the photo-sampled ASCII takes over.
  const veil = ctx.createLinearGradient(0, 0, 0, height);
  veil.addColorStop(0, `rgba(${sr}, ${sg}, ${sb}, 0)`);
  veil.addColorStop(0.28, `rgba(${sr}, ${sg}, ${sb}, 0.36)`);
  veil.addColorStop(0.54, `rgba(${sr}, ${sg}, ${sb}, 0.88)`);
  veil.addColorStop(0.68, `rgba(${sr}, ${sg}, ${sb}, 1)`);
  veil.addColorStop(1, `rgba(${sr}, ${sg}, ${sb}, 1)`);
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, width, height);

  ctx.font = `500 ${step}px "Geist Mono", ui-monospace, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let row = 0; row < rows; row++) {
    const y = row * step;
    const cy = y + step * 0.5;
    const t = cy / height;

    // Dense photo-sampled ASCII swells in as the photo fades (0.04 -> 0.44),
    // peaks right across the photo-to-surface border (0.44 -> 0.66),
    // and dissolves cleanly into solid --bg-surface (0.62 -> 0.99).
    const fadeIn = smoothstep(0.04, 0.44, t) ** 1.15;
    const fadeOut = (1 - smoothstep(0.6, 0.99, t)) ** 1.25;
    const verticalEnv = fadeIn * fadeOut;
    if (verticalEnv <= 0.008) continue;

    for (let col = 0; col < cols; col++) {
      const x = col * step;
      const cx = x + step * 0.5;

      // Subtle multi-frequency horizontal contour so the mist boundary undulates organically
      const wave =
        0.5 * Math.sin(col * 0.08 + 0.5) +
        0.32 * Math.sin(col * 0.031 - 1.2) +
        0.18 * Math.cos(col * 0.19 + row * 0.14);

      // Sample the hero photo pixel at this exact cell (or synthesize fallback gradient)
      let pr: number;
      let pg: number;
      let pb: number;
      if (pixels) {
        const idx = (row * cols + col) * 4;
        pr = pixels[idx] ?? er;
        pg = pixels[idx + 1] ?? eg;
        pb = pixels[idx + 2] ?? eb;
      } else {
        const synth = 0.5 + 0.5 * Math.sin(col * 0.07 + row * 0.11);
        pr = mix(er, ar, 0.18 + synth * 0.22);
        pg = mix(eg, ag, 0.18 + synth * 0.22);
        pb = mix(eb, ab, 0.18 + synth * 0.22);
      }

      const lum = (0.299 * pr + 0.587 * pg + 0.114 * pb) / 255;
      const toneWeight = palette.isDark
        ? clamp(0.28 + lum * 0.72, 0, 1)
        : clamp(0.26 + (1 - lum) * 0.74, 0, 1);

      // Ordered 4x4 Bayer dithering driven by both the vertical envelope and real image tone
      const density = clamp(verticalEnv * (0.86 + 0.14 * wave) * (0.72 + 0.42 * toneWeight), 0, 1);
      const bayer = (BAYER_4X4[row & 3]![col & 3]! + 0.5) / 16;
      if (density < bayer * 0.94) continue;

      const glyphWeight = clamp(toneWeight * (0.4 + 0.6 * verticalEnv), 0, 1);
      const glyph = pickGlyph(col, row, glyphWeight, palette.isAudrye);
      const h = hash2d(col + 19, row + 43);

      const [r, g, b] = computeGlyphColor(pr, pg, pb, lum, palette, h, glyphWeight);

      const peakAlpha = palette.isDark ? 0.92 : palette.isAudrye ? 0.68 : 0.84;
      const alpha = clamp(
        verticalEnv * peakAlpha * (0.52 + 0.48 * toneWeight) * (0.6 + 0.4 * (1 - bayer)),
        0,
        0.94,
      );

      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
      ctx.fillText(glyph, cx, cy);
    }
  }
}

function scheduleDraw() {
  if (rafId) return;
  rafId = requestAnimationFrame(() => {
    rafId = 0;
    draw();
  });
}

function loadHeroImage(src: string) {
  const token = ++loadToken;
  if (!src) {
    loadedImg = null;
    scheduleDraw();
    return;
  }

  const optimizedSrc = $img(src, { width: 375, quality: 60, format: "webp" });

  function tryLoad(url: string, fallbackUrl?: string) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      if (token !== loadToken) return;
      loadedImg = img;
      scheduleDraw();
    };
    img.onerror = () => {
      if (token !== loadToken) return;
      if (fallbackUrl && fallbackUrl !== url) {
        tryLoad(fallbackUrl);
        return;
      }
      loadedImg = null;
      scheduleDraw();
    };
    img.src = url;
  }

  tryLoad(optimizedSrc, src);
}

watch(
  () => props.src,
  (nextSrc) => {
    loadHeroImage(nextSrc);
  },
);

watch(
  [() => themeStore.resolvedTheme, () => personaStore.persona, () => props.cellSize],
  async () => {
    await nextTick();
    draw();
  },
);

onMounted(() => {
  loadHeroImage(props.src);
  if (containerRef.value) {
    resizeObserver = new ResizeObserver(() => {
      scheduleDraw();
    });
    resizeObserver.observe(containerRef.value);
    if (containerRef.value.parentElement) {
      resizeObserver.observe(containerRef.value.parentElement);
    }
  }
});

onBeforeUnmount(() => {
  loadToken++;
  resizeObserver?.disconnect();
  if (rafId) cancelAnimationFrame(rafId);
});
</script>
