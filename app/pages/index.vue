<template>
  <main class="flex w-full flex-col divide-y divide-grid">
    <!-- Edge-to-Edge Hero Visual + Editorial Masthead -->
    <section class="relative overflow-hidden">
      <div class="relative h-64 w-full overflow-hidden bg-elevated sm:h-80 lg:h-92">
        <CanvasUiGrid
          class="relative h-full w-full select-none"
          :corner-radius="2"
          :tile-size="48"
          :tint="assets.gridTint"
          :tint-strength="0.26"
        >
          <PersonaImage
            :src="assets.hero"
            :alt="pt('index.hero.alt')"
            width="6000"
            height="4000"
            sizes="xs:100vw sm:100vw md:1024px lg:1024px"
            quality="75"
            preload
            fetchpriority="high"
            :placeholder="[32, 21, 50, 10]"
            img-class="absolute inset-0 z-0 h-full w-full object-cover object-right saturate-80 transition duration-500 hover:saturate-100"
            @fallback-change="heroIsFallback = $event"
          />
        </CanvasUiGrid>

        <!-- Image-sampled ANSON/AUDRYE Bayer dithering transition from hero photo to solid surface -->
        <HeroDitherTransition
          :src="assets.hero"
          class="absolute inset-x-0 bottom-0 z-20 h-24 w-full sm:h-28"
        />

        <!-- Signature + pixel wordmark layered cleanly above the dither seam -->
        <motion.div
          class="pointer-events-none absolute bottom-14 left-5 z-30 sm:bottom-16 sm:left-9"
          :initial="{ opacity: 0, y: 10 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.4, ease: 'easeOut' }"
        >
          <div class="relative">
            <div
              aria-hidden="true"
              class="font-pixel text-3xl font-bold tracking-tighter sm:text-4xl lg:text-5xl"
              :class="heroIsFallback ? 'text-accent/30' : 'text-white/55'"
            >
              {{ assets.handle }}
            </div>
            <SignatureMark
              class="absolute top-1/2 left-1/2 h-10 -translate-x-1/2 -translate-y-1/2 sm:h-14"
              :tone="heroIsFallback ? 'accent' : 'white'"
              :label="pt('info.firstName') + $t('dictionary.logoAlt')"
            />
          </div>
        </motion.div>
      </div>

      <!-- Masthead & Action Row -->
      <div class="space-y-4 px-5 pt-2 pb-7 sm:px-9 sm:pb-8">
        <div class="space-y-1">
          <h1 class="editorial-title">
            {{ pt("index.greeting.title") }}
          </h1>
          <p class="section-description">
            {{ pt("index.greeting.description") }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <NuxtLink :to="`mailto:${pt('info.emailAddress')}`" external class="btn-primary">
            <span>{{ $t("footer.contact.title") }}</span>
            <Icon name="solar:arrow-right-up-linear" class="size-4 opacity-80" />
          </NuxtLink>
          <NuxtLink
            :to="pt('info.cvUrl')"
            external
            target="_blank"
            rel="noopener noreferrer"
            class="btn-secondary"
          >
            <span>{{ $t("nav.cv").toUpperCase() }}</span>
            <Icon name="solar:import-linear" class="size-4 text-ink-muted" />
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- 2-Column Editorial Introduction -->
    <IndexSection>
      <ConsoleLikePane :pane-name="`${$t('index.greeting.intro.label')}.md`">
        <ContentRenderer
          v-if="intro"
          :value="intro"
          class="editorial-prose md:columns-2 md:gap-10"
          :data="introVars"
        />
        <template #right-info>
          HKT
          <ClientOnly>
            <NuxtTime
              :datetime="currentDate"
              time-zone="Asia/Hong_Kong"
              year="numeric"
              month="2-digit"
              day="2-digit"
              hour="2-digit"
              minute="2-digit"
              second="2-digit"
              :hour12="false"
            />
          </ClientOnly>
        </template>
      </ConsoleLikePane>
    </IndexSection>

    <!-- Flat Editorial Gallery: 4 Polaroid Prints -->
    <IndexSection>
      <ConsoleLikePane :pane-name="`${$t('index.polaroidsLabel')}/`">
        <div class="space-y-4">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2 class="section-subtitle">{{ pt("index.polaroids") }}</h2>
            <p class="font-serif text-sm leading-snug text-ink-muted">
              {{ pt("index.polaroidsDescription") }}
            </p>
          </div>

          <!-- 4-Column Flat Gallery Strip -->
          <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <ImagePolaroid
              v-for="polaroid in polaroids"
              :key="polaroid.id"
              :src="polaroid.pathToImage"
              :caption="polaroid.caption"
              :alt="polaroid.alt"
              :width="352"
              sizes="180px sm:220px"
              class="aspect-3/4 w-full"
            />
          </div>
        </div>
      </ConsoleLikePane>
    </IndexSection>

    <!-- Current Status -->
    <IndexSection>
      <ConsoleLikePane :pane-name="`${$t('index.currentStatus.label')}.md`">
        <div class="space-y-5">
          <div class="space-y-0.5">
            <h2 class="section-subtitle">{{ $t("index.currentStatus.title") }}</h2>
            <p class="font-serif text-sm leading-snug text-ink-muted">
              {{ pt("index.currentStatus.description") }}
            </p>
          </div>
          <div class="divide-y divide-grid">
            <EducationEntry
              v-for="education in presentEducation"
              :key="education.id"
              :education="education"
              class="py-5 first:pt-0 last:pb-0"
            />
            <ExperienceEntry
              v-for="experience in presentExperiences"
              :key="experience.id"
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
import { motion } from "motion-v";

const { t, locale } = useI18n();
const { pt, assets, personaStore } = usePersonaContent();
const activePersona = computed(() => personaStore.persona);
const heroIsFallback = ref(false);

defineOgImage("NuxtSeo.takumi");
useHead({
  title: () => capitalizeFirstLetter(t("nav.home")),
});

const { data: presentExperiences } = await useLazyAsyncData(
  () => `presentExperiences-${locale.value}`,
  () => {
    const now = new Date().toISOString();
    return queryCollection("experiences")
      .where("locale", "=", locale.value)
      .andWhere((query) => query.where("endDate", ">", now).where("startDate", "<", now))
      .order("startDate", "DESC")
      .all();
  },
  {
    watch: [locale],
  },
);

const { data: presentEducation } = await useLazyAsyncData(
  () => `presentEducation-${locale.value}`,
  () => {
    const now = new Date().toISOString();
    return queryCollection("education")
      .where("locale", "=", locale.value)
      .andWhere((query) => query.where("endDate", ">", now).where("startDate", "<", now))
      .order("endDate", "DESC")
      .all();
  },
  {
    watch: [locale],
  },
);

const { data: intro } = await useAsyncData(
  () => `biography-intro-${locale.value}-${activePersona.value}`,
  async () => {
    const slug = `intro-${activePersona.value}`;
    const doc = await queryCollection("biography")
      .path(`/biography/${locale.value}/${slug}`)
      .first();
    if (doc) return doc;
    return queryCollection("biography").path(`/biography/${locale.value}/intro-anson`).first();
  },
  {
    watch: [locale, activePersona],
  },
);

const introVars = computed(() => ({ fullName: pt("info.fullName") }));

const { data: allLocalePolaroids } = await useLazyAsyncData(
  () => `polaroids-${locale.value}`,
  () => {
    return queryCollection("polaroids").where("locale", "=", locale.value).all();
  },
  {
    watch: [locale],
  },
);

const polaroids = computed(() => {
  const list = allLocalePolaroids.value ?? [];
  const target = activePersona.value;
  return list.filter((item) => (item.persona ?? "anson") === target);
});

const currentDate = ref(Date.now());
let intervalId: number | undefined;

onMounted(() => {
  currentDate.value = Date.now();
  intervalId = window.setInterval(() => {
    currentDate.value = Date.now();
  }, 1000);
});

onUnmounted(() => {
  if (intervalId !== undefined) clearInterval(intervalId);
});
</script>
