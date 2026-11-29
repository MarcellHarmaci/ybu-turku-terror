import { Button } from "@/components/ui/button"
import { PATHS } from "@/consts"
import { useLocalizedPath } from "@/hooks/useLocalizedPath"
import { usePageMeta } from "@/hooks/usePageMeta"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"

/**
 * Shown for unknown URLs. Firebase Hosting answers every path with the app
 * (HTTP 200), so a robots "noindex" keeps these pages out of search results.
 */
const NotFound = () => {
  const { t } = useTranslation()
  const localize = useLocalizedPath()
  usePageMeta("notFound")

  return (
    <div className="flex flex-col items-start gap-4 py-8">
      <h1 className="text-3xl font-semibold">{t("notFound.title")}</h1>
      <p>{t("notFound.text")}</p>
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link to={localize(PATHS.CLUB.HOME)}>{t("notFound.club")}</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to={localize(PATHS.TOURNAMENT.HOME)}>
            {t("notFound.tournament")}
          </Link>
        </Button>
      </div>
    </div>
  )
}

export default NotFound
