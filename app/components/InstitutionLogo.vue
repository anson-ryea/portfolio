<template>
  <img
    v-if="isSvg"
    :src="src"
    :alt="alt"
    width="40"
    height="40"
    loading="lazy"
    decoding="async"
    class="h-10 w-10 object-contain opacity-80 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0"
  />
  <NuxtImg
    v-else
    :src="src"
    :alt="alt"
    preset="logo"
    width="40"
    height="40"
    densities="x1 x2"
    loading="lazy"
    decoding="async"
    class="h-10 w-10 object-contain opacity-80 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0"
  />
</template>

<script setup lang="ts">
const props = defineProps<{
  src: string;
  alt: string;
}>();

const isSvg = computed(() => props.src.toLowerCase().endsWith(".svg"));
</script>
