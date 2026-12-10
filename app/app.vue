<template>
  <PageLoaderOverlay />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
import { isAudryeHostname } from "~/stores/persona";

const requestUrl = useRequestURL();
const isAudryeHost = isAudryeHostname(requestUrl.hostname);
const { pt, personaStore, themeStore } = usePersonaContent();

personaStore.initFromHost(requestUrl.hostname);

const themeColor = computed(() => {
  if (personaStore.isAudrye) {
    return themeStore.isDark ? "#1b1a17" : "#f7f5ec";
  }
  return themeStore.isDark ? "#191e1f" : "#f2f1ec";
});

useHead({
  htmlAttrs: {
    "data-persona": () => personaStore.persona,
  },
  titleTemplate: (titleChunk) => {
    const brand = pt("info.name");
    return titleChunk ? `${titleChunk} · ${brand}` : brand;
  },
  meta: [
    {
      name: "theme-color",
      content: themeColor,
    },
    ...(isAudryeHost
      ? [
          {
            name: "robots",
            content: "noindex, nofollow, noarchive, nosnippet",
          },
        ]
      : []),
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
  personaStore.initFromHost(window.location.hostname);
});
</script>
