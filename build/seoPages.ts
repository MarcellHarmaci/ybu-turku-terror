/**
 * Vite build plugin: writes one HTML file per main page and language, each
 * with its own <title>, description, Open Graph / Twitter tags, hreflang
 * links and JSON-LD. Link-preview bots (WhatsApp, Facebook…) don't run
 * JavaScript, so this is what they see. Also writes sitemap.xml.
 *
 * Output (served by Firebase Hosting with "cleanUrls": true):
 *   /          → index.html     /en       → en.html
 *   /club      → club.html      /en/club  → en/club.html
 *   /ybu       → ybu.html       /en/ybu   → en/ybu.html
 *
 * Content comes from src/content/seo.json, site.json and links.json.
 */
import fs from "node:fs"
import path from "node:path"
import type { Plugin } from "vite"

type Language = "fi" | "en"
const LANGUAGES: Language[] = ["fi", "en"]
const OG_LOCALE: Record<Language, string> = { fi: "fi_FI", en: "en_GB" }

interface PageText {
  title: string
  description: string
}

interface SeoPage {
  path: string
  image: { src: string; width: number; height: number }
  jsonLd: ("organization" | "event")[]
  fi: PageText
  en: PageText
}

interface SeoConfig {
  siteUrl: string
  siteName: string
  pages: Record<string, SeoPage>
  tournamentEvent: { name: string; startDate: string; endDate: string }
}

const START = "<!-- seo:start -->"
const END = "<!-- seo:end -->"

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")

const localize = (pagePath: string, language: Language) =>
  language === "en" ? (pagePath === "/" ? "/en" : `/en${pagePath}`) : pagePath

/** "/" → "index.html", "/en/club" → "en/club.html" */
const outputFile = (urlPath: string) =>
  urlPath === "/" ? "index.html" : `${urlPath.slice(1)}.html`

function readJson<T>(root: string, file: string): T {
  return JSON.parse(fs.readFileSync(path.join(root, file), "utf-8")) as T
}

function jsonLdScripts(
  page: SeoPage,
  language: Language,
  seo: SeoConfig,
  links: { instagram: string; facebook: string }
) {
  const organization = {
    "@type": "SportsOrganization",
    name: "Turku Terror Ultimate ry",
    alternateName: "Turku Terror",
    url: `${seo.siteUrl}/club`,
    logo: `${seo.siteUrl}/terror-logo.png`,
    foundingDate: "1994",
    sport: "Ultimate",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Turku",
      addressCountry: "FI",
    },
    sameAs: [links.instagram, links.facebook],
  }

  const event = {
    "@type": "SportsEvent",
    name: seo.tournamentEvent.name,
    description: page[language].description,
    startDate: seo.tournamentEvent.startDate,
    endDate: seo.tournamentEvent.endDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    sport: "Beach ultimate",
    image: [`${seo.siteUrl}${page.image.src}`],
    url: `${seo.siteUrl}${localize(page.path, language)}`,
    location: {
      "@type": "Place",
      name: "Yyteri",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Pori",
        addressRegion: "Satakunta",
        addressCountry: "FI",
      },
    },
    organizer: {
      "@type": "SportsOrganization",
      name: "Turku Terror Ultimate ry",
      url: `${seo.siteUrl}/club`,
    },
  }

  return page.jsonLd
    .map((kind) => ({
      "@context": "https://schema.org",
      ...(kind === "event" ? event : organization),
    }))
    .map(
      (data) =>
        // "<" escaped so the JSON can never close the script tag
        `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`
    )
}

function headTags(
  page: SeoPage,
  language: Language,
  seo: SeoConfig,
  links: { instagram: string; facebook: string }
) {
  const { title, description } = page[language]
  const url = `${seo.siteUrl}${localize(page.path, language)}`
  const image = `${seo.siteUrl}${page.image.src}`
  const other: Language = language === "fi" ? "en" : "fi"
  const large = page.image.width >= 600

  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...LANGUAGES.map(
      (lang) =>
        `<link rel="alternate" hreflang="${lang}" href="${seo.siteUrl}${localize(page.path, lang)}" />`
    ),
    `<link rel="alternate" hreflang="x-default" href="${seo.siteUrl}${page.path}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escapeHtml(seo.siteName)}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="${page.image.width}" />`,
    `<meta property="og:image:height" content="${page.image.height}" />`,
    `<meta property="og:locale" content="${OG_LOCALE[language]}" />`,
    `<meta property="og:locale:alternate" content="${OG_LOCALE[other]}" />`,
    `<meta name="twitter:card" content="${large ? "summary_large_image" : "summary"}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    ...jsonLdScripts(page, language, seo, links),
  ]
  return tags.map((tag) => `    ${tag}`).join("\n")
}

function sitemap(seo: SeoConfig) {
  const urls = Object.values(seo.pages).flatMap((page) =>
    LANGUAGES.map((language) => {
      const alternates = LANGUAGES.map(
        (lang) =>
          `    <xhtml:link rel="alternate" hreflang="${lang}" href="${seo.siteUrl}${localize(page.path, lang)}" />`
      ).join("\n")
      return `  <url>\n    <loc>${seo.siteUrl}${localize(page.path, language)}</loc>\n${alternates}\n  </url>`
    })
  )
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">`,
    ...urls,
    `</urlset>`,
    ``,
  ].join("\n")
}

export function seoPages(): Plugin {
  let root = process.cwd()
  let outDir = "dist"

  return {
    name: "seo-pages",
    apply: "build",
    configResolved(config) {
      root = config.root
      outDir = path.resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const seo = readJson<SeoConfig>(root, "src/content/seo.json")
      const links = readJson<{ instagram: string; facebook: string }>(
        root,
        "src/content/links.json"
      )
      const template = fs.readFileSync(path.join(outDir, "index.html"), "utf-8")
      const start = template.indexOf(START)
      const end = template.indexOf(END)
      if (start === -1 || end === -1) {
        throw new Error(`seo-pages: markers ${START} / ${END} missing in index.html`)
      }

      for (const page of Object.values(seo.pages)) {
        for (const language of LANGUAGES) {
          const html =
            template.slice(0, start + START.length) +
            "\n" +
            headTags(page, language, seo, links) +
            "\n    " +
            template.slice(end)
          const file = path.join(outDir, outputFile(localize(page.path, language)))
          fs.mkdirSync(path.dirname(file), { recursive: true })
          fs.writeFileSync(
            file,
            html.replace(/<html lang="[^"]*">/, `<html lang="${language}">`)
          )
        }
      }

      fs.writeFileSync(path.join(outDir, "sitemap.xml"), sitemap(seo))
    },
  }
}
