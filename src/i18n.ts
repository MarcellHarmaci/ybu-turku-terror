import i18n from "i18next"
import { initReactI18next } from "react-i18next"
import { languageFromPath } from "./lib/paths"
import enClub from "./locales/en/club.json"
import enCommon from "./locales/en/common.json"
import enTournament from "./locales/en/tournament.json"
import fiClub from "./locales/fi/club.json"
import fiCommon from "./locales/fi/common.json"
import fiTournament from "./locales/fi/tournament.json"

// Locale files are split per section for easier editing, but merged into a
// single namespace so existing keys (e.g. "home.header.title") keep working.
i18n.use(initReactI18next).init({
  resources: {
    en: { translation: { ...enCommon, ...enTournament, ...enClub } },
    fi: { translation: { ...fiCommon, ...fiTournament, ...fiClub } },
  },
  // The URL is the source of truth: "/en/..." is English, everything else Finnish.
  lng: languageFromPath(window.location.pathname),
  fallbackLng: "en",
  supportedLngs: ["en", "fi"],
  ns: ["translation"],
  defaultNS: "translation",
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
})

export default i18n
