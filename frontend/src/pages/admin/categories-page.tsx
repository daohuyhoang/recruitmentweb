import { Pencil, Plus, Trash2 } from "lucide-react"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { FormError, FormField } from "@/components/common/form-field"
import { SelectField } from "@/components/common/select-field"
import { ErrorState } from "@/components/common/states"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { AdminPageHeader } from "@/features/admin/components/admin-layout"
import { useAdminCategories, useDeleteCategory, useSaveCategory } from "@/features/admin/queries"
import { formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { AdminCategory } from "@/types/api"

const ROOT = "_"

type Editing = { category?: AdminCategory; parentId: number | null }

function CategoryDialog({ editing, parents, onOpenChange }: { editing: Editing | null; parents: AdminCategory[]; onOpenChange: (open: boolean) => void }) {
  const save = useSaveCategory()
  const current = editing?.category
  const [name, setName] = useState(current?.name ?? "")
  const [parentId, setParentId] = useState(editing?.parentId ? String(editing.parentId) : ROOT)
  const [description, setDescription] = useState(current?.description ?? "")
  const [sortOrder, setSortOrder] = useState(String(current?.sort_order ?? 0))
  const [active, setActive] = useState(current?.is_active ?? true)
  const [error, setError] = useState<string | null>(null)

  // Ngành đang có nhóm con thì không chuyển thành nhóm con được (chỉ có 2 cấp)
  const hasChildren = (current?.children.length ?? 0) > 0
  const parentOptions = [
    { value: ROOT, label: "Không có (đây là ngành nghề cấp 1)" },
    ...parents.filter((p) => p.id !== current?.id).map((p) => ({ value: String(p.id), label: p.name })),
  ]

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (name.trim().length < 2) {
      setError("Tên cần ít nhất 2 ký tự")
      return
    }
    save.mutate(
      {
        id: current?.id,
        data: {
          parent_id: parentId === ROOT ? null : Number(parentId),
          name: name.trim(),
          description: description.trim() || null,
          icon: current?.icon ?? null,
          sort_order: Number(sortOrder) || 0,
          is_active: active,
        },
      },
      {
        onSuccess: () => {
          toast.success(current ? "Đã lưu danh mục" : "Đã thêm danh mục")
          onOpenChange(false)
        },
        onError: (err) => setError(err.message),
      },
    )
  }

  return (
    <Dialog open={editing !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold">{current ? "Sửa danh mục" : "Thêm danh mục"}</DialogTitle>
            <DialogDescription>Ngành nghề cấp 1 chứa các nhóm công việc. Tin tuyển dụng được gắn vào nhóm công việc.</DialogDescription>
          </DialogHeader>
          <FormError message={error} />
          <FormField id="category-name" label="Tên">
            <Input id="category-name" className="h-11" maxLength={150} value={name} onChange={(e) => setName(e.target.value)} />
          </FormField>
          <FormField id="category-parent" label="Thuộc ngành" hint={hasChildren ? "Ngành đang có nhóm con nên phải giữ ở cấp 1." : undefined}>
            {hasChildren ? (
              <Input id="category-parent" className="h-11" value="Ngành nghề cấp 1" disabled />
            ) : (
              <SelectField id="category-parent" value={parentId} onChange={setParentId} options={parentOptions} />
            )}
          </FormField>
          <FormField id="category-description" label="Mô tả ngắn">
            <Textarea id="category-description" rows={2} maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="category-order" label="Thứ tự hiển thị" hint="Số nhỏ đứng trước.">
              <Input id="category-order" type="number" className="h-11 tabular-nums" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
            </FormField>
            <Label className="flex cursor-pointer items-center gap-3 self-center font-normal sm:mt-2">
              <Checkbox checked={active} onCheckedChange={(checked) => setActive(Boolean(checked))} />
              Đang dùng (hiện cho người dùng chọn)
            </Label>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" className="h-11" onClick={() => onOpenChange(false)}>
              Quay lại
            </Button>
            <Button type="submit" className="h-11 px-5 font-bold" disabled={save.isPending}>
              {save.isPending ? "Đang lưu…" : current ? "Lưu danh mục" : "Thêm danh mục"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function RowActions({ category, onEdit, onDelete }: { category: AdminCategory; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex shrink-0 gap-1">
      <Button variant="ghost" size="icon-sm" aria-label={`Sửa ${category.name}`} onClick={onEdit}>
        <Pencil />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label={`Xóa ${category.name}`} className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={onDelete}>
        <Trash2 />
      </Button>
    </div>
  )
}

export function AdminCategoriesPage() {
  const { data: categories, error, isLoading } = useAdminCategories()
  const remove = useDeleteCategory()
  const [editing, setEditing] = useState<Editing | null>(null)
  const [deleting, setDeleting] = useState<AdminCategory | null>(null)

  function confirmDelete() {
    if (!deleting) return
    remove.mutate(deleting.id, {
      onSuccess: () => toast.success(`Đã xóa ${deleting.name}`),
      onError: (err) => toast.error(err.message),
      onSettled: () => setDeleting(null),
    })
  }

  return (
    <>
      <AdminPageHeader
        title="Ngành nghề"
        description="Danh mục 2 cấp dùng cho bộ lọc việc làm và khi nhà tuyển dụng đăng tin. Danh mục đang có tin chỉ ẩn được, không xóa được."
        actions={
          <Button className="h-10 px-4 font-bold" onClick={() => setEditing({ parentId: null })}>
            <Plus data-icon="inline-start" />
            Thêm ngành nghề
          </Button>
        }
      />

      {error ? (
        <ErrorState error={error} />
      ) : isLoading || !categories ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-64 rounded-lg" />
          <Skeleton className="h-64 rounded-lg" />
        </div>
      ) : (
        <div className="grid items-start gap-4 md:grid-cols-2">
          {categories.map((parent) => (
            <Card key={parent.id} className={cn("gap-0 py-0", !parent.is_active && "opacity-70")}>
              <div className="flex items-start gap-3 border-b p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-base font-bold">{parent.name}</h2>
                    {!parent.is_active && <Badge variant="secondary">Đang ẩn</Badge>}
                  </div>
                  <p className="mt-0.5 text-[13px] text-muted-foreground">
                    {parent.children.length} nhóm công việc · {formatNumber(parent.open_jobs)} tin
                  </p>
                </div>
                <RowActions category={parent} onEdit={() => setEditing({ category: parent, parentId: null })} onDelete={() => setDeleting(parent)} />
              </div>
              <ul className="divide-y">
                {parent.children.map((child) => (
                  <li key={child.id} className="flex items-center gap-3 py-2 pr-4 pl-5">
                    <span className={cn("min-w-0 flex-1 truncate text-sm", !child.is_active && "text-muted-foreground line-through")}>{child.name}</span>
                    <span className="text-[13px] text-muted-foreground tabular-nums">{formatNumber(child.open_jobs)} tin</span>
                    <RowActions category={child} onEdit={() => setEditing({ category: child, parentId: parent.id })} onDelete={() => setDeleting(child)} />
                  </li>
                ))}
              </ul>
              <div className="border-t p-2">
                <Button variant="ghost" className="h-9 w-full text-primary" onClick={() => setEditing({ parentId: parent.id })}>
                  <Plus data-icon="inline-start" />
                  Thêm nhóm công việc
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {editing && <CategoryDialog editing={editing} parents={categories ?? []} onOpenChange={(open) => !open && setEditing(null)} />}
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Xóa ${deleting?.name ?? "danh mục"}?`}
        description="Chỉ xóa được danh mục chưa có tin tuyển dụng và không có nhóm con. Danh mục đang dùng hãy ẩn đi."
        confirmLabel="Xóa danh mục"
        pending={remove.isPending}
        onConfirm={confirmDelete}
      />
    </>
  )
}
