<template>
  <!-- Pastel tinted monospace code snippet card -->
  <div
    class="relative overflow-hidden rounded-none border border-board-tint-border bg-board-tint p-3.5 text-board-tint-ink shadow-sm transition-shadow duration-200 hover:shadow-md"
    :class="isDragging ? 'shadow-xl ring-1 ring-accent/50' : ''"
  >
    <div
      v-if="item.eyebrow"
      class="mb-2 flex items-center justify-between border-b border-board-tint-border/70 pb-1.5 font-mono text-2xs opacity-75"
    >
      <span>{{ item.eyebrow }}</span>
      <span>{{ formattedIndex }}</span>
    </div>
    <pre
      class="overflow-x-auto font-mono text-2xs leading-relaxed whitespace-pre sm:text-xs"
    ><code>{{ item.body }}</code></pre>
  </div>
</template>

<script setup lang="ts">
import { formatBoardIndex, type BoardCodeItem } from "~/types/board";

const props = withDefaults(
  defineProps<{
    item: BoardCodeItem;
    isDragging?: boolean;
  }>(),
  {
    isDragging: false,
  },
);

const formattedIndex = computed(() => formatBoardIndex(props.item.order));
</script>
