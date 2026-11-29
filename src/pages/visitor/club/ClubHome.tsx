import TournamentBanner from "@/components/custom/TournamentBanner"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useTranslation } from "react-i18next"

/** Club home. Phase 1 placeholder; real sections come in Phase 3. */
const ClubHome = () => {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-6">
      <TournamentBanner />
      <div className="flex items-center gap-4">
        <img
          src="/terror-logo.png"
          alt={t("club.logoAlt")}
          className="size-16 object-contain"
        />
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">
            {t("club.hero.title")}
          </h1>
          <p className="text-muted-foreground">{t("club.hero.pitch")}</p>
        </div>
      </div>
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl">{t("club.placeholder.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <p>{t("club.placeholder.text")}</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default ClubHome
