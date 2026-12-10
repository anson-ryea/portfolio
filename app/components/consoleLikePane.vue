<template>
  <div class="flex flex-col justify-between gap-5">
    <slot />
    <div
      class="flex flex-wrap items-center justify-between gap-2 border-t border-grid pt-2 font-mono text-xs text-ink-muted"
    >
      <p class="text-ink-muted">
        @{{ assets.domainLabel }}:~/<span class="text-accent">{{ paneName }}</span>
      </p>
      <div class="text-ink-muted tabular-nums">
        <slot name="right-info" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  paneName?: string;
}>();

const { assets } = usePersonaContent();
</script>
