import { PATHS } from "@/consts"
import { useLocalizedPath } from "@/hooks/useLocalizedPath"
import { useSection } from "@/hooks/useSection"
import { cn } from "@/lib/utils"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"

/** "Turku Terror | Yyteri Beach Ultimate" switcher in the top bar. */
const SectionSwitcher = () => {
  const { t } = useTranslation()
  const localize = useLocalizedPath()
  const section = useSection()

  const items = [
    { key: "club", label: t("nav.club"), to: PATHS.CLUB.HOME },
    { key: "tournament", label: t("nav.tournament"), to: PATHS.TOURNAMENT.HOME },
  ] as const

  return (
    <nav aria-label={t("nav.switcher")} className="flex items-center text-sm">
      {items.map((item, index) => (
        <span key={item.key} className="flex items-center">
          {index > 0 && (
            <span aria-hidden className="px-2 text-muted-foreground">
              |
            </span>
          )}
          <Link
            to={localize(item.to)}
            aria-current={section === item.key ? "page" : undefined}
            className={cn(
              "rounded px-1 py-0.5 underline-offset-4 hover:underline",
              section === item.key
                ? "font-semibold"
                : "text-muted-foreground"
            )}
          >
            {item.label}
          </Link>
        </span>
      ))}
    </nav>
  )
}

export default SectionSwitcher
