<template>
  <div
    class="relative w-full overflow-x-clip bg-surface px-5 py-5 transition-colors duration-200 sm:px-9 sm:py-6 md:overflow-x-visible"
  >
    <GridCornerDots :top="true" :bottom="bottomDots" :variant="dotVariant" />
    <slot />
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    bottomDots?: boolean;
    dotVariant?: "accent" | "muted";
  }>(),
  {
    bottomDots: false,
    dotVariant: "muted",
  },
);
</script>
