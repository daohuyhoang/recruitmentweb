import { Check, ExternalLink, X } from "lucide-react"
import { useState, type FormEvent, type ReactNode } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { toast } from "sonner"

import { FormError, FormField } from "@/components/common/form-field"
import { Pager } from "@/components/common/pager"
import { SearchBox } from "@/components/common/search-box"
import { SelectField } from "@/components/common/select-field"
import { EmptyState, ErrorState } from "@/components/common/states"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { AdminPageHeader } from "@/features/admin/components/admin-layout"
import { useAdminJobs, useReviewJob } from "@/features/admin/queries"
import { formatDate, formatExperience, formatSalary, timeAgo, toBulletLines } from "@/lib/format"
import { EDUCATION_LABELS, EMPLOYMENT_TYPE_LABELS, JOB_STATUS, WORK_MODE_LABELS } from "@/lib/labels"
import { cn } from "@/lib/utils"
import type { JobDetail, JobStatus } from "@/types/api"

const PAGE_SIZE = 10
const ALL = "all"
const STATUS_OPTIONS = [
  { value: "pending", label: "Chờ duyệt" },
  { value: ALL, label: "Mọi trạng thái" },
  ...Object.entries(JOB_STATUS)
    .filter(([value]) => value !== "pending")
    .map(([value, s]) => ({ value, label: s.label })),
]
const PARAM = { status: "trang-thai", q: "q", page: "trang", selected: "tin" }

