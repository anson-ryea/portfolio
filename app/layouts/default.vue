<template>
  <div class="relative min-h-dvh bg-canvas text-ink transition-colors duration-200">
    <!-- Constrained flat editorial column -->
    <div class="relative z-10 mx-auto w-full max-w-5xl px-0 sm:px-5 lg:px-8">
      <div
        class="flex min-h-dvh w-full flex-col border-x border-grid bg-surface transition-colors duration-200"
      >
        <div class="flex-1">
          <slot />
        </div>

        <footer class="border-t border-grid pb-12">
          <div class="divide-y divide-grid">
            <FooterSection
              class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
              dot-variant="accent"
            >
              <div>
                <h2 class="entry-title">
                  {{ $t("footer.contact.title") }}
                </h2>
                <p class="max-w-md font-serif text-sm leading-snug text-ink-muted">
                  {{ pt("footer.contact.description") }}
                </p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <NuxtLink
                  :to="`mailto:${pt('info.emailAddress')}`"
                  external
                  class="btn-primary shrink-0"
                >
                  <span>{{ pt("info.emailAddress") }}</span>
                  <Mail
                    :size="18"
                    color="var(--btn-primary-icon)"
                    trigger="auto"
                    class="shrink-0"
                  />
                </NuxtLink>
                <NuxtLink
                  :to="`mailto:${pt('info.academicEmailAddress')}`"
                  external
                  class="btn-secondary shrink-0"
                  :title="pt('info.academicEmailAddress')"
                >
                  <span>{{ pt("info.academicEmailAddress") }}</span>
                  <GraduationCap
                    :size="18"
                    color="var(--icon-accent)"
                    trigger="auto"
                    class="shrink-0"
                  />
                </NuxtLink>
              </div>
            </FooterSection>

            <FooterSection padding-class="px-2 py-2 sm:px-9 sm:py-6">
              <div
                ref="signatureWrapRef"
                data-cursor="drag"
                class="relative z-10 flex h-24 w-full touch-manipulation items-center justify-center py-0 select-none sm:h-32 sm:py-2 md:h-40"
                @mousedown="if ($event.detail > 1) $event.preventDefault();"
                @dblclick.prevent
                @pointerdown.capture="handleSignaturePointerDown"
                @pointerup.capture="handleSignaturePointerUp"
              >
                <LazyCanvasUiGlassObject
                  v-if="showGlassSignature"
                  class="mx-auto h-full w-full max-w-lg transition-opacity duration-300"
                  :class="glassLoaded ? 'opacity-100' : 'opacity-0'"
                  :src="assets.signature"
                  :y-offset="-0.45"
                  :scale="4.8"
                  :depth="0.05"
                  :tint="assets.glassTint"
                  :highlight="assets.glassHighlight"
                  :environment-intensity="assets.glassEnvironmentIntensity"
                  :on-load="handleGlassLoaded"
                  role="img"
                  :aria-label="pt('info.firstName') + $t('dictionary.logoAlt')"
                />
                <div
                  class="pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-300"
                  :class="glassLoaded ? 'opacity-0' : 'opacity-100'"
                >
                  <SignatureMark
                    class="h-14 sm:h-20"
                    :tone="personaStore.isAudrye ? 'accent' : 'ink'"
                    :label="pt('info.firstName') + $t('dictionary.logoAlt')"
                  />
                </div>
              </div>
            </FooterSection>

            <FooterSection
              class="flex flex-col gap-2 text-center font-mono text-xs text-ink-muted md:flex-row md:items-end md:justify-between md:text-left"
              :bottom-dots="false"
            >
              <div class="space-y-0.5">
                <p class="text-ink-muted capitalize">
                  {{ $t("footer.version.buildLabel") }} {{ buildNumber }}
                </p>
                <p class="text-ink-muted">
                  {{ $t("footer.copyright.description") }} {{ year }} {{ pt("info.name") }}
                </p>
              </div>
              <div class="space-y-0.5 md:text-right">
                <p class="text-ink-muted">
                  {{ $t("footer.copyright.madeWith") }}
                  <span class="text-ink">Nuxt</span>
                  {{ $t("dictionary.and") }}
                  <span class="text-ink">Tailwind CSS</span>
                </p>
                <NuxtLink
                  external
                  to="/sitemap.xml"
                  class="inline-flex items-center justify-center gap-1 text-ink-secondary underline decoration-grid-strong underline-offset-3 transition hover:text-ink hover:decoration-ink md:justify-end"
                >
                  <span>Sitemap</span>
                  <Network :size="15" color="var(--icon-accent)" trigger="auto" class="shrink-0" />
                </NuxtLink>
              </div>
            </FooterSection>
          </div>
        </footer>
      </div>
    </div>

    <!-- Flush hairline bottom bar aligned to the max-w-5xl column -->
    <NavBar class="fixed inset-x-0 bottom-0 z-100 mx-auto w-full max-w-5xl px-0 sm:px-5 lg:px-8" />
    <CursorAnimated />
    <MirrorTransitionOverlay />
  </div>
</template>

<script setup lang="ts">
import { GraduationCap, Mail, Network } from "kubai-icons-vue";

