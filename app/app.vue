<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
const route = useRoute();
const { pt, personaStore, themeStore } = usePersonaContent();

const themeColor = computed(() => {
  if (personaStore.isAudrye) {
    return themeStore.isDark ? "#1b1a17" : "#f7f5ec";
  }
  return themeStore.isDark ? "#191e1f" : "#f2f1ec";
});

useHead({
  titleTemplate: (titleChunk) => {
    const brand = pt("info.name");
    return titleChunk ? `${titleChunk} · ${brand}` : brand;
  },
  meta: [
    {
      name: "theme-color",
      content: themeColor,
    },
  ],
});

useSeoMeta({
  ogSiteName: "www.an5on.com",
  ogTitle: () => pt("info.name"),
  description:
    "Anson Ng is a dedicated BSc Computer Science student at CUHK. Focuses on Programming Languages, particularly Type Systems and Language Features.",
  ogDescription:
    "Anson Ng is a dedicated BSc Computer Science student at CUHK. Focuses on Programming Languages, particularly Type Systems and Language Features.",
});

onMounted(() => {
  themeStore.init();
  const mirrorParam = typeof route.query.mirror === "string" ? route.query.mirror : null;
  personaStore.initFromLocation(mirrorParam, route.path);
});

watch(
  () => route.query.mirror,
  (mirror) => {
    if (mirror === "audrye" || mirror === "anson") {
      personaStore.switchPersona(mirror, { animate: false });
    }
  },
);
</script>
