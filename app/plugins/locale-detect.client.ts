const STORAGE_KEY = "portfolio-locale-detected";

function prefersSwedish(): boolean {
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const raw of langs) {
    const lang = raw?.toLowerCase();
    if (!lang) continue;
    if (lang === "sv" || lang.startsWith("sv-")) return true;
    if (lang === "en" || lang.startsWith("en-")) return false;
  }
  return false;
}

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook("app:mounted", () => {
    const route = useRoute();
    if (route.path !== "/") return;

    try {
      if (window.localStorage.getItem(STORAGE_KEY)) return;
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      return;
    }

    if (prefersSwedish()) {
      void navigateTo(
        {
          path: "/sv",
          query: route.query,
          hash: route.hash,
        },
        { replace: true },
      );
    }
  });
});
