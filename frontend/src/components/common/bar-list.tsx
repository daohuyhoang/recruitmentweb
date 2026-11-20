import type { ReactNode } from "react"

import { formatNumber } from "@/lib/format"

export type BarItem = { key: string; label: ReactNode; value: number }

/** Biểu đồ thanh ngang một màu, số ghi ngay cạnh nhãn. Dùng cho số liệu theo nhóm (một chuỗi). */
export function BarList({ items, label, empty = "Chưa có dữ liệu" }: { items: BarItem[]; label: string; empty?: string }) {
  const max = Math.max(0, ...items.map((i) => i.value))
  if (items.length === 0 || max === 0) return <p className="py-6 text-center text-sm text-muted-foreground">{empty}</p>
  return (
    <ul aria-label={label} className="grid gap-3.5">
      {items.map((item) => (
        <li key={item.key}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate">{item.label}</span>
            <span className="font-semibold tabular-nums">{formatNumber(item.value)}</span>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${(item.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}
