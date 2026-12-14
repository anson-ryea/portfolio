<template>
  <div
    ref="boardRef"
    class="relative w-full overflow-hidden border border-grid bg-canvas/75 transition-colors duration-200"
  >
    <!-- Subtle editorial ASCII + Bayer halftone backdrop canvas -->
    <canvas
      ref="backdropRef"
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 z-0 block h-full w-full select-none"
    />

    <!-- Desktop Interactive Overlapping Artifact Board -->
    <div class="relative z-10 hidden h-152 w-full md:block lg:h-164">
      <div
        v-for="item in items"
        :key="item.id"
        role="group"
        :aria-label="getBoardItemLabel(item)"
        data-cursor="drag"
        class="absolute cursor-grab touch-none select-none active:cursor-grabbing"
        :style="cardStyle(item)"
        @dragstart.prevent
        @pointerdown="onPointerDown($event, item)"
      >
        <BoardCard
          :item="item"
          :is-dragging="draggingId === item.id"
          :show-note="openNoteId === item.id"
        />
      </div>
    </div>

    <!-- Mobile / Tablet Compact Editorial Grid -->
    <div class="relative z-10 grid grid-cols-2 gap-3 p-3 md:hidden">
      <div
        v-for="item in items"
        :key="`m-${item.id}`"
        :class="mobileSpanClass(item)"
        @click="item.kind === 'photo' ? toggleNote(item.id) : undefined"
      >
        <BoardCard :item="item" :show-note="openNoteId === item.id" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getBoardItemLabel, type BoardItem } from "~/types/board";

const props = defineProps<{
  items: BoardItem[];
}>();

const emit = defineEmits<{
  dirtyChange: [dirty: boolean];
}>();

const themeStore = useThemeStore();
const personaStore = usePersonaStore();

const boardRef = ref<HTMLDivElement | null>(null);
const backdropRef = ref<HTMLCanvasElement | null>(null);

interface CardTransform {
  dx: number;
  dy: number;
  z: number;
}

const transforms = reactive<Record<string, CardTransform>>({});
const draggingId = ref<string | null>(null);
const openNoteId = ref<string | null>(null);
const isDirty = ref(false);

let topZ = 20;
let activePointerId: number | null = null;
let dragItemId: string | null = null;
let dragStartX = 0;
let dragStartY = 0;
let originDx = 0;
let originDy = 0;
let maxPointerDist = 0;
let resizeObserver: ResizeObserver | null = null;
let backdropObserver: IntersectionObserver | null = null;
let backdropActivated = false;
let backdropRaf = 0;

function resetLayout() {
  for (const key of Object.keys(transforms)) {
    delete transforms[key];
  }
  topZ = 20;
  openNoteId.value = null;
  if (isDirty.value) {
    isDirty.value = false;
    emit("dirtyChange", false);
  }
}

defineExpose({
  resetLayout,
  isDirty,
});

watch(
  () => props.items.map((item) => item.id).join("|"),
  () => {
    resetLayout();
  },
);

function mobileSpanClass(item: BoardItem): string {
  return item.kind === "photo" ? "col-span-1" : "col-span-2";
}

function cardStyle(item: BoardItem) {
  const tr = transforms[item.id];
  const dx = tr?.dx ?? 0;
  const dy = tr?.dy ?? 0;
  const z = tr?.z ?? item.z ?? 1;
  return {
    left: `${item.x}%`,
    top: `${item.y}%`,
    width: `${item.w}%`,
    zIndex: z,
    transform: dx || dy ? `translate3d(${dx}px, ${dy}px, 0)` : undefined,
  };
}

function ensureTransform(item: BoardItem): CardTransform {
  if (!transforms[item.id]) {
    transforms[item.id] = { dx: 0, dy: 0, z: item.z ?? 1 };
  }
  return transforms[item.id]!;
}

function toggleNote(id: string) {
  openNoteId.value = openNoteId.value === id ? null : id;
}

function onPointerDown(event: PointerEvent, item: BoardItem) {
  if (event.button !== 0) return;
  event.preventDefault();

  const targetEl = event.currentTarget as HTMLElement | null;
  if (!targetEl) return;

  const tr = ensureTransform(item);
  if (tr.z < topZ) {
    topZ += 1;
    tr.z = topZ;
  }

  activePointerId = event.pointerId;
  dragItemId = item.id;
  dragStartX = event.clientX;
  dragStartY = event.clientY;
  originDx = tr.dx;
  originDy = tr.dy;
  maxPointerDist = 0;

  targetEl.setPointerCapture?.(event.pointerId);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
}

function onPointerMove(event: PointerEvent) {
  if (event.pointerId !== activePointerId || !dragItemId) return;

  const dxRaw = event.clientX - dragStartX;
  const dyRaw = event.clientY - dragStartY;
  maxPointerDist = Math.max(maxPointerDist, Math.hypot(dxRaw, dyRaw));

  const tr = transforms[dragItemId];
  const board = boardRef.value;
  if (!tr || !board) return;

  // Keep dragged cards within comfortable visual bounds of the board
  const maxX = board.clientWidth * 0.72;
  const maxY = board.clientHeight * 0.65;
  tr.dx = Math.min(Math.max(originDx + dxRaw, -maxX), maxX);
  tr.dy = Math.min(Math.max(originDy + dyRaw, -maxY), maxY);

  if (maxPointerDist > 4) {
    draggingId.value = dragItemId;
    if (!isDirty.value) {
      isDirty.value = true;
      emit("dirtyChange", true);
    }
  }
}

