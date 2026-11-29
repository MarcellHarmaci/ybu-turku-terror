import { db } from "@/firebase"
import {
  bundledSettings,
  SITE_SETTINGS_DOC,
  siteSettingsSchema,
} from "@/lib/siteMode"
import { doc, onSnapshot, Timestamp } from "firebase/firestore"
import { useEffect, useState, type ReactNode } from "react"
import {
  SiteSettingsContext,
  type SiteSettingsContextValue,
} from "./SiteSettingsContext"

/** How long "/" waits for Firestore before falling back to site.json. */
const FIRESTORE_TIMEOUT_MS = 1500

/**
 * Subscribes to the admin-editable settings document in Firestore. Changes
 * made in /admin/site apply to open pages immediately.
 */
export const SiteSettingsProvider = ({ children }: { children: ReactNode }) => {
  const [value, setValue] = useState<SiteSettingsContextValue>({
    settings: bundledSettings,
    status: "loading",
  })

  useEffect(() => {
    const ref = doc(db, SITE_SETTINGS_DOC.collection, SITE_SETTINGS_DOC.id)

    const timeout = setTimeout(() => {
      setValue((current) =>
        current.status === "loading"
          ? { ...current, status: "bundled" }
          : current
      )
    }, FIRESTORE_TIMEOUT_MS)

    const unsubscribe = onSnapshot(
      ref,
      (snapshot) => {
        clearTimeout(timeout)
        const data = snapshot.data()
        const parsed = siteSettingsSchema.safeParse(data)

        if (!parsed.success) {
          if (data) console.warn("Invalid site settings in Firestore", parsed.error)
          setValue({ settings: bundledSettings, status: "bundled" })
          return
        }

        setValue({
          settings: parsed.data,
          status: "remote",
          updatedAt:
            data?.updatedAt instanceof Timestamp
              ? data.updatedAt.toDate()
              : undefined,
          updatedBy:
            typeof data?.updatedBy === "string" ? data.updatedBy : undefined,
        })
      },
      (error) => {
        clearTimeout(timeout)
        console.error("Failed to load site settings:", error)
        setValue({
          settings: bundledSettings,
          status: "bundled",
          error: error.message,
        })
      }
    )

    return () => {
      clearTimeout(timeout)
      unsubscribe()
    }
  }, [])

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  )
}
