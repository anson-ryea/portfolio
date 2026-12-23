<template>
  <div ref="navRoot">
    <nav aria-label="Primary navigation">
      <Transition name="drawer">
        <div v-if="currentExpandedComponent">
          <component :is="currentExpandedComponent" />
        </div>
      </Transition>

      <div
        class="relative flex items-center justify-between border-t border-x border-grid bg-surface/95 px-4 py-2 text-sm text-ink-secondary backdrop-blur-md transition-colors duration-200 sm:px-6"
      >
        <GridCornerDots :top="true" :bottom="false" variant="muted" />

        <!-- Left: single-letter A + primary route links -->
        <div class="flex items-center gap-1 sm:gap-2">
          <NuxtLinkLocale
            to="/"
            :aria-label="$t('nav.home')"
            class="flex size-7 shrink-0 touch-manipulation items-center justify-center rounded-xs select-none transition hover:bg-elevated"
            @mousedown="if ($event.detail > 1) $event.preventDefault();"
            @click="handleSignatureClick"
          >
            <span
              class="favicon-mask inline-block size-4.5 transition-colors duration-200"
              :class="personaStore.isAudrye ? 'bg-accent' : 'bg-ink'"
              aria-hidden="true"
            />
          </NuxtLinkLocale>

          <div class="mx-1 h-3.5 w-px shrink-0 bg-grid" aria-hidden="true" />

          <NuxtLinkLocale
            to="/"
            class="rounded-xs px-2 py-1 capitalize transition hover:bg-elevated hover:text-ink"
            :class="{ 'bg-elevated text-ink': isHomeRoute }"
          >
            {{ $t("nav.home") }}
          </NuxtLinkLocale>

          <NuxtLinkLocale
            to="/about"
            class="rounded-xs px-2 py-1 capitalize transition hover:bg-elevated hover:text-ink"
            :class="{ 'bg-elevated text-ink': isAboutRoute }"
          >
            {{ $t("nav.about") }}
          </NuxtLinkLocale>

          <button
            type="button"
            class="rounded-xs px-2 py-1 capitalize transition hover:bg-elevated hover:text-ink"
            :class="{ 'bg-elevated text-ink': isExpanded.contact }"
            :aria-expanded="isExpanded.contact"
            @click="togglePanel('contact')"
          >
            {{ $t("nav.contact") }}
          </button>

          <NuxtLink
            :to="pt('info.cvUrl')"
            external
            target="_blank"
            rel="noopener noreferrer"
            class="hidden items-center gap-1.5 rounded-xs px-2 py-1 uppercase transition hover:bg-elevated hover:text-ink sm:inline-flex"
          >
            <span>{{ $t("nav.cv") }}</span>
            <Smile :size="16" color="var(--icon-accent)" trigger="auto" class="shrink-0" />
          </NuxtLink>
        </div>

        <!-- Right: quiet locale & Light/Dark theme toggle -->
        <div class="flex shrink-0 items-center gap-1">
          <button
            type="button"
            class="flex h-7 items-center gap-1.5 rounded-xs px-2 font-mono text-xs uppercase transition hover:bg-elevated hover:text-ink"
            :class="{ 'bg-elevated text-ink': isExpanded.locale }"
            :aria-expanded="isExpanded.locale"
            :title="$t('nav.switchLanguage')"
            :aria-label="$t('nav.switchLanguage')"
            @click="togglePanel('locale')"
          >
            <Globe :size="16" color="var(--icon-accent)" trigger="auto" class="shrink-0" />
            <span>{{ locale }}</span>
          </button>

          <button
            type="button"
            class="flex size-7 items-center justify-center rounded-xs text-ink-muted transition hover:bg-elevated hover:text-ink"
            :title="$t('nav.toggleTheme')"
            :aria-label="$t('nav.toggleTheme')"
            @click="themeStore.toggleTheme()"
          >
            <ClientOnly>
              <Sun
                v-if="themeStore.isDark"
                :size="16"
                color="var(--icon-accent)"
                trigger="auto"
                class="shrink-0"
              />
              <Moon v-else :size="16" color="var(--icon-accent)" trigger="auto" class="shrink-0" />
              <template #fallback>
                <Moon :size="16" color="var(--icon-accent)" trigger="none" class="shrink-0" />
              </template>
            </ClientOnly>
          </button>
        </div>
      </div>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { Globe, Moon, Smile, Sun } from "kubai-icons-vue";

const route = useRoute();
const { locale } = useI18n();
const { pt, personaStore, themeStore } = usePersonaContent();

const navRoot = ref<HTMLElement | null>(null);

const isHomeRoute = computed(() => Boolean(route.name?.toString().startsWith("index")));
const isAboutRoute = computed(() => Boolean(route.name?.toString().startsWith("about")));

const isExpanded = reactive({
  contact: false,
  locale: false,
});

function contractAll() {
  isExpanded.contact = false;
  isExpanded.locale = false;
}

function togglePanel(panel: "contact" | "locale") {
  const next = !isExpanded[panel];
  contractAll();
  isExpanded[panel] = next;
}

const NavBarContact = resolveComponent("NavBarContact");
const NavBarLocale = resolveComponent("NavBarLocale");

const currentExpandedComponent = computed(() => {
  if (isExpanded.contact) return NavBarContact;
  if (isExpanded.locale) return NavBarLocale;
  return null;
});

let sigClicks = 0;
let sigResetTimer: ReturnType<typeof setTimeout> | null = null;

function handleSignatureClick() {
  sigClicks += 1;
  if (sigResetTimer) clearTimeout(sigResetTimer);
  sigResetTimer = setTimeout(() => {
    sigClicks = 0;
  }, 850);

  if (sigClicks >= 3) {
    sigClicks = 0;
    personaStore.togglePersona();
  }
}

function handleDocumentClick(event: MouseEvent) {
  if (!isExpanded.contact && !isExpanded.locale) return;
  const target = event.target as Node | null;
  if (navRoot.value && target && !navRoot.value.contains(target)) {
    contractAll();
  }
}

function handleEscape(event: KeyboardEvent) {
  if (event.key === "Escape") {
    contractAll();
  }
}

watch(
  () => route.fullPath,
  () => {
    contractAll();
  },
);

watch(locale, () => {
  contractAll();
});

onMounted(() => {
  document.addEventListener("click", handleDocumentClick);
  window.addEventListener("keydown", handleEscape);
});

onUnmounted(() => {
  document.removeEventListener("click", handleDocumentClick);
  window.removeEventListener("keydown", handleEscape);
  if (sigResetTimer) clearTimeout(sigResetTimer);
});
</script>
