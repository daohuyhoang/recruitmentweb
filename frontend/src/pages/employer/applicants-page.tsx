import { Pencil, RefreshCw } from "lucide-react"
import { useParams, useSearchParams } from "react-router-dom"
import { toast } from "sonner"

import { ButtonLink } from "@/components/common/button-link"
import { Pager } from "@/components/common/pager"
import { SelectField } from "@/components/common/select-field"
import { EmptyState, ErrorState } from "@/components/common/states"
import { PageBanner } from "@/components/layout/page-banner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ApplicantDetail } from "@/features/employer/components/applicant-detail"
import { ApplicantListItem } from "@/features/employer/components/applicant-list-item"
import { useApplicant, useApplicants, useEmployerJob, useEmployerJobs, useRescoreJob } from "@/features/employer/queries"
import { APPLICATION_STATUS } from "@/lib/labels"
import type { ApplicationStatus } from "@/types/api"

const PAGE_SIZE = 10
const ALL = "all"

const STATUS_OPTIONS = [
  { value: ALL, label: "Mọi trạng thái" },
  ...Object.entries(APPLICATION_STATUS).map(([value, s]) => ({ value, label: s.label })),
]
const SCORE_OPTIONS = [
  { value: ALL, label: "Mọi mức điểm" },
  { value: "80", label: "Từ 80 điểm (rất phù hợp)" },
  { value: "65", label: "Từ 65 điểm (phù hợp)" },
  { value: "50", label: "Từ 50 điểm" },
]
const SORT_OPTIONS = [
  { value: "score", label: "Điểm phù hợp cao nhất" },
  { value: "newest", label: "Nộp gần đây nhất" },
]

// Tên tham số trên URL
const PARAM = { job: "tin", status: "trang-thai", score: "diem", sort: "sap-xep", page: "trang", selected: "ho-so" }

