<template>
  <span
    v-if="top"
    aria-hidden="true"
    class="pointer-events-none absolute -top-1 -left-1 z-20 inline-block h-2 w-2 rounded-full ring-2 ring-surface/80 transition-colors duration-200"
    :class="dotColorClass"
  />
  <span
    v-if="top"
    aria-hidden="true"
    class="pointer-events-none absolute -top-1 -right-1 z-20 inline-block h-2 w-2 rounded-full ring-2 ring-surface/80 transition-colors duration-200"
    :class="dotColorClass"
  />
  <span
    v-if="bottom"
    aria-hidden="true"
    class="pointer-events-none absolute -bottom-1 -left-1 z-20 inline-block h-2 w-2 rounded-full ring-2 ring-surface/80 transition-colors duration-200"
    :class="dotColorClass"
  />
  <span
    v-if="bottom"
    aria-hidden="true"
    class="pointer-events-none absolute -bottom-1 -right-1 z-20 inline-block h-2 w-2 rounded-full ring-2 ring-surface/80 transition-colors duration-200"
    :class="dotColorClass"
  />
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    top?: boolean;
    bottom?: boolean;
    variant?: "accent" | "muted";
  }>(),
  {
    top: true,
    bottom: false,
    variant: "accent",
  },
);

const dotColorClass = computed(() => (props.variant === "muted" ? "bg-dot-muted" : "bg-dot"));
</script>
