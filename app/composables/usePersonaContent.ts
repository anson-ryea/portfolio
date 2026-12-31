export interface PersonaAssets {
  hero: string;
  signature: string;
  cvUrl: string;
  handle: string;
  domainLabel: string;
  gridTint: [number, number, number];
  glassTint: string;
  glassHighlight: string;
  glassEnvironmentIntensity: number;
}

export function usePersonaContent() {
  const i18n = useI18n();
  const requestUrl = useRequestURL();
  const personaStore = usePersonaStore();
  const themeStore = useThemeStore();
  const isAudryeHost = isAudryeHostname(requestUrl.hostname);

  /**
   * Resolves a persona-aware i18n key symmetrically:
   * for `"section.rest"`, checks `"section.<persona>.rest"` first,
   * then falls back to shared `"section.rest"`.
   */
  function pt(key: string): string {
    const dotIndex = key.indexOf(".");
    if (dotIndex > 0) {
      const section = key.slice(0, dotIndex);
      const rest = key.slice(dotIndex + 1);
      const personaKey = `${section}.${personaStore.persona}.${rest}`;
      if (i18n.te(personaKey)) {
        return i18n.t(personaKey);
      }
    }
    return i18n.t(key);
  }

  const assets = computed<PersonaAssets>(() => {
    const dark = themeStore.isDark;
    const persona = personaStore.persona;
    const hero = `/${persona}/hero.webp`;
    const signature = "/info/signature.svg";
    const domainLabel = pt("info.url");
    const cvPath = i18n.locale.value === "sv" ? "/sv/cv.pdf" : "/cv.pdf";
    const rootHost = requestUrl.host.replace(/^(?:audrye|www)\./i, "");
    const cvUrl =
      persona === "audrye" && !isAudryeHost
        ? `${requestUrl.protocol}//audrye.${rootHost}${cvPath}`
        : persona === "anson" && isAudryeHost
          ? `${requestUrl.protocol}//${rootHost}${cvPath}`
          : cvPath;

    if (persona === "audrye") {
      return {
        hero,
        signature,
        cvUrl,
        handle: "AUDRYE",
        domainLabel,
        gridTint: dark ? [0.969, 0.698, 0.808] : [0.957, 0.643, 0.769],
        glassTint: dark ? "#3F2732" : "#FDE8F0",
        glassHighlight: dark ? "#F9BDD6" : "#F29EC0",
        glassEnvironmentIntensity: dark ? 0.95 : 1.05,
      };
    }

    return {
      hero,
      signature,
      cvUrl,
      handle: "AN5ON",
      domainLabel,
      gridTint: dark ? [0.376, 0.647, 0.98] : [0.1451, 0.3882, 0.9216],
      glassTint: dark ? "#1E2E4A" : "#EAF1FF",
      glassHighlight: dark ? "#60A5FA" : "#1D4ED8",
      glassEnvironmentIntensity: dark ? 0.9 : 1.0,
    };
  });

  return {
    pt,
    assets,
    personaStore,
    themeStore,
  };
}