export function ApplicantsPage() {
  const { id } = useParams()
  const routeJobId = id ? Number(id) : undefined
  const [params, setParams] = useSearchParams()
  const jobFilter = routeJobId ?? (Number(params.get(PARAM.job)) || undefined)
  const status = params.get(PARAM.status) ?? ALL
  const minScore = params.get(PARAM.score) ?? ALL
  const sort = params.get(PARAM.sort) === "newest" ? "newest" : "score"
  const page = Number(params.get(PARAM.page)) || 1

  const { data: job } = useEmployerJob(routeJobId ?? Number.NaN)
  const { data: jobs } = useEmployerJobs({ page: 1, size: 100 })
  const rescore = useRescoreJob()
  const { data, error, isLoading } = useApplicants({
    page,
    size: PAGE_SIZE,
    job_id: jobFilter,
    status: status === ALL ? undefined : (status as ApplicationStatus),
    min_score: minScore === ALL ? undefined : Number(minScore),
    sort,
  })
  const items = data?.items ?? []
  const selectedParam = Number(params.get(PARAM.selected)) || null
  const selectedId = items.some((a) => a.id === selectedParam) ? selectedParam : (selectedParam ?? items[0]?.id ?? null)
  const { data: selected } = useApplicant(selectedId)
  const fallback = items.find((a) => a.id === selectedId)
  const shown = selected ?? fallback

  function update(next: Partial<Record<keyof typeof PARAM, string | null>>) {
    const p = new URLSearchParams(params)
    for (const [key, value] of Object.entries(next)) {
      const name = PARAM[key as keyof typeof PARAM]
      if (value === null || value === ALL || value === "" || (key === "sort" && value === "score") || (key === "page" && value === "1")) p.delete(name)
      else p.set(name, value)
    }
    // Đổi bộ lọc thì về trang 1 và bỏ hồ sơ đang chọn
    if (!("page" in next) && !("selected" in next)) {
      p.delete(PARAM.page)
      p.delete(PARAM.selected)
    }
    setParams(p, { replace: true })
  }

  function handleRescore() {
    if (!routeJobId) return
    rescore.mutate(routeJobId, {
      onSuccess: (res) => toast.success(res.message),
      onError: (err) => toast.error(err.message),
    })
  }

  const jobOptions = [{ value: ALL, label: "Tất cả tin tuyển dụng" }, ...(jobs?.items ?? []).map((j) => ({ value: String(j.id), label: j.title }))]
  const filtered = status !== ALL || minScore !== ALL
  const crumbs = routeJobId
    ? [
        { to: "/", label: "Trang chủ" },
        { to: "/nha-tuyen-dung/tin", label: "Tin tuyển dụng" },
        { to: `/nha-tuyen-dung/tin/${routeJobId}`, label: job?.title ?? "Tin" },
        { label: "Ứng viên" },
      ]
    : [{ to: "/", label: "Trang chủ" }, { to: "/nha-tuyen-dung", label: "Nhà tuyển dụng" }, { label: "Ứng viên" }]

  return (
    <main>
      <PageBanner
        title={routeJobId ? `Ứng viên: ${job?.title ?? "…"}` : "Ứng viên"}
        breadcrumb={crumbs}
        description="Hồ sơ được xếp theo điểm phù hợp giữa CV và yêu cầu của tin, tính bằng 3 thuật toán so khớp và tiêu chí kinh nghiệm, học vấn, địa điểm."
        actions={
          routeJobId ? (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={handleRescore}
                disabled={rescore.isPending}
                className="h-11 border-hero-foreground/40 bg-transparent px-4 font-bold text-hero-foreground uppercase hover:bg-hero-foreground hover:text-hero dark:bg-transparent"
              >
                <RefreshCw data-icon="inline-start" className={rescore.isPending ? "animate-spin" : undefined} />
                {rescore.isPending ? "Đang tính…" : "Tính lại điểm"}
              </Button>
              <ButtonLink to={`/nha-tuyen-dung/tin/${routeJobId}`} className="h-11 bg-white px-5 font-bold text-hero uppercase hover:bg-white/90">
                <Pencil data-icon="inline-start" />
                Sửa tin
              </ButtonLink>
            </div>
          ) : undefined
        }
      />

      <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          {!routeJobId && (
            <SelectField value={jobFilter ? String(jobFilter) : ALL} onChange={(v) => update({ job: v })} options={jobOptions} aria-label="Lọc theo tin tuyển dụng" compact className="max-w-80 min-w-56" />
          )}
          <SelectField value={status} onChange={(v) => update({ status: v })} options={STATUS_OPTIONS} aria-label="Lọc theo trạng thái hồ sơ" compact className="min-w-44" />
          <SelectField value={minScore} onChange={(v) => update({ score: v })} options={SCORE_OPTIONS} aria-label="Lọc theo điểm phù hợp" compact className="min-w-44" />
          <SelectField value={sort} onChange={(v) => update({ sort: v })} options={SORT_OPTIONS} aria-label="Sắp xếp" compact className="min-w-48" />
          {data && <span className="text-[13px] text-muted-foreground tabular-nums sm:ml-auto">{data.total} hồ sơ</span>}
        </div>

        {error ? (
          <ErrorState error={error} />
        ) : isLoading ? (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
            <Skeleton className="h-96 rounded-lg" />
            <Skeleton className="h-96 rounded-lg" />
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title={filtered ? "Không có hồ sơ khớp bộ lọc" : "Chưa có hồ sơ ứng tuyển"}
            description={
              filtered
                ? "Hạ mức điểm hoặc chọn Mọi trạng thái để xem thêm hồ sơ."
                : "Khi ứng viên nộp hồ sơ, hệ thống tự chấm điểm phù hợp và xếp hồ sơ ở đây."
            }
          />
        ) : (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
            <div className="grid gap-6">
              <Card className="gap-0 py-0">
                <ul aria-label="Danh sách ứng viên" className="divide-y">
                  {items.map((application, index) => (
                    <li key={application.id}>
                      <ApplicantListItem
                        application={application}
                        rank={sort === "score" ? (page - 1) * PAGE_SIZE + index + 1 : undefined}
                        showJob={!routeJobId && !jobFilter}
                        selected={application.id === selectedId}
                        onSelect={() => update({ selected: String(application.id) })}
                      />
                    </li>
                  ))}
                </ul>
              </Card>
              {data && <Pager page={page} size={PAGE_SIZE} total={data.total} onChange={(p) => update({ page: String(p), selected: null })} />}
            </div>
            <aside aria-live="polite">
              {shown ? <ApplicantDetail key={shown.id} application={shown} /> : <Skeleton className="h-96 rounded-lg" />}
            </aside>
          </div>
        )}
      </div>
    </main>
  )
}
