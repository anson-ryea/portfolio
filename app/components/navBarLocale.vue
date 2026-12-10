<template>
  <div
    class="border-t border-x border-grid bg-surface/95 px-4 py-2.5 text-sm text-ink-secondary backdrop-blur-md sm:px-6"
  >
    <div class="flex justify-end gap-1.5">
      <SwitchLocalePathLink
        v-for="item in locales"
        :key="item.code"
        :locale="item.code"
        class="inline-flex items-center justify-center gap-1 rounded-xs border px-3 py-1.5 capitalize transition"
        :class="
          item.code === currentLocale
            ? 'border-grid-strong bg-elevated text-ink'
            : 'border-grid bg-canvas/55 text-ink-secondary hover:border-grid-strong hover:bg-elevated hover:text-ink'
        "
      >
        <span class="pointer-events-none">
          {{ item.name }}
          <span class="text-ink-muted">/ {{ $t(`locales.${item.code}`) }}</span>
        </span>
      </SwitchLocalePathLink>
    </div>
  </div>
</template>

<script lang="ts" setup>
const { locale: currentLocale, locales } = useI18n();
</script>
