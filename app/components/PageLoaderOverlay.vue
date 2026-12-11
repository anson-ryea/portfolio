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
    Number.parseInt(clean.slice(0, 2), 16) || 239,
    Number.parseInt(clean.slice(2, 4), 16) || 238,
    Number.parseInt(clean.slice(4, 6), 16) || 233,
  ];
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

  const [ir, ig, ib] = parseHexColor(inkHex);
  const [mr, mg, mb] = parseHexColor(mutedHex);
  const [ar, ag, ab] = parseHexColor(accentHex);
  const isAudrye = personaStore.isAudrye;

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function syncSize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(1, Math.round(vw * dpr));
    const targetH = Math.max(1, Math.round(vh * dpr));
    if (canvas!.width !== targetW || canvas!.height !== targetH) {
      canvas!.width = targetW;
      canvas!.height = targetH;
    }
  }

  syncSize();

  const cell = vw < 640 ? 10 : 11;
  const durationMs = 680;

  function drawFrame(progress: number) {
    syncSize();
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

    // 2. Render Bayer-dithered background blocks + ANSON/AUDRYE ASCII glyphs in the circular edge band
    const minBandR = Math.max(0, innerRadius - cell * 1.5);
    const maxBandR = outerRadius + cell * 1.5;

    const minCol = Math.max(0, Math.floor((cx - maxBandR) / cell));
    const maxCol = Math.min(Math.ceil(vw / cell), Math.ceil((cx + maxBandR) / cell));
    const minRow = Math.max(0, Math.floor((cy - maxBandR) / cell));
    const maxRow = Math.min(Math.ceil(vh / cell), Math.ceil((cy + maxBandR) / cell));

    ctx!.font = `600 ${Math.round(cell * 0.92)}px "Geist Mono", ui-monospace, monospace`;
    ctx!.textAlign = "center";
    ctx!.textBaseline = "middle";

    for (let row = minRow; row <= maxRow; row++) {
      const py = (row + 0.5) * cell;
      const dy = py - cy;
      const dy2 = dy * dy;

      for (let col = minCol; col <= maxCol; col++) {
        const px = (col + 0.5) * cell;
        const dx = px - cx;
        const distSq = dx * dx + dy2;

        if (distSq < minBandR * minBandR || distSq > maxBandR * maxBandR) {
          continue;
        }

        const dist = Math.sqrt(distSq);
        const jitter = (hash2d(col + 31, row + 17) - 0.5) * cell * 1.5;
        const t = clamp((dist + jitter - innerRadius) / bandWidth, 0, 1);

        const bayer = (BAYER_4X4[row & 3]![col & 3]! + 0.5) / 16;

        // Outer half of the ring dissolves smoothly from solid bg-canvas via 4x4 Bayer matrix
        const solidProb = smoothstep(0.38, 0.92, t);
        if (solidProb > bayer) {
          ctx!.fillStyle = bgHex;
          ctx!.fillRect(col * cell, row * cell, cell + 0.6, cell + 0.6);
        }

        // ASCII glyphs span the circular transition band, peaking in the middle and fading at both edges
        const glyphEnvelope = smoothstep(0.02, 0.36, t) * (1 - smoothstep(0.76, 0.96, t));
        const glyphDensity = smoothstep(0.04, 0.78, t);
        if (glyphEnvelope <= 0.04 || glyphEnvelope * 1.15 <= bayer * 0.85) {
          continue;
        }

        const glyph = pickGlyph(col, row, glyphDensity, isAudrye);
        const hColor = hash2d(col + 101, row + 53);

        let r = mr;
        let g = mg;
        let b = mb;
        if (hColor > 0.84) {
          r = ar;
          g = ag;
          b = ab;
        } else if (glyphDensity > 0.52 && hColor > 0.42) {
          r = ir;
          g = ig;
          b = ib;
        }

        const alpha = clamp(glyphEnvelope * 0.92, 0, 0.95);
        ctx!.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx!.fillText(glyph, px, py);
      }
    }
  }

  // Paint frame 0 synchronously before hiding the CSS background so there is zero flicker
  drawFrame(0);
  canvasActive.value = true;
  phase.value = "revealing";
  signatureVisible.value = false;

  const startTime = performance.now();
  const step = (now: number) => {
    if (disposed) return;
    const progress = clamp((now - startTime) / durationMs, 0, 1);
    drawFrame(progress);

    if (progress < 1) {
      rafId = requestAnimationFrame(step);
    } else {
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
