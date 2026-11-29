import seo from "@/content/seo.json"
import { useEffect, useLayoutEffect } from "react"
import { useTranslation } from "react-i18next"

export type PageKey = keyof typeof seo.pages | "notFound"

function setMeta(name: string, content: string | null) {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[name="${name}"]`
  )
  if (content === null) {
    element?.remove()
    return
  }
  if (!element) {
    element = document.createElement("meta")
    element.name = name
    document.head.appendChild(element)
  }
  element.content = content
}

function applyPageMeta(key: PageKey, language: "fi" | "en") {
  if (key === "notFound") {
    document.title = seo.notFound[language].title
    setMeta("robots", "noindex")
    return
  }
  const text = seo.pages[key][language]
  document.title = text.title
  setMeta("description", text.description)
  setMeta("robots", null)
}

function useLanguage() {
  const { i18n } = useTranslation()
  return i18n.language === "en" ? "en" : "fi"
}

/**
 * Keeps <title>, the description and robots tag in sync while navigating
 * inside the app. The per-page static HTML for crawlers is generated at build
 * time from the same seo.json (build/seoPages.ts).
 */
export function usePageMeta(key: PageKey | null) {
  const language = useLanguage()
  useEffect(() => {
    if (key) applyPageMeta(key, language)
  }, [key, language])
}

/**
 * Section default used by the layout. Runs as a layout effect, i.e. before
 * every page's usePageMeta, so a page's own meta always wins.
 */
export function useDefaultPageMeta(key: PageKey, pathname: string) {
  const language = useLanguage()
  useLayoutEffect(
    () => applyPageMeta(key, language),
    [key, language, pathname]
  )
}
