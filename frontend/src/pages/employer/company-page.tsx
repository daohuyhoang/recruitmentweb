import { CircleCheck, ExternalLink } from "lucide-react"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { ButtonLink } from "@/components/common/button-link"
import { FormError, FormField } from "@/components/common/form-field"
import { SelectField } from "@/components/common/select-field"
import { ErrorState } from "@/components/common/states"
import { PageBanner } from "@/components/layout/page-banner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { useCities } from "@/features/catalog/queries"
import { CompanyLogo } from "@/features/companies/components/company-logo"
import { PendingNotice } from "@/features/employer/components/pending-notice"
import { useMyCompany, useUpdateCompany } from "@/features/employer/queries"
import { COMPANY_SIZE_LABELS } from "@/lib/labels"
import type { Company, CompanySize } from "@/types/api"

const UNSET = "_"
const SIZE_OPTIONS = [{ value: UNSET, label: "Chưa chọn" }, ...Object.entries(COMPANY_SIZE_LABELS).map(([value, label]) => ({ value, label }))]
const orNull = (v: string) => v.trim() || null

function CompanyForm({ company }: { company: Company }) {
  const update = useUpdateCompany()
  const { data: cities = [] } = useCities()
  const [form, setForm] = useState({
    name: company.name,
    tax_code: company.tax_code ?? "",
    website: company.website ?? "",
    email: company.email ?? "",
    phone: company.phone ?? "",
    address: company.address ?? "",
    city_id: company.city_id ? String(company.city_id) : UNSET,
    company_size: company.company_size ?? UNSET,
    logo_url: company.logo_url ?? "",
    description: company.description ?? "",
  })
  const [error, setError] = useState<string | null>(null)
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }))
  const cityOptions = [{ value: UNSET, label: "Chưa chọn" }, ...cities.map((c) => ({ value: String(c.id), label: c.name }))]

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (form.name.trim().length < 2) {
      setError("Tên công ty cần ít nhất 2 ký tự")
      return
    }
    if (form.website && !/^https?:\/\//i.test(form.website.trim())) {
      setError("Website cần bắt đầu bằng http:// hoặc https://")
      return
    }
    setError(null)
    update.mutate(
      {
        name: form.name.trim(),
        tax_code: orNull(form.tax_code),
        website: orNull(form.website),
        email: orNull(form.email),
        phone: orNull(form.phone),
        address: orNull(form.address),
        city_id: form.city_id === UNSET ? null : Number(form.city_id),
        company_size: form.company_size === UNSET ? null : (form.company_size as CompanySize),
        logo_url: orNull(form.logo_url),
        description: orNull(form.description),
      },
      { onSuccess: () => toast.success("Đã lưu hồ sơ công ty"), onError: (err) => setError(err.message) },
    )
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Card className="p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="grid gap-4">
          <h2 className="text-lg font-bold">Thông tin công ty</h2>
          <FormError message={error} />
          <FormField id="company-name" label="Tên công ty">
            <Input id="company-name" className="h-11" maxLength={255} value={form.name} onChange={(e) => set("name", e.target.value)} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="company-tax" label="Mã số thuế">
              <Input id="company-tax" className="h-11 tabular-nums" maxLength={20} value={form.tax_code} onChange={(e) => set("tax_code", e.target.value)} />
            </FormField>
            <FormField id="company-size" label="Quy mô">
              <SelectField id="company-size" value={form.company_size} onChange={(v) => set("company_size", v)} options={SIZE_OPTIONS} />
            </FormField>
            <FormField id="company-email" label="Email liên hệ">
              <Input id="company-email" type="email" className="h-11" value={form.email} onChange={(e) => set("email", e.target.value)} />
            </FormField>
            <FormField id="company-phone" label="Số điện thoại">
              <Input id="company-phone" type="tel" className="h-11 tabular-nums" maxLength={20} value={form.phone} onChange={(e) => set("phone", e.target.value)} />
            </FormField>
            <FormField id="company-city" label="Tỉnh/thành">
              <SelectField id="company-city" value={form.city_id} onChange={(v) => set("city_id", v)} options={cityOptions} />
            </FormField>
            <FormField id="company-address" label="Địa chỉ">
              <Input id="company-address" className="h-11" maxLength={255} value={form.address} onChange={(e) => set("address", e.target.value)} />
            </FormField>
            <FormField id="company-website" label="Website">
              <Input id="company-website" type="url" className="h-11" placeholder="https://" value={form.website} onChange={(e) => set("website", e.target.value)} />
            </FormField>
            <FormField id="company-logo" label="Đường dẫn ảnh logo" hint="Ảnh vuông, nền trong suốt hoặc trắng.">
              <Input id="company-logo" type="url" className="h-11" placeholder="https://" value={form.logo_url} onChange={(e) => set("logo_url", e.target.value)} />
            </FormField>
          </div>
          <FormField id="company-description" label="Giới thiệu công ty" hint="Lĩnh vực hoạt động, sản phẩm, văn hóa làm việc. Hiển thị trên trang công ty.">
            <Textarea id="company-description" rows={6} value={form.description} onChange={(e) => set("description", e.target.value)} />
          </FormField>
          <Button type="submit" disabled={update.isPending} className="h-11 font-bold uppercase sm:justify-self-start sm:px-8">
            {update.isPending ? "Đang lưu…" : "Lưu hồ sơ công ty"}
          </Button>
        </form>
      </Card>

      <aside className="grid gap-5 lg:sticky lg:top-22">
        <Card className="gap-0 p-5">
          <p className="text-[13px] font-semibold text-muted-foreground">Ứng viên sẽ thấy</p>
          <div className="mt-3 flex items-center gap-3">
            <CompanyLogo name={form.name || company.name} url={orNull(form.logo_url)} />
            <div className="min-w-0">
              <p className="font-heading text-lg leading-snug font-bold">{form.name || company.name}</p>
              {company.is_verified ? (
                <Badge variant="success" className="mt-1">
                  <CircleCheck /> Đã xác thực
                </Badge>
              ) : (
                <Badge variant="warning" className="mt-1">
                  Chưa xác thực
                </Badge>
              )}
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Công ty được xác thực khi quản trị viên duyệt tài khoản nhà tuyển dụng.
          </p>
          <ButtonLink to={`/cong-ty/${company.id}`} variant="outline" className="mt-4 h-10">
            <ExternalLink data-icon="inline-start" />
            Xem trang công ty
          </ButtonLink>
        </Card>
      </aside>
    </div>
  )
}

export function CompanyProfilePage() {
  const { data: company, error, isLoading } = useMyCompany()
  return (
    <main>
      <PageBanner
        title="Hồ sơ công ty"
        breadcrumb={[{ to: "/", label: "Trang chủ" }, { to: "/nha-tuyen-dung", label: "Nhà tuyển dụng" }, { label: "Hồ sơ công ty" }]}
        description="Thông tin này hiển thị trên trang công ty và trên mọi tin tuyển dụng của bạn."
      />
      <div className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        <PendingNotice />
        {error ? <ErrorState error={error} /> : isLoading || !company ? <Skeleton className="h-[32rem] rounded-lg" /> : <CompanyForm company={company} />}
      </div>
    </main>
  )
}
