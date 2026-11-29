export type Language = "fi" | "en"

export const EN_PREFIX = "/en"

/** "/en" and "/en/..." are English, everything else is Finnish. */
export function languageFromPath(pathname: string): Language {
  return pathname === EN_PREFIX || pathname.startsWith(`${EN_PREFIX}/`)
    ? "en"
    : "fi"
}

/** Removes the language prefix: "/en/ybu/rules" → "/ybu/rules", "/en" → "/". */
export function stripLanguage(pathname: string): string {
  if (languageFromPath(pathname) === "fi") return pathname
  return pathname.slice(EN_PREFIX.length) || "/"
}

/** Adds the language prefix to a Finnish path: ("/ybu", "en") → "/en/ybu". */
export function localizePath(path: string, language: string): string {
  if (language !== "en") return path
  return path === "/" ? EN_PREFIX : `${EN_PREFIX}${path}`
}
