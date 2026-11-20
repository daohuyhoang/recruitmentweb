import { useState, type FormEvent, type ReactNode } from "react"
import { toast } from "sonner"

import { FormError, FormField } from "@/components/common/form-field"
import { ErrorState } from "@/components/common/states"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { AdminPageHeader } from "@/features/admin/components/admin-layout"
import { useAppSettings, useSaveSettings } from "@/features/admin/queries"
import { cn } from "@/lib/utils"
import type { AppSettings, MatchWeights } from "@/types/api"

const WEIGHT_ROWS: { key: keyof MatchWeights; label: string; method: string }[] = [
  { key: "coverage", label: "Kỹ năng khớp", method: "Thuật toán 1 · Coverage có trọng số" },
  { key: "tfidf", label: "Từ khóa", method: "Thuật toán 2 · TF-IDF + cosine" },
  { key: "semantic", label: "Ngữ nghĩa", method: "Thuật toán 3 · Sentence-BERT + cosine" },
  { key: "criteria", label: "Tiêu chí khác", method: "Kinh nghiệm, học vấn, địa điểm" },
]

// Hiển thị theo phần trăm cho dễ nhập, lưu về dạng 0–1
const toPct = (v: number) => String(Math.round(v * 1000) / 10)

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <Card className="gap-0 p-5 sm:p-6">
      <h2 className="font-heading text-lg font-bold">{title}</h2>
      <p className="mt-1 text-[13px] text-muted-foreground">{description}</p>
      <div className="mt-5 grid gap-4">{children}</div>
    </Card>
  )
}

