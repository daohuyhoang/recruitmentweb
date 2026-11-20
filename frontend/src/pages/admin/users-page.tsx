import { Lock, ShieldCheck, Unlock } from "lucide-react"
import { useState, type FormEvent } from "react"
import { useSearchParams } from "react-router-dom"
import { toast } from "sonner"

import { FormError, FormField } from "@/components/common/form-field"
import { Pager } from "@/components/common/pager"
import { SearchBox } from "@/components/common/search-box"
import { SelectField } from "@/components/common/select-field"
import { EmptyState, ErrorState } from "@/components/common/states"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { AdminPageHeader } from "@/features/admin/components/admin-layout"
import { useAdminUsers, useSetUserStatus } from "@/features/admin/queries"
import { useAuth } from "@/features/auth/auth-context"
import { formatDate, timeAgo } from "@/lib/format"
import { ROLE_LABELS, USER_STATUS } from "@/lib/labels"
import type { AdminUser, Role, UserStatus } from "@/types/api"

const PAGE_SIZE = 15
const ALL = "all"
const ROLE_OPTIONS = [{ value: ALL, label: "Mọi vai trò" }, ...Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }))]
const STATUS_OPTIONS = [{ value: ALL, label: "Mọi trạng thái" }, ...Object.entries(USER_STATUS).map(([value, s]) => ({ value, label: s.label }))]
const PARAM = { role: "vai-tro", status: "trang-thai", q: "q", page: "trang" }

