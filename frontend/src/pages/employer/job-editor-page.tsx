import { ExternalLink, Users } from "lucide-react"
import { useState, type FormEvent, type ReactNode } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { toast } from "sonner"

import { ButtonLink } from "@/components/common/button-link"
import { FormError, FormField } from "@/components/common/form-field"
import { SelectField } from "@/components/common/select-field"
import { EmptyState, ErrorState } from "@/components/common/states"
import { PageBanner } from "@/components/layout/page-banner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { useCategories, useCities } from "@/features/catalog/queries"
import { JobSkillsEditor } from "@/features/employer/components/job-skills-editor"
import { PendingNotice } from "@/features/employer/components/pending-notice"
import { useCanPost, useEmployerJob, useSaveJob } from "@/features/employer/queries"
import { ApiError } from "@/lib/api"
import { formatDate, formatNumber, todayInput } from "@/lib/format"
import { EDUCATION_LABELS, EMPLOYMENT_TYPE_LABELS, JOB_STATUS, WORK_MODE_LABELS } from "@/lib/labels"
import type { EducationLevel, EmploymentType, JobDetail, JobInput, JobSkill, WorkMode } from "@/types/api"

const toOptions = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }))
const EMPLOYMENT_OPTIONS = toOptions(EMPLOYMENT_TYPE_LABELS)
const WORK_MODE_OPTIONS = toOptions(WORK_MODE_LABELS)
const EDUCATION_OPTIONS = toOptions(EDUCATION_LABELS)
const UNSET = "_"

type FormState = {
  title: string
  category_id: string
  city_id: string
  address: string
  employment_type: EmploymentType
  work_mode: WorkMode
  experience_min_years: string
  experience_max_years: string
  education_level: EducationLevel
  salary_min: string
  salary_max: string
  vacancies: string
  deadline: string
  description: string
  requirements: string
  benefits: string
  skills: JobSkill[]
}

function initialState(job?: JobDetail): FormState {
  const num = (v: string | number | null | undefined) => (v === null || v === undefined ? "" : String(Number(v)))
  return {
    title: job?.title ?? "",
    category_id: job ? String(job.category.id) : UNSET,
    city_id: job ? String(job.city.id) : UNSET,
    address: job?.address ?? "",
    employment_type: job?.employment_type ?? "full_time",
    work_mode: job?.work_mode ?? "onsite",
    experience_min_years: job ? num(job.experience_min_years) : "0",
    experience_max_years: num(job?.experience_max_years),
    education_level: job?.education_level ?? "none",
    salary_min: num(job?.salary_min),
    salary_max: num(job?.salary_max),
    vacancies: job ? String(job.vacancies) : "1",
    deadline: job?.deadline ?? todayInput(30),
    description: job?.description ?? "",
    requirements: job?.requirements ?? "",
    benefits: job?.benefits ?? "",
    skills: job?.skills ?? [],
  }
}

function validate(form: FormState, submit: boolean): string | null {
  if (form.title.trim().length < 5) return "Tiêu đề cần ít nhất 5 ký tự"
  if (form.category_id === UNSET) return "Chọn ngành nghề cho tin"
  if (form.city_id === UNSET) return "Chọn tỉnh/thành nơi làm việc"
  if (form.description.trim().length < 30) return "Mô tả công việc cần ít nhất 30 ký tự"
  if (form.requirements.trim().length < 20) return "Yêu cầu ứng viên cần ít nhất 20 ký tự"
  if (form.skills.length === 0) return "Thêm ít nhất một kỹ năng để hệ thống so khớp được với CV"
  const salaryMin = form.salary_min === "" ? null : Number(form.salary_min)
  const salaryMax = form.salary_max === "" ? null : Number(form.salary_max)
  if (salaryMin !== null && salaryMax !== null && salaryMax < salaryMin) return "Lương tối đa phải lớn hơn hoặc bằng lương tối thiểu"
  if (form.experience_max_years !== "" && Number(form.experience_max_years) < Number(form.experience_min_years || 0)) {
    return "Số năm kinh nghiệm tối đa phải lớn hơn hoặc bằng tối thiểu"
  }
  if (!form.deadline) return "Chọn hạn nộp hồ sơ"
  if (submit && form.deadline < todayInput()) return "Hạn nộp phải từ hôm nay trở đi"
  return null
}

