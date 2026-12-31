<template>
  <div class="group flex flex-col gap-5 md:flex-row md:gap-0 md:divide-x md:divide-grid">
    <!-- Left Timeline Column -->
    <div class="flex flex-col gap-3 md:w-44 md:shrink-0 md:justify-between md:pr-6 lg:w-48">
      <div class="space-y-0.5 text-balance">
        <span class="block font-mono text-xs text-ink-muted">
          {{ periodString }}
        </span>
        <p v-if="experience.location" class="text-xs font-normal text-ink">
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
      <InstitutionLogo
        v-if="logoPath"
        :src="logoPath"
        :alt="experience.organization + $t('dictionary.logoAlt')"
      />

      <div class="space-y-0.5">
        <h3 class="entry-title">
          {{ experience.title }}
        </h3>
        <p class="text-sm text-ink-muted">
          {{ experience.organization }}
        </p>
      </div>

      <p
        v-if="description"
        class="font-serif text-sm leading-relaxed text-ink-secondary sm:text-base"
      >
        {{ description }}
      </p>

      <ul
        v-if="highlights.length"
        class="list-inside list-disc space-y-1.5 font-serif text-sm leading-relaxed text-ink-secondary sm:text-base"
      >
        <li v-for="highlight in highlights" :key="highlight">
          {{ highlight }}
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CvExperience } from "~/utils/cv";

const { t, locale } = useI18n();

const props = defineProps<{
  experience: CvExperience;
}>();

const { experience } = toRefs(props);

const logoPath = computed(() => resolveInstitutionLogo(experience.value.organization));
const isPresent = computed(() => isCvPeriodCurrent(experience.value.period));

const periodString = computed(() =>
  formatCvPeriod(experience.value.period, locale.value, {
    present: t("dictionary.present"),
    expected: t("dictionary.expected"),
  }),
);

const description = computed(() =>
  formatExperienceDescription(experience.value, t("dictionary.supervisedBy")),
);
const highlights = computed(() => getExperienceHighlights(experience.value));
</script>
