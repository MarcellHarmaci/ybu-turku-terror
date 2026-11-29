import CalendarEmbed from "@/components/custom/CalendarEmbed"
import EmailButton from "@/components/custom/EmailButton"
import Link from "@/components/custom/Link"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import links from "@/content/links.json"
import site from "@/content/site.json"
import trainings from "@/content/trainings.json"
import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconExternalLink,
  IconShoppingBag,
} from "@tabler/icons-react"
import { useTranslation } from "react-i18next"
import Section, { Todo } from "./Section"

const external = { target: "_blank", rel: "noopener noreferrer" } as const

const Paragraphs = ({ i18nKey }: { i18nKey: string }) => {
  const { t } = useTranslation()
  const paragraphs = t(i18nKey, { returnObjects: true }) as string[]
  return paragraphs.map((text, index) => <p key={index}>{text}</p>)
}

export const WhatIsUltimate = () => (
  <Section id="ultimate">
    <Paragraphs i18nKey="club.ultimate.paragraphs" />
  </Section>
)

export const AboutUs = () => {
  const { t } = useTranslation()
  const history = t("club.about.history", { returnObjects: true }) as {
    year: string
    text: string
  }[]

  return (
    <Section id="about">
      <Paragraphs i18nKey="club.about.paragraphs" />
      <h3 className="mt-2 text-lg font-semibold">
        {t("club.about.historyTitle")}
      </h3>
      <dl className="flex flex-col gap-3 border-l-2 border-primary pl-4">
        {history.map((item) => (
          <div key={item.year}>
            <dt className="font-semibold">{item.year}</dt>
            <dd className="text-muted-foreground">{item.text}</dd>
          </div>
        ))}
      </dl>
      <Todo>{t("club.about.todo")}</Todo>
    </Section>
  )
}

/** ISO weekday (1 = Monday) → localized name, e.g. "Tiistai" / "Tuesday". */
function weekdayName(day: number, language: string) {
  // 1 Jan 2024 was a Monday
  const name = new Intl.DateTimeFormat(language === "fi" ? "fi-FI" : "en-GB", {
    weekday: "long",
  }).format(new Date(2024, 0, day))
  return name.charAt(0).toUpperCase() + name.slice(1)
}

/** Finnish writes times as 17.30, English as 17:30. */
const formatTime = (time: string, language: string) =>
  language === "fi" ? time.replace(":", ".") : time

