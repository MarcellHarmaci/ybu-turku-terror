import type { Language } from "@/lib/paths"
import { useLayoutEffect } from "react"
import { useTranslation } from "react-i18next"
import { Outlet } from "react-router"

/** Syncs the i18n language (and <html lang>) with the URL prefix. */
const LanguageRoute = ({ language }: { language: Language }) => {
  const { i18n } = useTranslation()

  useLayoutEffect(() => {
    if (i18n.language !== language) i18n.changeLanguage(language)
    document.documentElement.lang = language
  }, [i18n, language])

  return <Outlet />
}

export default LanguageRoute