function onPointerUp(event: PointerEvent) {
  if (event.pointerId !== activePointerId) return;

  const clickedId = dragItemId;
  const wasClick = maxPointerDist <= 4;

  activePointerId = null;
  dragItemId = null;
  draggingId.value = null;

  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("pointerup", onPointerUp);
  window.removeEventListener("pointercancel", onPointerUp);

  if (wasClick && clickedId) {
    const item = props.items.find((entry) => entry.id === clickedId);
    if (item?.kind === "photo") {
      toggleNote(clickedId);
    }
  }
}

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const BACKDROP_GLYPHS = [".", "·", ":", "-", "=", "+", ";", "0", "1"];

function hash2d(x: number, y: number) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.trim().replace("#", "");
  return [
    Number.parseInt(clean.slice(0, 2), 16) || 134,
    Number.parseInt(clean.slice(2, 4), 16) || 140,
    Number.parseInt(clean.slice(4, 6), 16) || 143,
  ];
}

function drawBackdrop() {
  const canvas = backdropRef.value;
  const container = boardRef.value;
  if (!canvas || !container) return;

  const width = Math.max(1, Math.round(container.clientWidth));
  const height = Math.max(1, Math.round(container.clientHeight));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const style = getComputedStyle(document.documentElement);
  const [mr, mg, mb] = parseHex(style.getPropertyValue("--ink-muted") || "#868c8f");
  const [ar, ag, ab] = parseHex(style.getPropertyValue("--accent") || "#1d4ed8");
  const isDark = themeStore.isDark;

  // 1. Subtle sparse monospace ASCII/punctuation ribbons across the board canvas
  const step = 11;
  const cols = Math.ceil(width / step);
  const rows = Math.ceil(height / step);
  ctx.font = `9px "Geist Mono", ui-monospace, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let row = 0; row < rows; row++) {
    const bandWave = Math.sin(row * 0.24) * Math.cos(row * 0.09 + 0.7);
    if (bandWave < 0.08) continue;

    for (let col = 0; col < cols; col++) {
      const h = hash2d(col + 31, row + 17);
      const cluster = 0.5 + 0.5 * Math.sin(col * 0.07 + row * 0.13);
      if (h > 0.19 * cluster) continue;

      const glyph = BACKDROP_GLYPHS[Math.floor(h * 193) % BACKDROP_GLYPHS.length]!;
      const alpha = (isDark ? 0.2 : 0.24) * (0.4 + 0.6 * cluster);
      ctx.fillStyle = `rgba(${mr}, ${mg}, ${mb}, ${alpha.toFixed(3)})`;
      ctx.fillText(glyph, (col + 0.5) * step, (row + 0.5) * step);
    }
  }

  // 2. Crisp Bayer dot-matrix / halftone stipple patch tucked in the bottom-right corner
  const dotStep = 6;
  const patchW = Math.min(180, width * 0.24);
  const patchH = Math.min(150, height * 0.26);
  const startX = width - patchW;
  const startY = height - patchH;

  for (let py = 0; py < patchH; py += dotStep) {
    for (let px = 0; px < patchW; px += dotStep) {
      const nx = px / patchW;
      const ny = py / patchH;
      const radial = Math.min(1, nx * ny * 1.65);
      const gx = Math.floor(px / dotStep);
      const gy = Math.floor(py / dotStep);
      const bayer = (BAYER_4X4[gy & 3]![gx & 3]! + 0.5) / 16;
      if (radial < bayer) continue;

      const isAccentDot = hash2d(gx + 5, gy + 11) > 0.88;
      const [r, g, b] = isAccentDot ? [ar, ag, ab] : [mr, mg, mb];
      const alpha = (isDark ? 0.34 : 0.32) * radial;
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
      ctx.fillRect(startX + px, startY + py, 2.2, 2.2);
    }
  }

  // 3. Smaller counter-balance pixel dither patch along the left mid-lower edge
  const leftW = Math.min(72, width * 0.1);
  const leftH = Math.min(120, height * 0.22);
  const leftTop = height * 0.62;

  for (let py = 0; py < leftH; py += dotStep) {
    for (let px = 0; px < leftW; px += dotStep) {
      const nx = 1 - px / leftW;
      const ny = 1 - Math.abs((py / leftH) * 2 - 1);
      const density = nx * ny * 1.1;
      const gx = Math.floor(px / dotStep);
      const gy = Math.floor(py / dotStep);
      const bayer = (BAYER_4X4[gy & 3]![gx & 3]! + 0.5) / 16;
      if (density < bayer) continue;

      const alpha = (isDark ? 0.28 : 0.26) * density;
      ctx.fillStyle = `rgba(${mr}, ${mg}, ${mb}, ${alpha.toFixed(3)})`;
      ctx.fillRect(px + 2, leftTop + py, 2, 2);
    }
  }
}

function scheduleBackdrop() {
  if (!backdropActivated || backdropRaf) return;
  backdropRaf = requestAnimationFrame(() => {
    backdropRaf = 0;
    drawBackdrop();
  });
}

watch([() => themeStore.resolvedTheme, () => personaStore.persona], async () => {
  if (!backdropActivated) return;
  await nextTick();
  drawBackdrop();
});

onMounted(() => {
  const el = boardRef.value;
  if (!el) return;

  resizeObserver = new ResizeObserver(() => {
    scheduleBackdrop();
  });
  resizeObserver.observe(el);

  if (typeof IntersectionObserver === "undefined") {
    backdropActivated = true;
    scheduleBackdrop();
    return;
  }

  backdropObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        backdropActivated = true;
        backdropObserver?.disconnect();
        backdropObserver = null;
        scheduleBackdrop();
      }
    },
    { rootMargin: "300px 0px" },
  );
  backdropObserver.observe(el);
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  backdropObserver?.disconnect();
  backdropObserver = null;
  if (backdropRaf) cancelAnimationFrame(backdropRaf);
  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("pointerup", onPointerUp);
  window.removeEventListener("pointercancel", onPointerUp);
});
</script>