function LockDialog({ user, onOpenChange }: { user: AdminUser | null; onOpenChange: (open: boolean) => void }) {
  const setStatus = useSetUserStatus()
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!user) return
    if (!reason.trim()) {
      setError("Ghi lý do khóa để người dùng biết cần làm gì")
      return
    }
    setStatus.mutate(
      { id: user.id, status: "locked", reason: reason.trim() },
      {
        onSuccess: () => {
          toast.success(`Đã khóa tài khoản ${user.email}`)
          onOpenChange(false)
        },
        onError: (err) => setError(err.message),
      },
    )
  }

  return (
    <Dialog open={user !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold">Khóa tài khoản</DialogTitle>
            <DialogDescription>
              {user?.full_name} ({user?.email}) sẽ không đăng nhập được. Lý do hiển thị khi người này thử đăng nhập.
            </DialogDescription>
          </DialogHeader>
          <FormError message={error} />
          <FormField id="lock-reason" label="Lý do khóa">
            <Textarea id="lock-reason" rows={3} maxLength={500} placeholder="Ví dụ: Đăng tin thu phí ứng viên, vi phạm điều khoản mục 3" value={reason} onChange={(e) => setReason(e.target.value)} />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" className="h-11" onClick={() => onOpenChange(false)}>
              Quay lại
            </Button>
            <Button type="submit" variant="destructive" className="h-11 px-5 font-bold" disabled={setStatus.isPending}>
              {setStatus.isPending ? "Đang khóa…" : "Khóa tài khoản"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type UserActionsProps = { user: AdminUser; pending: boolean; onActivate: (message: string) => void; onLock: () => void }

function UserActions({ user, pending, onActivate, onLock }: UserActionsProps) {
  const { user: me } = useAuth()
  if (me?.id === user.id) return <span className="text-[13px] text-muted-foreground">Tài khoản của bạn</span>
  return (
    <div className="flex justify-end gap-1.5">
      {user.status === "pending" && (
        <Button size="sm" className="h-8 px-3 font-semibold" disabled={pending} onClick={() => onActivate(`Đã duyệt ${user.company?.name ?? user.email}`)}>
          <ShieldCheck data-icon="inline-start" />
          Duyệt
        </Button>
      )}
      {user.status === "locked" ? (
        <Button size="sm" variant="outline" className="h-8 px-3" disabled={pending} onClick={() => onActivate(`Đã mở khóa ${user.email}`)}>
          <Unlock data-icon="inline-start" />
          Mở khóa
        </Button>
      ) : (
        <Button size="sm" variant="ghost" className="h-8 px-3 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={onLock}>
          <Lock data-icon="inline-start" />
          Khóa
        </Button>
      )}
    </div>
  )
}

export function AdminUsersPage() {
  const [params, setParams] = useSearchParams()
  const role = params.get(PARAM.role) ?? ALL
  const status = params.get(PARAM.status) ?? ALL
  const q = params.get(PARAM.q) ?? ""
  const page = Number(params.get(PARAM.page)) || 1
  const [locking, setLocking] = useState<AdminUser | null>(null)
  // Giữ mutation ở cấp trang: duyệt xong, dòng biến khỏi danh sách Chờ duyệt nhưng thông báo vẫn phải hiện
  const setStatus = useSetUserStatus()

  function activate(user: AdminUser, message: string) {
    setStatus.mutate({ id: user.id, status: "active" }, { onSuccess: () => toast.success(message), onError: (err) => toast.error(err.message) })
  }


  const { data, error, isLoading } = useAdminUsers({
    page,
    size: PAGE_SIZE,
    role: role === ALL ? undefined : (role as Role),
    status: status === ALL ? undefined : (status as UserStatus),
    q: q || undefined,
  })

  function update(next: Partial<Record<keyof typeof PARAM, string>>) {
    const p = new URLSearchParams(params)
    for (const [key, value] of Object.entries(next)) {
      const name = PARAM[key as keyof typeof PARAM]
      if (!value || value === ALL || (key === "page" && value === "1")) p.delete(name)
      else p.set(name, value)
    }
    if (!("page" in next)) p.delete(PARAM.page)
    setParams(p, { replace: true })
  }

  const items = data?.items ?? []

  return (
    <>
      <AdminPageHeader title="Tài khoản" description="Duyệt nhà tuyển dụng mới đăng ký, khóa hoặc mở khóa tài khoản vi phạm." />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchBox value={q} label="Tìm theo tên hoặc email" onSearch={(keyword) => update({ q: keyword })} />
        <SelectField value={role} onChange={(v) => update({ role: v })} options={ROLE_OPTIONS} aria-label="Lọc theo vai trò" compact className="min-w-40" />
        <SelectField value={status} onChange={(v) => update({ status: v })} options={STATUS_OPTIONS} aria-label="Lọc theo trạng thái" compact className="min-w-40" />
        {data && <span className="text-[13px] text-muted-foreground tabular-nums sm:ml-auto">{data.total} tài khoản</span>}
      </div>

      {error ? (
        <ErrorState error={error} />
      ) : isLoading ? (
        <Skeleton className="h-96 rounded-lg" />
      ) : items.length === 0 ? (
        <EmptyState title="Không có tài khoản phù hợp" description="Thử bỏ bớt bộ lọc hoặc tìm bằng từ khóa khác." />
      ) : (
        <div className="grid gap-6">
          <Card className="gap-0 py-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="h-11 pl-5 text-xs text-muted-foreground">Người dùng</TableHead>
                  <TableHead className="h-11 text-xs text-muted-foreground">Vai trò</TableHead>
                  <TableHead className="h-11 text-xs text-muted-foreground">Trạng thái</TableHead>
                  <TableHead className="h-11 text-right text-xs text-muted-foreground">Ngày tạo</TableHead>
                  <TableHead className="h-11 text-right text-xs text-muted-foreground">Đăng nhập gần nhất</TableHead>
                  <TableHead className="h-11 pr-5 text-right text-xs text-muted-foreground">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((user) => {
                  const state = USER_STATUS[user.status]
                  return (
                    <TableRow key={user.id}>
                      <TableCell className="py-3 pl-5 whitespace-normal">
                        <p className="font-semibold">{user.full_name}</p>
                        <p className="text-[13px] text-muted-foreground">{user.email}</p>
                        {user.company && <p className="text-[13px] text-muted-foreground">{user.company.name}</p>}
                      </TableCell>
                      <TableCell>{ROLE_LABELS[user.role]}</TableCell>
                      <TableCell className="max-w-56 whitespace-normal">
                        <Badge variant={state.variant}>{state.label}</Badge>
                        {user.status === "locked" && user.locked_reason && <p className="mt-1 text-[13px] text-muted-foreground">{user.locked_reason}</p>}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{formatDate(user.created_at)}</TableCell>
                      <TableCell className="text-right text-muted-foreground tabular-nums">{user.last_login_at ? timeAgo(user.last_login_at) : "Chưa đăng nhập"}</TableCell>
                      <TableCell className="pr-5 text-right">
                        <UserActions user={user} pending={setStatus.isPending} onActivate={(message) => activate(user, message)} onLock={() => setLocking(user)} />
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </Card>
          {data && <Pager page={page} size={PAGE_SIZE} total={data.total} onChange={(p) => update({ page: String(p) })} />}
        </div>
      )}

      <LockDialog key={locking?.id ?? "none"} user={locking} onOpenChange={(open) => !open && setLocking(null)} />
    </>
  )
}
