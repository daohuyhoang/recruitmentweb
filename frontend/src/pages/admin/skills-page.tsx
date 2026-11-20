import { Pencil, Plus, Trash2 } from "lucide-react"
import { useState, type FormEvent } from "react"
import { useSearchParams } from "react-router-dom"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { FormError, FormField } from "@/components/common/form-field"
import { Pager } from "@/components/common/pager"
import { SearchBox } from "@/components/common/search-box"
import { SelectField } from "@/components/common/select-field"
import { EmptyState, ErrorState } from "@/components/common/states"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { AdminPageHeader } from "@/features/admin/components/admin-layout"
import { useAdminSkills, useDeleteSkill, useSaveSkill } from "@/features/admin/queries"
import { formatNumber } from "@/lib/format"
import { SKILL_TYPE_LABELS } from "@/lib/labels"
import type { AdminSkill, SkillType } from "@/types/api"

const PAGE_SIZE = 20
const TYPE_OPTIONS = Object.entries(SKILL_TYPE_LABELS).map(([value, label]) => ({ value, label }))

function SkillDialog({ skill, open, onOpenChange }: { skill: AdminSkill | null; open: boolean; onOpenChange: (open: boolean) => void }) {
  const save = useSaveSkill()
  const [name, setName] = useState(skill?.name ?? "")
  const [type, setType] = useState<SkillType>(skill?.skill_type ?? "hard")
  const [aliases, setAliases] = useState((skill?.aliases ?? []).join("\n"))
  const [active, setActive] = useState(skill?.is_active ?? true)
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) {
      setError("Nhập tên kỹ năng")
      return
    }
    save.mutate(
      {
        id: skill?.id,
        data: {
          name: name.trim(),
          skill_type: type,
          category_id: skill?.category_id ?? null,
          is_active: active,
          aliases: aliases.split(/[\n,]/).map((a) => a.trim()).filter(Boolean),
        },
      },
      {
        onSuccess: () => {
          toast.success(skill ? "Đã lưu kỹ năng" : "Đã thêm kỹ năng vào từ điển")
          onOpenChange(false)
        },
        onError: (err) => setError(err.message),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold">{skill ? `Sửa kỹ năng ${skill.name}` : "Thêm kỹ năng"}</DialogTitle>
            <DialogDescription>
              Từ đồng nghĩa giúp hệ thống nhận ra cùng một kỹ năng khi CV và tin tuyển dụng viết khác nhau, ví dụ "ReactJS" và "React.js".
            </DialogDescription>
          </DialogHeader>
          <FormError message={error} />
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
            <FormField id="skill-name" label="Tên chuẩn">
              <Input id="skill-name" className="h-11" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
            </FormField>
            <FormField id="skill-type" label="Loại">
              <SelectField id="skill-type" value={type} onChange={(v) => setType(v as SkillType)} options={TYPE_OPTIONS} />
            </FormField>
          </div>
          <FormField id="skill-aliases" label="Từ đồng nghĩa" hint="Mỗi dòng một cách viết. Không phân biệt chữ hoa, chữ thường.">
            <Textarea id="skill-aliases" rows={4} value={aliases} onChange={(e) => setAliases(e.target.value)} placeholder={"react.js\nreact js"} />
          </FormField>
          <Label className="flex cursor-pointer items-center gap-3 font-normal">
            <Checkbox checked={active} onCheckedChange={(checked) => setActive(Boolean(checked))} />
            Đang dùng (hiện trong gợi ý khi nhập kỹ năng)
          </Label>
          <DialogFooter>
            <Button type="button" variant="outline" className="h-11" onClick={() => onOpenChange(false)}>
              Quay lại
            </Button>
            <Button type="submit" className="h-11 px-5 font-bold" disabled={save.isPending}>
              {save.isPending ? "Đang lưu…" : skill ? "Lưu kỹ năng" : "Thêm kỹ năng"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function AdminSkillsPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get("q") ?? ""
  const page = Number(params.get("trang")) || 1
  const [editing, setEditing] = useState<{ skill: AdminSkill | null } | null>(null)
  const [deleting, setDeleting] = useState<AdminSkill | null>(null)
  const remove = useDeleteSkill()
  const { data, error, isLoading } = useAdminSkills({ page, size: PAGE_SIZE, q: q || undefined })


  function update(next: { q?: string; page?: number }) {
    const p = new URLSearchParams(params)
    if (next.q !== undefined) {
      if (next.q) p.set("q", next.q)
      else p.delete("q")
      p.delete("trang")
    }
    if (next.page !== undefined) {
      if (next.page > 1) p.set("trang", String(next.page))
      else p.delete("trang")
    }
    setParams(p, { replace: true })
  }

  function confirmDelete() {
    if (!deleting) return
    remove.mutate(deleting.id, {
      onSuccess: () => toast.success(`Đã xóa ${deleting.name}`),
      onError: (err) => toast.error(err.message),
      onSettled: () => setDeleting(null),
    })
  }

  const items = data?.items ?? []

  return (
    <>
      <AdminPageHeader
        title="Từ điển kỹ năng"
        description="Kỹ năng chuẩn và từ đồng nghĩa dùng để đọc CV và so khớp với tin tuyển dụng (thuật toán Coverage)."
        actions={
          <Button className="h-10 px-4 font-bold" onClick={() => setEditing({ skill: null })}>
            <Plus data-icon="inline-start" />
            Thêm kỹ năng
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchBox value={q} label="Tìm kỹ năng hoặc từ đồng nghĩa" onSearch={(keyword) => update({ q: keyword })} className="sm:w-80" />
        {data && <span className="text-[13px] text-muted-foreground tabular-nums sm:ml-auto">{data.total} kỹ năng</span>}
      </div>

      {error ? (
        <ErrorState error={error} />
      ) : isLoading ? (
        <Skeleton className="h-96 rounded-lg" />
      ) : items.length === 0 ? (
        <EmptyState title="Không tìm thấy kỹ năng" description={q ? `Chưa có kỹ năng hay từ đồng nghĩa nào chứa "${q}". Bấm Thêm kỹ năng để bổ sung.` : "Từ điển đang trống."} />
      ) : (
        <div className="grid gap-6">
          <Card className="gap-0 py-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="h-11 pl-5 text-xs text-muted-foreground">Kỹ năng</TableHead>
                  <TableHead className="h-11 text-xs text-muted-foreground">Loại</TableHead>
                  <TableHead className="h-11 text-xs text-muted-foreground">Từ đồng nghĩa</TableHead>
                  <TableHead className="h-11 text-right text-xs text-muted-foreground">Lượt dùng</TableHead>
                  <TableHead className="h-11 text-right text-xs text-muted-foreground">Trạng thái</TableHead>
                  <TableHead className="h-11 w-24 pr-4">
                    <span className="sr-only">Thao tác</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((skill) => (
                  <TableRow key={skill.id}>
                    <TableCell className="py-3 pl-5 font-semibold">{skill.name}</TableCell>
                    <TableCell className="text-muted-foreground">{SKILL_TYPE_LABELS[skill.skill_type]}</TableCell>
                    <TableCell className="max-w-md whitespace-normal">
                      {skill.aliases.length ? (
                        <div className="flex flex-wrap gap-1">
                          {skill.aliases.map((alias) => (
                            <Badge key={alias} variant="outline" className="h-5 rounded-sm bg-muted px-1.5 font-normal">
                              {alias}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Không có</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{formatNumber(skill.usage_count)}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={skill.is_active ? "success" : "secondary"}>{skill.is_active ? "Đang dùng" : "Đã tắt"}</Badge>
                    </TableCell>
                    <TableCell className="pr-4 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon-sm" aria-label={`Sửa ${skill.name}`} onClick={() => setEditing({ skill })}>
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Xóa ${skill.name}`}
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setDeleting(skill)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          {data && <Pager page={page} size={PAGE_SIZE} total={data.total} onChange={(p) => update({ page: p })} />}
        </div>
      )}

      {editing && <SkillDialog skill={editing.skill} open onOpenChange={(open) => !open && setEditing(null)} />}
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Xóa kỹ năng ${deleting?.name ?? ""}?`}
        description={
          deleting && deleting.usage_count > 0
            ? `Kỹ năng đang được dùng ${deleting.usage_count} lần trong tin tuyển dụng và CV nên sẽ không xóa được. Hãy sửa và tắt kỹ năng thay vì xóa.`
            : "Kỹ năng và các từ đồng nghĩa sẽ bị xóa khỏi từ điển."
        }
        confirmLabel="Xóa kỹ năng"
        pending={remove.isPending}
        onConfirm={confirmDelete}
      />
    </>
  )
}
