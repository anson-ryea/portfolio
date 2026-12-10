<template>
  <div class="group flex flex-col gap-5 md:flex-row md:gap-0 md:divide-x md:divide-grid">
    <!-- Left Timeline Column -->
    <div class="flex flex-col gap-3 md:w-44 md:shrink-0 md:justify-between md:pr-6 lg:w-48">
      <div class="space-y-0.5 text-balance">
        <span class="block font-mono text-xs text-ink-muted">
          {{ startDateString }} ~ {{ endDateString }}
        </span>
        <p class="text-xs font-normal text-ink">
          {{ education.location }}
        </p>
      </div>

      <div class="flex flex-wrap gap-1">
        <TagText v-if="isPresent" class="border-grid-strong! bg-elevated! text-ink! capitalize">
          {{ $t("dictionary.present") }}
        </TagText>
        <TagText v-for="tag in education.tags" :key="tag">
          {{ tag }}
        </TagText>
      </div>
    </div>

    <!-- Right Content Column -->
    <div class="flex-1 space-y-5 md:pl-7">
      <div class="space-y-3">
        <div class="flex flex-wrap items-center gap-4">
          <img
            v-if="isSvgLogo"
            :src="education.pathToLogo"
            :alt="education.school + $t('dictionary.logoAlt')"
            width="40"
            height="40"
            loading="lazy"
            decoding="async"
            class="h-10 w-10 object-contain opacity-80 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0"
          />
          <NuxtImg
            v-else
            :src="education.pathToLogo"
            :alt="education.school + $t('dictionary.logoAlt')"
            preset="logo"
            width="40"
            height="40"
            densities="x1 x2"
            loading="lazy"
            decoding="async"
            class="h-10 w-10 object-contain opacity-80 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0"
          />

          <div
            v-if="education.gpa"
            class="flex h-11 min-w-24 flex-col justify-between rounded-xs border border-grid bg-canvas/50 px-2.5 py-1.5"
          >
            <span class="text-2xs tracking-wide text-ink-muted uppercase">
              {{ $t("about.education.gpa") }}
            </span>
            <span class="block font-mono text-sm leading-none font-normal text-ink tabular-nums">
              {{ education.gpa
              }}<span class="text-xs text-ink-muted">/{{ education.maxGpa.toFixed(1) }}</span>
            </span>
          </div>
        </div>

        <div class="space-y-0.5">
          <h3 class="entry-title">
            {{ education.degree }}
          </h3>
          <p class="text-sm text-ink-muted">
            {{ education.school }}
          </p>
        </div>

        <p
          v-if="education.description"
          class="font-serif text-sm leading-relaxed text-ink-secondary sm:text-base"
        >
          {{ education.description }}
        </p>

        <ul
          v-if="education.highlights?.length"
          class="list-inside list-disc space-y-1 font-serif text-sm leading-relaxed text-ink-secondary sm:text-base"
        >
          <li v-for="highlight in education.highlights" :key="highlight">
            {{ highlight }}
          </li>
        </ul>
      </div>

      <!-- Flat Hairline Scholarships Table -->
      <div v-if="education.scholarships?.length" class="border-t border-grid pt-4">
        <div class="mb-2 flex items-baseline justify-between gap-2">
          <h4 class="text-xs font-medium text-ink capitalize">
            {{ $t("about.education.scholarships") }}
          </h4>
          <span class="font-mono text-xs text-ink-muted tabular-nums">
            {{ scholarshipsCountString }}
          </span>
        </div>

        <ul class="divide-y divide-grid/80 font-serif text-sm text-ink-secondary">
          <li
            v-for="year in scholarshipsGroupByYear?.keys()"
            :key="year"
            class="flex divide-x divide-grid/80"
          >
            <span class="w-14 shrink-0 py-1.5 pr-3 font-mono text-xs text-ink-muted tabular-nums">
              {{ year }}
            </span>
            <ul class="flex-1 divide-y divide-grid/50 pl-4">
              <li
                v-for="scholarship in scholarshipsGroupByYear?.get(year)"
                :key="scholarship.name"
                class="py-1.5 text-ink-secondary"
              >
                {{ scholarship.name }}
              </li>
            </ul>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { EducationCollectionItem } from "@nuxt/content";

const { t, locale } = useI18n();

const props = defineProps<{
  education: EducationCollectionItem;
}>();

const { education } = toRefs(props);

const isSvgLogo = computed(() => education.value.pathToLogo?.toLowerCase().endsWith(".svg"));

const isPresent = computed(() => {
  const currentDate = new Date();
  return (
    new Date(education.value.endDate) > currentDate &&
    new Date(education.value.startDate) < currentDate
  );
});

const startDateString = computed(() => {
  return new Date(education.value.startDate).toLocaleDateString(locale.value, {
    month: "short",
    year: "numeric",
  });
});

const endDateString = computed(() => {
  const date = new Date(education.value.endDate);
  const dateString = date.toLocaleDateString(locale.value, {
    month: "short",
    year: "numeric",
  });
  return date > new Date() ? `${t("dictionary.expected")} ${dateString}` : dateString;
});

const scholarshipsCountString = computed(() => {
  return (education.value.scholarships?.length ?? 0).toLocaleString("en-US", {
    minimumIntegerDigits: 2,
    useGrouping: false,
  });
});

const scholarshipsGroupByYear = computed(() => {
  return education.value.scholarships
    ? new Map(
        Array.from(
          Map.groupBy(education.value.scholarships, (scholarship) => {
            return new Date(scholarship.date).getFullYear();
          }).entries(),
        ).sort((a, b) => b[0] - a[0]),
      )
    : null;
});
</script>
