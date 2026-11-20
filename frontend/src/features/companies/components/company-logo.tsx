import { useState } from "react"

import { initials } from "@/lib/format"
import { cn } from "@/lib/utils"

/** Logo công ty; chưa có logo hoặc ảnh lỗi thì hiện chữ viết tắt trên nền xanh nhạt */
export function CompanyLogo({ name, url, className }: { name: string; url: string | null; className?: string }) {
  const [failed, setFailed] = useState(false)
  const box = cn("grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg border bg-card", className)
  if (url && !failed) {
    return (
      <span className={box}>
        <img src={url} alt={`Logo ${name}`} className="size-full object-contain p-1.5" onError={() => setFailed(true)} />
      </span>
    )
  }
  return (
    <span aria-hidden="true" className={cn(box, "bg-accent font-heading font-bold text-accent-foreground")}>
      {initials(name)}
    </span>
  )
}
