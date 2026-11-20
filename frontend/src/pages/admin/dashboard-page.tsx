import { BriefcaseBusiness, Building2, Inbox, UserRound } from "lucide-react"
import type { ReactNode } from "react"

import { BarList } from "@/components/common/bar-list"
import { StatTile } from "@/components/common/stat-tile"
import { ErrorState } from "@/components/common/states"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { AdminPageHeader } from "@/features/admin/components/admin-layout"
import { DailyChart } from "@/features/admin/components/daily-chart"
import { useAdminStats } from "@/features/admin/queries"
import { formatNumber } from "@/lib/format"
import { APPLICATION_STATUS } from "@/lib/labels"
import type { ApplicationStatus } from "@/types/api"

function Panel({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <Card className="gap-0 p-5">
      <h2 className="font-heading text-base font-bold">{title}</h2>
      {description && <p className="mt-0.5 text-[13px] text-muted-foreground">{description}</p>}
      <div className="mt-5">{children}</div>
    </Card>
  )
}

export function AdminDashboardPage() {
  const { data: stats, error, isLoading } = useAdminStats()

  if (error) return <ErrorState error={error} />
  if (isLoading || !stats) {
    return (
      <>
        <AdminPageHeader title="Tổng quan hệ thống" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-32 rounded-lg" />
          ))}
        </div>
        <Skeleton className="mt-6 h-80 rounded-lg" />
      </>
    )
  }

  const statusOrder = Object.keys(APPLICATION_STATUS) as ApplicationStatus[]
  const byStatus = new Map(stats.applications_by_status.map((i) => [i.label, i.value]))

  return (
    <>
      <AdminPageHeader title="Tổng quan hệ thống" description="Số liệu người dùng, tin tuyển dụng và hồ sơ ứng tuyển trên KhớpViệc." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Ứng viên" value={stats.total_candidates} icon={UserRound} to="/admin/tai-khoan?vai-tro=candidate" hint="Tài khoản ứng viên đã đăng ký" />
        <StatTile
          label="Nhà tuyển dụng"
          value={stats.total_employers}
          icon={Building2}
          to={stats.pending_employers ? "/admin/tai-khoan?trang-thai=pending" : "/admin/tai-khoan?vai-tro=employer"}
          hint={stats.pending_employers ? <span className="font-semibold text-warning">{stats.pending_employers} tài khoản chờ duyệt</span> : "Không có tài khoản chờ duyệt"}
        />
        <StatTile
          label="Tin đang mở"
          value={stats.open_jobs}
          icon={BriefcaseBusiness}
          to="/admin/tin"
          hint={stats.pending_jobs ? <span className="font-semibold text-warning">{stats.pending_jobs} tin chờ duyệt</span> : `Tổng ${formatNumber(stats.total_jobs)} tin`}
        />
        <StatTile label="Hồ sơ trong 30 ngày" value={stats.applications_last_30_days} icon={Inbox} hint={`Tổng ${formatNumber(stats.total_applications)} hồ sơ`} />
      </div>

      <div className="mt-6 grid gap-6">
        <Panel title="Hồ sơ ứng tuyển theo ngày" description={`30 ngày gần nhất, tổng ${formatNumber(stats.applications_last_30_days)} hồ sơ`}>
          <DailyChart data={stats.applications_by_day} unit="hồ sơ" label="Số hồ sơ ứng tuyển mỗi ngày trong 30 ngày gần nhất" />
        </Panel>

        <div className="grid gap-6 lg:grid-cols-3">
          <Panel title="Tin đang mở theo ngành">
            <BarList label="Số tin đang mở theo ngành" items={stats.jobs_by_category.map((i) => ({ key: i.label, label: i.label, value: i.value }))} />
          </Panel>
          <Panel title="Kỹ năng được yêu cầu nhiều nhất" description="Đếm trên các tin đang mở">
            <BarList label="Số tin yêu cầu mỗi kỹ năng" items={stats.top_skills.map((i) => ({ key: i.label, label: i.label, value: i.value }))} />
          </Panel>
          <Panel title="Hồ sơ theo trạng thái">
            <BarList
              label="Số hồ sơ theo trạng thái"
              items={statusOrder.filter((s) => byStatus.has(s)).map((s) => ({ key: s, label: APPLICATION_STATUS[s].label, value: byStatus.get(s) ?? 0 }))}
            />
          </Panel>
        </div>
      </div>
    </>
  )
}
