import { localizePath } from "@/lib/paths"
import { useCallback } from "react"
import { useTranslation } from "react-i18next"

/** Returns a function that turns a Finnish path into one for the current language. */
export function useLocalizedPath() {
  const { i18n } = useTranslation()
  return useCallback(
    (path: string) => localizePath(path, i18n.language),
    [i18n.language]
  )
}
