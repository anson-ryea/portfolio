<template>
  <!-- Flippable 3D photo artifact card with translucent mirrored photo bleed + handwritten alt on back -->
  <div class="group perspective-distant">
    <div
      class="relative w-full transition-transform duration-500 will-change-transform transform-3d"
      :class="showNote ? 'rotate-y-180' : ''"
    >
      <!-- Front Face -->
      <div
        class="relative flex rotate-y-0 flex-col overflow-hidden rounded-none border border-grid-strong bg-surface shadow-sm transition-shadow duration-200 backface-hidden hover:shadow-md"
        :class="isDragging ? 'shadow-xl ring-1 ring-accent/50' : ''"
      >
        <div class="relative w-full overflow-hidden bg-elevated" :class="aspectClass">
          <PersonaImage
            :src="item.pathToImage"
            :alt="item.alt || item.caption || ''"
            preset="board"
            sizes="xs:50vw sm:50vw md:240px"
            loading="lazy"
            decoding="async"
            :draggable="false"
            :img-class="
              showNote
                ? 'pointer-events-none h-full w-full select-none object-cover object-center'
                : 'pointer-events-none h-full w-full select-none object-cover object-center transition duration-500 group-hover:scale-103'
            "
            fallback-class="pointer-events-none select-none"
          />
        </div>

        <div
          class="flex items-center justify-between gap-2 border-t border-grid bg-surface px-2.5 py-1.5 font-mono text-2xs"
        >
          <span class="truncate text-ink-secondary">{{ item.caption }}</span>
          <span class="shrink-0 text-ink-muted">{{ formattedIndex }}</span>
        </div>
      </div>

      <!-- Back Face -->
      <div
        class="absolute inset-0 isolate flex rotate-y-180 flex-col justify-between overflow-hidden rounded-none border border-grid-strong bg-surface/90 p-3.5 text-left shadow-sm backface-hidden"
        :class="isDragging ? 'shadow-xl ring-1 ring-accent/50' : ''"
      >
        <PersonaImage
          v-if="item.pathToImage && hasShownNote"
          :src="item.pathToImage"
          alt=""
          preset="board"
          sizes="xs:50vw sm:50vw md:240px"
          loading="lazy"
          decoding="async"
          :draggable="false"
          picture-class="pointer-events-none absolute inset-0 z-0 block h-full w-full"
          img-class="h-full w-full -scale-x-100 select-none object-cover object-center opacity-15 blur-xs"
          fallback-class="hidden"
        />

        <div
          class="relative z-10 flex items-center justify-between gap-2 border-b border-grid pb-1.5 font-mono text-2xs text-ink-muted"
        >
          <span class="truncate uppercase">{{ item.caption }}</span>
          <span class="shrink-0">{{ formattedIndex }}</span>
        </div>

        <p
          class="relative z-10 my-auto overflow-y-auto py-2 font-handwritten text-base leading-snug text-ink sm:text-lg"
        >
          {{ item.alt }}
        </p>

        <span class="relative z-10 font-mono text-2xs text-ink-muted">
          {{ $t("index.boardCloseNote") }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatBoardIndex, type BoardPhotoItem } from "~/types/board";

const props = withDefaults(
  defineProps<{
    item: BoardPhotoItem;
    isDragging?: boolean;
    showNote?: boolean;
  }>(),
  {
    isDragging: false,
    showNote: false,
  },
);

const formattedIndex = computed(() => formatBoardIndex(props.item.order));
const hasShownNote = ref(props.showNote);

watch(
  () => props.showNote,
  (visible) => {
    if (visible) {
      hasShownNote.value = true;
    }
  },
);

const aspectClass = computed(() => {
  if (props.item.aspect === "landscape") return "aspect-4/3";
  if (props.item.aspect === "square") return "aspect-square";
  return "aspect-3/4";
});
</script>
