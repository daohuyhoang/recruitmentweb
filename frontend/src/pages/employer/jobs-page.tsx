import { ExternalLink, MoreHorizontal, Pencil, Plus, RotateCcw, Trash2, Users, XCircle } from "lucide-react"
import { useState, type FormEvent } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { toast } from "sonner"

import { ButtonLink } from "@/components/common/button-link"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { FormError, FormField } from "@/components/common/form-field"
import { Pager } from "@/components/common/pager"
import { SelectField } from "@/components/common/select-field"
import { EmptyState, ErrorState } from "@/components/common/states"
import { PageBanner } from "@/components/layout/page-banner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PendingNotice } from "@/features/employer/components/pending-notice"
import { useCanPost, useEmployerJobs, useJobAction, type JobAction } from "@/features/employer/queries"
import { daysUntil, formatDate, formatNumber, todayInput } from "@/lib/format"
import { JOB_STATUS } from "@/lib/labels"
import { cn } from "@/lib/utils"
import type { JobDetail, JobStatus } from "@/types/api"

const PAGE_SIZE = 10
const ALL = "all"
const STATUS_OPTIONS = [{ value: ALL, label: "Tất cả trạng thái" }, ...Object.entries(JOB_STATUS).map(([value, s]) => ({ value, label: s.label }))]