const runtimeConfig = useRuntimeConfig();
const buildNumber = runtimeConfig.public.buildNumber;
const year = ref(new Date().getFullYear());

const { pt, assets, personaStore } = usePersonaContent();

const signatureWrapRef = ref<HTMLDivElement | null>(null);
const showGlassSignature = ref(false);
const glassLoaded = ref(false);
let signatureObserver: IntersectionObserver | null = null;
let glassSettleTimer: ReturnType<typeof setTimeout> | null = null;
let glassIdleCancel: (() => void) | null = null;
let glassLoadHandler: (() => void) | null = null;

function handleGlassLoaded() {
  glassLoaded.value = true;
}

function cleanupGlassTriggers() {
  signatureObserver?.disconnect();
  signatureObserver = null;
  if (glassSettleTimer) {
    clearTimeout(glassSettleTimer);
    glassSettleTimer = null;
  }
  glassIdleCancel?.();
  glassIdleCancel = null;
  if (glassLoadHandler) {
    window.removeEventListener("load", glassLoadHandler);
    glassLoadHandler = null;
  }
}

function mountGlassSignature() {
  if (showGlassSignature.value) return;
  showGlassSignature.value = true;
  cleanupGlassTriggers();
}

function scheduleIdleGlassMount() {
  // Wait for initial reveal & above-the-fold work to settle, then load quietly when browser is idle
  glassSettleTimer = setTimeout(() => {
    glassSettleTimer = null;
    if (showGlassSignature.value) return;

    if (typeof window.requestIdleCallback === "function") {
      const idleId = window.requestIdleCallback(
        () => {
          glassIdleCancel = null;
          mountGlassSignature();
        },
        { timeout: 2500 },
      );
      glassIdleCancel = () => window.cancelIdleCallback(idleId);
    } else {
      mountGlassSignature();
    }
  }, 1800);
}

const SECRET_WORD = "audrye";
let keyBuffer = "";
let bufferResetTimer: ReturnType<typeof setTimeout> | null = null;

// Unified mouse + touch double-tap detector for the 3D glass signature.
// Native `dblclick` is suppressed on mobile browsers by OrbitControls' `touch-action: none`
// and `preventDefault()` on touch events, whereas pointer events fire reliably on both.
let sigDownX = 0;
let sigDownY = 0;
let sigDownTime = 0;
let sigLastTapTime = 0;
let sigLastTapX = 0;
let sigLastTapY = 0;

function handleSignaturePointerDown(event: PointerEvent) {
  if (!event.isPrimary) return;
  if (event.pointerType === "mouse" && event.button !== 0) return;
  sigDownX = event.clientX;
  sigDownY = event.clientY;
  sigDownTime = performance.now();
}

function handleSignaturePointerUp(event: PointerEvent) {
  if (!event.isPrimary) return;
  if (event.pointerType === "mouse" && event.button !== 0) return;

  const now = performance.now();
  const moveDist = Math.hypot(event.clientX - sigDownX, event.clientY - sigDownY);
  const holdDuration = now - sigDownTime;

  // Ignore 3D orbit drags and long presses
  if (moveDist > 16 || holdDuration > 350) {
    sigLastTapTime = 0;
    return;
  }

  const sinceLastTap = now - sigLastTapTime;
  const tapDist = Math.hypot(event.clientX - sigLastTapX, event.clientY - sigLastTapY);

  if (sigLastTapTime > 0 && sinceLastTap <= 400 && tapDist <= 48) {
    sigLastTapTime = 0;
    personaStore.togglePersona();
  } else {
    sigLastTapTime = now;
    sigLastTapX = event.clientX;
    sigLastTapY = event.clientY;
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const target = event.target as HTMLElement | null;
  if (
    target &&
    (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
  ) {
    return;
  }

  if (event.key.length !== 1) return;

  keyBuffer = (keyBuffer + event.key.toLowerCase()).slice(-SECRET_WORD.length);

  if (bufferResetTimer) clearTimeout(bufferResetTimer);
  bufferResetTimer = setTimeout(() => {
    keyBuffer = "";
  }, 2500);

  if (keyBuffer === SECRET_WORD) {
    keyBuffer = "";
    personaStore.togglePersona();
  }
}

onMounted(() => {
  window.addEventListener("keydown", handleKeydown);

  // 1. Background idle mount once the page has completely finished loading
  if (document.readyState === "complete") {
    scheduleIdleGlassMount();
  } else {
    glassLoadHandler = () => {
      glassLoadHandler = null;
      scheduleIdleGlassMount();
    };
    window.addEventListener("load", glassLoadHandler, { once: true });
  }

  // 2. Early scroll-ahead trigger if the user scrolls straight down before idle fires
  const el = signatureWrapRef.value;
  if (el && typeof IntersectionObserver !== "undefined") {
    signatureObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          mountGlassSignature();
        }
      },
      { rootMargin: "800px 0px" },
    );
    signatureObserver.observe(el);
  }
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleKeydown);
  cleanupGlassTriggers();
  if (bufferResetTimer) clearTimeout(bufferResetTimer);
});
</script>
