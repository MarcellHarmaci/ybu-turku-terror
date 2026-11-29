import { useAuth } from "@/context/auth/useAuth"
import AuthPage from "@/pages/admin/AuthPage"
import WaitingForApproval from "@/pages/admin/WaitingForApproval"
import { useIsAllowedtoEdit } from "@/service/auth/useIsAllowedtoEdit"
import { Suspense } from "react"
import { useTranslation } from "react-i18next"
import { Outlet } from "react-router"
import AdminSidebar from "./AdminSidebar"
import { AdminToolbar } from "./AdminToolbar"

const AdminLayout = () => {
  const { i18n } = useTranslation()
  const { isAuthenticated, user } = useAuth()
  const { isAllowedToEdit } = useIsAllowedtoEdit(user?.uid)

  if (!isAuthenticated) {
    return <AuthPage />
  }

  return (
    <>
      <AdminSidebar />
      <main className="w-full" lang={i18n.language}>
        <AdminToolbar />
        <div className="mx-auto flex max-w-5xl flex-col gap-2 p-2 sm:p-4 md:p-6 lg:p-8">
          {isAllowedToEdit ? (
            <Suspense fallback={<p>Loading…</p>}>
              <Outlet />
            </Suspense>
          ) : (
            <WaitingForApproval />
          )}
        </div>
      </main>
    </>
  )
}

export default AdminLayout
