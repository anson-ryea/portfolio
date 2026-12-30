<template>
  <div class="group flex flex-col gap-5 md:flex-row md:gap-0 md:divide-x md:divide-grid">
    <!-- Left Timeline Column -->
    <div class="flex flex-col gap-3 md:w-44 md:shrink-0 md:justify-between md:pr-6 lg:w-48">
      <div class="space-y-0.5 text-balance">
        <span class="block font-mono text-xs text-ink-muted">
          {{ periodString }}
        </span>
        <p v-if="education.location" class="text-xs font-normal text-ink">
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
        <div v-if="logoPath || gpa" class="flex flex-wrap items-center gap-4">
          <InstitutionLogo
            v-if="logoPath"
            :src="logoPath"
            :alt="education.institution + $t('dictionary.logoAlt')"
          />

          <div
            v-if="gpa"
            class="flex h-11 min-w-24 flex-col justify-between rounded-xs border border-grid bg-canvas/50 px-2.5 py-1.5"
          >
            <span class="text-2xs tracking-wide text-ink-muted uppercase">
              {{ $t("about.education.gpa") }}
            </span>
            <span class="block font-mono text-sm leading-none font-normal text-ink tabular-nums">
              {{ gpa.value }}<span class="text-xs text-ink-muted">/{{ gpa.max }}</span>
            </span>
          </div>
        </div>

        <div class="space-y-0.5">
          <h3 class="entry-title">
            {{ education.degree }}
          </h3>
          <p class="text-sm text-ink-muted">
            {{ education.institution }}
          </p>
        </div>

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
      <div v-if="awards?.length" class="border-t border-grid pt-4">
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
            v-for="[year, entries] in scholarshipsGroupByYear"
            :key="year"
            class="flex divide-x divide-grid/80"
          >
            <span class="w-14 shrink-0 py-1.5 pr-3 font-mono text-xs text-ink-muted tabular-nums">
              {{ year }}
            </span>
            <ul class="flex-1 divide-y divide-grid/50 pl-4">
              <li
                v-for="scholarship in entries"
                :key="scholarship.key"
                class="py-1.5 text-ink-secondary"
              >
                {{ scholarship.label }}
              </li>
            </ul>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CvAward, CvEducation } from "~/utils/cv";

const { t, locale } = useI18n();

const props = defineProps<{
  education: CvEducation;
  awards?: CvAward[];
}>();

const { education, awards } = toRefs(props);

const logoPath = computed(() => resolveInstitutionLogo(education.value.institution));
const gpa = computed(() => parseCvGpa(education.value.grade));
const isPresent = computed(() => isCvPeriodCurrent(education.value.period));

const periodString = computed(() =>
  formatCvPeriod(education.value.period, locale.value, {
    present: t("dictionary.present"),
    expected: t("dictionary.expected"),
  }),
);

const scholarshipsCountString = computed(() => {
  return (awards.value ? countAwardEntries(awards.value) : 0).toLocaleString("en-US", {
    minimumIntegerDigits: 2,
    useGrouping: false,
  });
});

const scholarshipsGroupByYear = computed(() => {
  return awards.value?.length ? groupAwardsByYear(awards.value) : null;
});
</script>
