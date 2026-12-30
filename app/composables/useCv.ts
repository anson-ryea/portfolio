export function useCv() {
  const personaStore = usePersonaStore();
  const activePersona = computed(() => personaStore.persona);

  return useAsyncData(
    () => `cv-${activePersona.value}`,
    async () => {
      const targetStem = activePersona.value === "audrye" ? "cv/cv_audrye" : "cv/cv";
      const doc = await queryCollection("cv").where("stem", "=", targetStem).first();
      if (doc) return doc;
      return queryCollection("cv").where("stem", "=", "cv/cv").first();
    },
    {
      watch: [activePersona],
    },
  );
}
