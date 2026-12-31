export function useCv() {
  const { locale } = useI18n();
  const personaStore = usePersonaStore();
  const activePersona = computed(() => personaStore.persona);

  return useAsyncData(
    () => `cv-${activePersona.value}-${locale.value}`,
    async () => {
      const baseStem = activePersona.value === "audrye" ? "cv/cv_audrye" : "cv/cv";
      const localeSuffix = locale.value === "en" ? "" : `-${locale.value}`;
      const candidates = new Set([
        `${baseStem}${localeSuffix}`,
        ...(localeSuffix ? [`cv/cv${localeSuffix}`] : []),
        baseStem,
        "cv/cv",
      ]);

      for (const stem of candidates) {
        const doc = await queryCollection("cv").where("stem", "=", stem).first();
        if (doc) return doc;
      }
      return null;
    },
    {
      watch: [activePersona, locale],
    },
  );
}
