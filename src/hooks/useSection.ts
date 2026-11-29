import { PATHS } from "@/consts"
import { stripLanguage } from "@/lib/paths"
import { useSiteSettings } from "@/context/site-settings/useSiteSettings"
import { resolveMode, type Section } from "@/lib/siteMode"
import { useLocation } from "react-router"

const isUnder = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(`${base}/`)

/** Which section (club / tournament) the current page belongs to. */
export function useSection(): Section {
  const { pathname } = useLocation()
  const settings = useSiteSettings()
  const path = stripLanguage(pathname)

  if (isUnder(path, PATHS.TOURNAMENT.HOME)) return "tournament"
  if (isUnder(path, PATHS.CLUB.HOME)) return "club"
  return resolveMode(settings).section
}
