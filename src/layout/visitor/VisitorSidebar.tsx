import SidebarGroup from "@/components/custom/sidebar/SidebarGroup"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { CLUB_SECTIONS, PATHS, type ClubSectionId } from "@/consts"
import { useLocalizedPath } from "@/hooks/useLocalizedPath"
import { useSection } from "@/hooks/useSection"
import {
  IconBeach,
  IconBrandInstagram,
  IconCalendarEvent,
  IconClipboardCheck,
  IconDisc,
  IconGavel,
  IconHome,
  IconIdBadge2,
  IconInfoCircle,
  IconList,
  IconMail,
  IconNews,
  IconSchool,
  IconShoppingBag,
  IconTrophy,
  IconUsersGroup,
  type Icon,
} from "@tabler/icons-react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router"
import LanguageSelect from "../../components/custom/sidebar/LanguageSelect"
import ThemeToggle from "../../components/custom/sidebar/ThemeToggle"

/**
 * @see https://ui.shadcn.com/blocks
 */
const VisitorSidebar = () => {
  const { openMobile, setOpenMobile } = useSidebar()
  const { t, i18n } = useTranslation()
  const localize = useLocalizedPath()
  const section = useSection()

  const tournamentGroups = [
    {
      title: t("sidebar.general.title"),
      items: [
        {
          name: t("sidebar.general.info"),
          url: PATHS.TOURNAMENT.HOME,
          icon: IconInfoCircle,
        },
        {
          name: t("sidebar.general.rules"),
          url: PATHS.TOURNAMENT.RULES,
          icon: IconGavel,
        },
        {
          name: t("sidebar.general.signup"),
          url: PATHS.TOURNAMENT.SIGN_UP,
          icon: IconClipboardCheck,
        },
        {
          name: t("sidebar.general.junior-signup"),
          url: PATHS.TOURNAMENT.SIGN_UP_JUNIOR,
          icon: IconClipboardCheck,
        },
        {
          name: t("sidebar.tournament.news"),
          url: PATHS.TOURNAMENT.NEWS,
          icon: IconNews,
        },
      ],
    },
    {
      title: t("sidebar.tournament.title"),
      items: [
        // {
        //   name: t("sidebar.tournament.teams"),
        //   url: PATHS.TOURNAMENT.TEAMS,
        //   icon: IconUsers,
        // },
        {
          name: t("sidebar.tournament.gameList"),
          url: PATHS.TOURNAMENT.GAME_LIST,
          icon: IconList,
        },
        {
          name: t("sidebar.tournament.schedule"),
          url: PATHS.TOURNAMENT.SCHEDULE,
          icon: IconCalendarEvent,
        },
        {
          name: t("sidebar.tournament.standings"),
          url: PATHS.TOURNAMENT.STANDINGS,
          icon: IconTrophy,
        },
      ],
    },
    {
      title: t("sidebar.junior.title"),
      items: [
        {
          name: t("sidebar.junior.gameList"),
          url: PATHS.JUNIOR.GAME_LIST,
          icon: IconList,
        },
        {
          name: t("sidebar.junior.schedule"),
          url: PATHS.JUNIOR.SCHEDULE,
          icon: IconCalendarEvent,
        },
        {
          name: t("sidebar.junior.standings"),
          url: PATHS.JUNIOR.STANDINGS,
          icon: IconTrophy,
        },
      ],
    },
  ]

  const clubSectionIcons: Record<ClubSectionId, Icon> = {
    ultimate: IconDisc,
    about: IconUsersGroup,
    trainings: IconCalendarEvent,
    juniors: IconSchool,
    join: IconIdBadge2,
    shop: IconShoppingBag,
    rules: IconGavel,
    follow: IconBrandInstagram,
    contact: IconMail,
  }
  const clubGroups = [
    {
      title: t("nav.clubGroup"),
      items: [
        { name: t("nav.clubHome"), url: PATHS.CLUB.HOME, icon: IconHome },
        ...CLUB_SECTIONS.map((id) => ({
          name: t(`club.sections.${id}`),
          url: `${PATHS.CLUB.HOME}#${id}`,
          icon: clubSectionIcons[id],
        })),
      ],
    },
  ]

  const groups = section === "tournament" ? tournamentGroups : clubGroups
  const home =
    section === "tournament"
      ? { url: PATHS.TOURNAMENT.HOME, label: t("nav.tournament") }
      : { url: PATHS.CLUB.HOME, label: t("nav.club") }

  return (
    <Sidebar lang={i18n.language}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
              onClick={() => setOpenMobile(!openMobile)}
            >
              <Link to={localize(home.url)}>
                {section === "tournament" ? (
                  <IconBeach className="size-6!" />
                ) : (
                  <img
                    src="/terror-logo.png"
                    alt=""
                    className="size-6 object-contain"
                  />
                )}
                <span className="text-base font-semibold">{home.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((group) => (
          <SidebarGroup
            key={group.title}
            title={group.title}
            items={group.items.map((item) => ({
              ...item,
              url: localize(item.url),
            }))}
          />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <LanguageSelect />
        <ThemeToggle />
      </SidebarFooter>
    </Sidebar>
  )
}

export default VisitorSidebar