function SettingsForm({ settings }: { settings: AppSettings }) {
  const save = useSaveSettings()
  const [weights, setWeights] = useState<Record<keyof MatchWeights, string>>({
    coverage: toPct(settings.match_weights.coverage),
    tfidf: toPct(settings.match_weights.tfidf),
    semantic: toPct(settings.match_weights.semantic),
    criteria: toPct(settings.match_weights.criteria),
  })
  const [required, setRequired] = useState(String(settings.skill_weights.required))
  const [preferred, setPreferred] = useState(String(settings.skill_weights.preferred))
  const [topK, setTopK] = useState(String(settings.top_k))
  const [minWords, setMinWords] = useState(String(settings.cv_rules.min_experience_words))
  const [cliches, setCliches] = useState(settings.cv_rules.cliches.join("\n"))
  const [error, setError] = useState<string | null>(null)

  const total = WEIGHT_ROWS.reduce((sum, row) => sum + (Number(weights[row.key]) || 0), 0)
  const totalOk = Math.abs(total - 100) < 0.05

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!totalOk) {
      setError(`Tổng trọng số đang là ${total.toLocaleString("vi-VN")}%, cần đúng 100%`)
      return
    }
    if (WEIGHT_ROWS.some((row) => Number(weights[row.key]) < 0)) {
      setError("Trọng số không được âm")
      return
    }
    if (Number(required) <= 0 || Number(preferred) <= 0) {
      setError("Trọng số kỹ năng phải lớn hơn 0")
      return
    }
    const k = Number(topK)
    if (!Number.isInteger(k) || k < 1 || k > 50) {
      setError("Số việc gợi ý phải là số nguyên từ 1 đến 50")
      return
    }
    setError(null)
    save.mutate(
      {
        match_weights: {
          coverage: Number(weights.coverage) / 100,
          tfidf: Number(weights.tfidf) / 100,
          semantic: Number(weights.semantic) / 100,
          criteria: Number(weights.criteria) / 100,
        },
        skill_weights: { required: Number(required), preferred: Number(preferred) },
        top_k: k,
        cv_rules: {
          ...settings.cv_rules,
          min_experience_words: Number(minWords) || 0,
          cliches: cliches.split("\n").map((c) => c.trim()).filter(Boolean),
        },
      },
      { onSuccess: () => toast.success("Đã lưu cấu hình. Điểm so khớp mới được tính theo trọng số này."), onError: (err) => setError(err.message) },
    )
  }

  return (
    <form onSubmit={handleSubmit} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="grid gap-6">
        <FormError message={error} />
        <Section
          title="Trọng số điểm tổng hợp"
          description="Điểm phù hợp = tổng (trọng số × điểm thành phần). Tổng 4 trọng số phải bằng 100%. Khi chưa có điểm ngữ nghĩa, trọng số được chia lại cho 3 thành phần còn lại."
        >
          {WEIGHT_ROWS.map((row) => {
            const value = Number(weights[row.key]) || 0
            return (
              <div key={row.key} className="grid grid-cols-[minmax(0,1fr)_7rem] items-center gap-x-4 gap-y-2">
                <label htmlFor={`weight-${row.key}`} className="text-sm">
                  <span className="font-semibold">{row.label}</span>
                  <span className="block text-[13px] text-muted-foreground">{row.method}</span>
                </label>
                <div className="relative">
                  <Input
                    id={`weight-${row.key}`}
                    type="number"
                    min={0}
                    max={100}
                    step={5}
                    className="h-11 pr-8 text-right tabular-nums"
                    value={weights[row.key]}
                    onChange={(e) => setWeights((w) => ({ ...w, [row.key]: e.target.value }))}
                  />
                  <span aria-hidden="true" className="absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground">
                    %
                  </span>
                </div>
                <Progress value={Math.min(100, value)} aria-label={`Trọng số ${row.label}`} className="col-span-2" />
              </div>
            )
          })}
          <p className={cn("flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-semibold", totalOk ? "bg-success-soft text-success" : "bg-warning-soft text-warning")}>
            <span>{totalOk ? "Tổng trọng số hợp lệ" : "Tổng trọng số chưa bằng 100%"}</span>
            <span className="tabular-nums">{total.toLocaleString("vi-VN", { maximumFractionDigits: 1 })}%</span>
          </p>
        </Section>

        <Section title="Quy tắc đánh giá CV" description="Dùng khi kiểm tra CV và đưa ra gợi ý sửa cho ứng viên.">
          <FormField id="cv-min-words" label="Số từ tối thiểu cho mỗi mô tả kinh nghiệm" hint="Mô tả ngắn hơn sẽ bị nhắc viết cụ thể hơn.">
            <Input id="cv-min-words" type="number" min={0} className="h-11 max-w-40 tabular-nums" value={minWords} onChange={(e) => setMinWords(e.target.value)} />
          </FormField>
          <FormField id="cv-cliches" label="Cụm từ sáo rỗng cần tránh" hint="Mỗi dòng một cụm. CV dùng các cụm này sẽ được gợi ý thay bằng kết quả cụ thể.">
            <Textarea id="cv-cliches" rows={6} value={cliches} onChange={(e) => setCliches(e.target.value)} />
          </FormField>
        </Section>
      </div>

      <div className="grid gap-6 lg:sticky lg:top-22">
        <Section title="Thuật toán 1: trọng số kỹ năng" description="Kỹ năng bắt buộc thường được tính nặng hơn kỹ năng ưu tiên.">
          <div className="grid grid-cols-2 gap-4">
            <FormField id="skill-required" label="Bắt buộc">
              <Input id="skill-required" type="number" min={0.5} step={0.5} className="h-11 tabular-nums" value={required} onChange={(e) => setRequired(e.target.value)} />
            </FormField>
            <FormField id="skill-preferred" label="Ưu tiên">
              <Input id="skill-preferred" type="number" min={0.5} step={0.5} className="h-11 tabular-nums" value={preferred} onChange={(e) => setPreferred(e.target.value)} />
            </FormField>
          </div>
        </Section>
        <Section title="Gợi ý việc làm" description="Số việc phù hợp nhất hiển thị cho ứng viên.">
          <FormField id="top-k" label="Số việc gợi ý (Top K)">
            <Input id="top-k" type="number" min={1} max={50} className="h-11 max-w-32 tabular-nums" value={topK} onChange={(e) => setTopK(e.target.value)} />
          </FormField>
          <div className="text-sm">
            <p className="text-[13px] text-muted-foreground">Model ngữ nghĩa (thuật toán 3)</p>
            <p className="mt-0.5 font-mono text-[13px] break-all">{settings.embedding_model}</p>
          </div>
        </Section>
        <Button type="submit" className="h-12 font-bold uppercase" disabled={save.isPending}>
          {save.isPending ? "Đang lưu…" : "Lưu cấu hình"}
        </Button>
      </div>
    </form>
  )
}

export function AdminSettingsPage() {
  const { data, error, isLoading } = useAppSettings()
  return (
    <>
      <AdminPageHeader
        title="Cấu hình so khớp"
        description="Tinh chỉnh trọng số của 3 thuật toán so khớp CV với tin tuyển dụng. Thay đổi áp dụng cho lần tính điểm tiếp theo."
      />
      {error ? <ErrorState error={error} /> : isLoading || !data ? <Skeleton className="h-[30rem] rounded-lg" /> : <SettingsForm settings={data} />}
    </>
  )
}
