import { useContext } from "react"
import { SiteSettingsContext } from "./SiteSettingsContext"

/** Full settings state, including where the settings came from. */
export const useSiteSettingsState = () => useContext(SiteSettingsContext)

/** The effective site settings (Firestore, or bundled site.json as fallback). */
export const useSiteSettings = () => useContext(SiteSettingsContext).settings