function toInput(form: FormState, submit: boolean): JobInput {
  const numOrNull = (v: string) => (v === "" ? null : Number(v))
  return {
    title: form.title.trim(),
    category_id: Number(form.category_id),
    city_id: Number(form.city_id),
    address: form.address.trim() || null,
    employment_type: form.employment_type,
    work_mode: form.work_mode,
    experience_min_years: Number(form.experience_min_years || 0),
    experience_max_years: numOrNull(form.experience_max_years),
    education_level: form.education_level,
    salary_min: numOrNull(form.salary_min),
    salary_max: numOrNull(form.salary_max),
    vacancies: Number(form.vacancies || 1),
    deadline: form.deadline,
    description: form.description.trim(),
    requirements: form.requirements.trim(),
    benefits: form.benefits.trim() || null,
    skills: form.skills.map((s) => ({ skill_id: s.skill_id, name: s.name, required: s.required })),
    submit,
  }
}

function FormCard({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <Card className="gap-0 p-5 sm:p-6">
      <h2 className="text-lg font-bold">{title}</h2>
      {description && <p className="mt-1 text-[13px] text-muted-foreground">{description}</p>}
      <div className="mt-5 grid gap-4">{children}</div>
    </Card>
  )
}

function JobEditor({ job }: { job?: JobDetail }) {
  const navigate = useNavigate()
  const canPost = useCanPost()
  const save = useSaveJob(job?.id)
  const { data: categories = [] } = useCategories()
  const { data: cities = [] } = useCities()
  const [form, setForm] = useState<FormState>(() => initialState(job))
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState<boolean | null>(null)

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }))
  const isClosed = job?.status === "closed"
  const locked = isClosed || !canPost
  // Tin mới, nháp, bị từ chối: có thể lưu nháp. Tin đang hiển thị hoặc chờ duyệt: lưu là gửi duyệt lại
  const canDraft = !job || job.status === "draft" || job.status === "rejected"
  const primaryLabel = !job || canDraft ? "Gửi duyệt" : job.status === "approved" ? "Lưu và gửi duyệt lại" : "Lưu thay đổi"

  const categoryOptions = [
    { value: UNSET, label: "Chọn ngành nghề" },
    ...categories.flatMap((parent) => parent.children.map((child) => ({ value: String(child.id), label: `${parent.name} / ${child.name}` }))),
  ]
  if (job && !categoryOptions.some((o) => o.value === String(job.category.id))) {
    categoryOptions.push({ value: String(job.category.id), label: job.category.name })
  }
  const cityOptions = [{ value: UNSET, label: "Chọn tỉnh/thành" }, ...cities.map((c) => ({ value: String(c.id), label: c.name }))]

  function handleSave(submit: boolean) {
    const message = validate(form, submit)
    if (message) {
      setError(message)
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }
    setError(null)
    setSubmitting(submit)
    save.mutate(toInput(form, submit), {
      onSuccess: (saved) => {
        toast.success(submit ? "Đã gửi tin cho quản trị viên duyệt" : "Đã lưu bản nháp")
        if (!job) navigate(`/nha-tuyen-dung/tin/${saved.id}`, { replace: true })
      },
      onError: (err) => {
        setError(err.message)
        window.scrollTo({ top: 0, behavior: "smooth" })
      },
      onSettled: () => setSubmitting(null),
    })
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    handleSave(true)
  }

  const status = job ? JOB_STATUS[job.status] : null

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
      <PendingNotice />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <form id="job-form" onSubmit={handleSubmit} className="grid gap-6">
          <FormError message={error} />
          <fieldset disabled={locked} className="grid gap-6 disabled:opacity-70">
            <FormCard title="Thông tin chung">
              <FormField id="job-title" label="Tiêu đề tin">
                <Input id="job-title" className="h-11" maxLength={255} placeholder="Ví dụ: Frontend Developer (ReactJS)" value={form.title} onChange={(e) => set("title", e.target.value)} />
              </FormField>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id="job-category" label="Ngành nghề">
                  <SelectField id="job-category" value={form.category_id} onChange={(v) => set("category_id", v)} options={categoryOptions} />
                </FormField>
                <FormField id="job-vacancies" label="Số lượng tuyển">
                  <Input id="job-vacancies" type="number" min={1} max={1000} className="h-11 tabular-nums" value={form.vacancies} onChange={(e) => set("vacancies", e.target.value)} />
                </FormField>
                <FormField id="job-city" label="Tỉnh/thành làm việc">
                  <SelectField id="job-city" value={form.city_id} onChange={(v) => set("city_id", v)} options={cityOptions} />
                </FormField>
                <FormField id="job-address" label="Địa chỉ làm việc">
                  <Input id="job-address" className="h-11" maxLength={255} placeholder="Số nhà, đường, quận" value={form.address} onChange={(e) => set("address", e.target.value)} />
                </FormField>
                <FormField id="job-type" label="Loại hình">
                  <SelectField id="job-type" value={form.employment_type} onChange={(v) => set("employment_type", v as EmploymentType)} options={EMPLOYMENT_OPTIONS} />
                </FormField>
                <FormField id="job-mode" label="Hình thức làm việc">
                  <SelectField id="job-mode" value={form.work_mode} onChange={(v) => set("work_mode", v as WorkMode)} options={WORK_MODE_OPTIONS} />
                </FormField>
                <FormField id="job-salary-min" label="Lương từ (triệu/tháng)" hint="Để trống cả hai ô nếu lương thỏa thuận.">
                  <Input id="job-salary-min" type="number" min={0} step={0.5} className="h-11 tabular-nums" value={form.salary_min} onChange={(e) => set("salary_min", e.target.value)} />
                </FormField>
                <FormField id="job-salary-max" label="Đến (triệu/tháng)">
                  <Input id="job-salary-max" type="number" min={0} step={0.5} className="h-11 tabular-nums" value={form.salary_max} onChange={(e) => set("salary_max", e.target.value)} />
                </FormField>
                <FormField id="job-exp-min" label="Kinh nghiệm từ (năm)">
                  <Input id="job-exp-min" type="number" min={0} max={30} step={0.5} className="h-11 tabular-nums" value={form.experience_min_years} onChange={(e) => set("experience_min_years", e.target.value)} />
                </FormField>
                <FormField id="job-exp-max" label="Đến (năm)" hint="Để trống nếu không giới hạn.">
                  <Input id="job-exp-max" type="number" min={0} max={40} step={0.5} className="h-11 tabular-nums" value={form.experience_max_years} onChange={(e) => set("experience_max_years", e.target.value)} />
                </FormField>
                <FormField id="job-education" label="Học vấn tối thiểu">
                  <SelectField id="job-education" value={form.education_level} onChange={(v) => set("education_level", v as EducationLevel)} options={EDUCATION_OPTIONS} />
                </FormField>
                <FormField id="job-deadline" label="Hạn nộp hồ sơ">
                  <Input id="job-deadline" type="date" min={todayInput()} className="h-11 tabular-nums" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} />
                </FormField>
              </div>
            </FormCard>

            <FormCard title="Nội dung tin" description="Mỗi ý viết trên một dòng, trang tin sẽ hiển thị thành danh sách gạch đầu dòng.">
              <FormField id="job-description" label="Mô tả công việc">
                <Textarea id="job-description" rows={7} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder={"- Phát triển giao diện cho hệ thống quản lý bán hàng\n- Phối hợp với backend thống nhất API"} />
              </FormField>
              <FormField id="job-requirements" label="Yêu cầu ứng viên">
                <Textarea id="job-requirements" rows={6} value={form.requirements} onChange={(e) => set("requirements", e.target.value)} placeholder={"- Tối thiểu 1 năm kinh nghiệm ReactJS\n- Đọc hiểu tài liệu tiếng Anh"} />
              </FormField>
              <FormField id="job-benefits" label="Quyền lợi">
                <Textarea id="job-benefits" rows={5} value={form.benefits} onChange={(e) => set("benefits", e.target.value)} placeholder={"- Lương tháng 13\n- Bảo hiểm sức khỏe cho nhân viên"} />
              </FormField>
            </FormCard>

            <FormCard title="Kỹ năng yêu cầu" description="Thuật toán so khớp dùng danh sách này để chấm điểm CV và chỉ ra kỹ năng ứng viên còn thiếu.">
              <JobSkillsEditor id="job-skills" value={form.skills} onChange={(skills) => set("skills", skills)} />
            </FormCard>
          </fieldset>
        </form>

        <aside className="grid gap-5 lg:sticky lg:top-22">
          {job && status && (
            <Card className="gap-0 p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-heading text-lg font-bold">Trạng thái tin</h2>
                <Badge variant={status.variant}>{status.label}</Badge>
              </div>
              {job.status === "rejected" && job.rejection_reason && (
                <p className="mt-3 rounded-md bg-destructive-soft px-3 py-2.5 text-sm text-destructive">
                  <span className="font-semibold">Lý do từ chối:</span> {job.rejection_reason}
                </p>
              )}
              {job.status === "pending" && <p className="mt-3 text-sm text-muted-foreground">Quản trị viên đang xem xét tin. Bạn sẽ nhận thông báo khi có kết quả.</p>}
              {job.status === "approved" && <p className="mt-3 text-sm text-muted-foreground">Tin đang hiển thị với ứng viên. Khi sửa, tin sẽ chờ duyệt lại.</p>}
              {isClosed && <p className="mt-3 text-sm text-muted-foreground">Tin đã đóng. Mở lại tin ở danh sách tin tuyển dụng nếu muốn sửa.</p>}
              <dl className="mt-4 grid grid-cols-3 gap-2 border-t pt-4 text-center">
                <div>
                  <dt className="text-xs text-muted-foreground">Hồ sơ</dt>
                  <dd className="mt-0.5 font-heading text-xl font-bold tabular-nums">{formatNumber(job.application_count ?? 0)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Lượt xem</dt>
                  <dd className="mt-0.5 font-heading text-xl font-bold tabular-nums">{formatNumber(job.view_count)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Hạn nộp</dt>
                  <dd className="mt-1.5 text-sm font-semibold tabular-nums">{formatDate(job.deadline)}</dd>
                </div>
              </dl>
              <div className="mt-4 grid gap-2">
                <ButtonLink to={`/nha-tuyen-dung/tin/${job.id}/ung-vien`} variant="outline" className="h-10">
                  <Users data-icon="inline-start" />
                  Xem ứng viên của tin
                </ButtonLink>
                <ButtonLink to={`/viec-lam/${job.id}`} variant="ghost" className="h-10 text-primary">
                  <ExternalLink data-icon="inline-start" />
                  Xem tin như ứng viên
                </ButtonLink>
              </div>
            </Card>
          )}

          {!locked && (
            <Card className="gap-0 p-5">
              <p className="text-sm leading-relaxed text-muted-foreground">
                {canDraft
                  ? "Tin gửi duyệt sẽ hiển thị với ứng viên sau khi quản trị viên kiểm tra. Lưu nháp nếu chưa muốn gửi."
                  : "Thay đổi được gửi cho quản trị viên kiểm tra lại trước khi hiển thị."}
              </p>
              <div className="mt-4 grid gap-2">
                <Button type="submit" form="job-form" className="h-12 font-bold uppercase" disabled={save.isPending}>
                  {submitting === true ? "Đang gửi…" : primaryLabel}
                </Button>
                {canDraft && (
                  <Button type="button" variant="outline" className="h-11 font-bold" disabled={save.isPending} onClick={() => handleSave(false)}>
                    {submitting === false ? "Đang lưu…" : "Lưu nháp"}
                  </Button>
                )}
              </div>
            </Card>
          )}
        </aside>
      </div>
    </div>
  )
}

