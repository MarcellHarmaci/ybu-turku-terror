import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PATHS } from "@/consts"
import { localizePath, stripLanguage } from "@/lib/paths"
import { IconWorld } from "@tabler/icons-react"
import { useTranslation } from "react-i18next"
import { useLocation, useNavigate } from "react-router"

const LanguageSelect = () => {
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()

  const items = [
    { label: "Suomi", value: "fi" },
    { label: "English", value: "en" },
  ]

  const onChange = (language: string) => {
    // The admin area has no language prefix: just switch the language
    if (location.pathname.startsWith(PATHS.ADMIN.HOME)) {
      i18n.changeLanguage(language)
      return
    }
    // Visitor pages: go to the same page under the other language prefix
    const path = localizePath(stripLanguage(location.pathname), language)
    navigate(path + location.search + location.hash)
  }

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel>
        <IconWorld /> {t("sidebar.language")}
      </FieldLabel>
      <Select value={i18n.language} onValueChange={onChange} defaultValue="en">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  )
}

export default LanguageSelect
