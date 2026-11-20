import { formatDate, formatNumber } from "@/lib/format"
import type { CountItem } from "@/types/api"

// Mốc trục tung là số chẵn để vạch giữa cũng là số nguyên
function niceTop(max: number): number {
  const steps = [2, 4, 6, 10]
  for (let scale = 1; ; scale *= 10) {
    const hit = steps.map((s) => s * scale).find((v) => v >= max)
    if (hit) return hit
  }
}

const shortDate = (iso: string) => formatDate(iso).slice(0, 5)

/** Biểu đồ cột theo ngày, một chuỗi số liệu. Rê chuột lên cột để xem số; bảng ẩn cho trình đọc màn hình. */
export function DailyChart({ data, unit, label }: { data: CountItem[]; unit: string; label: string }) {
  const top = niceTop(Math.max(0, ...data.map((d) => d.value)))
  const ticks = [top, top / 2, 0]
  const xLabels = [0, Math.floor((data.length - 1) / 2), data.length - 1]

  return (
    <figure aria-label={label}>
      <div aria-hidden="true" className="relative h-56 pl-9">
        {ticks.map((tick, i) => (
          <div key={tick} className="absolute right-0 left-9 border-t border-dashed" style={{ top: `${(i / (ticks.length - 1)) * 100}%` }}>
            <span className="absolute -top-2 -left-9 w-7 text-right text-xs text-muted-foreground tabular-nums">{formatNumber(tick)}</span>
          </div>
        ))}
        <div className="absolute inset-0 left-9 flex items-end gap-0.5">
          {data.map((d) => {
            const height = (d.value / top) * 100
            return (
              <div key={d.label} className="group relative flex h-full flex-1 items-end">
                <div
                  className="w-full rounded-t-[4px] bg-primary transition-opacity group-hover:opacity-75"
                  style={{ height: `${height}%`, minHeight: d.value > 0 ? 3 : 0 }}
                />
                <div
                  className="pointer-events-none absolute left-1/2 z-10 hidden -translate-x-1/2 rounded-md border bg-popover px-2 py-1 text-xs whitespace-nowrap text-popover-foreground shadow-md group-hover:block"
                  style={{ bottom: `calc(${height}% + 6px)` }}
                >
                  <span className="text-muted-foreground">{shortDate(d.label)}</span>{" "}
                  <span className="font-semibold tabular-nums">
                    {formatNumber(d.value)} {unit}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <div aria-hidden="true" className="mt-2 flex justify-between pl-9 text-xs text-muted-foreground tabular-nums">
        {xLabels.map((i) => (
          <span key={i}>{data[i] ? shortDate(data[i].label) : ""}</span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">Ngày</th>
            <th scope="col">Số {unit}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <td>{formatDate(d.label)}</td>
              <td>{d.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
