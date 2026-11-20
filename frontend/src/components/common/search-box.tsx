import { Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type SearchBoxProps = { value: string; label: string; onSearch: (keyword: string) => void; className?: string }

/** Ô tìm kiếm cho thanh lọc phía trên danh sách: nhấn Enter mới tìm. Giá trị trên URL đổi thì ô nhập tự cập nhật theo. */
export function SearchBox({ value, label, onSearch, className }: SearchBoxProps) {
  return (
    <form
      key={value}
      role="search"
      className={cn("relative w-full sm:w-72", className)}
      onSubmit={(event) => {
        event.preventDefault()
        onSearch(String(new FormData(event.currentTarget).get("q") ?? "").trim())
      }}
    >
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <Input name="q" type="search" aria-label={label} placeholder={label} defaultValue={value} className="h-9 bg-card pl-9" />
    </form>
  )
}
