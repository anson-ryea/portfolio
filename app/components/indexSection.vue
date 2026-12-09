<template>
  <section
    class="relative max-w-full overflow-x-clip px-5 py-6 sm:px-9 sm:py-8 md:overflow-x-visible"
  >
    <GridCornerDots :top="true" :bottom="bottomDots" />
    <slot />
  </section>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    bottomDots?: boolean;
  }>(),
  {
    bottomDots: false,
  },
);
</script>
