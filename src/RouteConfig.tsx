import { BrowserRouter, Navigate, Route, Routes } from "react-router"
import { LEGACY_REDIRECTS, PATHS } from "./consts"
import AdminLayout from "./layout/admin"
import LanguageRoute from "./layout/LanguageRoute"
import VisitorLayout from "./layout/visitor"
import { localizePath } from "./lib/paths"
import AdminHome from "./pages/admin/AdminHome"
import { JuniorGameListUrlEditor } from "./pages/admin/junior-url/JuniorGameListUrlEditor"
import { JuniorScheduleUrlEditor } from "./pages/admin/junior-url/JuniorScheduleUrlEditor"
import { JuniorStandingsUrlEditor } from "./pages/admin/junior-url/JuniorStandingsUrlEditor"
import NewsEditor from "./pages/admin/news/NewsEditor"
import SiteModeEditor from "./pages/admin/site/SiteModeEditor"
import { GameListUrlEditor } from "./pages/admin/url/GameListUrlEditor"
import { ScheduleUrlEditor } from "./pages/admin/url/ScheduleUrlEditor"
import { StandingsUrlEditor } from "./pages/admin/url/StandingsUrlEditor"
import ClubHome from "./pages/visitor/club/ClubHome"
import GameList from "./pages/visitor/GameList"
import Home from "./pages/visitor/Home"
import JuniorSignUp from "./pages/visitor/JuniorSignup"
import Landing from "./pages/visitor/Landing"
import News from "./pages/visitor/News"
import NotFound from "./pages/visitor/NotFound"
import Rules from "./pages/visitor/Rules"
import Schedule from "./pages/visitor/Schedule"
import SignUp from "./pages/visitor/Signup"
import Standings from "./pages/visitor/Standings"
import Teams from "./pages/visitor/Teams"
import JuniorGameList from "./pages/visitor/junior/JuniorGameList"
import JuniorSchedule from "./pages/visitor/junior/JuniorSchedule"
import JuniorStandings from "./pages/visitor/junior/JuniorStandings"

/** Visitor routes for one language: Finnish at the bare paths, English under "/en". */
const visitorRoutes = (language: "fi" | "en") => {
  const p = (path: string) => localizePath(path, language)

  return (
    <Route element={<LanguageRoute language={language} />}>
      <Route element={<VisitorLayout />}>
        <Route path={p(PATHS.HOME)} element={<Landing />} />
        <Route path={p(PATHS.CLUB.HOME)} element={<ClubHome />} />

        <Route path={p(PATHS.TOURNAMENT.HOME)} element={<Home />} />
        <Route path={p(PATHS.TOURNAMENT.RULES)} element={<Rules />} />
        <Route path={p(PATHS.TOURNAMENT.SIGN_UP)} element={<SignUp />} />
        <Route
          path={p(PATHS.TOURNAMENT.SIGN_UP_JUNIOR)}
          element={<JuniorSignUp />}
        />
        <Route path={p(PATHS.TOURNAMENT.NEWS)} element={<News />} />
        <Route path={p(PATHS.TOURNAMENT.TEAMS)} element={<Teams />} />
        <Route path={p(PATHS.TOURNAMENT.GAME_LIST)} element={<GameList />} />
        <Route path={p(PATHS.TOURNAMENT.SCHEDULE)} element={<Schedule />} />
        <Route path={p(PATHS.TOURNAMENT.STANDINGS)} element={<Standings />} />

        <Route path={p(PATHS.JUNIOR.HOME)} element={<Home />} />
        <Route path={p(PATHS.JUNIOR.GAME_LIST)} element={<JuniorGameList />} />
        <Route path={p(PATHS.JUNIOR.SCHEDULE)} element={<JuniorSchedule />} />
        <Route
          path={p(PATHS.JUNIOR.STANDINGS)}
          element={<JuniorStandings />}
        />

        {/* Unknown URLs; more specific routes always win over these */}
        <Route
          path={language === "en" ? "/en/*" : "/*"}
          element={<NotFound />}
        />
      </Route>
    </Route>
  )
}

const RouteConfig = () => (
  <BrowserRouter>
    <Routes>
      {visitorRoutes("fi")}
      {visitorRoutes("en")}

      {/* Old root-level tournament links. Firebase Hosting also 301s these. */}
      {Object.entries(LEGACY_REDIRECTS).map(([from, to]) => (
        <Route key={from} path={from} element={<Navigate to={to} replace />} />
      ))}

      <Route path={PATHS.ADMIN.HOME} element={<AdminLayout />}>
        <Route index element={<AdminHome />} />
        <Route path={PATHS.ADMIN.SITE} element={<SiteModeEditor />} />
        <Route path={PATHS.ADMIN.NEWS} element={<NewsEditor />} />
        {/* Tournament */}
        <Route
          path={PATHS.ADMIN.TOURNAMENT.GAME_LIST}
          element={<GameListUrlEditor />}
        />
        <Route
          path={PATHS.ADMIN.TOURNAMENT.SCHEDULE}
          element={<ScheduleUrlEditor />}
        />
        <Route
          path={PATHS.ADMIN.TOURNAMENT.STANDINGS}
          element={<StandingsUrlEditor />}
        />
        {/* Junior Tournament */}
        <Route
          path={PATHS.ADMIN.JUNIOR.GAME_LIST}
          element={<JuniorGameListUrlEditor />}
        />
        <Route
          path={PATHS.ADMIN.JUNIOR.SCHEDULE}
          element={<JuniorScheduleUrlEditor />}
        />
        <Route
          path={PATHS.ADMIN.JUNIOR.STANDINGS}
          element={<JuniorStandingsUrlEditor />}
        />
      </Route>
    </Routes>
  </BrowserRouter>
)

export default RouteConfig
