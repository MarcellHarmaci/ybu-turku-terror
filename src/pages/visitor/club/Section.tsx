import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { ClubSectionId } from "@/consts"
import type { ReactNode } from "react"
import { useTranslation } from "react-i18next"

/** One anchored section of the club page. */
const Section = ({ id, children }: { id: ClubSectionId; children: ReactNode }) => {
  const { t } = useTranslation()

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-4">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle id={`${id}-title`} className="text-2xl md:text-3xl">
            <h2>{t(`club.sections.${id}`)}</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">{children}</CardContent>
      </Card>
    </section>
  )
}

/** Placeholder text the club still needs to provide; visible on purpose. */
export const Todo = ({ children }: { children: ReactNode }) => (
  <p className="rounded border border-dashed border-amber-500 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
    {children}
  </p>
)

export default Section
