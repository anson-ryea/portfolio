<template>
  <div
    v-if="visible"
    aria-hidden="true"
    class="page-loader-overlay fixed inset-0 z-200 select-none"
    :class="[
      phase === 'loading' ? 'pointer-events-auto' : 'pointer-events-none',
      canvasActive ? 'bg-transparent' : 'bg-canvas',
      reducedFading ? 'opacity-0 transition-opacity duration-200 ease-out' : 'opacity-100',
    ]"
  >
    <canvas
      ref="canvasRef"
      class="pointer-events-none absolute inset-0 block h-full w-full"
      :class="canvasActive ? 'opacity-100' : 'opacity-0'"
    />

    <div
      class="pointer-events-none absolute inset-0 flex items-center justify-center transition duration-300 ease-out"
      :class="signatureVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'"
    >
      <SignatureMark
        class="h-14 animate-pulse sm:h-18"
        :class="phase === 'revealing' ? 'animate-none' : ''"
        tone="ink"
        label=""
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const personaStore = usePersonaStore();

const visible = ref(true);
const phase = ref<"loading" | "revealing">("loading");
const canvasActive = ref(false);
const signatureVisible = ref(true);
const reducedFading = ref(false);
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

let rafId = 0;
let disposed = false;

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeInOutQuart(t: number) {
  return t < 0.5 ? 8 * t * t * t * t : 1 - (-2 * t + 2) ** 4 / 2;
}

function hash2d(x: number, y: number) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function pickGlyph(col: number, row: number, density: number, isAudrye: boolean): string {
  const h = hash2d(col + 19, row + 73);
  const lower = isAudrye ? AUDRYE_LOWER : ANSON_LOWER;
  const upper = isAudrye ? AUDRYE_UPPER : ANSON_UPPER;

  if (density < 0.34) {
    if (h < 0.48) {
      return SPARSE_SYMBOLS[Math.floor(h * 113) % SPARSE_SYMBOLS.length]!;
    }
    return lower[(col + row) % lower.length]!;
  }

  if (density < 0.68) {
    if (h < 0.42) {
      return MID_SYMBOLS[Math.floor(h * 139) % MID_SYMBOLS.length]!;
    }
    return h < 0.72
      ? lower[(col + row * 2) % lower.length]!
      : upper[(col * 3 + row) % upper.length]!;
  }

  if (h < 0.36) {
    return DENSE_SYMBOLS[Math.floor(h * 157) % DENSE_SYMBOLS.length]!;
  }
  return upper[(col + row) % upper.length]!;
}

function sleep(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function waitForHeroImage(maxMs: number) {
  const heroImg = document.querySelector<HTMLImageElement>('main img[fetchpriority="high"]');
  if (!heroImg || (heroImg.complete && heroImg.naturalWidth > 0)) {
    return Promise.resolve();
  }
  return new Promise<void>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      heroImg.removeEventListener("load", finish);
      heroImg.removeEventListener("error", finish);
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(finish, maxMs);
    heroImg.addEventListener("load", finish, { once: true });
    heroImg.addEventListener("error", finish, { once: true });
    if (typeof heroImg.decode === "function") {
      heroImg.decode().then(finish, () => {});
    }
  });
}

function waitForFonts(maxMs: number) {
  if (!("fonts" in document)) {
    return Promise.resolve();
  }
  return Promise.race([document.fonts.ready.then(() => undefined), sleep(maxMs)]);
}

const GLYPH_POOL = {
  anson: Array.from(
    new Set([...SPARSE_SYMBOLS, ...MID_SYMBOLS, ...DENSE_SYMBOLS, ...ANSON_LOWER, ...ANSON_UPPER]),
  ),
  audrye: Array.from(
    new Set([
      ...SPARSE_SYMBOLS,
      ...MID_SYMBOLS,
      ...DENSE_SYMBOLS,
      ...AUDRYE_LOWER,
      ...AUDRYE_UPPER,
    ]),
  ),
};