function RejectDialog({ job, onOpenChange }: { job: JobDetail | null; onOpenChange: (open: boolean) => void }) {
  const review = useReviewJob()
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!job) return
    if (!reason.trim()) {
      setError("Ghi lý do để nhà tuyển dụng biết cần sửa gì")
      return
    }
    review.mutate(
      { id: job.id, action: "reject", reason: reason.trim() },
      {
        onSuccess: () => {
          toast.success("Đã từ chối tin và báo cho nhà tuyển dụng")
          onOpenChange(false)
        },
        onError: (err) => setError(err.message),
      },
    )
  }

  return (
    <Dialog open={job !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold">Từ chối tin tuyển dụng</DialogTitle>
            <DialogDescription>
              {job?.title} · {job?.company.name}. Nhà tuyển dụng nhận được lý do để sửa và gửi lại.
            </DialogDescription>
          </DialogHeader>
          <FormError message={error} />
          <FormField id="reject-reason" label="Lý do từ chối">
            <Textarea
              id="reject-reason"
              rows={4}
              maxLength={500}
              placeholder="Ví dụ: Mức lương ghi trong mô tả khác với ô lương. Thiếu địa chỉ làm việc cụ thể."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" className="h-11" onClick={() => onOpenChange(false)}>
              Quay lại
            </Button>
            <Button type="submit" variant="destructive" className="h-11 px-5 font-bold" disabled={review.isPending}>
              {review.isPending ? "Đang gửi…" : "Từ chối tin"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function TextBlock({ title, text }: { title: string; text: string | null }) {
  const lines = toBulletLines(text)
  if (lines.length === 0) return null
  return (
    <section className="border-t p-5">
      <h3 className="mb-2.5 text-[13px] font-semibold text-muted-foreground">{title}</h3>
      <ul className="grid gap-1.5 text-sm">
        {lines.map((line) => (
          <li key={line} className="flex gap-2.5 leading-relaxed">
            <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />
            {line}
          </li>
        ))}
      </ul>
    </section>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-medium">{children}</dd>
    </div>
  )
}

function JobReview({ job, onReject }: { job: JobDetail; onReject: () => void }) {
  const review = useReviewJob()
  const status = JOB_STATUS[job.status]

  function approve() {
    review.mutate(
      { id: job.id, action: "approve" },
      { onSuccess: () => toast.success("Đã duyệt, tin đang hiển thị với ứng viên"), onError: (err) => toast.error(err.message) },
    )
  }

  return (
    <Card className="gap-0 py-0">
      <section className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg leading-snug font-bold">{job.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              <Link to={`/cong-ty/${job.company.id}`} className="hover:text-primary hover:underline">
                {job.company.name}
              </Link>{" "}
              · gửi {timeAgo(job.created_at)}
            </p>
          </div>
          <Badge variant={status.variant}>{status.label}</Badge>
        </div>
        {job.status === "rejected" && job.rejection_reason && (
          <p className="mt-3 rounded-md bg-destructive-soft px-3 py-2.5 text-sm text-destructive">
            <span className="font-semibold">Lý do đã từ chối:</span> {job.rejection_reason}
          </p>
        )}
      </section>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t p-5 text-sm">
        <Fact label="Ngành nghề">{job.category.name}</Fact>
        <Fact label="Mức lương">
          <span className="text-primary tabular-nums">{formatSalary(job.salary_min, job.salary_max)}</span>
        </Fact>
        <Fact label="Địa điểm">{job.address ? `${job.address}, ${job.city.name}` : job.city.name}</Fact>
        <Fact label="Hình thức">
          {EMPLOYMENT_TYPE_LABELS[job.employment_type]} · {WORK_MODE_LABELS[job.work_mode]}
        </Fact>
        <Fact label="Kinh nghiệm">{formatExperience(job.experience_min_years, job.experience_max_years)}</Fact>
        <Fact label="Học vấn">{EDUCATION_LABELS[job.education_level]}</Fact>
        <Fact label="Số lượng">{job.vacancies} người</Fact>
        <Fact label="Hạn nộp">
          <span className="tabular-nums">{formatDate(job.deadline)}</span>
        </Fact>
      </dl>

      <section className="border-t p-5">
        <h3 className="mb-2.5 text-[13px] font-semibold text-muted-foreground">Kỹ năng yêu cầu</h3>
        <div className="flex flex-wrap gap-1.5">
          {job.skills.map((s) => (
            <Badge key={s.skill_id} variant="outline" className={cn("h-6 rounded-sm px-2 text-[13px] font-normal", s.required ? "bg-muted" : "text-muted-foreground")}>
              {s.name}
              {!s.required && " (ưu tiên)"}
            </Badge>
          ))}
        </div>
      </section>
      <TextBlock title="Mô tả công việc" text={job.description} />
      <TextBlock title="Yêu cầu ứng viên" text={job.requirements} />
      <TextBlock title="Quyền lợi" text={job.benefits} />

      <section className="grid gap-2 border-t p-5">
        {job.status === "pending" && (
          <div className="grid grid-cols-2 gap-2">
            <Button className="h-11 font-bold uppercase" onClick={approve} disabled={review.isPending}>
              <Check data-icon="inline-start" />
              Duyệt tin
            </Button>
            <Button variant="destructive" className="h-11 font-bold" onClick={onReject} disabled={review.isPending}>
              <X data-icon="inline-start" />
              Từ chối
            </Button>
          </div>
        )}
        <Link to={`/viec-lam/${job.id}`} className="inline-flex items-center justify-center gap-1.5 py-1.5 text-sm font-semibold text-primary hover:underline">
          <ExternalLink className="size-4" aria-hidden="true" />
          Xem như ứng viên thấy
        </Link>
      </section>
    </Card>
  )
}

export function AdminJobsPage() {
  const [params, setParams] = useSearchParams()
  const status = params.get(PARAM.status) ?? "pending"
  const q = params.get(PARAM.q) ?? ""
  const page = Number(params.get(PARAM.page)) || 1
  const [rejecting, setRejecting] = useState<JobDetail | null>(null)


  const { data, error, isLoading } = useAdminJobs({ page, size: PAGE_SIZE, status: status === ALL ? "" : (status as JobStatus), q: q || undefined })
  const items = data?.items ?? []
  const selectedId = Number(params.get(PARAM.selected)) || null
  const selected = items.find((j) => j.id === selectedId) ?? items[0]

  function update(next: Partial<Record<keyof typeof PARAM, string | null>>) {
    const p = new URLSearchParams(params)
    for (const [key, value] of Object.entries(next)) {
      const name = PARAM[key as keyof typeof PARAM]
      if (!value || (key === "status" && value === "pending") || (key === "page" && value === "1")) p.delete(name)
      else p.set(name, value)
    }
    if (!("page" in next) && !("selected" in next)) {
      p.delete(PARAM.page)
      p.delete(PARAM.selected)
    }
    setParams(p, { replace: true })
  }

  return (
    <>
      <AdminPageHeader
        title="Duyệt tin tuyển dụng"
        description="Kiểm tra nội dung tin trước khi hiển thị với ứng viên. Tin bị từ chối cần ghi lý do để nhà tuyển dụng sửa."
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchBox value={q} label="Tìm theo tiêu đề tin" onSearch={(keyword) => update({ q: keyword })} />
        <SelectField value={status} onChange={(v) => update({ status: v })} options={STATUS_OPTIONS} aria-label="Lọc theo trạng thái tin" compact className="min-w-44" />
        {data && <span className="text-[13px] text-muted-foreground tabular-nums sm:ml-auto">{data.total} tin</span>}
      </div>

      {error ? (
        <ErrorState error={error} />
      ) : isLoading ? (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_440px]">
          <Skeleton className="h-96 rounded-lg" />
          <Skeleton className="h-96 rounded-lg" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title={status === "pending" && !q ? "Không còn tin nào chờ duyệt" : "Không có tin phù hợp"}
          description={status === "pending" && !q ? "Tin mới gửi sẽ xuất hiện ở đây, kèm thông báo cho bạn." : "Thử đổi trạng thái hoặc từ khóa tìm kiếm."}
        />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_440px]">
          <div className="grid gap-6">
            <Card className="gap-0 py-0">
              <ul aria-label="Danh sách tin" className="divide-y">
                {items.map((job) => {
                  const isSelected = job.id === selected?.id
                  const state = JOB_STATUS[job.status]
                  return (
                    <li key={job.id}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => update({ selected: String(job.id) })}
                        className={cn(
                          "flex w-full items-center gap-4 border-l-3 border-l-transparent p-4 text-left transition-colors hover:bg-muted sm:px-5",
                          isSelected && "border-l-primary bg-accent hover:bg-accent",
                        )}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold">{job.title}</span>
                          <span className="mt-0.5 block text-sm text-muted-foreground">{job.company.name}</span>
                          <span className="mt-1 block text-[13px] text-muted-foreground">
                            {job.category.name} · {job.city.name} · gửi {timeAgo(job.created_at)}
                          </span>
                        </span>
                        <Badge variant={state.variant}>{state.label}</Badge>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </Card>
            {data && <Pager page={page} size={PAGE_SIZE} total={data.total} onChange={(p) => update({ page: String(p), selected: null })} />}
          </div>
          <aside aria-live="polite">{selected && <JobReview key={selected.id} job={selected} onReject={() => setRejecting(selected)} />}</aside>
        </div>
      )}

      <RejectDialog key={rejecting?.id ?? "none"} job={rejecting} onOpenChange={(open) => !open && setRejecting(null)} />
    </>
  )
}
