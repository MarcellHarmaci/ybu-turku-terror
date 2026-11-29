import { resolveMode, useSiteSettings } from "@/lib/siteMode"
import ClubHome from "./club/ClubHome"
import Home from "./Home"

/** "/" shows the club or the tournament depending on the site mode. */
const Landing = () => {
  const settings = useSiteSettings()
  return resolveMode(settings).section === "tournament" ? <Home /> : <ClubHome />
}

export default Landing
