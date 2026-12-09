export type PersonaMode = "anson" | "audrye";
export type PersonaTransitionRunner = (
  target: PersonaMode,
  commit: () => void,
) => void | Promise<void>;

const STORAGE_KEY = "portfolio-persona";

export const usePersonaStore = defineStore("persona", () => {
  const persona = ref<PersonaMode>("anson");
  const isTransitioning = ref(false);
  const transitionTarget = ref<PersonaMode>("anson");
  const initialized = ref(false);

  let transitionRunner: PersonaTransitionRunner | null = null;

  const isAudrye = computed(() => persona.value === "audrye");

  function registerTransitionRunner(runner: PersonaTransitionRunner | null) {
    transitionRunner = runner;
  }

  function applyToDom(mode: PersonaMode) {
    if (!import.meta.client) return;
    document.documentElement.setAttribute("data-persona", mode);
  }

  function commitPersona(target: PersonaMode) {
    persona.value = target;
    if (import.meta.client) {
      localStorage.setItem(STORAGE_KEY, target);
      applyToDom(target);
    }
  }

  function switchPersona(target: PersonaMode, options: { animate?: boolean } = {}) {
    if (target === persona.value && !isTransitioning.value) {
      applyToDom(target);
      return;
    }

    const shouldAnimate =
      options.animate !== false &&
      import.meta.client &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!shouldAnimate || !transitionRunner) {
      commitPersona(target);
      return;
    }

    transitionTarget.value = target;
    isTransitioning.value = true;

    void Promise.resolve(transitionRunner(target, () => commitPersona(target))).finally(() => {
      isTransitioning.value = false;
    });
  }

  function togglePersona() {
    switchPersona(isAudrye.value ? "anson" : "audrye", { animate: true });
  }

  function initFromLocation(queryMirror?: string | null, pathname?: string) {
    if (queryMirror === "audrye" || queryMirror === "anson") {
      commitPersona(queryMirror);
      initialized.value = true;
      return;
    }

    if (pathname && (pathname === "/audrye" || pathname.endsWith("/audrye"))) {
      commitPersona("audrye");
      initialized.value = true;
      return;
    }

    if (!import.meta.client || initialized.value) return;
    initialized.value = true;

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "audrye" || saved === "anson") {
      persona.value = saved;
    }
    applyToDom(persona.value);
  }

  return {
    persona,
    isAudrye,
    isTransitioning,
    transitionTarget,
    registerTransitionRunner,
    switchPersona,
    togglePersona,
    initFromLocation,
  };
});
