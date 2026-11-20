import { CircleCheck, Globe, Mail, MapPin, Phone, Users } from "lucide-react"
import { useState, type ReactNode } from "react"
import { useParams } from "react-router-dom"

import { ButtonLink } from "@/components/common/button-link"
import { Pager } from "@/components/common/pager"
import { EmptyState, ErrorState } from "@/components/common/states"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { CompanyLogo } from "@/features/companies/components/company-logo"
import { useCompany } from "@/features/companies/queries"
import { JobCard } from "@/features/jobs/components/job-card"
import { useJobs } from "@/features/jobs/queries"
import { ApiError } from "@/lib/api"
import { COMPANY_SIZE_LABELS } from "@/lib/labels"

const PAGE_SIZE = 6

function InfoItem({ icon: Icon, label, children }: { icon: typeof Globe; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 border-t py-3 first:border-t-0 first:pt-0">
      <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
      <div className="min-w-0">
        <dt className="text-[13px] text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 font-medium break-words">{children}</dd>
      </div>
    </div>
  )
}

function OpenJobs({ companyId }: { companyId: number }) {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useJobs({ company_id: companyId, page, size: PAGE_SIZE })
  if (isLoading) {
    return (
      <div className="grid gap-5 sm:grid-cols-2">
        <Skeleton className="h-48 rounded-lg" />
        <Skeleton className="h-48 rounded-lg" />
      </div>
    )
  }
  if (!data || data.items.length === 0) {
    return <EmptyState title="Công ty chưa có tin đang tuyển" description="Hãy quay lại sau hoặc xem các việc làm khác." />
  }
  return (
    <div className="grid gap-6">
      <div className="grid gap-5 sm:grid-cols-2">
        {data.items.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>
      <Pager page={page} size={PAGE_SIZE} total={data.total} onChange={setPage} />
    </div>
  )
}

export function CompanyPage() {
  const { id } = useParams()
  const companyId = Number(id)
  const { data: company, error, isLoading } = useCompany(companyId)

  if (isLoading) {
    return (
      <main>
        <div className="h-52 bg-hero" />
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-8">
          <Skeleton className="h-96 rounded-lg" />
          <Skeleton className="h-72 rounded-lg" />
        </div>
      </main>
    )
  }
  if (error || !company) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        {error instanceof ApiError && error.status === 404 ? (
          <EmptyState
            title="Không tìm thấy công ty"
            description="Đường dẫn có thể không đúng hoặc công ty đã ngừng hoạt động trên KhớpViệc."
            action={
              <ButtonLink to="/viec-lam" className="h-11 px-5 font-bold uppercase">
                Xem việc làm
              </ButtonLink>
            }
          />
        ) : (
          <ErrorState error={error} />
        )}
      </main>
    )
  }

  const facts = [company.city?.name, company.company_size && COMPANY_SIZE_LABELS[company.company_size]].filter(Boolean).join(" · ")

  return (
    <main>
      {/* Banner riêng vì cần logo; giữ đúng nền, họa tiết và cỡ chữ của PageBanner */}
      <section className="bg-hero bg-dots text-hero-foreground">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-5 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <CompanyLogo name={company.name} url={company.logo_url} className="size-20 border-hero-foreground/20 text-2xl" />
          <div className="min-w-0 flex-1">
            <h1 className="text-[28px] leading-tight font-bold sm:text-[34px]">{company.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 opacity-90">
              {facts && <span>{facts}</span>}
              {company.is_verified && (
                <Badge variant="success">
                  <CircleCheck /> Đã xác thực
                </Badge>
              )}
            </div>
          </div>
          <p className="text-right">
            <span className="block font-heading text-[34px] leading-none font-bold text-brand tabular-nums">{company.open_jobs}</span>
            <span className="text-sm opacity-85">việc đang tuyển</span>
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl items-start gap-6 px-4 pt-8 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-8">
        <div className="grid gap-8">
          <Card className="gap-0 p-6 sm:p-8">
            <h2 className="text-xl font-bold">Giới thiệu công ty</h2>
            <p className="mt-4 leading-relaxed whitespace-pre-line">
              {company.description || "Công ty chưa cập nhật phần giới thiệu."}
            </p>
          </Card>
          <section>
            <h2 className="mb-4 text-xl font-bold">Việc đang tuyển</h2>
            <OpenJobs companyId={company.id} />
          </section>
        </div>

        <aside className="lg:sticky lg:top-22">
          <Card className="gap-0 p-5">
            <h2 className="mb-4 font-heading text-lg font-bold">Thông tin liên hệ</h2>
            <dl className="text-sm">
              {company.address && (
                <InfoItem icon={MapPin} label="Địa chỉ">
                  {company.city && !company.address.includes(company.city.name) ? `${company.address}, ${company.city.name}` : company.address}
                </InfoItem>
              )}
              {company.company_size && (
                <InfoItem icon={Users} label="Quy mô">
                  {COMPANY_SIZE_LABELS[company.company_size]}
                </InfoItem>
              )}
              {company.website && (
                <InfoItem icon={Globe} label="Website">
                  <a href={company.website} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                    {company.website.replace(/^https?:\/\//, "")}
                  </a>
                </InfoItem>
              )}
              {company.email && (
                <InfoItem icon={Mail} label="Email">
                  <a href={`mailto:${company.email}`} className="hover:text-primary">
                    {company.email}
                  </a>
                </InfoItem>
              )}
              {company.phone && (
                <InfoItem icon={Phone} label="Điện thoại">
                  <span className="tabular-nums">{company.phone}</span>
                </InfoItem>
              )}
            </dl>
          </Card>
        </aside>
      </div>
    </main>
  )
}