export function JobEditorPage() {
  const { id } = useParams()
  const jobId = id ? Number(id) : undefined
  const { data: job, error, isLoading } = useEmployerJob(jobId ?? Number.NaN)

  const crumbs = [
    { to: "/", label: "Trang chủ" },
    { to: "/nha-tuyen-dung", label: "Nhà tuyển dụng" },
    { to: "/nha-tuyen-dung/tin", label: "Tin tuyển dụng" },
    { label: jobId ? "Sửa tin" : "Đăng tin mới" },
  ]

  if (jobId === undefined) {
    return (
      <main>
        <PageBanner title="Đăng tin tuyển dụng" breadcrumb={crumbs} description="Điền thông tin vị trí và kỹ năng yêu cầu. Tin được hiển thị sau khi quản trị viên duyệt." />
        <JobEditor />
      </main>
    )
  }

  return (
    <main>
      <PageBanner
        title={job?.title ?? "Sửa tin tuyển dụng"}
        breadcrumb={crumbs}
        description={job ? `Tạo ngày ${formatDate(job.created_at)} · ${job.category.name} · ${job.city.name}` : undefined}
      />
      {isLoading ? (
        <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-8 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-8">
          <Skeleton className="h-[32rem] rounded-lg" />
          <Skeleton className="h-64 rounded-lg" />
        </div>
      ) : error || !job ? (
        <div className="mx-auto max-w-3xl px-4 pt-8 pb-16">
          {error instanceof ApiError && error.status === 404 ? (
            <EmptyState
              title="Không tìm thấy tin tuyển dụng"
              description="Tin có thể đã bị xóa hoặc thuộc công ty khác."
              action={
                <ButtonLink to="/nha-tuyen-dung/tin" className="h-11 px-5 font-bold uppercase">
                  Về danh sách tin
                </ButtonLink>
              }
            />
          ) : (
            <ErrorState error={error} />
          )}
        </div>
      ) : (
        <JobEditor key={job.id} job={job} />
      )}
    </main>
  )
}
