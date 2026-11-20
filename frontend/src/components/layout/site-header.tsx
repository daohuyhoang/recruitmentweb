import {
  Bookmark,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Sun,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react"
import { useState } from "react"
import { Link, NavLink, useNavigate } from "react-router-dom"

import { ButtonLink } from "@/components/common/button-link"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/features/auth/auth-context"
import { NotificationBell } from "@/features/notifications/components/notification-bell"
import { initials } from "@/lib/format"
import { ROLE_LABELS } from "@/lib/labels"
import { useTheme } from "@/lib/theme"
import { cn } from "@/lib/utils"
import type { Role } from "@/types/api"

type NavItem = { to: string; label: string; end?: boolean }
type MenuItem = { to: string; label: string; icon: LucideIcon }

// Menu chính theo vai trò; khách xem như ứng viên
const MAIN_NAV: Record<Role | "guest", NavItem[]> = {
  guest: [
    { to: "/viec-lam", label: "Việc làm" },
    { to: "/viec-phu-hop", label: "Việc phù hợp với CV" },
  ],
  candidate: [
    { to: "/viec-lam", label: "Việc làm" },
    { to: "/viec-phu-hop", label: "Việc phù hợp với CV" },
  ],
  employer: [
    { to: "/nha-tuyen-dung", label: "Tổng quan", end: true },
    { to: "/nha-tuyen-dung/tin", label: "Tin tuyển dụng" },
    { to: "/nha-tuyen-dung/ung-vien", label: "Ứng viên" },
  ],
  admin: [
    { to: "/viec-lam", label: "Việc làm" },
    { to: "/admin", label: "Trang quản trị" },
  ],
}

const USER_MENU: Record<Role, MenuItem[]> = {
  candidate: [
    { to: "/viec-phu-hop", label: "Việc phù hợp với CV", icon: Sparkles },
    { to: "/cv", label: "CV của tôi", icon: FileText },
    { to: "/ho-so-da-nop", label: "Hồ sơ đã nộp", icon: Send },
    { to: "/viec-da-luu", label: "Việc đã lưu", icon: Bookmark },
  ],
  employer: [
    { to: "/nha-tuyen-dung", label: "Tổng quan", icon: LayoutDashboard },
    { to: "/nha-tuyen-dung/tin", label: "Tin tuyển dụng", icon: BriefcaseBusiness },
    { to: "/nha-tuyen-dung/ung-vien", label: "Ứng viên", icon: Users },
    { to: "/nha-tuyen-dung/cong-ty", label: "Hồ sơ công ty", icon: Building2 },
  ],
  admin: [{ to: "/admin", label: "Trang quản trị", icon: ShieldCheck }],
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn("font-heading text-[22px] font-extrabold uppercase tracking-tight", className)}>
      Khớp<span className="text-brand">Việc</span>
    </Link>
  )
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  return (
    <Button
      variant="ghost"
      size="icon-lg"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
    >
      {theme === "dark" ? <Sun /> : <Moon />}
    </Button>
  )
}

export function UserMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  if (!user) return null
  const subtitle = user.role === "employer" && user.company ? user.company.name : ROLE_LABELS[user.role]
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" className="h-11 gap-2.5 px-2" aria-label="Menu tài khoản" />}>
        <Avatar size="lg">
          <AvatarFallback className="bg-accent text-[13px] font-semibold text-accent-foreground">{initials(user.full_name)}</AvatarFallback>
        </Avatar>
        <span className="hidden max-w-44 text-left leading-tight md:block">
          <span className="block truncate text-sm font-semibold">{user.full_name}</span>
          <span className="block truncate text-xs text-muted-foreground">{subtitle}</span>
        </span>
        <ChevronDown className="hidden size-4 text-muted-foreground md:block" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {USER_MENU[user.role].map((item) => (
          <DropdownMenuItem key={item.to} render={<Link to={item.to} />}>
            <item.icon /> {item.label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem render={<Link to="/tai-khoan" />}>
          <UserRound /> Tài khoản
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => {
            logout()
            navigate("/")
          }}
        >
          <LogOut /> Đăng xuất
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function SiteHeader() {
  const { user } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const nav = MAIN_NAV[user?.role ?? "guest"]

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn("text-[15px] font-semibold transition-colors hover:text-primary", isActive && "text-primary")

  return (
    <header className="sticky top-0 z-40 border-b bg-card">
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label="Điều hướng chính" className="ml-auto hidden items-center gap-7 lg:flex">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 lg:ml-4">
          <ThemeToggle />
          {user ? (
            <>
              <NotificationBell />
              {user.role === "employer" && (
                <ButtonLink to="/nha-tuyen-dung/tin/tao-moi" className="mx-1.5 hidden h-11 px-5 font-bold uppercase xl:inline-flex">
                  <Plus data-icon="inline-start" />
                  Đăng tin
                </ButtonLink>
              )}
              <UserMenu />
            </>
          ) : (
            <>
              <ButtonLink to="/dang-nhap" variant="ghost" className="hidden h-10 px-3 text-[15px] font-semibold sm:inline-flex">
                Đăng nhập
              </ButtonLink>
              <ButtonLink to="/dang-ky" className="hidden h-11 px-5 font-bold uppercase sm:inline-flex">
                Đăng ký
              </ButtonLink>
            </>
          )}
          <Button
            variant="ghost"
            size="icon-lg"
            className="lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-nav" aria-label="Điều hướng chính" className="border-t bg-card px-4 py-3 lg:hidden">
          <ul className="grid gap-1">
            {nav.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) => cn("block rounded-md px-3 py-2.5 font-semibold hover:bg-muted", isActive && "text-primary")}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          {!user && (
            <div className="mt-3 grid grid-cols-2 gap-2 border-t pt-3">
              <ButtonLink to="/dang-nhap" onClick={() => setMenuOpen(false)} variant="outline" className="h-10">
                Đăng nhập
              </ButtonLink>
              <ButtonLink to="/dang-ky" onClick={() => setMenuOpen(false)} className="h-10 font-bold uppercase">
                Đăng ký
              </ButtonLink>
            </div>
          )}
        </nav>
      )}
    </header>
  )
}