function buildGlyphAtlas(glyphs: string[], colors: string[], cell: number, dpr: number) {
  const tilePx = Math.max(1, Math.ceil(cell * dpr));
  const atlas = document.createElement("canvas");
  atlas.width = glyphs.length * tilePx;
  atlas.height = colors.length * tilePx;
  const aCtx = atlas.getContext("2d");
  if (!aCtx) return null;

  aCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  aCtx.font = `600 ${Math.round(cell * 0.92)}px "Geist Mono", ui-monospace, monospace`;
  aCtx.textAlign = "center";
  aCtx.textBaseline = "middle";

  const indexMap = new Map<string, number>();
  for (let i = 0; i < glyphs.length; i++) {
    indexMap.set(glyphs[i]!, i);
  }

  for (let c = 0; c < colors.length; c++) {
    aCtx.fillStyle = colors[c]!;
    const cy = (c + 0.5) * cell;
    for (let i = 0; i < glyphs.length; i++) {
      aCtx.fillText(glyphs[i]!, (i + 0.5) * cell, cy);
    }
  }

  return { atlas, tilePx, indexMap };
}

function runCircularDitherReveal() {
  const canvas = canvasRef.value;
  if (!canvas) {
    visible.value = false;
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    visible.value = false;
    return;
  }

  const style = getComputedStyle(document.documentElement);
  const bgHex = style.getPropertyValue("--bg-canvas").trim() || "#efeee9";
  const inkHex = style.getPropertyValue("--ink-primary").trim() || "#202527";
  const mutedHex = style.getPropertyValue("--ink-muted").trim() || "#868c8f";
  const accentHex = style.getPropertyValue("--accent").trim() || "#1d4ed8";

  const isAudrye = personaStore.isAudrye;
  const glyphs = isAudrye ? GLYPH_POOL.audrye : GLYPH_POOL.anson;
  const colors = [mutedHex, inkHex, accentHex];

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let cell = vw < 640 ? 10 : 11;
  let sprite = buildGlyphAtlas(glyphs, colors, cell, dpr);

  function syncSize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    const nextCell = vw < 640 ? 10 : 11;
    const targetW = Math.max(1, Math.round(vw * nextDpr));
    const targetH = Math.max(1, Math.round(vh * nextDpr));
    if (canvas!.width !== targetW || canvas!.height !== targetH) {
      canvas!.width = targetW;
      canvas!.height = targetH;
    }
    if (nextDpr !== dpr || nextCell !== cell || !sprite) {
      dpr = nextDpr;
      cell = nextCell;
      sprite = buildGlyphAtlas(glyphs, colors, cell, dpr);
    }
  }

  syncSize();
  window.addEventListener("resize", syncSize, { passive: true });

  const durationMs = 680;

  function drawFrame(progress: number) {
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.clearRect(0, 0, vw, vh);

    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const bandWidth = clamp(Math.min(vw, vh) * 0.26, 110, 240);
    const cornerRadius = Math.hypot(cx, cy);
    // Start slightly negative so frame 0 is 100% solid bg-canvas before opening from center
    const innerRadius = -bandWidth + easeInOutQuart(progress) * (cornerRadius + bandWidth * 2.15);
    const outerRadius = innerRadius + bandWidth;

    // 1. Fast solid fill outside the dither ring using an even-odd ring path
    ctx!.globalAlpha = 1;
    ctx!.fillStyle = bgHex;
    ctx!.beginPath();
    ctx!.rect(0, 0, vw, vh);
    if (outerRadius > 0) {
      ctx!.moveTo(cx + outerRadius, cy);
      ctx!.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    }
    ctx!.fill("evenodd");

    if (outerRadius <= 0) {
      return;
    }

    // 2. Render Bayer-dithered background blocks + pre-rendered ASCII sprite glyphs in the circular band
    const minBandR = Math.max(0, innerRadius - cell * 1.5);
    const maxBandR = outerRadius + cell * 1.5;
    const minBandRSq = minBandR * minBandR;
    const maxBandRSq = maxBandR * maxBandR;

    const minCol = Math.max(0, Math.floor((cx - maxBandR) / cell));
    const maxCol = Math.min(Math.ceil(vw / cell), Math.ceil((cx + maxBandR) / cell));
    const minRow = Math.max(0, Math.floor((cy - maxBandR) / cell));
    const maxRow = Math.min(Math.ceil(vh / cell), Math.ceil((cy + maxBandR) / cell));

    const invBandWidth = 1 / bandWidth;
    const atlas = sprite?.atlas;
    const tilePx = sprite?.tilePx ?? cell;
    const indexMap = sprite?.indexMap;

    // Pass A: Bayer-dithered solid background squares (single fillStyle, zero state churn)
    ctx!.fillStyle = bgHex;
    for (let row = minRow; row <= maxRow; row++) {
      const py = (row + 0.5) * cell;
      const dy = py - cy;
      const dy2 = dy * dy;
      const bayerRow = BAYER_4X4[row & 3]!;

      for (let col = minCol; col <= maxCol; col++) {
        const dx = (col + 0.5) * cell - cx;
        const distSq = dx * dx + dy2;
        if (distSq < minBandRSq || distSq > maxBandRSq) continue;

        const dist = Math.sqrt(distSq);
        const jitter = (hash2d(col + 31, row + 17) - 0.5) * cell * 1.5;
        const t = clamp((dist + jitter - innerRadius) * invBandWidth, 0, 1);
        const bayer = (bayerRow[col & 3]! + 0.5) / 16;

        if (smoothstep(0.38, 0.92, t) > bayer) {
          ctx!.fillRect(col * cell, row * cell, cell + 0.6, cell + 0.6);
        }
      }
    }

    // Pass B: Blit pre-rendered ASCII glyphs from the offscreen sprite sheet (no fillText per frame)
    if (!atlas || !indexMap) return;

    for (let row = minRow; row <= maxRow; row++) {
      const py = (row + 0.5) * cell;
      const dy = py - cy;
      const dy2 = dy * dy;
      const bayerRow = BAYER_4X4[row & 3]!;
      const drawY = row * cell;

      for (let col = minCol; col <= maxCol; col++) {
        const dx = (col + 0.5) * cell - cx;
        const distSq = dx * dx + dy2;
        if (distSq < minBandRSq || distSq > maxBandRSq) continue;

        const dist = Math.sqrt(distSq);
        const jitter = (hash2d(col + 31, row + 17) - 0.5) * cell * 1.5;
        const t = clamp((dist + jitter - innerRadius) * invBandWidth, 0, 1);
        const bayer = (bayerRow[col & 3]! + 0.5) / 16;

        const glyphEnvelope = smoothstep(0.02, 0.36, t) * (1 - smoothstep(0.76, 0.96, t));
        if (glyphEnvelope <= 0.04 || glyphEnvelope * 1.15 <= bayer * 0.85) continue;

        const glyphDensity = smoothstep(0.04, 0.78, t);
        const glyph = pickGlyph(col, row, glyphDensity, isAudrye);
        const glyphIdx = indexMap.get(glyph);
        if (glyphIdx === undefined) continue;

        const hColor = hash2d(col + 101, row + 53);
        const colorRow = hColor > 0.84 ? 2 : glyphDensity > 0.52 && hColor > 0.42 ? 1 : 0;

        ctx!.globalAlpha = clamp(glyphEnvelope * 0.92, 0, 0.95);
        ctx!.drawImage(
          atlas,
          glyphIdx * tilePx,
          colorRow * tilePx,
          tilePx,
          tilePx,
          col * cell,
          drawY,
          cell,
          cell,
        );
      }
    }

    ctx!.globalAlpha = 1;
  }

  // Paint frame 0 synchronously before hiding the CSS background so there is zero flicker
  drawFrame(0);
  canvasActive.value = true;
  phase.value = "revealing";
  signatureVisible.value = false;

  const cleanup = () => {
    window.removeEventListener("resize", syncSize);
  };

  const startTime = performance.now();
  const step = (now: number) => {
    if (disposed) {
      cleanup();
      return;
    }
    const progress = clamp((now - startTime) / durationMs, 0, 1);
    drawFrame(progress);

    if (progress < 1) {
      rafId = requestAnimationFrame(step);
    } else {
      cleanup();
      visible.value = false;
    }
  };

  rafId = requestAnimationFrame(step);
}

onMounted(async () => {
  await Promise.all([sleep(120), waitForFonts(800), waitForHeroImage(1200)]);
  if (disposed) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    phase.value = "revealing";
    reducedFading.value = true;
    await sleep(220);
    if (!disposed) {
      visible.value = false;
    }
    return;
  }

  runCircularDitherReveal();
});

onBeforeUnmount(() => {
  disposed = true;
  if (rafId) {
    cancelAnimationFrame(rafId);
  }
});
</script>
