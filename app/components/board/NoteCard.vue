<template>
  <!-- Deep charcoal field-note card with dashed annotation curve & ASCII texture -->
  <div
    class="relative flex flex-col overflow-hidden rounded-none border border-grid-strong bg-ink p-4 text-surface shadow-md transition-shadow duration-200 hover:shadow-lg dark:bg-canvas dark:text-ink"
    :class="isDragging ? 'shadow-2xl ring-1 ring-accent/60' : ''"
  >
    <div class="flex items-center justify-between font-mono text-2xs opacity-60">
      <span>{{ item.eyebrow || "FIELD NOTE" }}</span>
      <span>{{ formattedIndex }}</span>
    </div>

    <h3
      v-if="item.title"
      class="mt-2.5 max-w-xs font-sans text-lg leading-tight font-normal tracking-tight sm:text-xl"
    >
      {{ item.title }}
    </h3>

    <!-- Dashed curved annotation connector + microcopy -->
    <div class="relative mt-2 grid grid-cols-12 items-start gap-2">
      <svg
        aria-hidden="true"
        viewBox="0 0 80 34"
        fill="none"
        class="col-span-4 mt-1 h-7 w-full opacity-40"
      >
        <path
          d="M4 4 C 34 4, 42 28, 76 28"
          stroke="currentColor"
          stroke-width="1"
          stroke-dasharray="2.5 2.5"
        />
        <circle cx="76" cy="28" r="2" fill="currentColor" />
      </svg>
      <p class="col-span-8 font-serif text-xs leading-snug text-surface/80 dark:text-ink/80">
        {{ item.body }}
      </p>
    </div>

    <div v-if="item.tag" class="mt-3 flex items-center gap-2">
      <span
        class="inline-flex items-center rounded-none border border-btn-primary-border bg-linear-to-b from-btn-primary-from to-btn-primary-to px-2.5 py-0.5 font-mono text-2xs font-medium text-btn-primary-ink"
      >
        {{ item.tag }}
      </span>
    </div>

    <!-- Subtle ASCII binary / character motif at the bottom of the field-note card -->
    <div
      aria-hidden="true"
      class="pointer-events-none relative mt-4 -mx-4 -mb-4 overflow-hidden border-t border-current/10 px-3 pt-2.5 pb-2 font-mono text-2xs leading-tight opacity-35 select-none"
    >
      <div class="flex justify-between tracking-widest">
        <span>0110 ·· 1001</span>
        <span>{{ handleLabel }}</span>
        <span>101 · 01</span>
      </div>
      <div class="mt-0.5 flex justify-between tracking-widest opacity-80">
        <span>110010 :: 011</span>
        <span>· : + · : + ·</span>
        <span>00110110</span>
      </div>
      <div class="mt-0.5 flex justify-between tracking-widest opacity-60">
        <span>0010110011010110100111010011010110010110</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatBoardIndex, type BoardNoteItem } from "~/types/board";

const props = withDefaults(
  defineProps<{
    item: BoardNoteItem;
    isDragging?: boolean;
  }>(),
  {
    isDragging: false,
  },
);

const { assets } = usePersonaContent();
const formattedIndex = computed(() => formatBoardIndex(props.item.order));
const handleLabel = computed(() => assets.value.handle.toLowerCase());
</script>
