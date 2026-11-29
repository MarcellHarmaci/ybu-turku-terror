import TournamentBanner from "@/components/custom/TournamentBanner"
import { Button } from "@/components/ui/button"
import { CLUB_SECTIONS } from "@/consts"
import { usePageMeta } from "@/hooks/usePageMeta"
import { useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useLocation } from "react-router"
import {
  AboutUs,
  Contact,
  FollowUs,
  JoinAndLicense,
  Juniors,
  Rules,
  Shop,
  Trainings,
  WhatIsUltimate,
} from "./sections"

/** Scrolls to "#section" after client-side navigation (e.g. from the sidebar). */
function useScrollToHash() {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  }, [hash])
}

/** `pageMeta={false}` when embedded on "/", which sets its own title. */
const ClubHome = ({ pageMeta = true }: { pageMeta?: boolean }) => {
  const { t } = useTranslation()
  useScrollToHash()
  usePageMeta(pageMeta ? "club" : null)

  return (
    <div className="flex flex-col gap-6">
      <TournamentBanner />

      <header className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <img
            src="/terror-logo.png"
            alt={t("club.logoAlt")}
            width={80}
            height={80}
            className="size-16 object-contain md:size-20"
          />
          <div>
            <h1 className="text-3xl font-semibold md:text-4xl">
              {t("club.hero.title")}
            </h1>
            <p className="text-lg text-muted-foreground">
              {t("club.hero.pitch")}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <a href="#trainings">{t("club.hero.ctaTrainings")}</a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="#contact">{t("club.hero.ctaContact")}</a>
          </Button>
        </div>
      </header>

      <img
        src="/club-team.jpg"
        alt={t("club.teamPhotoAlt")}
        width={1600}
        height={900}
        fetchPriority="high"
        className="w-full rounded-xl shadow-xl"
      />

      <nav aria-label={t("club.sectionNav")}>
        <ul className="flex flex-wrap gap-2 text-sm">
          {CLUB_SECTIONS.map((id) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="inline-block rounded-full border px-3 py-1 hover:bg-muted"
              >
                {t(`club.sections.${id}`)}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <WhatIsUltimate />
      <AboutUs />
      <Trainings />
      <Juniors />
      <JoinAndLicense />
      <Shop />
      <Rules />
      <FollowUs />
      <Contact />
    </div>
  )
}

export default ClubHome
