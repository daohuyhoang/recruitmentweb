import { BriefcaseBusiness, CalendarClock, MapPin } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { getMatchLevel } from "@/features/matching/match-level"
import { formatNumber, timeAgo } from "@/lib/format"
import { APPLICATION_STATUS } from "@/lib/labels"
import { cn } from "@/lib/utils"
import type { EmployerApplication } from "@/types/api"

type ApplicantListItemProps = {
  application: EmployerApplication
  /** Thứ hạng theo điểm; không truyền khi danh sách xếp theo ngày nộp */
  rank?: number
  showJob: boolean
  selected: boolean
  onSelect: () => void
}

export function ApplicantListItem({ application, rank, showJob, selected, onSelect }: ApplicantListItemProps) {
  const { candidate } = application
  const score = application.match_score === null ? null : Math.round(Number(application.match_score))
  const status = APPLICATION_STATUS[application.status]
  const isNew = application.status === "submitted"

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "relative grid w-full grid-cols-[2rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 px-4 py-4 text-left outline-none transition-colors hover:bg-muted/70 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset sm:grid-cols-[2rem_minmax(0,1fr)_8.5rem] sm:pr-5",
        selected && "bg-accent hover:bg-accent before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-primary",
      )}
    >
      <span className="text-center text-sm font-semibold tabular-nums text-muted-foreground">
        {rank !== undefined ? String(rank).padStart(2, "0") : <span aria-hidden="true">·</span>}
      </span>

      <span className="grid min-w-0 gap-0.5">
        <span className="flex flex-wrap items-center gap-2">
          <span className={cn("text-[15px] leading-snug", isNew ? "font-bold" : "font-semibold")}>{candidate.full_name}</span>
          <Badge variant={status.variant}>{status.label}</Badge>
        </span>
        {candidate.headline && <span className="text-sm text-muted-foreground">{candidate.headline}</span>}
        <span className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground [&>span]:inline-flex [&>span]:items-center [&>span]:gap-1.5 [&_svg]:size-3.5">
          {showJob && (
            <span className="max-w-full">
              <BriefcaseBusiness aria-hidden="true" />
              <span className="truncate">{application.job_title}</span>
            </span>
          )}
          {candidate.city && (
            <span>
              <MapPin aria-hidden="true" />
              {candidate.city}
            </span>
          )}
          {candidate.years_of_experience !== null && (
            <span className="tabular-nums">{formatNumber(candidate.years_of_experience)} năm kinh nghiệm</span>
          )}
          <span>
            <CalendarClock aria-hidden="true" />
            Nộp {timeAgo(application.applied_at)}
          </span>
        </span>
      </span>

      <span className="col-start-2 flex items-center gap-3 sm:col-start-3 sm:grid sm:justify-items-end sm:gap-1.5">
        {score === null ? (
          <span className="text-[13px] text-muted-foreground">Chưa có điểm</span>
        ) : (
          <>
            <span className="flex items-baseline gap-1">
              <span className="text-2xl font-bold leading-none tabular-nums">{score}</span>
              <span className="text-xs text-muted-foreground">/100</span>
            </span>
            <Progress value={score} aria-label="Điểm phù hợp" className="w-20 sm:w-full" />
            <Badge variant={getMatchLevel(score).variant}>{getMatchLevel(score).label}</Badge>
          </>
        )}
      </span>
    </button>
  )
}
