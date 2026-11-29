import { Button } from "@/components/ui/button"
import { IconMail } from "@tabler/icons-react"

/**
 * Shows the address as "name (at) domain" and only builds the mailto: link
 * on click, so the plain address never appears in the page markup.
 */
const EmailButton = ({ email, label }: { email: string; label: string }) => {
  const [name, domain] = email.split("@")

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        type="button"
        onClick={() => {
          window.location.href = `mailto:${name}@${domain}`
        }}
      >
        <IconMail />
        {label}
      </Button>
      <span className="text-sm text-muted-foreground">
        {name} (at) {domain}
      </span>
    </div>
  )
}

export default EmailButton
