import { ArrowRight, BriefcaseBusiness, Building2, CalendarClock, Clock, Inbox, Plus } from "lucide-react"
import { Link } from "react-router-dom"

import { BarList } from "@/components/common/bar-list"
import { ButtonLink } from "@/components/common/button-link"
import { StatTile } from "@/components/common/stat-tile"
import { ErrorState } from "@/components/common/states"
import { PageBanner } from "@/components/layout/page-banner"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/features/auth/auth-context"
import { PendingNotice } from "@/features/employer/components/pending-notice"
import { useApplicants, useCanPost, useEmployerJobs, useEmployerStats } from "@/features/employer/queries"
import { getMatchLevel } from "@/features/matching/match-level"
import { daysUntil, timeAgo } from "@/lib/format"
import { APPLICATION_STATUS } from "@/lib/labels"
import type { ApplicationStatus } from "@/types/api"

function CardHeading({ title, to, linkLabel }: { title: string; to?: string; linkLabel?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
      <h2 className="font-heading text-lg font-bold">{title}</h2>
      {to && (
        <Link to={to} className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
          {linkLabel}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}

function RecentApplicants() {
  const { data, isLoading } = useApplicants({ page: 1, size: 6, sort: "newest" })
  const items = data?.items ?? []
  return (
    <Card className="gap-0 py-0">
      <CardHeading title="Hồ sơ mới nhận" to="/nha-tuyen-dung/ung-vien?sap-xep=newest" linkLabel="Xem tất cả" />
      {isLoading ? (
        <div className="grid gap-3 p-5">
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </div>
      ) : items.length === 0 ? (
        <p className="px-5 py-12 text-center text-sm text-muted-foreground">Chưa có hồ sơ nào. Hồ sơ mới sẽ hiện ở đây kèm điểm phù hợp.</p>
      ) : (
        <ul className="divide-y">
          {items.map((app) => {
            const score = app.match_score === null ? null : Math.round(Number(app.match_score))
            const status = APPLICATION_STATUS[app.status]
            return (
              <li key={app.id}>
                <Link
                  to={`/nha-tuyen-dung/tin/${app.job_id}/ung-vien?ho-so=${app.id}`}
                  className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-muted/70"
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{app.candidate.full_name}</span>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </span>
                    <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
                      {app.job_title} · {timeAgo(app.applied_at)}
                    </span>
                  </span>
                  {score !== null && (
                    <span className="grid justify-items-end gap-1">
                      <span className="text-lg leading-none font-bold tabular-nums">{score}</span>
                      <Badge variant={getMatchLevel(score).variant}>{getMatchLevel(score).label}</Badge>
                    </span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}

function ActiveJobs() {
  const { data, isLoading } = useEmployerJobs({ page: 1, size: 5, status: "approved" })
  const items = data?.items ?? []
  return (
    <Card className="gap-0 py-0">
      <CardHeading title="Tin đang hiển thị" to="/nha-tuyen-dung/tin" linkLabel="Quản lý tin" />
      {isLoading ? (
        <div className="grid gap-3 p-5">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      ) : items.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted-foreground">Chưa có tin nào đang hiển thị.</p>
      ) : (
        <ul className="divide-y">
          {items.map((job) => {
            const daysLeft = daysUntil(job.deadline)
            return (
              <li key={job.id} className="flex items-center gap-4 px-5 py-3.5">
                <span className="min-w-0 flex-1">
                  <Link to={`/nha-tuyen-dung/tin/${job.id}/ung-vien`} className="block truncate font-semibold hover:text-primary">
                    {job.title}
                  </Link>
                  <span className={daysLeft <= 7 ? "text-[13px] font-medium text-warning" : "text-[13px] text-muted-foreground"}>
                    {daysLeft < 0 ? "Đã hết hạn" : `Còn ${daysLeft} ngày nhận hồ sơ`}
                  </span>
                </span>
                <span className="text-right text-[13px] text-muted-foreground">
                  <span className="block text-lg leading-none font-bold text-foreground tabular-nums">{job.application_count ?? 0}</span>
                  hồ sơ
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}

export function EmployerDashboardPage() {
  const { user } = useAuth()
  const canPost = useCanPost()
  const { data: stats, error, isLoading } = useEmployerStats()
  const statusOrder = Object.keys(APPLICATION_STATUS) as ApplicationStatus[]
  const byStatus = new Map(stats?.applications_by_status.map((i) => [i.label, i.value]))

  return (
    <main>
      <PageBanner
        title={user?.company?.name ?? "Tổng quan tuyển dụng"}
        breadcrumb={[{ to: "/", label: "Trang chủ" }, { label: "Nhà tuyển dụng" }]}
        description="Tình hình tin tuyển dụng và hồ sơ ứng viên của công ty."
        actions={
          canPost && (
            <ButtonLink to="/nha-tuyen-dung/tin/tao-moi" className="h-11 bg-white px-5 font-bold text-hero uppercase hover:bg-white/90">
              <Plus data-icon="inline-start" />
              Đăng tin mới
            </ButtonLink>
          )
        }
      />

      <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <PendingNotice />
        {error ? (
          <ErrorState error={error} />
        ) : (
          <div className="grid gap-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {isLoading || !stats ? (
                Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-32 rounded-lg" />)
              ) : (
                <>
                  <StatTile label="Tin đang hiển thị" value={stats.open_jobs} icon={BriefcaseBusiness} to="/nha-tuyen-dung/tin?trang-thai=approved" hint="Đã duyệt và còn hạn nộp" />
                  <StatTile label="Tin chờ duyệt" value={stats.pending_jobs} icon={Clock} to="/nha-tuyen-dung/tin?trang-thai=pending" hint="Đang chờ quản trị viên kiểm tra" />
                  <StatTile label="Hồ sơ mới trong 7 ngày" value={stats.new_applications} icon={Inbox} to="/nha-tuyen-dung/ung-vien?sap-xep=newest" hint={`Tổng cộng ${stats.total_applications} hồ sơ`} />
                  <StatTile label="Đang phỏng vấn" value={stats.interviews} icon={CalendarClock} to="/nha-tuyen-dung/ung-vien?trang-thai=interview" hint="Ứng viên đã được hẹn lịch" />
                </>
              )}
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
              <div className="grid gap-6">
                <RecentApplicants />
                <ActiveJobs />
              </div>
              <div className="grid gap-6">
                <Card className="gap-0 py-0">
                  <CardHeading title="Hồ sơ theo trạng thái" />
                  <div className="p-5">
                    {stats ? (
                      <BarList
                        label="Số hồ sơ theo trạng thái"
                        empty="Chưa có hồ sơ nào"
                        items={statusOrder
                          .filter((s) => byStatus.has(s))
                          .map((s) => ({ key: s, label: APPLICATION_STATUS[s].label, value: byStatus.get(s) ?? 0 }))}
                      />
                    ) : (
                      <Skeleton className="h-40" />
                    )}
                  </div>
                </Card>
                <Card className="gap-0 p-5">
                  <span className="grid size-12 place-items-center rounded-full bg-brand text-white">
                    <Building2 className="size-6" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-heading text-lg font-bold">Hồ sơ công ty</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    Thông tin công ty hiển thị trên mọi tin tuyển dụng. Hồ sơ đầy đủ giúp ứng viên tin tưởng hơn khi nộp.
                  </p>
                  <ButtonLink to="/nha-tuyen-dung/cong-ty" variant="outline" className="mt-4 h-11 font-bold">
                    Cập nhật hồ sơ công ty
                  </ButtonLink>
                </Card>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