function ReopenDialog({ job, onOpenChange }: { job: JobDetail | null; onOpenChange: (open: boolean) => void }) {
  const action = useJobAction()
  const [deadline, setDeadline] = useState(todayInput(30))
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!job) return
    action.mutate(
      { id: job.id, action: "reopen", deadline },
      {
        onSuccess: () => {
          toast.success(job.published_at ? "Đã mở lại tin" : "Đã mở lại tin, tin đang chờ duyệt")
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
            <DialogTitle className="font-heading text-xl font-bold">Mở lại tin</DialogTitle>
            <DialogDescription>{job?.title}. Chọn hạn nộp mới, tin sẽ hiển thị lại với ứng viên.</DialogDescription>
          </DialogHeader>
          <FormError message={error} />
          <FormField id="reopen-deadline" label="Hạn nộp mới">
            <Input id="reopen-deadline" type="date" min={todayInput()} required className="h-11 tabular-nums" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" className="h-11" onClick={() => onOpenChange(false)}>
              Quay lại
            </Button>
            <Button type="submit" className="h-11 px-5 font-bold" disabled={action.isPending}>
              {action.isPending ? "Đang mở…" : "Mở lại tin"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function JobActions({ job, onReopen, onConfirm }: { job: JobDetail; onReopen: () => void; onConfirm: (action: "close" | "delete") => void }) {
  const canPost = useCanPost()
  const canDelete = (job.status === "draft" || job.status === "rejected") && !job.application_count
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-lg" aria-label={`Thao tác với tin ${job.title}`} />}>
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem render={<Link to={`/nha-tuyen-dung/tin/${job.id}/ung-vien`} />}>
          <Users /> Xem ứng viên
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link to={`/nha-tuyen-dung/tin/${job.id}`} />}>
          <Pencil /> {job.status === "closed" ? "Xem nội dung tin" : "Sửa tin"}
        </DropdownMenuItem>
        {(job.status === "approved" || job.status === "closed") && (
          <DropdownMenuItem render={<Link to={`/viec-lam/${job.id}`} />}>
            <ExternalLink /> Xem trang tin
          </DropdownMenuItem>
        )}
        {(job.status === "approved" || job.status === "pending" || (job.status === "closed" && canPost) || canDelete) && <DropdownMenuSeparator />}
        {(job.status === "approved" || job.status === "pending") && (
          <DropdownMenuItem onClick={() => onConfirm("close")}>
            <XCircle /> Đóng tin
          </DropdownMenuItem>
        )}
        {job.status === "closed" && canPost && (
          <DropdownMenuItem onClick={onReopen}>
            <RotateCcw /> Mở lại tin
          </DropdownMenuItem>
        )}
        {canDelete && (
          <DropdownMenuItem variant="destructive" onClick={() => onConfirm("delete")}>
            <Trash2 /> Xóa tin
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function EmployerJobsPage() {
  const [params, setParams] = useSearchParams()
  const canPost = useCanPost()
  const status = params.get("trang-thai") ?? ALL
  const page = Number(params.get("trang")) || 1
  const { data, error, isLoading } = useEmployerJobs({ page, size: PAGE_SIZE, status: status === ALL ? undefined : (status as JobStatus) })
  const action = useJobAction()
  const [reopenJob, setReopenJob] = useState<JobDetail | null>(null)
  const [pendingAction, setPendingAction] = useState<{ job: JobDetail; action: "close" | "delete" } | null>(null)

  function update(next: { status?: string; page?: number }) {
    const p = new URLSearchParams(params)
    if (next.status !== undefined) {
      if (next.status === ALL) p.delete("trang-thai")
      else p.set("trang-thai", next.status)
      p.delete("trang")
    }
    if (next.page !== undefined) {
      if (next.page > 1) p.set("trang", String(next.page))
      else p.delete("trang")
    }
    setParams(p, { replace: true })
  }

  function runAction() {
    if (!pendingAction) return
    const { job, action: kind } = pendingAction
    const payload: JobAction = { id: job.id, action: kind }
    action.mutate(payload, {
      onSuccess: () => {
        toast.success(kind === "close" ? "Đã đóng tin" : "Đã xóa tin")
        setPendingAction(null)
      },
      onError: (err) => {
        toast.error(err.message)
        setPendingAction(null)
      },
    })
  }

  const items = data?.items ?? []

  return (
    <main>
      <PageBanner
        title="Tin tuyển dụng"
        breadcrumb={[{ to: "/", label: "Trang chủ" }, { to: "/nha-tuyen-dung", label: "Nhà tuyển dụng" }, { label: "Tin tuyển dụng" }]}
        description="Theo dõi trạng thái duyệt, số hồ sơ và hạn nộp của từng tin."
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
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <SelectField value={status} onChange={(v) => update({ status: v })} options={STATUS_OPTIONS} aria-label="Lọc theo trạng thái tin" compact className="min-w-48" />
          {data && <span className="text-[13px] text-muted-foreground tabular-nums sm:ml-auto">{data.total} tin</span>}
        </div>

        {error ? (
          <ErrorState error={error} />
        ) : isLoading ? (
          <Skeleton className="h-96 rounded-lg" />
        ) : items.length === 0 ? (
          <EmptyState
            title={status === ALL ? "Bạn chưa có tin tuyển dụng nào" : "Không có tin ở trạng thái này"}
            description={status === ALL ? "Đăng tin đầu tiên để bắt đầu nhận hồ sơ, kèm điểm phù hợp của từng ứng viên." : "Chọn Tất cả trạng thái để xem lại toàn bộ tin."}
            action={
              status === ALL && canPost ? (
                <ButtonLink to="/nha-tuyen-dung/tin/tao-moi" className="h-11 px-5 font-bold uppercase">
                  Đăng tin mới
                </ButtonLink>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-6">
            <Card className="gap-0 py-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="h-11 pl-5 text-xs text-muted-foreground">Tin tuyển dụng</TableHead>
                    <TableHead className="h-11 text-xs text-muted-foreground">Trạng thái</TableHead>
                    <TableHead className="h-11 text-right text-xs text-muted-foreground">Hồ sơ</TableHead>
                    <TableHead className="h-11 text-right text-xs text-muted-foreground">Lượt xem</TableHead>
                    <TableHead className="h-11 text-right text-xs text-muted-foreground">Hạn nộp</TableHead>
                    <TableHead className="h-11 w-14 pr-3">
                      <span className="sr-only">Thao tác</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((job) => {
                    const state = JOB_STATUS[job.status]
                    const daysLeft = daysUntil(job.deadline)
                    const expiring = job.status === "approved" && daysLeft >= 0 && daysLeft <= 7
                    return (
                      <TableRow key={job.id}>
                        <TableCell className="max-w-[26rem] py-3.5 pl-5 whitespace-normal">
                          <Link to={`/nha-tuyen-dung/tin/${job.id}`} className="font-semibold hover:text-primary">
                            {job.title}
                          </Link>
                          <p className="mt-0.5 text-[13px] text-muted-foreground">
                            {job.category.name} · {job.city.name}
                          </p>
                          {job.status === "rejected" && job.rejection_reason && (
                            <p className="mt-1 text-[13px] text-destructive">Lý do từ chối: {job.rejection_reason}</p>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={state.variant}>{state.label}</Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {job.application_count ? (
                            <Link to={`/nha-tuyen-dung/tin/${job.id}/ung-vien`} className="font-semibold text-primary hover:underline">
                              {formatNumber(job.application_count)}
                            </Link>
                          ) : (
                            <span className="text-muted-foreground">0</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{formatNumber(job.view_count)}</TableCell>
                        <TableCell className={cn("text-right tabular-nums", expiring && "font-semibold text-warning")}>
                          {expiring ? `Còn ${daysLeft} ngày` : formatDate(job.deadline)}
                        </TableCell>
                        <TableCell className="pr-3 text-right">
                          <JobActions job={job} onReopen={() => setReopenJob(job)} onConfirm={(kind) => setPendingAction({ job, action: kind })} />
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </Card>
            {data && <Pager page={page} size={PAGE_SIZE} total={data.total} onChange={(p) => update({ page: p })} />}
          </div>
        )}
      </div>

      <ReopenDialog key={reopenJob?.id ?? "none"} job={reopenJob} onOpenChange={(open) => !open && setReopenJob(null)} />
      <ConfirmDialog
        open={pendingAction !== null}
        onOpenChange={(open) => !open && setPendingAction(null)}
        title={pendingAction?.action === "delete" ? "Xóa tin tuyển dụng?" : "Đóng tin tuyển dụng?"}
        description={
          pendingAction?.action === "delete"
            ? `Tin "${pendingAction.job.title}" sẽ bị xóa hẳn và không khôi phục được.`
            : `Tin "${pendingAction?.job.title ?? ""}" sẽ ngừng hiển thị và không nhận thêm hồ sơ. Hồ sơ đã nhận vẫn được giữ, bạn có thể mở lại tin sau.`
        }
        confirmLabel={pendingAction?.action === "delete" ? "Xóa tin" : "Đóng tin"}
        pending={action.isPending}
        onConfirm={runAction}
      />
    </main>
  )
}
