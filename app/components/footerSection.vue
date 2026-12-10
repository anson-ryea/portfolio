<template>
  <div
    class="relative w-full overflow-x-clip bg-surface transition-colors duration-200 md:overflow-x-visible"
    :class="paddingClass"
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
    paddingClass?: string;
  }>(),
  {
    bottomDots: false,
    dotVariant: "muted",
    paddingClass: "px-5 py-5 sm:px-9 sm:py-6",
  },
);
</script>
