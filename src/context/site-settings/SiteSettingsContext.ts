import { bundledSettings, type SiteSettings } from "@/lib/siteMode"
import { createContext } from "react"

/**
 * - loading: waiting for Firestore (only briefly, see SiteSettingsProvider)
 * - remote:  settings come from the Firestore document
 * - bundled: Firestore had no valid document, failed, or was too slow;
 *            using src/content/site.json
 */
export type SiteSettingsStatus = "loading" | "remote" | "bundled"

export interface SiteSettingsContextValue {
  settings: SiteSettings
  status: SiteSettingsStatus
  /** Set when Firestore failed (e.g. missing security rule). */
  error?: string
  updatedAt?: Date
  updatedBy?: string
}

export const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: bundledSettings,
  status: "bundled",
})
