<template>
  <div class="group flex flex-col gap-5 md:flex-row md:gap-0 md:divide-x md:divide-grid">
    <!-- Left Timeline Column -->
    <div class="flex flex-col gap-3 md:w-44 md:shrink-0 md:justify-between md:pr-6 lg:w-48">
      <div class="space-y-0.5 text-balance">
        <span class="block font-mono text-xs text-ink-muted">
          {{ startDateString }} ~ {{ endDateString }}
        </span>
        <p class="text-xs font-normal text-ink">
          {{ experience.location }}
        </p>
      </div>

      <div class="flex flex-wrap gap-1">
        <TagText v-if="isPresent" class="border-grid-strong! bg-elevated! text-ink! capitalize">
          {{ $t("dictionary.present") }}
        </TagText>
        <TagText v-for="tag in experience.tags" :key="tag">
          {{ tag }}
        </TagText>
      </div>
    </div>

    <!-- Right Content Column -->
    <div class="flex-1 space-y-2.5 md:pl-7">
      <img
        v-if="isSvgLogo"
        :src="experience.pathToLogo"
        :alt="experience.company + $t('dictionary.logoAlt')"
        width="40"
        height="40"
        loading="lazy"
        decoding="async"
        class="h-10 w-10 object-contain opacity-80 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0"
      />
      <NuxtImg
        v-else
        :src="experience.pathToLogo"
        :alt="experience.company + $t('dictionary.logoAlt')"
        preset="logo"
        width="40"
        height="40"
        densities="x1 x2"
        loading="lazy"
        decoding="async"
        class="h-10 w-10 object-contain opacity-80 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0"
      />

      <div class="space-y-0.5">
        <h3 class="entry-title">
          {{ experience.title }}
        </h3>
        <p class="text-sm text-ink-muted">
          {{ experience.company }}
        </p>
      </div>

      <p
        v-if="experience.description"
        class="font-serif text-sm leading-relaxed text-ink-secondary sm:text-base"
      >
        {{ experience.description }}
      </p>

      <ul
        v-if="experience.highlights?.length"
        class="list-inside list-disc space-y-1.5 font-serif text-sm leading-relaxed text-ink-secondary sm:text-base"
      >
        <li v-for="highlight in experience.highlights" :key="highlight">
          {{ highlight }}
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ExperiencesCollectionItem } from "@nuxt/content";

const { t, locale } = useI18n();

const props = defineProps<{
  experience: ExperiencesCollectionItem;
}>();

const { experience } = toRefs(props);

const isSvgLogo = computed(() => experience.value.pathToLogo?.toLowerCase().endsWith(".svg"));

const isPresent = computed(() => {
  const currentDate = new Date();
  return (
    new Date(experience.value.endDate) > currentDate &&
    new Date(experience.value.startDate) < currentDate
  );
});

const startDateString = computed(() => {
  return new Date(experience.value.startDate).toLocaleDateString(locale.value, {
    month: "short",
    year: "numeric",
  });
});

const endDateString = computed(() => {
  return new Date(experience.value.endDate).getFullYear() === new Date("2100-01-01").getFullYear()
    ? t("dictionary.present")
    : new Date(experience.value.endDate).toLocaleDateString(locale.value, {
        month: "short",
        year: "numeric",
      });
});
</script>
