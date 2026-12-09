<template>
  <!-- Hidden SVG displacement filter powering true per-column DOOM screen melt on View Transitions -->
  <svg aria-hidden="true" class="pointer-events-none fixed top-0 left-0 h-0 w-0 overflow-hidden">
    <defs>
      <filter
        id="doom-melt-filter"
        ref="filterRef"
        filterUnits="objectBoundingBox"
        primitiveUnits="userSpaceOnUse"
        color-interpolation-filters="sRGB"
        x="0"
        y="0"
        width="1"
        height="1"
      >
        <feImage
          ref="feImageRef"
          result="disp"
          x="0"
          y="0"
          :width="viewportW"
          :height="viewportH"
          preserveAspectRatio="none"
          image-rendering="pixelated"
          :href="neutralHref"
        />
        <feDisplacementMap
          ref="feDispRef"
          in="SourceGraphic"
          in2="disp"
          scale="0"
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </defs>
  </svg>

  <!-- Canvas melt fallback for browsers without native View Transitions API -->
  <canvas
    v-show="fallbackActive"
    ref="fallbackCanvasRef"
    aria-hidden="true"
    class="pointer-events-none fixed inset-0 z-500 block h-dvh w-dvw"
  />
</template>

<script setup lang="ts">
import type { PersonaMode } from "~/stores/persona";

const personaStore = usePersonaStore();

const filterRef = ref<SVGFilterElement | null>(null);
const feImageRef = ref<SVGFEImageElement | null>(null);
const feDispRef = ref<SVGFEDisplacementMapElement | null>(null);
const fallbackCanvasRef = ref<HTMLCanvasElement | null>(null);
const fallbackActive = ref(false);

const viewportW = ref(1440);
const viewportH = ref(900);
const neutralHref = ref("");

let activeRaf = 0;
let activeToken = 0;

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

/** Creates a valid 1x1 neutral displacement PNG (R=128, G=128 -> zero offset in sRGB). */
function createNeutralPng(): string {
  const c = document.createElement("canvas");
  c.width = 1;
  c.height = 1;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(1, 1);
  img.data[0] = 128;
  img.data[1] = 128;
  img.data[2] = 128;
  img.data[3] = 255;
  ctx.putImageData(img, 0, 0);
  return c.toDataURL("image/png");
}

function syncFilterViewport(vw: number, vh: number) {
  viewportW.value = vw;
  viewportH.value = vh;
  if (feImageRef.value) {
    feImageRef.value.setAttribute("width", String(vw));
    feImageRef.value.setAttribute("height", String(vh));
  }
}

/**
 * Classic DOOM `wipe_initMelt` random-walk initial delays (in DOOM ticks, -15..0).
 * Adjacent columns differ by at most 1 tick, producing authentic jagged peaks & valleys.
 */
function initDoomColumnOffsets(cols: number): Float32Array {
  const y = new Float32Array(cols);
  y[0] = -Math.floor(Math.random() * 16);
  for (let i = 1; i < cols; i++) {
    const r = Math.floor(Math.random() * 3) - 1;
    y[i] = clamp(y[i - 1]! + r, -15, 0);
  }
  return y;
}

/**
 * Advances DOOM `wipe_doMelt` column physics by `dtSeconds`.
 * Returns true once every column has dropped past the bottom of the screen (200 DOOM units).
 */
function stepDoomColumns(y: Float32Array, dtSeconds: number): boolean {
  // ~28 DOOM ticks per second -> classic ~800–900ms full-screen melt
  const ticks = dtSeconds * 28;
  let allDone = true;

  for (let i = 0; i < y.length; i++) {
    let val = y[i]!;
    if (val < 0) {
      val = Math.min(val + ticks, 0);
      allDone = false;
    } else if (val < 200) {
      const dy = val < 16 ? val + 1 : 8;
      val = Math.min(val + dy * ticks, 200);
      if (val < 200) allDone = false;
    }
    y[i] = val;
  }

  return allDone;
}

