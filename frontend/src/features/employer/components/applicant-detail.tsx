import { CalendarClock, Check, Download, Eye, FileText, Mail, Phone, X } from "lucide-react"
import { useState, type ReactNode } from "react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { CvSheet } from "@/features/cv/components/cv-sheet"
import { ScoreBreakdown } from "@/features/matching/components/score-breakdown"
import { getMatchLevel } from "@/features/matching/match-level"
import { api } from "@/lib/api"
import { formatDateTime } from "@/lib/format"
import { APPLICATION_STATUS } from "@/lib/labels"
import { cn } from "@/lib/utils"
import type { EmployerApplication, JobSkill } from "@/types/api"
import {
  useApplicantCv,
  useEmployerJob,
  useMatchWeights,
  useUpdateApplicantNote,
  useUpdateApplicantStatus,
  type StatusUpdate,
} from "../queries"
import { StatusDialog } from "./status-dialog"

const OPEN_STATUSES = ["submitted", "viewed", "interview"]

function Section({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("border-t p-5", className)}>
      <h3 className="mb-3 text-[13px] font-semibold text-muted-foreground">{title}</h3>
      {children}
    </section>
  )
}

/** Kỹ năng job yêu cầu, chia theo có hay chưa thấy trong CV (lấy từ kết quả so khớp lúc ứng viên nộp) */
function SkillMatch({ skills, matched }: { skills: JobSkill[]; matched: number[] }) {
  const has = new Set(matched)
  const groups = [
    { label: "Có trong CV", items: skills.filter((s) => has.has(s.skill_id)) },
    { label: "Chưa thấy trong CV", items: skills.filter((s) => !has.has(s.skill_id)) },
  ]
  const requiredMet = skills.filter((s) => s.required && has.has(s.skill_id)).length
  const requiredTotal = skills.filter((s) => s.required).length
  return (
    <div className="grid gap-3">
      {groups.map(
        (group) =>
          group.items.length > 0 && (
            <div key={group.label}>
              <p className="mb-1.5 text-[13px]">{group.label}</p>
              <ul className="flex flex-wrap gap-1.5">
                {group.items.map((skill) => {
                  const ok = has.has(skill.skill_id)
                  return (
                    <li key={skill.skill_id}>
                      <Badge variant={ok ? "success" : skill.required ? "danger" : "warning"} className="h-6 rounded-sm px-2 text-[13px]">
                        {ok ? <Check aria-hidden="true" /> : <X aria-hidden="true" />}
                        {skill.name}
                        {skill.required ? "" : " (ưu tiên)"}
                      </Badge>
                    </li>
                  )
                })}
              </ul>
            </div>
          ),
      )}
      <p className="text-[13px] text-muted-foreground">
        Đáp ứng{" "}
        <strong className="font-semibold text-foreground tabular-nums">
          {requiredMet}/{requiredTotal}
        </strong>{" "}
        kỹ năng bắt buộc.
      </p>
    </div>
  )
}

