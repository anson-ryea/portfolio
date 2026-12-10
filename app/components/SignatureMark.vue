<template>
  <span
    class="signature-mask inline-block aspect-1366/768 transition-colors duration-200"
    :class="toneClass"
    role="img"
    :aria-label="label"
  />
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    label?: string;
    tone?: "ink" | "accent" | "white" | "muted";
  }>(),
  {
    label: "Signature",
    tone: "ink",
  },
);

const toneClass = computed(() => {
  switch (props.tone) {
    case "accent":
      return "bg-accent";
    case "white":
      return "bg-white";
    case "muted":
      return "bg-ink-muted";
    default:
      return "bg-ink";
  }
});
</script>
