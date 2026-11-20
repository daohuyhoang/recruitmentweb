import { BookOpenText, FileCheck2, FolderTree, House, LayoutDashboard, Menu, SlidersHorizontal, Users, X, type LucideIcon } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"
import { NavLink, Outlet, useLocation } from "react-router-dom"

import { Logo, ThemeToggle, UserMenu } from "@/components/layout/site-header"
import { Button } from "@/components/ui/button"
import { NotificationBell } from "@/features/notifications/components/notification-bell"
import { cn } from "@/lib/utils"
import { useAdminStats } from "../queries"

type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean; count?: number }

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { data: stats } = useAdminStats()
  const items: NavItem[] = [
    { to: "/admin", label: "Tổng quan", icon: LayoutDashboard, end: true },
    { to: "/admin/tin", label: "Duyệt tin tuyển dụng", icon: FileCheck2, count: stats?.pending_jobs },
    { to: "/admin/tai-khoan", label: "Tài khoản", icon: Users, count: stats?.pending_employers },
    { to: "/admin/nganh-nghe", label: "Ngành nghề", icon: FolderTree },
    { to: "/admin/ky-nang", label: "Từ điển kỹ năng", icon: BookOpenText },
    { to: "/admin/cau-hinh", label: "Cấu hình so khớp", icon: SlidersHorizontal },
  ]
  return (
    <nav aria-label="Quản trị" className="grid gap-1">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "relative flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors hover:bg-muted",
              isActive && "bg-accent font-semibold text-accent-foreground before:absolute before:inset-y-1.5 before:left-0 before:w-[3px] before:rounded-full before:bg-primary hover:bg-accent",
            )
          }
        >
          <item.icon className="size-4.5 shrink-0" aria-hidden="true" />
          <span className="flex-1">{item.label}</span>
          {item.count ? (
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-warning-soft px-1.5 text-xs font-bold text-warning tabular-nums">
              {item.count}
              <span className="sr-only"> đang chờ</span>
            </span>
          ) : null}
        </NavLink>
      ))}
    </nav>
  )
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 border-b px-5">
        <Logo className="text-xl" />
        <span className="rounded-sm bg-muted px-1.5 py-0.5 text-[11px] font-bold tracking-wide text-muted-foreground uppercase">Quản trị</span>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <SidebarNav onNavigate={onNavigate} />
      </div>
      <div className="border-t p-3">
        <NavLink to="/" className="flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
          <House className="size-4.5" aria-hidden="true" />
          Về trang chủ
        </NavLink>
      </div>
    </div>
  )
}

export function AdminLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-svh bg-muted">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-card lg:block">
        <SidebarBody />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Đóng menu" className="absolute inset-0 bg-foreground/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 border-r bg-card shadow-xl">
            <Button variant="ghost" size="icon-lg" className="absolute top-3.5 right-3" aria-label="Đóng menu" onClick={() => setOpen(false)}>
              <X />
            </Button>
            <SidebarBody onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b bg-card px-4 sm:px-6">
          <Button variant="ghost" size="icon-lg" className="lg:hidden" aria-label="Mở menu" aria-expanded={open} onClick={() => setOpen(true)}>
            <Menu />
          </Button>
          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            <NotificationBell />
            <UserMenu />
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 pt-6 pb-16 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

/** Tiêu đề trang quản trị: gọn hơn PageBanner của phần người dùng */
export function AdminPageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl leading-tight font-bold sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-muted-foreground">{description}</p>}
      </div>
      {actions}
    </div>
  )
}
