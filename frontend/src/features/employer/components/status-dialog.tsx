import { useState, type FormEvent } from "react"

import { FormError, FormField } from "@/components/common/form-field"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { todayInput } from "@/lib/format"
import type { StatusUpdate } from "../queries"

type Target = StatusUpdate["status"]

const COPY: Record<Target, { title: string; description: string; confirm: string; noteLabel: string; notePlaceholder: string }> = {
  viewed: { title: "", description: "", confirm: "", noteLabel: "", notePlaceholder: "" },
  interview: {
    title: "Mời phỏng vấn",
    description: "Ứng viên nhận được thông báo kèm thời gian và lời nhắn của bạn.",
    confirm: "Gửi lời mời phỏng vấn",
    noteLabel: "Lời nhắn cho ứng viên",
    notePlaceholder: "Ví dụ: Phỏng vấn tại tầng 5, mang theo laptop để làm bài nhỏ",
  },
  accepted: {
    title: "Nhận ứng viên",
    description: "Hồ sơ chuyển sang trạng thái Đạt và ứng viên được thông báo. Không đổi lại được.",
    confirm: "Xác nhận nhận ứng viên",
    noteLabel: "Lời nhắn cho ứng viên",
    notePlaceholder: "Ví dụ: Bộ phận nhân sự sẽ gửi thư mời nhận việc trong tuần này",
  },
  rejected: {
    title: "Từ chối hồ sơ",
    description: "Ứng viên được thông báo hồ sơ chưa phù hợp. Không đổi lại được.",
    confirm: "Từ chối hồ sơ",
    noteLabel: "Lý do (gửi kèm thông báo, không bắt buộc)",
    notePlaceholder: "Ví dụ: Vị trí cần kinh nghiệm React Native, CV chưa thể hiện",
  },
}

type StatusDialogProps = {
  target: Target | null
  candidateName: string
  pending: boolean
  error: string | null
  onOpenChange: (open: boolean) => void
  onConfirm: (data: StatusUpdate) => void
}

export function StatusDialog({ target, candidateName, pending, error, onOpenChange, onConfirm }: StatusDialogProps) {
  const [when, setWhen] = useState("")
  const [note, setNote] = useState("")
  const [localError, setLocalError] = useState<string | null>(null)
  const copy = target ? COPY[target] : null

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!target) return
    if (target === "interview" && !when) {
      setLocalError("Chọn ngày giờ phỏng vấn")
      return
    }
    setLocalError(null)
    onConfirm({ status: target, note: note.trim() || undefined, interview_at: target === "interview" ? when : undefined })
  }

  return (
    <Dialog open={target !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {copy && (
          <form onSubmit={handleSubmit} className="grid gap-4">
            <DialogHeader>
              <DialogTitle className="font-heading text-xl font-bold">
                {copy.title}: {candidateName}
              </DialogTitle>
              <DialogDescription>{copy.description}</DialogDescription>
            </DialogHeader>
            <FormError message={localError ?? error} />
            {target === "interview" && (
              <FormField id="interview-at" label="Thời gian phỏng vấn">
                <Input
                  id="interview-at"
                  type="datetime-local"
                  className="h-11 tabular-nums"
                  min={`${todayInput()}T00:00`}
                  value={when}
                  onChange={(e) => setWhen(e.target.value)}
                />
              </FormField>
            )}
            <FormField id="status-note" label={copy.noteLabel}>
              <Textarea id="status-note" rows={3} maxLength={500} placeholder={copy.notePlaceholder} value={note} onChange={(e) => setNote(e.target.value)} />
            </FormField>
            <DialogFooter>
              <Button type="button" variant="outline" className="h-11" onClick={() => onOpenChange(false)}>
                Quay lại
              </Button>
              <Button
                type="submit"
                variant={target === "rejected" ? "destructive" : "default"}
                className="h-11 px-5 font-bold"
                disabled={pending}
              >
                {pending ? "Đang lưu…" : copy.confirm}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
