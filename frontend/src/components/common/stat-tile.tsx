import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"

import { Card } from "@/components/ui/card"
import { formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

type StatTileProps = {
  label: string
  value: number
  icon: LucideIcon
  hint?: ReactNode
  /** Bấm cả ô để tới danh sách chi tiết */
  to?: string
}

/** Một con số quan trọng: nhãn, số lớn, ghi chú ngắn */
export function StatTile({ label, value, icon: Icon, hint, to }: StatTileProps) {
  return (
    <Card className={cn("relative gap-0 p-5", to && "transition-shadow hover:shadow-md")}>
      <div className="flex items-start justify-between gap-3">
        {to ? (
          <Link to={to} className="text-[13px] font-semibold text-muted-foreground after:absolute after:inset-0 hover:text-primary">
            {label}
          </Link>
        ) : (
          <p className="text-[13px] font-semibold text-muted-foreground">{label}</p>
        )}
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
          <Icon className="size-4.5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-1 font-heading text-[32px] leading-none font-bold tabular-nums">{formatNumber(value)}</p>
      {hint && <p className="mt-2.5 text-[13px] text-muted-foreground">{hint}</p>}
    </Card>
  )
}
