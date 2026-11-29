import bundledSite from "@/content/site.json"
import { z } from "zod"

export type SiteMode = "club" | "tournament" | "auto"
export type Section = "club" | "tournament"

export interface SiteSettings {
  mode: SiteMode
  /**
   * Yearly recurring window as "MM-DD", both days inclusive,
   * e.g. { start: "06-01", end: "08-31" } = every June–August.
   */
  tournamentWindow: { start: string; end: string }
  tournamentBanner: boolean
}

export type ModeReason = "manual" | "inWindow" | "outsideWindow"

export const bundledSettings: SiteSettings = {
  mode: bundledSite.mode as SiteMode,
  tournamentWindow: bundledSite.tournamentWindow,
  tournamentBanner: bundledSite.tournamentBanner,
}

/** Today's date in Finland as "YYYY-MM-DD". */
export function helsinkiToday(now: Date = new Date()): string {
  // en-CA formats dates as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Helsinki",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now)
}

/** Which section "/" shows, and why. */
export function resolveMode(
  settings: SiteSettings,
  now: Date = new Date()
): { section: Section; reason: ModeReason } {
  if (settings.mode === "club" || settings.mode === "tournament") {
    return { section: settings.mode, reason: "manual" }
  }
  return isInWindow(settings, now)
    ? { section: "tournament", reason: "inWindow" }
    : { section: "club", reason: "outsideWindow" }
}

/** Today's date in Finland as "MM-DD". */
function helsinkiMonthDay(now: Date): string {
  return helsinkiToday(now).slice(5)
}

/** True when today (Helsinki) falls inside the yearly tournament window. */
export function isInWindow(settings: SiteSettings, now: Date = new Date()) {
  const today = helsinkiMonthDay(now)
  const { start, end } = settings.tournamentWindow
  // A window may wrap over the new year, e.g. "11-15" → "02-15"
  return start <= end
    ? today >= start && today <= end
    : today >= start || today <= end
}

/** True when this year's tournament window has not ended yet. */
export function isTournamentUpcoming(
  settings: SiteSettings,
  now: Date = new Date()
): boolean {
  const { start, end } = settings.tournamentWindow
  if (start > end) return true // wrapping window: always current or upcoming
  return helsinkiMonthDay(now) <= end
}

/** The year of the next (or current) tournament, for display. */
export function tournamentYear(
  settings: SiteSettings,
  now: Date = new Date()
): string {
  const year = Number(helsinkiToday(now).slice(0, 4))
  return String(isTournamentUpcoming(settings, now) ? year : year + 1)
}

const monthDay = z
  .string()
  .regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, "Expected MM-DD")

/** Validates the Firestore document; unknown fields (updatedAt…) are dropped. */
export const siteSettingsSchema = z.object({
  mode: z.enum(["club", "tournament", "auto"]),
  tournamentWindow: z.object({ start: monthDay, end: monthDay }),
  tournamentBanner: z.boolean(),
})

/** Firestore location of the admin-editable settings. */
export const SITE_SETTINGS_DOC = { collection: "settings", id: "site" } as const
