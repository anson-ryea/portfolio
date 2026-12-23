<template>
  <motion.div
    v-if="isPointerActive"
    aria-hidden="true"
    class="pointer-events-none fixed top-0 left-0 z-9999 w-fit"
  >
    <!-- Default / Link / Text Dot Cursor -->
    <motion.div
      class="relative -top-1 -left-1 h-2.5 w-2.5 border border-surface/90 bg-dot shadow-md shadow-accent/35"
      :style="{ x: positionX, y: positionY }"
      :initial="{
        scaleX: 0,
        scaleY: 0,
        opacity: 0,
        borderRadius: isHoveringTextElement ? '2px' : '9999px',
      }"
      :animate="{
        scaleX: isDragCursor ? 0 : isHoveringTextElement ? 0.45 : isHoveringLink ? 1.25 : 1,
        scaleY: isDragCursor ? 0 : isHoveringTextElement ? 2 : isHoveringLink ? 1.25 : 1,
        opacity: isDragCursor ? 0 : 1,
        borderRadius: isHoveringTextElement ? '2px' : '9999px',
      }"
      :transition="{ duration: 0.14, ease: 'easeOut' }"
    />

    <!-- Drag Cursor: simplified cat paw -->
    <motion.div
      class="fixed -top-3.5 -left-3.5 flex size-7 items-center justify-center drop-shadow-sm"
      :style="{ x: positionX, y: positionY }"
      :initial="{ scale: 0, opacity: 0, rotate: -6 }"
      :animate="{
        scale: isDragging ? 0.86 : isDragCursor ? 1 : 0,
        opacity: isDragCursor ? 1 : 0,
        rotate: isDragging ? -14 : -6,
      }"
      :transition="{ type: 'spring', stiffness: 520, damping: 28, mass: 0.5 }"
    >
      <svg viewBox="0 0 28 28" class="size-7 overflow-visible text-dot" fill="none">
        <path
          d="M 10.2 24.2 C 8.4 24.0 7.8 22.4 7.8 20.4 C 5.2 19.0 3.8 16.2 4.6 13.8 C 5.2 12.1 6.8 11.8 8.0 12.8 C 7.5 10.0 8.6 7.8 10.4 7.6 C 11.6 7.4 12.5 8.1 13.0 9.1 C 13.5 7.0 14.8 6.0 16.2 6.2 C 17.7 6.4 18.6 7.8 18.6 9.8 C 19.6 8.5 21.2 8.4 22.2 9.6 C 23.6 11.2 23.4 14.4 22.2 17.4 C 21.4 19.4 20.4 20.6 19.8 21.8 C 19.4 23.4 18.4 24.4 16.4 24.4 Z"
          fill="currentColor"
          stroke="var(--bg-surface)"
          stroke-width="1.6"
          stroke-linejoin="round"
          paint-order="stroke fill"
        />
        <path
          d="M 11.0 14.6 Q 11.2 17.2 11.6 19.6 M 14.2 13.9 L 14.3 19.8 M 17.4 14.6 Q 17.2 17.2 16.8 19.6"
          stroke="var(--bg-surface)"
          stroke-width="1.55"
          stroke-linecap="round"
        />
      </svg>
    </motion.div>

    <motion.div
      v-if="cursorText"
      class="mt-1 ml-2 flex w-fit max-w-64 items-center gap-1 truncate rounded-xs border border-grid bg-ink px-1.5 py-0.5 font-mono text-xs text-surface shadow-sm"
      :style="{ x: labelPositionX, y: labelPositionY }"
      :initial="{ opacity: 0 }"
      :animate="{ opacity: 1 }"
      :transition="{ ease: 'easeOut', duration: 0.05 }"
    >
      <ArrowUpRight
        v-if="isHoveringLink"
        :size="12"
        :stroke-width="1.75"
        trigger="none"
        class="shrink-0 text-surface"
      />
      <span class="truncate">{{ cursorText }}</span>
    </motion.div>
  </motion.div>
</template>

<script lang="ts" setup>
import { ArrowUpRight } from "kubai-icons-vue/line";
import { animate, motion, useMotionValue } from "motion-v";

const DRAG_TARGET_SELECTOR = '[data-cursor="drag"]';
const TEXT_TARGET_SELECTOR = [
  '[data-cursor="text"]',
  "p",
  "li",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
].join(", ");

const positionX = useMotionValue(0);
const positionY = useMotionValue(0);
const labelPositionX = useMotionValue(0);
const labelPositionY = useMotionValue(0);
const isPointerActive = ref(false);
const isHoveringLink = ref(false);
const isHoveringTextElement = ref(false);
const isHoveringDrag = ref(false);
const isDragging = ref(false);
const cursorText = ref<string | null>(null);

