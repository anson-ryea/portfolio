<template>
  <div
    class="border-t border-x border-grid bg-surface/95 px-4 py-3 text-sm text-ink-secondary backdrop-blur-md sm:px-6"
  >
    <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex flex-wrap items-center gap-2">
        <NuxtLink
          :to="`mailto:${pt('info.emailAddress')}`"
          external
          class="btn-primary px-3 py-1.5"
        >
          <span>{{ pt("info.emailAddress") }}</span>
          <Mail :size="16" color="var(--btn-primary-icon)" trigger="auto" class="shrink-0" />
        </NuxtLink>

        <NuxtLink
          :to="`mailto:${pt('info.academicEmailAddress')}`"
          external
          class="btn-secondary px-3 py-1.5"
        >
          <span>{{ pt("info.academicEmailAddress") }}</span>
          <GraduationCap :size="16" color="var(--icon-accent)" trigger="auto" class="shrink-0" />
        </NuxtLink>
      </div>

      <div class="flex flex-wrap items-center gap-1.5">
        <NuxtLink
          :to="pt('info.githubUrl')"
          external
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
          class="btn-secondary size-8 justify-center p-0 text-ink-muted hover:text-ink"
        >
          <Icon name="simple-icons:github" class="size-3.5" />
        </NuxtLink>
        <NuxtLink
          :to="pt('info.linkedinUrl')"
          external
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          class="btn-secondary size-8 justify-center p-0 text-ink-muted hover:text-ink"
        >
          <Icon name="simple-icons:linkedin" class="size-3.5" />
        </NuxtLink>
        <NuxtLink
          :to="pt('info.orcidUrl')"
          external
          target="_blank"
          rel="noopener noreferrer"
          aria-label="ORCID"
          class="btn-secondary size-8 justify-center p-0 text-ink-muted hover:text-ink"
        >
          <Icon name="simple-icons:orcid" class="size-3.5" />
        </NuxtLink>
        <NuxtLink
          :to="pt('info.instagramUrl')"
          external
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          class="btn-secondary size-8 justify-center p-0 text-ink-muted hover:text-ink"
        >
          <Icon name="simple-icons:instagram" class="size-3.5" />
        </NuxtLink>

        <NuxtLink
          :to="pt('info.cvUrl')"
          external
          target="_blank"
          rel="noopener noreferrer"
          class="btn-secondary h-8 px-3 py-0 uppercase sm:hidden"
        >
          <span>{{ $t("nav.cv") }}</span>
          <Smile :size="16" color="var(--icon-accent)" trigger="auto" class="shrink-0" />
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { GraduationCap, Mail, Smile } from "kubai-icons-vue";

const { pt } = usePersonaContent();
</script>
