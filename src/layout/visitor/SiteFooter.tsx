import Link from "@/components/custom/Link"
import links from "@/content/links.json"
import site from "@/content/site.json"
import { useTranslation } from "react-i18next"

/** Shared footer for both sections. */
const SiteFooter = () => {
  const { t } = useTranslation()

  return (
    <footer className="border-t border-sidebar-border bg-sidebar">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-1 p-4 text-sm text-muted-foreground">
        <span>© Turku Terror Ultimate ry</span>
        <Link to={`mailto:${site.contactEmail}`}>{t("footer.email")}</Link>
        <Link to={links.instagram} target="_blank" rel="noopener noreferrer">
          Instagram
        </Link>
        <Link to={links.facebook} target="_blank" rel="noopener noreferrer">
          Facebook
        </Link>
      </div>
    </footer>
  )
}

export default SiteFooter