const isDragCursor = computed(() => isDragging.value || isHoveringDrag.value);

let cursorAvailabilityQuery: MediaQueryList | null = null;
let animationFrame: number | null = null;
let pendingPosition: { x: number; y: number } | null = null;

function clearHoverTarget() {
  isHoveringLink.value = false;
  isHoveringTextElement.value = false;
  isHoveringDrag.value = false;
  isDragging.value = false;
  cursorText.value = null;
}

function updateHoverTarget(target: EventTarget | null) {
  const element = target instanceof Element ? target : null;
  const link = element?.closest<HTMLAnchorElement>("a[href]") ?? null;
  const dragTarget = link === null ? (element?.closest(DRAG_TARGET_SELECTOR) ?? null) : null;

  isHoveringLink.value = link !== null;
  isHoveringDrag.value = dragTarget !== null;
  isHoveringTextElement.value =
    link === null &&
    dragTarget === null &&
    (element?.closest(TEXT_TARGET_SELECTOR) ?? null) !== null;
  cursorText.value = link?.getAttribute("href") ?? null;
}

function trackPointerMove(event: PointerEvent) {
  if (event.pointerType !== "mouse") return;

  pendingPosition = { x: event.clientX, y: event.clientY };

  if (animationFrame !== null) return;

  animationFrame = requestAnimationFrame(() => {
    const position = pendingPosition;
    animationFrame = null;
    pendingPosition = null;

    if (!position) return;

    positionX.set(position.x);
    positionY.set(position.y);

    if (isPointerActive.value && cursorText.value) {
      animate(labelPositionX, position.x, { type: "tween", ease: "easeOut", duration: 0.05 });
      animate(labelPositionY, position.y, { type: "tween", ease: "easeOut", duration: 0.05 });
    } else {
      labelPositionX.jump(position.x);
      labelPositionY.jump(position.y);
    }

    isPointerActive.value = true;
  });
}

function handlePointerOver(event: PointerEvent) {
  if (event.pointerType === "mouse") {
    updateHoverTarget(event.target);
  }
}

function handlePointerDown(event: PointerEvent) {
  if (event.pointerType !== "mouse" || event.button !== 0) return;
  updateHoverTarget(event.target);
  if (isHoveringDrag.value) {
    isDragging.value = true;
  }
}

function handlePointerUp(event: PointerEvent) {
  if (event.pointerType !== "mouse" || !isDragging.value) return;
  isDragging.value = false;
  updateHoverTarget(document.elementFromPoint(event.clientX, event.clientY));
}

function hideCursor() {
  labelPositionX.stop();
  labelPositionY.stop();
  isPointerActive.value = false;
  pendingPosition = null;
  clearHoverTarget();

  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }
}

function handlePointerOut(event: PointerEvent) {
  if (event.pointerType === "mouse" && event.relatedTarget === null) {
    hideCursor();
  }
}

function handleVisibilityChange() {
  if (document.hidden) {
    hideCursor();
  }
}

function updateCursorAvailability() {
  if (!cursorAvailabilityQuery?.matches) {
    stopTrackingPointer();
    return;
  }

  document.documentElement.classList.add("has-custom-cursor");
  window.addEventListener("pointermove", trackPointerMove, { passive: true });
  window.addEventListener("pointerover", handlePointerOver, { passive: true });
  window.addEventListener("pointerdown", handlePointerDown, { passive: true });
  window.addEventListener("pointerup", handlePointerUp, { passive: true });
  window.addEventListener("pointercancel", handlePointerUp, { passive: true });
  window.addEventListener("pointerout", handlePointerOut, { passive: true });
  window.addEventListener("blur", hideCursor);
  document.addEventListener("visibilitychange", handleVisibilityChange);
}

function stopTrackingPointer() {
  document.documentElement.classList.remove("has-custom-cursor");
  window.removeEventListener("pointermove", trackPointerMove);
  window.removeEventListener("pointerover", handlePointerOver);
  window.removeEventListener("pointerdown", handlePointerDown);
  window.removeEventListener("pointerup", handlePointerUp);
  window.removeEventListener("pointercancel", handlePointerUp);
  window.removeEventListener("pointerout", handlePointerOut);
  window.removeEventListener("blur", hideCursor);
  document.removeEventListener("visibilitychange", handleVisibilityChange);
  hideCursor();
}

onMounted(() => {
  cursorAvailabilityQuery = window.matchMedia(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  );
  cursorAvailabilityQuery.addEventListener("change", updateCursorAvailability);
  updateCursorAvailability();
});

onUnmounted(() => {
  cursorAvailabilityQuery?.removeEventListener("change", updateCursorAvailability);
  stopTrackingPointer();
  positionX.destroy();
  positionY.destroy();
  labelPositionX.destroy();
  labelPositionY.destroy();
});
</script>
