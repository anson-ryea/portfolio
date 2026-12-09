<template>
  <img
    v-if="!hasError && src && (isAudryeSlot || useNativeFallback)"
    :key="`native-${src}`"
    ref="nativeImgRef"
    :src="src"
    :alt="alt"
    :loading="loading"
    :decoding="decoding"
    :draggable="draggable"
    :class="imgClass"
    @error="handleNativeError"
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
    :draggable="draggable"
    :class="imgClass"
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
    draggable?: boolean;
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
    draggable: undefined,
    imgClass: "",
    fallbackClass: "",
  },
);

const emit = defineEmits<{
  fallbackChange: [isFallback: boolean];
}>();

const nativeImgRef = ref<HTMLImageElement | null>(null);
const imgRef = ref<{ $el?: HTMLImageElement } | HTMLImageElement | null>(null);
const hasError = ref(false);
const useNativeFallback = ref(false);
const isAudryeSlot = computed(() => Boolean(props.src?.startsWith("/audrye/")));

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

watch(
  () => props.src,
  async () => {
    useNativeFallback.value = false;
    setFallback(false);
    await nextTick();
    checkNativeImageBroken();
  },
);

onMounted(() => {
  checkNativeImageBroken();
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
