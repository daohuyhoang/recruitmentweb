import { ArrowLeft, Printer } from "lucide-react"
import { useEffect } from "react"
import { useParams } from "react-router-dom"

import { ButtonLink } from "@/components/common/button-link"
import { EmptyState, ErrorState } from "@/components/common/states"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { CvSheet } from "@/features/cv/components/cv-sheet"
import { useCv } from "@/features/cv/queries"

/** Xuất CV bằng hộp thoại in của trình duyệt (chọn đích Lưu thành PDF). Luôn hiển thị giao diện sáng để in đúng màu. */
export function CvExportPage() {
  const { id } = useParams()
  const cvId = Number(id)
  const { data: cv, error, isLoading } = useCv(cvId)

  useEffect(() => {
    const root = document.documentElement
    const wasDark = root.classList.contains("dark")
    root.classList.remove("dark")
    return () => {
      root.classList.toggle("dark", wasDark)
    }
  }, [])

  // Trình duyệt lấy tiêu đề trang làm tên file PDF mặc định
  const fileTitle = cv?.title
  useEffect(() => {
    if (!fileTitle) return
    const previous = document.title
    document.title = fileTitle
    return () => {
      document.title = previous
    }
  }, [fileTitle])

  return (
    <div className="min-h-svh bg-muted px-4 py-6 print:bg-background print:p-0">
      <div className="mx-auto mb-4 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 print:hidden">
        <ButtonLink to={`/cv/${cvId}`} variant="outline" className="h-11 px-4">
          <ArrowLeft data-icon="inline-start" />
          Quay lại sửa CV
        </ButtonLink>
        <Button onClick={() => window.print()} disabled={!cv?.content} className="h-11 px-6 font-bold uppercase">
          <Printer data-icon="inline-start" />
          Lưu thành PDF
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="mx-auto h-[297mm] max-w-[210mm] rounded-lg" />
      ) : error ? (
        <div className="mx-auto max-w-[210mm]">
          <ErrorState error={error} />
        </div>
      ) : cv?.content ? (
        <CvSheet content={cv.content} />
      ) : (
        <div className="mx-auto max-w-[210mm]">
          <EmptyState title="CV chưa có nội dung" description="Hãy quay lại, điền CV trên form và lưu trước khi xuất PDF." />
        </div>
      )}
    </div>
  )
}
