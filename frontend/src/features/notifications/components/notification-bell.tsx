import { Bell, CheckCheck } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { timeAgo } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Notification } from "@/types/api"
import { useMarkRead, useNotifications, useUnreadCount } from "../queries"

export function NotificationBell() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const { data: unread = 0 } = useUnreadCount(true)
  // Chỉ tải danh sách khi mở menu
  const { data: items, isLoading } = useNotifications(open)
  const markRead = useMarkRead()

  function handleSelect(item: Notification) {
    if (!item.is_read) markRead.mutate(item.id)
    if (item.link) navigate(item.link)
  }

  const label = unread > 0 ? `Thông báo, ${unread} chưa đọc` : "Thông báo"

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-lg" className="relative" aria-label={label} />}>
        <Bell />
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-0.5 right-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-primary px-1 text-[11px] leading-none font-bold text-primary-foreground tabular-nums"
          >
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(24rem,calc(100vw-2rem))] p-0">
        <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
          <p className="font-heading font-bold">Thông báo</p>
          {unread > 0 && (
            <Button variant="ghost" size="sm" className="text-primary" onClick={() => markRead.mutate("all")} disabled={markRead.isPending}>
              <CheckCheck data-icon="inline-start" />
              Đánh dấu đã đọc hết
            </Button>
          )}
        </div>
        <div className="max-h-[26rem] overflow-y-auto p-1">
          {isLoading ? (
            <div className="grid gap-2 p-3">
              <Skeleton className="h-12" />
              <Skeleton className="h-12" />
            </div>
          ) : !items || items.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">Chưa có thông báo nào.</p>
          ) : (
            items.map((item) => (
              <DropdownMenuItem key={item.id} onClick={() => handleSelect(item)} className="items-start gap-3 px-3 py-2.5">
                <span
                  aria-hidden="true"
                  className={cn("mt-1.5 size-2 shrink-0 rounded-full", item.is_read ? "bg-transparent" : "bg-brand")}
                />
                <span className="grid min-w-0 gap-0.5">
                  <span className={cn("text-sm leading-snug", !item.is_read && "font-semibold")}>
                    {item.title}
                    {!item.is_read && <span className="sr-only"> (chưa đọc)</span>}
                  </span>
                  {item.message && <span className="line-clamp-2 text-[13px] leading-snug text-muted-foreground">{item.message}</span>}
                  <span className="text-xs text-muted-foreground">{timeAgo(item.created_at)}</span>
                </span>
              </DropdownMenuItem>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
