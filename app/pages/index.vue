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
            preset="hero"
            width="1920"
            height="1280"
            sizes="xs:100vw sm:100vw md:100vw lg:960px"
            :preload="{ fetchPriority: 'high' }"
            loading="eager"
            decoding="sync"
            fetchpriority="high"
            picture-class="absolute inset-0 z-0 block h-full w-full"
            img-class="h-full w-full object-cover object-right saturate-80 transition duration-500 hover:saturate-100"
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
            <span class="btn-door size-4" aria-hidden="true">
              <Icon name="solar:arrow-right-up-linear" class="btn-door-front size-4 opacity-80" />
              <Icon name="solar:arrow-right-up-linear" class="btn-door-back size-4 opacity-80" />
            </span>
          </NuxtLink>
          <NuxtLink
            :to="pt('info.cvUrl')"
            external
            target="_blank"
            rel="noopener noreferrer"
            class="btn-secondary"
          >
            <span>{{ $t("nav.cv").toUpperCase() }}</span>
            <span class="btn-door-down size-4" aria-hidden="true">
              <Icon name="solar:import-linear" class="btn-door-down-front size-4 text-ink-muted" />
              <Icon name="solar:import-linear" class="btn-door-down-back size-4 text-ink-muted" />
            </span>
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

    <!-- Editorial Artifact Board: Photos & Memos -->
    <IndexSection>
      <ConsoleLikePane :pane-name="`${$t('index.boardLabel')}/`">
        <ArtifactBoard ref="boardRef" :items="boardItems" @dirty-change="boardIsDirty = $event" />
        <template v-if="boardIsDirty" #right-info>
          <button
            type="button"
            class="font-mono text-xs text-ink-muted underline decoration-grid-strong underline-offset-3 transition hover:text-ink hover:decoration-ink"
            @click="boardRef?.resetLayout()"
          >
            {{ $t("index.boardReset") }}
          </button>
        </template>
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
import type { BoardItem } from "~/types/board";

const { t, locale } = useI18n();
const { pt, assets, personaStore } = usePersonaContent();
const activePersona = computed(() => personaStore.persona);
const heroIsFallback = ref(false);

defineOgImage("NuxtSeo.takumi");
useHead({
  title: () => capitalizeFirstLetter(t("nav.home")),
  link: [
    {
      rel: "preload",
      as: "font",
      type: "font/woff2",
      crossorigin: "anonymous",
      href: "/fonts/fraunces-italic.woff2",
    },
  ],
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
    const doc = await queryCollection("biography")
      .path(`/biography/${activePersona.value}/${locale.value}/intro`)
      .first();
    if (doc) return doc;
    return queryCollection("biography").path(`/biography/anson/${locale.value}/intro`).first();
  },
  {
    watch: [locale, activePersona],
  },
);

const introVars = computed(() => ({ fullName: pt("info.fullName") }));

const boardRef = ref<{ resetLayout: () => void } | null>(null);
const boardIsDirty = ref(false);

const { data: allLocaleBoardItems } = await useLazyAsyncData(
  () => `board-${locale.value}`,
  () => {
    return queryCollection("board").where("locale", "=", locale.value).order("order", "ASC").all();
  },
  {
    watch: [locale],
  },
);

const boardItems = computed<BoardItem[]>(() => {
  const list = allLocaleBoardItems.value ?? [];
  const target = activePersona.value;
  return list.filter((item) => (item.persona ?? "anson") === target) as BoardItem[];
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