function CvDialog({ application, open, onOpenChange }: { application: EmployerApplication; open: boolean; onOpenChange: (open: boolean) => void }) {
  const { data: cv, error, isLoading } = useApplicantCv(application.id, open)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-bold">CV của {application.candidate.full_name}</DialogTitle>
          <DialogDescription>
            {application.cv.title}
            {application.cv.source === "upload" && " · nội dung đọc tự động từ file tải lên, có thể thiếu định dạng gốc"}
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <Skeleton className="h-96 rounded-lg" />
        ) : error ? (
          <p className="text-muted-foreground">{(error as Error).message}</p>
        ) : cv?.content ? (
          <CvSheet content={cv.content} className="max-w-none p-5 sm:p-6" />
        ) : (
          <p className="text-muted-foreground">CV chưa có nội dung có cấu trúc. Hãy tải file gốc để xem.</p>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function ApplicantDetail({ application }: { application: EmployerApplication }) {
  const { candidate } = application
  const { data: job } = useEmployerJob(application.job_id)
  const { data: weights } = useMatchWeights()
  const updateStatus = useUpdateApplicantStatus(application.id)
  const updateNote = useUpdateApplicantNote(application.id)
  const [target, setTarget] = useState<StatusUpdate["status"] | null>(null)
  const [statusError, setStatusError] = useState<string | null>(null)
  const [cvOpen, setCvOpen] = useState(false)
  const [note, setNote] = useState(application.employer_note ?? "")
  const [downloading, setDownloading] = useState(false)

  const status = APPLICATION_STATUS[application.status]
  const score = application.match_score === null ? null : Math.round(Number(application.match_score))
  const detail = application.match_detail
  const history = [...application.history].sort((a, b) => b.created_at.localeCompare(a.created_at))
  const isOpen = OPEN_STATUSES.includes(application.status)
  const noteChanged = note.trim() !== (application.employer_note ?? "").trim()

  function openDialog(next: StatusUpdate["status"]) {
    setStatusError(null)
    setTarget(next)
  }

  function confirmStatus(data: StatusUpdate) {
    updateStatus.mutate(data, {
      onSuccess: () => {
        setTarget(null)
        toast.success(`Đã chuyển hồ sơ sang ${APPLICATION_STATUS[data.status].label}`)
      },
      onError: (err) => setStatusError(err.message),
    })
  }

  function saveNote() {
    updateNote.mutate(note.trim() || null, {
      onSuccess: () => toast.success("Đã lưu ghi chú"),
      onError: (err) => toast.error(err.message),
    })
  }

  async function downloadCv() {
    setDownloading(true)
    try {
      await api.download(`/employer/applications/${application.id}/cv/file`, application.cv.file_name ?? "cv")
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <Card className="gap-0 py-0">
      <section className="p-5">
        <h2 className="text-lg font-bold leading-snug">{candidate.full_name}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {[candidate.headline, candidate.city].filter(Boolean).join(" · ") || "Chưa cập nhật chức danh"}
        </p>
        <ul className="mt-3 grid gap-1.5 text-sm [&_a]:inline-flex [&_a]:items-center [&_a]:gap-2 [&_a]:hover:text-primary [&_svg]:size-4 [&_svg]:text-primary">
          <li>
            <a href={`mailto:${candidate.email}`}>
              <Mail aria-hidden="true" />
              {candidate.email}
            </a>
          </li>
          {candidate.phone && (
            <li>
              <a href={`tel:${candidate.phone}`} className="tabular-nums">
                <Phone aria-hidden="true" />
                {candidate.phone}
              </a>
            </li>
          )}
        </ul>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge variant={status.variant}>{status.label}</Badge>
          <span className="text-[13px] text-muted-foreground">Ứng tuyển {application.job_title}</span>
        </div>
      </section>

      {application.status === "interview" && application.interview_at && (
        <section className="flex items-center gap-2.5 border-t bg-warning-soft p-5 text-sm font-semibold text-warning">
          <CalendarClock className="size-5 shrink-0" aria-hidden="true" />
          Lịch phỏng vấn: <span className="tabular-nums">{formatDateTime(application.interview_at)}</span>
        </section>
      )}

      <Section title="Mức độ phù hợp với tin">
        {score === null || !detail ? (
          <p className="text-sm text-muted-foreground">Chưa tính điểm cho hồ sơ này. Bấm Tính lại điểm ở trang ứng viên của tin.</p>
        ) : (
          <div className="grid gap-4">
            <div className="flex items-center gap-3">
              <span className="flex items-baseline gap-1">
                <span className="font-heading text-[40px] leading-none font-bold tabular-nums">{score}</span>
                <span className="text-sm text-muted-foreground">/100</span>
              </span>
              <Badge variant={getMatchLevel(score).variant}>{getMatchLevel(score).label}</Badge>
            </div>
            {weights && <ScoreBreakdown components={detail} weights={weights} />}
          </div>
        )}
      </Section>

      {detail && job && job.skills.length > 0 && (
        <Section title="Kỹ năng so với yêu cầu">
          {detail.matched_skills ? (
            <SkillMatch skills={job.skills} matched={detail.matched_skills} />
          ) : (
            <p className="text-sm text-muted-foreground">
              Hồ sơ này chưa lưu chi tiết kỹ năng. Mở trang ứng viên của tin và bấm Tính lại điểm để xem kỹ năng đã có và còn thiếu.
            </p>
          )}
        </Section>
      )}

      <Section title="CV và thư giới thiệu">
        <p className="flex items-center gap-2 font-semibold">
          <FileText className="size-4 text-primary" aria-hidden="true" />
          {application.cv.title}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="h-10" onClick={() => setCvOpen(true)}>
            <Eye data-icon="inline-start" />
            Xem CV
          </Button>
          {application.cv.file_name && (
            <Button type="button" variant="outline" className="h-10" onClick={downloadCv} disabled={downloading}>
              <Download data-icon="inline-start" />
              {downloading ? "Đang tải…" : "Tải file gốc"}
            </Button>
          )}
        </div>
        {application.cover_letter && <p className="mt-4 text-sm leading-relaxed whitespace-pre-line">{application.cover_letter}</p>}
      </Section>

      <Section title="Xử lý hồ sơ">
        {isOpen ? (
          <div className="grid gap-2">
            {application.status !== "interview" && (
              <Button type="button" className="h-11 font-bold uppercase" onClick={() => openDialog("interview")}>
                <CalendarClock data-icon="inline-start" />
                Mời phỏng vấn
              </Button>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="outline" className="h-11 font-bold" onClick={() => openDialog("accepted")}>
                Nhận ứng viên
              </Button>
              <Button type="button" variant="destructive" className="h-11 font-bold" onClick={() => openDialog("rejected")}>
                Từ chối
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Hồ sơ đã kết thúc ở trạng thái <span className="font-semibold text-foreground">{status.label}</span>.
          </p>
        )}
      </Section>

      <Section title="Ghi chú nội bộ">
        <Textarea
          aria-label="Ghi chú nội bộ"
          rows={3}
          maxLength={3000}
          placeholder="Nhận xét sau khi đọc CV hoặc phỏng vấn. Ứng viên không thấy ghi chú này."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <Button type="button" variant="outline" className="mt-2 h-10" disabled={!noteChanged || updateNote.isPending} onClick={saveNote}>
          {updateNote.isPending ? "Đang lưu…" : "Lưu ghi chú"}
        </Button>
      </Section>

      <Section title="Tiến trình">
        <ol className="grid gap-4">
          {history.map((step, index) => (
            <li key={`${step.to_status}-${step.created_at}`} className="flex gap-3">
              <span aria-hidden="true" className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", index === 0 ? "bg-brand" : "bg-border")} />
              <div>
                <p className={cn("text-sm", index === 0 && "font-semibold")}>{APPLICATION_STATUS[step.to_status].label}</p>
                <p className="text-[13px] text-muted-foreground tabular-nums">{formatDateTime(step.created_at)}</p>
                {step.note && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.note}</p>}
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <StatusDialog
        key={target ?? "closed"}
        target={target}
        candidateName={candidate.full_name}
        pending={updateStatus.isPending}
        error={statusError}
        onOpenChange={(open) => !open && setTarget(null)}
        onConfirm={confirmStatus}
      />
      <CvDialog application={application} open={cvOpen} onOpenChange={setCvOpen} />
    </Card>
  )
}
