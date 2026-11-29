import { Button } from "@/components/ui/button"
import {
  IconCalendarEvent,
  IconCalendarPlus,
  IconExternalLink,
} from "@tabler/icons-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

const TIME_ZONE = "Europe/Helsinki"

export interface GoogleCalendar {
  id: string
  /** Hex colour like "#f6bf26", as in Google's own embed code */
  color: string
  name: { fi: string; en: string }
}

/** One embed showing all calendars together, weeks starting on Monday. */
function embedUrl(calendars: GoogleCalendar[], language: string, agenda: boolean) {
  const params = new URLSearchParams({
    ctz: TIME_ZONE,
    hl: language,
    wkst: "2",
    showPrint: "0",
    showTz: "0",
  })
  if (agenda) {
    params.set("mode", "AGENDA")
    params.set("showTitle", "0")
  }
  for (const calendar of calendars) params.append("src", calendar.id)
  for (const calendar of calendars) params.append("color", calendar.color)
  return `https://calendar.google.com/calendar/embed?${params}`
}

/** Subscription links for a single public calendar. */
function subscribeUrls(calendarId: string) {
  const id = encodeURIComponent(calendarId)
  return {
    // webcal:// makes Apple Calendar, Outlook etc. offer to subscribe
    ical: `webcal://calendar.google.com/calendar/ical/${id}/public/basic.ics`,
    google: `https://calendar.google.com/calendar/r?cid=${id}`,
  }
}

const external = { target: "_blank", rel: "noopener noreferrer" } as const

/**
 * Google's embed sets third-party cookies, so the iframe only loads after the
 * visitor clicks. The direct links work without loading anything.
 */
const CalendarEmbed = ({ calendars }: { calendars: GoogleCalendar[] }) => {
  const { t, i18n } = useTranslation()
  const [loaded, setLoaded] = useState(false)
  const language = i18n.language === "fi" ? "fi" : "en"

  return (
    <div className="flex flex-col gap-3">
      {loaded ? (
        <iframe
          src={embedUrl(calendars, language, true)}
          title={t("calendar.iframeTitle")}
          className="h-[480px] w-full rounded-lg border md:h-[600px]"
        />
      ) : (
        <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed p-4">
          <p className="text-sm text-muted-foreground">
            {t("calendar.privacy")}
          </p>
          <Button type="button" onClick={() => setLoaded(true)}>
            <IconCalendarEvent />
            {t("calendar.show")}
          </Button>
        </div>
      )}

      <a
        className="link inline-flex items-center gap-1 text-sm"
        href={embedUrl(calendars, language, false)}
        {...external}
      >
        <IconExternalLink size={16} />
        {t("calendar.open")}
      </a>

      <div className="flex flex-col gap-2 text-sm">
        <div className="font-medium">{t("calendar.subscribeTitle")}</div>
        <ul className="flex flex-col gap-2">
          {calendars.map((calendar) => {
            const urls = subscribeUrls(calendar.id)
            return (
              <li key={calendar.id} className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-2">
                  <span
                    aria-hidden
                    className="size-3 rounded-full"
                    style={{ backgroundColor: calendar.color }}
                  />
                  {calendar.name[language]}
                </span>
                <a className="link inline-flex items-center gap-1" href={urls.ical}>
                  <IconCalendarPlus size={16} />
                  {t("calendar.subscribe")}
                </a>
                <a className="link inline-flex items-center gap-1" href={urls.google} {...external}>
                  <IconCalendarPlus size={16} />
                  {t("calendar.addToGoogle")}
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

export default CalendarEmbed
