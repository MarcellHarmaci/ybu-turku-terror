import { Skeleton } from "@/components/ui/skeleton"
import { useSiteSettingsState } from "@/context/site-settings/useSiteSettings"
import { usePageMeta } from "@/hooks/usePageMeta"
import { resolveMode } from "@/lib/siteMode"
import ClubHome from "./club/ClubHome"
import Home from "./Home"

/** "/" shows the club or the tournament depending on the site mode. */
const Landing = () => {
  const { settings, status } = useSiteSettingsState()
  usePageMeta("home")

  // Brief wait for Firestore so the page doesn't flash the wrong section
  if (status === "loading") {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  return resolveMode(settings).section === "tournament" ? (
    <Home pageMeta={false} />
  ) : (
    <ClubHome pageMeta={false} />
  )
}

export default Landing
