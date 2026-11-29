/**
 * Finnish (default) paths. English pages live under the same paths with an
 * "/en" prefix, see `localizePath` in `src/lib/paths.ts`.
 */
export const PATHS = {
  HOME: "/",
  CLUB: {
    HOME: "/club",
  },
  TOURNAMENT: {
    HOME: "/ybu",
    RULES: "/ybu/rules",
    SIGN_UP: "/ybu/sign-up",
    SIGN_UP_JUNIOR: "/ybu/sign-up-junior",
    NEWS: "/ybu/news",
    TEAMS: "/ybu/teams",
    GAME_LIST: "/ybu/game-list",
    SCHEDULE: "/ybu/schedule",
    STANDINGS: "/ybu/standings",
  },
  JUNIOR: {
    HOME: "/ybu/junior",
    GAME_LIST: "/ybu/junior/game-list",
    SCHEDULE: "/ybu/junior/schedule",
    STANDINGS: "/ybu/junior/standings",
  },
  ADMIN: {
    HOME: "/admin",
    SITE: "/admin/site",
    NEWS: "/admin/news",
    TOURNAMENT: {
      GAME_LIST: "/admin/tournament/game-list",
      SCHEDULE: "/admin/tournament/schedule",
      STANDINGS: "/admin/tournament/standings",
    },
    JUNIOR: {
      GAME_LIST: "/admin/junior/game-list",
      SCHEDULE: "/admin/junior/schedule",
      STANDINGS: "/admin/junior/standings",
    },
  },
}

/**
 * Tournament pages used to live at the site root. These old paths redirect to
 * their new location so shared links keep working. Keep in sync with the
 * "redirects" in firebase.json.
 */
export const LEGACY_REDIRECTS: Record<string, string> = {
  "/rules": PATHS.TOURNAMENT.RULES,
  "/sign-up": PATHS.TOURNAMENT.SIGN_UP,
  "/sign-up-junior": PATHS.TOURNAMENT.SIGN_UP_JUNIOR,
  "/news": PATHS.TOURNAMENT.NEWS,
  "/teams": PATHS.TOURNAMENT.TEAMS,
  "/game-list": PATHS.TOURNAMENT.GAME_LIST,
  "/schedule": PATHS.TOURNAMENT.SCHEDULE,
  "/standings": PATHS.TOURNAMENT.STANDINGS,
  "/junior": PATHS.JUNIOR.HOME,
  "/junior/game-list": PATHS.JUNIOR.GAME_LIST,
  "/junior/schedule": PATHS.JUNIOR.SCHEDULE,
  "/junior/standings": PATHS.JUNIOR.STANDINGS,
}

/** Anchor ids of the club page sections, in page order. */
export const CLUB_SECTIONS = [
  "ultimate",
  "about",
  "trainings",
  "juniors",
  "join",
  "shop",
  "rules",
  "follow",
  "contact",
] as const

export type ClubSectionId = (typeof CLUB_SECTIONS)[number]

export const DATE_FORMAT = new Intl.DateTimeFormat("fi-FI")
