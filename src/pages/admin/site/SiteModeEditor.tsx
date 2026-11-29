import Link from "@/components/custom/Link"
import toast from "@/components/custom/toast"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { PATHS } from "@/consts"
import { useAuth } from "@/context/auth/useAuth"
import { useSiteSettingsState } from "@/context/site-settings/useSiteSettings"
import { db } from "@/firebase"
import {
  resolveMode,
  SITE_SETTINGS_DOC,
  type ModeReason,
  type SiteMode,
  type SiteSettings,
} from "@/lib/siteMode"
import { doc, serverTimestamp, setDoc } from "firebase/firestore"
import { useState } from "react"

const MODES: { value: SiteMode; label: string; description: string }[] = [
  {
    value: "auto",
    label: "Automatic",
    description:
      "Tournament page inside the yearly window below, club page the rest of the year.",
  },
  { value: "club", label: "Club", description: "Always show the club page." },
  {
    value: "tournament",
    label: "Tournament",
    description: "Always show the tournament page.",
  },
]

const SECTION_LABEL = { club: "Club page", tournament: "Tournament page" }

// 2024 is a leap year, so February gets 29 days
const monthName = (month: number) =>
  new Intl.DateTimeFormat("en-GB", { month: "long" }).format(
    new Date(2024, month - 1, 1)
  )
const daysInMonth = (month: number) => new Date(2024, month, 0).getDate()
const pad = (n: number) => String(n).padStart(2, "0")

function formatMonthDay(value: string) {
  const [month, day] = value.split("-").map(Number)
  return `${day} ${monthName(month)}`
}

function reasonText(reason: ModeReason, settings: SiteSettings) {
  const range = `${formatMonthDay(settings.tournamentWindow.start)} – ${formatMonthDay(settings.tournamentWindow.end)}`
  switch (reason) {
    case "manual":
      return "set manually"
    case "inWindow":
      return `automatic, today is inside the tournament window (${range})`
    case "outsideWindow":
      return `automatic, today is outside the tournament window (${range})`
  }
}

const selectClass =
  "h-9 rounded-md border border-input bg-transparent px-2 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

function MonthDayPicker({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const [month, day] = value.split("-").map(Number)

  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 text-sm font-medium">{label}</legend>
      <div className="flex gap-2">
        <select
          id={`${id}-day`}
          aria-label={`${label} day`}
          className={selectClass}
          value={day}
          onChange={(e) => onChange(`${pad(month)}-${pad(Number(e.target.value))}`)}
        >
          {Array.from({ length: daysInMonth(month) }, (_, i) => i + 1).map(
            (d) => (
              <option key={d} value={d}>
                {d}
              </option>
            )
          )}
        </select>
        <select
          id={`${id}-month`}
          aria-label={`${label} month`}
          className={selectClass}
          value={month}
          onChange={(e) => {
            const newMonth = Number(e.target.value)
            const newDay = Math.min(day, daysInMonth(newMonth))
            onChange(`${pad(newMonth)}-${pad(newDay)}`)
          }}
        >
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
            <option key={m} value={m}>
              {monthName(m)}
            </option>
          ))}
        </select>
      </div>
    </fieldset>
  )
}

function SiteModeForm({ initial }: { initial: SiteSettings }) {
  const { user } = useAuth()
  const [form, setForm] = useState<SiteSettings>(initial)
  const [saving, setSaving] = useState(false)

  const preview = resolveMode(form)

  const save = async () => {
    setSaving(true)
    try {
      await setDoc(
        doc(db, SITE_SETTINGS_DOC.collection, SITE_SETTINGS_DOC.id),
        {
          ...form,
          updatedAt: serverTimestamp(),
          updatedBy: user?.email ?? user?.uid ?? "unknown",
        }
      )
      toast.success("Site mode saved")
    } catch (error) {
      console.error(error)
      toast.error("Failed to save site mode")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Change</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-sm font-medium">
            What does the front page (/) show?
          </legend>
          {MODES.map((mode) => (
            <label
              key={mode.value}
              className="flex cursor-pointer items-start gap-3"
            >
              <input
                type="radio"
                name="mode"
                value={mode.value}
                checked={form.mode === mode.value}
                onChange={() => setForm({ ...form, mode: mode.value })}
                className="mt-1 accent-primary"
              />
              <span>
                <span className="font-medium">{mode.label}</span>
                <span className="block text-sm text-muted-foreground">
                  {mode.description}
                </span>
              </span>
            </label>
          ))}
        </fieldset>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-6">
            <MonthDayPicker
              id="window-start"
              label="Tournament window starts"
              value={form.tournamentWindow.start}
              onChange={(start) =>
                setForm({
                  ...form,
                  tournamentWindow: { ...form.tournamentWindow, start },
                })
              }
            />
            <MonthDayPicker
              id="window-end"
              label="Tournament window ends"
              value={form.tournamentWindow.end}
              onChange={(end) =>
                setForm({
                  ...form,
                  tournamentWindow: { ...form.tournamentWindow, end },
                })
              }
            />
          </div>
          <p className="text-sm text-muted-foreground">
            Repeats every year, both days included, Finnish time. Only used in
            Automatic mode.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Switch
            id="tournament-banner"
            checked={form.tournamentBanner}
            onCheckedChange={(checked) =>
              setForm({ ...form, tournamentBanner: checked })
            }
          />
          <Label htmlFor="tournament-banner">
            Show the “Yyteri Beach Ultimate →” banner on the club page before
            the tournament
          </Label>
        </div>

        <p className="text-sm">
          After saving, the front page will show the{" "}
          <b>{SECTION_LABEL[preview.section].toLowerCase()}</b> (
          {reasonText(preview.reason, form)}).
        </p>

        <div>
          <Button onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function SiteModeEditor() {
  const { settings, status, error, updatedAt, updatedBy } =
    useSiteSettingsState()

  if (status === "loading") return <p>Loading...</p>

  const live = resolveMode(settings)

  return (
    <div className="flex flex-col gap-4">
      <div className="text-xl">Site mode</div>

      <Card>
        <CardHeader>
          <CardTitle>Right now</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <p>
            The front page shows the <b>{SECTION_LABEL[live.section].toLowerCase()}</b>{" "}
            ({reasonText(live.reason, settings)}).
          </p>
          {status === "remote" ? (
            updatedAt && (
              <p className="text-sm text-muted-foreground">
                Last changed {updatedAt.toLocaleString("fi-FI")}
                {updatedBy && ` by ${updatedBy}`}.
              </p>
            )
          ) : (
            <p className="text-sm text-muted-foreground">
              Not saved in the database yet, so the defaults from{" "}
              <code>src/content/site.json</code> are used.
              {error && ` (Database error: ${error})`}
            </p>
          )}
          <p className="flex gap-4 text-sm">
            <Link to={PATHS.CLUB.HOME} target="_blank">
              Preview club page
            </Link>
            <Link to={PATHS.TOURNAMENT.HOME} target="_blank">
              Preview tournament page
            </Link>
          </p>
          <p className="text-sm text-muted-foreground">
            Both pages are always reachable at these addresses, whatever the
            mode.
          </p>
        </CardContent>
      </Card>

      {/* Re-mount the form when the source changes so it starts from the live values */}
      <SiteModeForm key={status} initial={settings} />
    </div>
  )
}

export default SiteModeEditor
