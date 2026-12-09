<template>
  <!-- Photo Artifact Card (flippable 3D card with handwritten alt on back) -->
  <div v-if="item.kind === 'photo'" class="group perspective-distant">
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
            width="640"
            sizes="220px sm:320px md:360px"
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

      <!-- Back Face (translucent back with faint mirrored photo bleed + handwritten alt) -->
      <div
        class="absolute inset-0 isolate flex rotate-y-180 flex-col justify-between overflow-hidden rounded-none border border-grid-strong bg-surface/90 p-3.5 text-left shadow-sm backface-hidden"
        :class="isDragging ? 'shadow-xl ring-1 ring-accent/50' : ''"
      >
        <PersonaImage
          v-if="item.pathToImage"
          :src="item.pathToImage"
          alt=""
          width="320"
          sizes="180px sm:240px"
          :draggable="false"
          img-class="pointer-events-none absolute inset-0 z-0 h-full w-full -scale-x-100 select-none object-cover object-center opacity-15 blur-xs"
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

  <!-- Memo: Code Snippet Card (pastel tinted mono block) -->
  <div
    v-else-if="item.variant === 'code'"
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

  <!-- Memo: Saturated Editorial Serif Quote Card -->
  <div
    v-else-if="item.variant === 'quote'"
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

  <!-- Memo: Deep Charcoal Field-Note Card with dashed annotation curve & ASCII wing texture -->
  <div
    v-else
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
        <span>an5on / audrye</span>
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
export interface BoardItem {
  id: string;
  locale: "en" | "sv";
  persona?: "anson" | "audrye";
  order: number;
  kind: "photo" | "memo";
  pathToImage?: string;
  caption?: string;
  alt?: string;
  aspect?: "portrait" | "landscape" | "square";
  variant?: "code" | "quote" | "note";
  tone?: "tint" | "accent" | "dark" | "surface";
  eyebrow?: string;
  title?: string;
  body?: string;
  tag?: string;
  x: number;
  y: number;
  w: number;
  z?: number;
}

const props = withDefaults(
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

const formattedIndex = computed(() => String(props.item.order).padStart(2, "0"));

const aspectClass = computed(() => {
  if (props.item.aspect === "landscape") return "aspect-4/3";
  if (props.item.aspect === "square") return "aspect-square";
  return "aspect-3/4";
});
</script>