export const Trainings = () => {
  const { t, i18n } = useTranslation()
  const language = i18n.language
  const season = language === "fi" ? trainings.season.fi : trainings.season.en

  return (
    <Section id="trainings">
      <p>
        {t("club.trainings.intro")} <b>{season}</b>
      </p>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("club.trainings.day")}</TableHead>
            <TableHead>{t("club.trainings.time")}</TableHead>
            <TableHead>{t("club.trainings.place")}</TableHead>
            <TableHead>{t("club.trainings.group")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {trainings.sessions.map((session, index) => (
            <TableRow key={index}>
              <TableCell>
                {weekdayName(session.day, language)}
                {"everyOtherWeek" in session && session.everyOtherWeek && (
                  <span className="block text-xs text-muted-foreground">
                    {t("club.trainings.everyOtherWeek")}
                  </span>
                )}
              </TableCell>
              <TableCell>
                {formatTime(session.start, language)}–
                {formatTime(session.end, language)}
              </TableCell>
              <TableCell className="whitespace-normal">{session.place}</TableCell>
              <TableCell>{t(`club.trainings.groups.${session.group}`)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p>{t("club.trainings.indoorText")}</p>
      <p>{t("club.trainings.outdoorText")}</p>

      {site.googleCalendars.length > 0 && (
        <>
          <h3 className="mt-2 text-lg font-semibold">{t("calendar.title")}</h3>
          <CalendarEmbed calendars={site.googleCalendars} />
        </>
      )}

      <p>{t("club.trainings.nimenhuutoText")}</p>
      <div>
        <Button asChild size="lg">
          <a href={links.nimenhuuto} {...external}>
            {t("club.trainings.nimenhuutoButton")}
            <IconExternalLink />
          </a>
        </Button>
      </div>
      <p>
        {t("club.trainings.feesText")}{" "}
        <Link to={links.shop} {...external}>
          {t("club.trainings.feesLink")}
        </Link>
      </p>

      <div className="mt-2 rounded-lg border bg-muted/50 p-4">
        <h3 className="mb-2 text-lg font-semibold">
          {t("club.trainings.firstTime.title")}
        </h3>
        <ul className="flex list-disc flex-col gap-1 pl-5">
          {(
            t("club.trainings.firstTime.items", {
              returnObjects: true,
            }) as string[]
          ).map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>
    </Section>
  )
}

export const Juniors = () => {
  const { t } = useTranslation()
  return (
    <Section id="juniors">
      <h3 className="text-lg font-semibold">{t("club.juniors.juniorTitle")}</h3>
      <p>{t("club.juniors.juniorText")}</p>
      <p>{t("club.juniors.juniorAges")}</p>
      <p>{t("club.juniors.juniorContact")}</p>
      <div>
        <EmailButton
          email={site.contactEmail}
          label={t("club.contact.emailButton")}
        />
      </div>
      <h3 className="mt-2 text-lg font-semibold">
        {t("club.juniors.beginnerTitle")}
      </h3>
      <p>{t("club.juniors.beginnerText")}</p>
    </Section>
  )
}

export const JoinAndLicense = () => {
  const { t } = useTranslation()
  const steps = t("club.join.steps", { returnObjects: true }) as {
    title: string
    text: string
  }[]
  const notes = t("club.join.notes", { returnObjects: true }) as string[]

  return (
    <Section id="join">
      <p>{t("club.join.intro")}</p>
      <ol className="flex flex-col gap-3">
        {steps.map((step, index) => (
          <li key={index} className="flex gap-3">
            <span
              aria-hidden
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
            >
              {index + 1}
            </span>
            <div>
              <div className="font-medium">{step.title}</div>
              <p className="text-muted-foreground">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <ul className="flex list-disc flex-col gap-1 pl-5">
        {notes.map((note, index) => (
          <li key={index}>{note}</li>
        ))}
      </ul>
      <p>
        <Link to={links.suomisportGuide} {...external}>
          {t("club.join.source")}
        </Link>
      </p>
    </Section>
  )
}

export const Shop = () => {
  const { t } = useTranslation()
  return (
    <Section id="shop">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <a href={links.shop} {...external} className="shrink-0 sm:w-56">
          <img
            src="/shop-disc.png"
            alt={t("club.shop.discAlt")}
            width={463}
            height={463}
            loading="lazy"
            decoding="async"
            className="w-full max-w-56 rounded-lg shadow-md"
          />
        </a>
        <div className="flex flex-col items-start gap-3">
          <p>{t("club.shop.text")}</p>
          <Button asChild>
            <a href={links.shop} {...external}>
              <IconShoppingBag />
              {t("club.shop.button")}
            </a>
          </Button>
        </div>
      </div>
    </Section>
  )
}

export const Rules = () => {
  const { t } = useTranslation()
  const ruleLinks = [
    { url: links.rulesBasics, label: t("club.rules.basics") },
    { url: links.spiritOfTheGame, label: t("club.rules.spirit") },
    { url: links.wfdfRules, label: t("club.rules.wfdf") },
  ].filter((link) => link.url)

  return (
    <Section id="rules">
      <p>{t("club.rules.text")}</p>
      <ul className="flex list-disc flex-col gap-1 pl-5">
        {ruleLinks.map((link) => (
          <li key={link.url}>
            <Link to={link.url} {...external}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  )
}

export const FollowUs = () => {
  const { t } = useTranslation()
  return (
    <Section id="follow">
      <p>{t("club.follow.text")}</p>
      <div className="flex flex-wrap gap-3">
        <Button asChild variant="outline">
          <a href={links.instagram} {...external}>
            <IconBrandInstagram />
            Instagram @turkuterror
          </a>
        </Button>
        <Button asChild variant="outline">
          <a href={links.facebook} {...external}>
            <IconBrandFacebook />
            Facebook
          </a>
        </Button>
      </div>
    </Section>
  )
}

export const Contact = () => {
  const { t } = useTranslation()
  return (
    <Section id="contact">
      <p>{t("club.contact.text")}</p>
      <p className="font-medium">Turku Terror Ultimate ry</p>
      <EmailButton
        email={site.contactEmail}
        label={t("club.contact.emailButton")}
      />
    </Section>
  )
}
