<template>
  <div
    role="button"
    tabindex="0"
    :aria-pressed="isFlipped"
    class="group relative flex flex-col items-center justify-around overflow-hidden rounded-xs border border-grid bg-canvas font-serif transition-colors duration-200 hover:border-grid-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    @click="isFlipped = !isFlipped"
    @keydown.enter.prevent="isFlipped = !isFlipped"
    @keydown.space.prevent="isFlipped = !isFlipped"
  >
    <!-- Front Flat Editorial Print (zero tilt, zero drop shadow) -->
    <div
      class="absolute inset-0 z-10 flex h-full w-full flex-col bg-surface p-2 transition duration-300"
      :class="{ 'pointer-events-none rotate-y-180 opacity-0': isFlipped }"
    >
      <div class="relative flex-1 overflow-hidden bg-elevated">
        <PersonaImage
          :src="src"
          :alt="alt"
          :width="width"
          :sizes="sizes"
          :quality="quality"
          loading="lazy"
          decoding="async"
          :img-class="`h-full w-full object-cover saturate-85 transition duration-300 group-hover:saturate-100 ${imgClass || ''}`"
        />
      </div>
      <span
        class="mt-1.5 block truncate px-0.5 text-center font-handwritten text-lg leading-tight text-ink-secondary sm:text-xl"
      >
        {{ caption }}
      </span>
    </div>

    <!-- Back Handwritten Note -->
    <p
      class="relative z-0 max-w-4/5 px-3 text-center font-handwritten text-lg leading-snug text-ink-secondary sm:text-xl"
    >
      {{ alt }}
    </p>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    src?: string;
    alt?: string;
    caption?: string;
    imgClass?: string;
    width?: number;
    sizes?: string;
    quality?: number;
  }>(),
  {
    src: "",
    alt: "",
    caption: "",
    imgClass: "",
    width: undefined,
    sizes: undefined,
    quality: 75,
  },
);

const isFlipped = ref(false);

watch(
  () => props.src,
  () => {
    isFlipped.value = false;
  },
);
</script>
