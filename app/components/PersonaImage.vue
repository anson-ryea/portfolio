<template>
  <img
    v-if="!hasError && src && useNativeFallback"
    :key="`native-${src}`"
    ref="nativeImgRef"
    :src="src"
    :alt="alt"
    :width="width"
    :height="height"
    :loading="loading"
    :decoding="decoding"
    :fetchpriority="fetchpriority"
    :draggable="draggable"
    :class="[pictureClass, imgClass]"
    @error="handleNativeError"
  />
  <NuxtPicture
    v-else-if="!hasError && src"
    :key="`nuxt-${src}`"
    ref="pictureRef"
    :src="src"
    :preset="preset"
    :format="format"
    :legacy-format="legacyFormat"
    :width="width"
    :height="height"
    :sizes="sizes"
    :densities="densities"
    :quality="quality"
    :fit="fit"
    :preload="preload"
    :class="pictureClass"
    :img-attrs="pictureImgAttrs"
    @error="handleNuxtError"
  />
  <div
    v-else
    :role="alt ? 'img' : undefined"
    :aria-label="alt"
    class="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-elevated p-3 text-center"
    :class="fallbackClass"
  >
    <div
      class="relative z-10 flex max-w-full flex-col items-center rounded-xs border border-grid bg-surface/92 px-3 py-1.5"
    >
      <p class="font-mono text-2xs tracking-wide text-accent">
        {{ $t("mirror.placeholderHint") }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ImgHTMLAttributes } from "vue";

const props = withDefaults(
  defineProps<{
    src?: string;
    alt?: string;
    preset?: string;
    format?: string;
    legacyFormat?: string;
    width?: number | string;
    height?: number | string;
    sizes?: string;
    densities?: string;
    quality?: number | string;
    fit?: string;
    preload?: boolean | { fetchPriority: "high" | "low" | "auto" };
    fetchpriority?: "high" | "low" | "auto";
    loading?: "lazy" | "eager";
    decoding?: "async" | "sync" | "auto";
    draggable?: boolean;
    pictureClass?: string;
    imgClass?: string;
    fallbackClass?: string;
  }>(),
  {
    src: "",
    alt: "",
    preset: undefined,
    format: undefined,
    legacyFormat: "webp",
    width: undefined,
    height: undefined,
    sizes: undefined,
    densities: undefined,
    quality: undefined,
    fit: undefined,
    preload: false,
    fetchpriority: undefined,
    loading: undefined,
    decoding: undefined,
    draggable: undefined,
    pictureClass: "block h-full w-full",
    imgClass: "",
    fallbackClass: "",
  },
);

const emit = defineEmits<{
  fallbackChange: [isFallback: boolean];
}>();

const nativeImgRef = ref<HTMLImageElement | null>(null);
const pictureRef = ref<{ $el?: Element } | null>(null);
const hasError = ref(false);
const useNativeFallback = ref(false);

const pictureImgAttrs = computed<ImgHTMLAttributes>(() => ({
  class: props.imgClass || undefined,
  alt: props.alt,
  loading: props.loading,
  decoding: props.decoding,
  fetchpriority: props.fetchpriority,
  draggable: props.draggable,
}));

function setFallback(value: boolean) {
  hasError.value = value;
  emit("fallbackChange", value);
}

function checkNativeImageBroken() {
  const el = nativeImgRef.value;
  if (el && el.complete && el.naturalWidth === 0) {
    setFallback(true);
  }
}

function checkPictureBroken() {
  if (useNativeFallback.value || hasError.value) return;
  const root = pictureRef.value?.$el;
  const img = root instanceof Element ? root.querySelector("img") : null;
  if (img && img.complete && img.naturalWidth === 0) {
    void handleNuxtError();
  }
}

watch(
  () => props.src,
  async () => {
    useNativeFallback.value = false;
    setFallback(false);
    await nextTick();
    checkNativeImageBroken();
    checkPictureBroken();
  },
);

onMounted(() => {
  checkNativeImageBroken();
  checkPictureBroken();
});

async function handleNuxtError() {
  if (!useNativeFallback.value) {
    useNativeFallback.value = true;
    await nextTick();
    checkNativeImageBroken();
    return;
  }
  setFallback(true);
}

function handleNativeError() {
  setFallback(true);
}
</script>
