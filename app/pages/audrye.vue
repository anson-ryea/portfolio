<template>
  <div class="flex min-h-96 items-center justify-center p-8">
    <div class="flex flex-col items-center gap-3 text-center">
      <SignatureMark class="h-10" tone="accent" label="Audrye" />
      <p class="font-mono text-xs tracking-wider text-ink-muted uppercase">
        {{ $t("mirror.transitionToAudrye") }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
const localePath = useLocalePath();
const personaStore = usePersonaStore();

onMounted(async () => {
  personaStore.switchPersona("audrye", { animate: false });
  await navigateTo(
    localePath({
      path: "/",
      query: { mirror: "audrye" },
    }),
    { replace: true },
  );
});
</script>
