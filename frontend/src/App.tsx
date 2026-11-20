import { useEffect, type ReactNode } from "react"
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom"
import { Toaster } from "sonner"

import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { AdminLayout } from "@/features/admin/components/admin-layout"
import { RequireAuth } from "@/features/auth/require-auth"
import { useTheme } from "@/lib/theme"
import { AdminCategoriesPage } from "@/pages/admin/categories-page"
import { AdminDashboardPage } from "@/pages/admin/dashboard-page"
import { AdminJobsPage } from "@/pages/admin/jobs-page"
import { AdminSettingsPage } from "@/pages/admin/settings-page"
import { AdminSkillsPage } from "@/pages/admin/skills-page"
import { AdminUsersPage } from "@/pages/admin/users-page"
import { LoginPage } from "@/pages/auth/login-page"
import { RegisterPage } from "@/pages/auth/register-page"
import { AccountPage } from "@/pages/candidate/account-page"
import { ApplicationsPage } from "@/pages/candidate/applications-page"
import { CvEditPage } from "@/pages/candidate/cv-edit-page"
import { CvExportPage } from "@/pages/candidate/cv-export-page"
import { CvListPage } from "@/pages/candidate/cv-list-page"
import { MatchedJobsPage } from "@/pages/candidate/matched-jobs-page"
import { SavedJobsPage } from "@/pages/candidate/saved-jobs-page"
import { CompanyPage } from "@/pages/company/company-page"
import { ApplicantsPage } from "@/pages/employer/applicants-page"
import { CompanyProfilePage } from "@/pages/employer/company-page"
import { EmployerDashboardPage } from "@/pages/employer/dashboard-page"
import { JobEditorPage } from "@/pages/employer/job-editor-page"
import { EmployerJobsPage } from "@/pages/employer/jobs-page"
import { HomePage } from "@/pages/home-page"
import { JobDetailPage } from "@/pages/jobs/job-detail-page"
import { JobsPage } from "@/pages/jobs/jobs-page"
import { LegalPage } from "@/pages/legal-page"

function PublicLayout({ withFooter = true }: { withFooter?: boolean }) {
  const { pathname } = useLocation()
  // Không trả về kết quả của scrollTo: trình duyệt mới trả về Promise, React sẽ coi nhầm là hàm cleanup
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <div className="flex-1">
        <Outlet />
      </div>
      {withFooter && <SiteFooter />}
    </div>
  )
}

const candidateOnly = (page: ReactNode) => <RequireAuth role="candidate">{page}</RequireAuth>
const employerOnly = (page: ReactNode) => <RequireAuth role="employer">{page}</RequireAuth>

export default function App() {
  const { theme } = useTheme()
  return (
    <>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="/viec-lam" element={<JobsPage />} />
          <Route path="/viec-lam/:id" element={<JobDetailPage />} />
          <Route
            path="/viec-phu-hop"
            element={
              <RequireAuth role="candidate">
                <MatchedJobsPage />
              </RequireAuth>
            }
          />
          <Route path="/cv" element={candidateOnly(<CvListPage />)} />
          <Route path="/cv/:id" element={candidateOnly(<CvEditPage />)} />
          <Route path="/ho-so-da-nop" element={candidateOnly(<ApplicationsPage />)} />
          <Route path="/ho-so-da-nop/:id" element={candidateOnly(<ApplicationsPage />)} />
          <Route path="/viec-da-luu" element={candidateOnly(<SavedJobsPage />)} />
          <Route
            path="/tai-khoan"
            element={
              <RequireAuth>
                <AccountPage />
              </RequireAuth>
            }
          />
          <Route path="/nha-tuyen-dung" element={employerOnly(<EmployerDashboardPage />)} />
          <Route path="/nha-tuyen-dung/tin" element={employerOnly(<EmployerJobsPage />)} />
          <Route path="/nha-tuyen-dung/tin/tao-moi" element={employerOnly(<JobEditorPage />)} />
          <Route path="/nha-tuyen-dung/tin/:id" element={employerOnly(<JobEditorPage />)} />
          <Route path="/nha-tuyen-dung/tin/:id/ung-vien" element={employerOnly(<ApplicantsPage />)} />
          <Route path="/nha-tuyen-dung/ung-vien" element={employerOnly(<ApplicantsPage />)} />
          <Route path="/nha-tuyen-dung/cong-ty" element={employerOnly(<CompanyProfilePage />)} />
          <Route path="/cong-ty/:id" element={<CompanyPage />} />
          <Route path="/dieu-khoan" element={<LegalPage kind="terms" />} />
          <Route path="/bao-mat" element={<LegalPage kind="privacy" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
        {/* Khu quản trị có sidebar riêng, không dùng header và footer của trang người dùng */}
        <Route
          path="/admin"
          element={
            <RequireAuth role="admin">
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="tin" element={<AdminJobsPage />} />
          <Route path="tai-khoan" element={<AdminUsersPage />} />
          <Route path="nganh-nghe" element={<AdminCategoriesPage />} />
          <Route path="ky-nang" element={<AdminSkillsPage />} />
          <Route path="cau-hinh" element={<AdminSettingsPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
        <Route element={<PublicLayout withFooter={false} />}>
          <Route path="/dang-nhap" element={<LoginPage />} />
          <Route path="/dang-ky" element={<RegisterPage />} />
        </Route>
        {/* Trang xuất PDF không có header, footer để bản in chỉ còn nội dung CV */}
        <Route path="/cv/:id/xuat-pdf" element={candidateOnly(<CvExportPage />)} />
      </Routes>
      <Toaster theme={theme} position="top-right" richColors closeButton />
    </>
  )
}
