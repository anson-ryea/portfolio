<template>
  <main class="flex w-full flex-col divide-y divide-grid">
    <!-- Editorial Masthead -->
    <section class="relative space-y-1 px-5 pt-8 pb-7 sm:px-9 sm:pt-10 sm:pb-8">
      <h1 class="editorial-title">
        {{ pt("about.title") }}
      </h1>
      <p class="max-w-2xl font-serif text-base leading-snug text-ink-secondary">
        {{ pt("about.description") }}
      </p>
    </section>

    <!-- Education -->
    <IndexSection>
      <ConsoleLikePane :pane-name="`${$t('about.education.label')}.db`">
        <div class="space-y-5">
          <h2 class="section-subtitle capitalize">
            {{ $t("about.education.label") }}
          </h2>
          <div class="divide-y divide-grid">
            <EducationEntry
              v-for="ed in education"
              :key="`${ed.institution}-${ed.degree}`"
              :education="ed"
              :awards="isPrimaryUniversity(ed.institution) ? cv?.awards : undefined"
              class="py-5 first:pt-0 last:pb-0"
            />
          </div>
        </div>
      </ConsoleLikePane>
    </IndexSection>

    <!-- Experiences -->
    <IndexSection>
      <ConsoleLikePane :pane-name="`${$t('about.experiences')}.db`">
        <div class="space-y-5">
          <h2 class="section-subtitle capitalize">
            {{ $t("about.experiences") }}
          </h2>
          <div class="divide-y divide-grid">
            <ExperienceEntry
              v-for="experience in experiences"
              :key="`${experience.organization}-${experience.title}-${experience.period.start}`"
              :experience="experience"
              class="py-5 first:pt-0 last:pb-0"
            />
          </div>
        </div>
      </ConsoleLikePane>
    </IndexSection>
  </main>
</template>

<script setup lang="ts">
const { t } = useI18n();
const { pt } = usePersonaContent();

defineOgImage("NuxtSeo.takumi");
useHead({
  title: () => capitalizeFirstLetter(t("nav.about")),
});

const { data: cv } = await useCv();

const education = computed(() => cv.value?.education ?? []);
const experiences = computed(() => cv.value?.experience ?? []);
</script>
