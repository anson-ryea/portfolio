export type PersonaMode = "anson" | "audrye";
export type PersonaTransitionRunner = (
  target: PersonaMode,
  commit: () => void,
) => void | Promise<void>;

export function isAudryeHostname(hostname?: string | null): boolean {
  if (!hostname) return false;
  const clean = hostname.toLowerCase().split(":")[0] ?? "";
  return clean.startsWith("audrye.");
}

export const usePersonaStore = defineStore("persona", () => {
  const persona = ref<PersonaMode>("anson");
  const isTransitioning = ref(false);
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
    applyToDom(target);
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

    isTransitioning.value = true;

    void Promise.resolve(transitionRunner(target, () => commitPersona(target))).finally(() => {
      isTransitioning.value = false;
    });
  }

  function togglePersona() {
    switchPersona(isAudrye.value ? "anson" : "audrye", { animate: true });
  }

  /**
   * Initializes persona purely from the request/window hostname (SSR- and hydration-safe).
   * In-place toggles stay session-only so refreshing always returns to the domain's persona.
   */
  function initFromHost(hostname?: string | null) {
    if (initialized.value) return;
    initialized.value = true;
    persona.value = isAudryeHostname(hostname) ? "audrye" : "anson";
  }

  return {
    persona,
    isAudrye,
    isTransitioning,
    registerTransitionRunner,
    switchPersona,
    togglePersona,
    initFromHost,
  };
});