/**
 * Builds a stepped polygon tracing the jagged melting top edge of the old screen.
 */
function buildMeltClipPolygon(y: Float32Array, cols: number): string {
  const points: string[] = [];
  for (let i = 0; i < cols; i++) {
    const x0 = ((i / cols) * 100).toFixed(2);
    const x1 = (((i + 1) / cols) * 100).toFixed(2);
    const dropPct = (clamp(y[i]! / 200, 0, 1) * 100).toFixed(2);
    points.push(`${x0}% ${dropPct}%`, `${x1}% ${dropPct}%`);
  }
  points.push("100% 100%", "0% 100%");
  return `polygon(${points.join(", ")})`;
}

async function runViewTransitionMelt(
  target: PersonaMode,
  commit: () => void,
  token: number,
): Promise<void> {
  const docEl = document.documentElement;
  const vw = Math.max(1, window.innerWidth);
  const vh = Math.max(1, window.innerHeight);
  syncFilterViewport(vw, vh);

  const cols = clamp(Math.round(vw / 12), 64, 136);
  const y = initDoomColumnOffsets(cols);

  // Use 1:1 horizontal width (vw x 1) so each vertical column has uniform G with zero bilinear wave smearing
  const dispCanvas = document.createElement("canvas");
  dispCanvas.width = vw;
  dispCanvas.height = 1;
  const dispCtx = dispCanvas.getContext("2d");
  const dispImg = dispCtx?.createImageData(vw, 1);

  // Start with scale=0 and valid neutral displacement so frame 0 has literally 0px shift/zoom
  if (feDispRef.value) {
    feDispRef.value.setAttribute("scale", "0");
  }
  if (feImageRef.value && neutralHref.value) {
    feImageRef.value.setAttribute("href", neutralHref.value);
  }
  docEl.style.setProperty("--melt-clip", "none");
  docEl.classList.add("persona-melting");

  let viewTransition: ViewTransition;
  try {
    // Note: never await requestAnimationFrame inside startViewTransition — rendering is paused
    // until the update callback resolves, which would deadlock until the browser's 4s timeout.
    viewTransition = document.startViewTransition(async () => {
      commit();
      await nextTick();
    });
  } catch {
    docEl.classList.remove("persona-melting");
    docEl.style.removeProperty("--melt-clip");
    commit();
    return;
  }

  try {
    await viewTransition.ready;
  } catch {
    docEl.classList.remove("persona-melting");
    docEl.style.removeProperty("--melt-clip");
    return;
  }

  if (token !== activeToken) {
    viewTransition.skipTransition();
    return;
  }

  const fullScale = String(vh * 2);

  await new Promise<void>((resolve) => {
    let lastTime = performance.now();

    const frame = (now: number) => {
      if (token !== activeToken) {
        resolve();
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const done = stepDoomColumns(y, dt);

      // Update 1:1 per-pixel horizontal displacement strip so adjacent columns stay razor-sharp
      if (dispCtx && dispImg && feImageRef.value && feDispRef.value) {
        const data = dispImg.data;
        let anyDropped = false;
        for (let i = 0; i < cols; i++) {
          const frac = clamp(y[i]! / 200, 0, 1);
          if (frac > 0) anyDropped = true;
          const g = clamp(Math.round(128 - frac * 127), 0, 128);
          const xStart = Math.floor((i * vw) / cols);
          const xEnd = Math.floor(((i + 1) * vw) / cols);
          for (let px = xStart; px < xEnd; px++) {
            const idx = px * 4;
            data[idx] = 128;
            data[idx + 1] = g;
            data[idx + 2] = 128;
            data[idx + 3] = 255;
          }
        }
        dispCtx.putImageData(dispImg, 0, 0);
        feImageRef.value.setAttribute("href", dispCanvas.toDataURL("image/png"));
        feDispRef.value.setAttribute("scale", anyDropped ? fullScale : "0");
      }

      docEl.style.setProperty("--melt-clip", buildMeltClipPolygon(y, cols));

      if (done) {
        activeRaf = 0;
        resolve();
        return;
      }

      activeRaf = requestAnimationFrame(frame);
    };

    activeRaf = requestAnimationFrame(frame);
  });

  if (token === activeToken) {
    viewTransition.skipTransition();
    docEl.classList.remove("persona-melting");
    docEl.style.removeProperty("--melt-clip");
    if (feDispRef.value) {
      feDispRef.value.setAttribute("scale", "0");
    }
    if (feImageRef.value && neutralHref.value) {
      feImageRef.value.setAttribute("href", neutralHref.value);
    }
  }
}

async function runFallbackCanvasMelt(
  _target: PersonaMode,
  commit: () => void,
  token: number,
): Promise<void> {
  const style = getComputedStyle(document.documentElement);
  const oldCanvas = style.getPropertyValue("--bg-canvas").trim() || "#1a1f20";
  const oldSurface = style.getPropertyValue("--bg-surface").trim() || "#202627";
  const oldAccent = style.getPropertyValue("--accent").trim() || "#1d4ed8";

  const canvas = fallbackCanvasRef.value;
  if (!canvas) {
    commit();
    return;
  }

  const vw = Math.max(1, window.innerWidth);
  const vh = Math.max(1, window.innerHeight);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(vw * dpr);
  canvas.height = Math.round(vh * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    commit();
    return;
  }

  fallbackActive.value = true;
  commit();
  await nextTick();

  const cols = clamp(Math.round(vw / 12), 64, 136);
  const colW = vw / cols;
  const y = initDoomColumnOffsets(cols);

  await new Promise<void>((resolve) => {
    let lastTime = performance.now();

    const frame = (now: number) => {
      if (token !== activeToken) {
        resolve();
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const done = stepDoomColumns(y, dt);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      for (let i = 0; i < cols; i++) {
        const dropPx = (clamp(y[i]! / 200, 0, 1) * vh) | 0;
        if (dropPx >= vh) continue;

        const x = i * colW;
        ctx.fillStyle = i % 2 === 0 ? oldSurface : oldCanvas;
        ctx.fillRect(x, dropPx, colW + 0.75, vh - dropPx);

        // Crisp accent glint right along the melting leading edge
        ctx.fillStyle = oldAccent;
        ctx.fillRect(x, dropPx, colW + 0.75, 2);
      }

      if (done) {
        activeRaf = 0;
        resolve();
        return;
      }

      activeRaf = requestAnimationFrame(frame);
    };

    activeRaf = requestAnimationFrame(frame);
  });

  if (token === activeToken) {
    fallbackActive.value = false;
  }
}

async function runDoomMelt(target: PersonaMode, commit: () => void) {
  const token = ++activeToken;
  if (activeRaf) {
    cancelAnimationFrame(activeRaf);
    activeRaf = 0;
  }

  if (typeof document.startViewTransition === "function") {
    await runViewTransitionMelt(target, commit, token);
  } else {
    await runFallbackCanvasMelt(target, commit, token);
  }
}

function handleResize() {
  syncFilterViewport(window.innerWidth, window.innerHeight);
}

onMounted(() => {
  neutralHref.value = createNeutralPng();
  syncFilterViewport(window.innerWidth, window.innerHeight);
  window.addEventListener("resize", handleResize, { passive: true });
  personaStore.registerTransitionRunner(runDoomMelt);
});

onBeforeUnmount(() => {
  activeToken++;
  if (activeRaf) cancelAnimationFrame(activeRaf);
  window.removeEventListener("resize", handleResize);
  document.documentElement.classList.remove("persona-melting");
  document.documentElement.style.removeProperty("--melt-clip");
  personaStore.registerTransitionRunner(null);
});
</script>
