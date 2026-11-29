import { PATHS } from "@/consts"
import { useLocalizedPath } from "@/hooks/useLocalizedPath"
import { useSiteSettings } from "@/context/site-settings/useSiteSettings"
import { isTournamentUpcoming, tournamentYear } from "@/lib/siteMode"
import { IconBeach, IconX } from "@tabler/icons-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"

const storageKey = (year: string) => `ybu-banner-dismissed-${year}`

function readDismissed(year: string) {
  try {
    return localStorage.getItem(storageKey(year)) === "1"
  } catch {
    return false
  }
}

/** Dismissible "YBU <year> →" banner shown on the club page before the tournament. */
const TournamentBanner = () => {
  const { t } = useTranslation()
  const localize = useLocalizedPath()
  const settings = useSiteSettings()
  const year = tournamentYear(settings)
  const [dismissed, setDismissed] = useState(() => readDismissed(year))

  if (!settings.tournamentBanner || dismissed || !isTournamentUpcoming(settings))
    return null

  const dismiss = () => {
    setDismissed(true)
    try {
      localStorage.setItem(storageKey(year), "1")
    } catch {
      // Storage unavailable: dismissal lasts until reload
    }
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border bg-primary px-4 py-3 text-primary-foreground shadow">
      <IconBeach className="shrink-0" />
      <Link
        to={localize(PATHS.TOURNAMENT.HOME)}
        className="grow font-medium underline-offset-4 hover:underline"
      >
        {t("club.banner.text", { year })}
      </Link>
      <button
        type="button"
        onClick={dismiss}
        aria-label={t("club.banner.dismiss")}
        className="shrink-0 rounded p-1 hover:bg-primary-foreground/20"
      >
        <IconX size={18} />
      </button>
    </div>
  )
}

export default TournamentBanner
