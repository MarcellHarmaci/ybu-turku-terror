import { SidebarTrigger } from "@/components/custom/sidebar/SidebarTrigger"
import { useDefaultPageMeta } from "@/hooks/usePageMeta"
import { useSection } from "@/hooks/useSection"
import { useTranslation } from "react-i18next"
import { Outlet, useLocation } from "react-router"
import SectionSwitcher from "./SectionSwitcher"
import SiteFooter from "./SiteFooter"
import VisitorSidebar from "./VisitorSidebar"

const VisitorLayout = () => {
  const { i18n } = useTranslation()
  const { pathname } = useLocation()
  const section = useSection()
  useDefaultPageMeta(section, pathname)

  return (
    <>
      <VisitorSidebar />
      <main className="flex min-h-svh w-full flex-col" lang={i18n.language}>
        <header className="flex w-full items-center gap-2 border-b border-sidebar-border bg-sidebar pr-4">
          <SidebarTrigger />
          <SectionSwitcher />
        </header>
        <div className="mx-auto flex w-full max-w-5xl grow flex-col gap-2 p-2 sm:p-4 md:p-6 lg:p-8">
          <Outlet />
        </div>
        <SiteFooter />
      </main>
    </>
  )
}

export default VisitorLayout
