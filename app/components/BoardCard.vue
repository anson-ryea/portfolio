<template>
  <BoardPhotoCard
    v-if="item.kind === 'photo'"
    :item="item"
    :is-dragging="isDragging"
    :show-note="showNote"
  />
  <BoardCodeCard v-else-if="item.kind === 'code'" :item="item" :is-dragging="isDragging" />
  <BoardQuoteCard v-else-if="item.kind === 'quote'" :item="item" :is-dragging="isDragging" />
  <BoardNoteCard v-else :item="item" :is-dragging="isDragging" />
</template>

<script setup lang="ts">
import type { BoardItem } from "~/types/board";

withDefaults(
  defineProps<{
    item: BoardItem;
    isDragging?: boolean;
    showNote?: boolean;
  }>(),
  {
    isDragging: false,
    showNote: false,
  },
);
</script>
