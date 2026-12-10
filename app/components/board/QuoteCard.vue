<template>
  <!-- Saturated editorial serif quote card -->
  <div
    class="relative flex flex-col justify-between overflow-hidden rounded-none border border-btn-primary-border bg-linear-to-b from-btn-primary-from to-btn-primary-to p-4 text-btn-primary-ink shadow-sm transition-shadow duration-200 hover:shadow-md"
    :class="isDragging ? 'shadow-xl ring-1 ring-ink/30' : ''"
  >
    <p class="font-serif text-lg leading-snug tracking-tight text-btn-primary-ink sm:text-xl">
      {{ item.body }}
    </p>
    <div class="mt-4 flex items-center justify-between font-mono text-2xs opacity-80">
      <span>MEMO</span>
      <span>{{ formattedIndex }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatBoardIndex, type BoardQuoteItem } from "~/types/board";

const props = withDefaults(
  defineProps<{
    item: BoardQuoteItem;
    isDragging?: boolean;
  }>(),
  {
    isDragging: false,
  },
);

const formattedIndex = computed(() => formatBoardIndex(props.item.order));
</script>
