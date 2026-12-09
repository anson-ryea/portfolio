<template>
  <img
    v-if="!hasError && src && isAudryeSlot"
    :key="`audrye-${src}`"
    ref="nativeImgRef"
    :src="src"
    :alt="alt"
    :loading="loading"
    :decoding="decoding"
    :class="imgClass"
    @error="handleError"
  />
  <NuxtImg
    v-else-if="!hasError && src"
    :key="`nuxt-${src}`"
    ref="imgRef"
    :src="src"
    :alt="alt"
    :width="width"
    :height="height"
    :sizes="sizes"
    :quality="quality"
    :preload="preload"
    :fetchpriority="fetchpriority"
    :placeholder="placeholder"
    :loading="loading"
    :decoding="decoding"
    :class="imgClass"
    @error="handleError"
  />
  <div
    v-else
    :role="alt ? 'img' : undefined"
    :aria-label="alt"
    class="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-elevated p-3 text-center"
    :class="fallbackClass"
  >
    <div
      class="relative z-10 flex max-w-full flex-col items-center gap-1.5 rounded-xs border border-grid bg-surface/92 px-3 py-2.5"
    >
      <SignatureMark class="h-5 sm:h-6" tone="accent" :label="alt || 'Audrye'" />
      <p class="font-mono text-2xs tracking-wide text-accent">
        {{ pt("mirror.placeholderHint") }}
      </p>
      <p v-if="src" class="font-mono text-2xs leading-tight break-all text-ink-muted">
        public{{ src }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    src?: string;
    alt?: string;
    width?: number | string;
    height?: number | string;
    sizes?: string;
    quality?: number | string;
    preload?: boolean;
    fetchpriority?: "high" | "low" | "auto";
    placeholder?: boolean | string | number[];
    loading?: "lazy" | "eager";
    decoding?: "async" | "sync" | "auto";
    imgClass?: string;
    fallbackClass?: string;
  }>(),
  {
    src: "",
    alt: "",
    width: undefined,
    height: undefined,
    sizes: undefined,
    quality: 75,
    preload: false,
    fetchpriority: undefined,
    placeholder: undefined,
    loading: undefined,
    decoding: undefined,
    imgClass: "",
    fallbackClass: "",
  },
);

const emit = defineEmits<{
  fallbackChange: [isFallback: boolean];
}>();

const { pt } = usePersonaContent();

const nativeImgRef = ref<HTMLImageElement | null>(null);
const imgRef = ref<{ $el?: HTMLImageElement } | HTMLImageElement | null>(null);
const hasError = ref(false);
const isAudryeSlot = computed(() => Boolean(props.src?.startsWith("/audrye/")));

function setFallback(value: boolean) {
  hasError.value = value;
  emit("fallbackChange", value);
}

function checkImageBroken() {
  const el =
    nativeImgRef.value ??
    (imgRef.value instanceof HTMLImageElement ? imgRef.value : imgRef.value?.$el);
  if (el && el.complete && el.naturalWidth === 0) {
    setFallback(true);
  }
}

watch(
  () => props.src,
  async () => {
    setFallback(false);
    await nextTick();
    checkImageBroken();
  },
);

onMounted(() => {
  checkImageBroken();
});

function handleError() {
  setFallback(true);
}
</script>
