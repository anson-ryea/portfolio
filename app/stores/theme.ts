export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "portfolio-theme";

export const useThemeStore = defineStore("theme", () => {
  const preference = ref<ThemePreference>("system");
  const systemDark = ref(false);
  const initialized = ref(false);

  const resolvedTheme = computed<ResolvedTheme>(() => {
    if (preference.value === "system") {
      return systemDark.value ? "dark" : "light";
    }
    return preference.value;
  });

  const isDark = computed(() => resolvedTheme.value === "dark");

  function applyToDom(dark: boolean) {
    if (!import.meta.client) return;
    document.documentElement.classList.toggle("dark", dark);
  }

  function setPreference(next: ThemePreference) {
    preference.value = next;
    if (import.meta.client) {
      localStorage.setItem(STORAGE_KEY, next);
      applyToDom(resolvedTheme.value === "dark");
    }
  }

  function toggleTheme() {
    setPreference(isDark.value ? "light" : "dark");
  }

  function init() {
    if (!import.meta.client || initialized.value) return;
    initialized.value = true;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    systemDark.value = mediaQuery.matches;

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark" || saved === "system") {
      preference.value = saved;
    }

    applyToDom(resolvedTheme.value === "dark");

    const onMediaChange = (event: MediaQueryListEvent) => {
      systemDark.value = event.matches;
      if (preference.value === "system") {
        applyToDom(event.matches);
      }
    };

    mediaQuery.addEventListener("change", onMediaChange);
  }

  return {
    preference,
    resolvedTheme,
    isDark,
    setPreference,
    toggleTheme,
    init,
  };
});
