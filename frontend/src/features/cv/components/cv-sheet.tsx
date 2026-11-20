import type { ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { formatPeriod } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { CvContent } from "@/types/api"

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 break-inside-avoid-page">
      <h2 className="border-b pb-1 text-[13px] font-bold tracking-wide text-primary uppercase">{title}</h2>
      <div className="mt-3 grid gap-3 text-sm leading-relaxed">{children}</div>
    </section>
  )
}

function Entry({ title, subtitle, period, text }: { title: string; subtitle?: string; period?: string; text?: string }) {
  return (
    <div className="break-inside-avoid">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p className="font-semibold">{title}</p>
        {period && <p className="text-[13px] text-muted-foreground tabular-nums">{period}</p>}
      </div>
      {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
      {text && <p className="mt-1 whitespace-pre-line">{text}</p>}
    </div>
  )
}

/** CV trình bày như trang A4: dùng cho trang xuất PDF và khi nhà tuyển dụng xem CV */
export function CvSheet({ content, className }: { content: CvContent; className?: string }) {
  const { personal } = content
  const contact = [personal.email, personal.phone, personal.address].filter(Boolean).join(" · ")
  return (
    <article className={cn("mx-auto w-full max-w-[210mm] rounded-lg border bg-card p-6 sm:p-[14mm] print:max-w-none print:rounded-none print:border-0 print:p-0", className)}>
      <header>
        <h1 className="text-[28px] leading-tight font-bold">{personal.full_name}</h1>
        {personal.headline && <p className="mt-1 text-base font-semibold text-primary">{personal.headline}</p>}
        {contact && <p className="mt-2 text-[13px] text-muted-foreground">{contact}</p>}
      </header>

      {content.objective && (
        <Block title="Mục tiêu nghề nghiệp">
          <p className="whitespace-pre-line">{content.objective}</p>
        </Block>
      )}
      {content.experiences.length > 0 && (
        <Block title="Kinh nghiệm làm việc">
          {content.experiences.map((item, index) => (
            <Entry key={index} title={item.position} subtitle={item.company} period={formatPeriod(item.start, item.end)} text={item.description} />
          ))}
        </Block>
      )}
      {content.projects.length > 0 && (
        <Block title="Dự án">
          {content.projects.map((item, index) => (
            <Entry key={index} title={item.name} subtitle={item.role} period={formatPeriod(item.start, item.end)} text={[item.description, item.link].filter(Boolean).join("\n")} />
          ))}
        </Block>
      )}
      {content.educations.length > 0 && (
        <Block title="Học vấn">
          {content.educations.map((item, index) => (
            <Entry
              key={index}
              title={item.school}
              subtitle={[item.major, item.degree, item.gpa && `Điểm trung bình ${item.gpa}`].filter(Boolean).join(" · ")}
              period={formatPeriod(item.start, item.end)}
            />
          ))}
        </Block>
      )}
      {content.skills.length > 0 && (
        <Block title="Kỹ năng">
          <div className="flex flex-wrap gap-1.5">
            {content.skills.map((skill) => (
              <Badge key={skill} variant="outline" className="h-6 rounded-sm px-2 text-[13px] font-normal">
                {skill}
              </Badge>
            ))}
          </div>
        </Block>
      )}
      {content.certificates.length > 0 && (
        <Block title="Chứng chỉ">
          {content.certificates.map((item, index) => (
            <Entry key={index} title={item.name} subtitle={item.issuer} period={item.year ? String(item.year) : undefined} />
          ))}
        </Block>
      )}
      {content.strengths && (
        <Block title="Điểm mạnh">
          <p className="whitespace-pre-line">{content.strengths}</p>
        </Block>
      )}
    </article>
  )
}
