<template>
  <motion.div
    v-if="isPointerActive"
    aria-hidden="true"
    class="pointer-events-none fixed top-0 left-0 z-9999 w-fit"
  >
    <motion.div
      class="-top-1 -left-1 h-2.5 w-2.5 border border-surface/90 bg-dot shadow-md shadow-accent/35"
      :style="{ x: positionX, y: positionY }"
      :initial="{
        scaleX: 0,
        scaleY: 0,
        borderRadius: isHoveringTextElement ? '2px' : '9999px',
      }"
      :animate="{
        scaleX: isHoveringTextElement ? 0.45 : isHoveringLink ? 1.25 : 1,
        scaleY: isHoveringTextElement ? 2 : isHoveringLink ? 1.25 : 1,
        borderRadius: isHoveringTextElement ? '2px' : '9999px',
      }"
    />
    <motion.div
      v-if="cursorText"
      class="mt-1 ml-2 flex w-fit max-w-64 items-center gap-1 truncate rounded-xs border border-grid bg-ink px-1.5 py-0.5 font-mono text-xs text-surface shadow-sm"
      :style="{ x: labelPositionX, y: labelPositionY }"
      :initial="{ opacity: 0 }"
      :animate="{ opacity: 1 }"
      :transition="{ ease: 'easeOut', duration: 0.05 }"
    >
      <Icon
        v-if="isHoveringLink"
        name="solar:arrow-right-up-linear"
        class="size-3.5 shrink-0 text-surface"
      />
      <span class="truncate">{{ cursorText }}</span>
    </motion.div>
  </motion.div>
</template>

<script lang="ts" setup>
import { animate, motion, useMotionValue } from "motion-v";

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
const cursorText = ref<string | null>(null);

let cursorAvailabilityQuery: MediaQueryList | null = null;
let animationFrame: number | null = null;
let pendingPosition: { x: number; y: number } | null = null;

function clearHoverTarget() {
  isHoveringLink.value = false;
  isHoveringTextElement.value = false;
  cursorText.value = null;
}

function updateHoverTarget(target: EventTarget | null) {
  const element = target instanceof Element ? target : null;
  const link = element?.closest<HTMLAnchorElement>("a[href]") ?? null;

  isHoveringLink.value = link !== null;
  isHoveringTextElement.value =
    link === null && (element?.closest(TEXT_TARGET_SELECTOR) ?? null) !== null;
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
  window.addEventListener("pointerout", handlePointerOut, { passive: true });
  window.addEventListener("blur", hideCursor);
  document.addEventListener("visibilitychange", handleVisibilityChange);
}

function stopTrackingPointer() {
  document.documentElement.classList.remove("has-custom-cursor");
  window.removeEventListener("pointermove", trackPointerMove);
  window.removeEventListener("pointerover", handlePointerOver);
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
