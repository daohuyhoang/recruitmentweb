import { Plus, X } from "lucide-react"
import { useDeferredValue, useState, type KeyboardEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useSkillOptions } from "@/features/cv/queries"
import { cn } from "@/lib/utils"
import type { JobSkill, SkillOption } from "@/types/api"

type JobSkillsEditorProps = { id: string; value: JobSkill[]; onChange: (skills: JobSkill[]) => void }

/** Chọn kỹ năng từ từ điển (để thuật toán so khớp nhận ra) và đánh dấu bắt buộc hay ưu tiên */
export function JobSkillsEditor({ id, value, onChange }: JobSkillsEditorProps) {
  const [text, setText] = useState("")
  const query = useDeferredValue(text.trim())
  const { data: options = [], isFetching } = useSkillOptions(query)
  const [hint, setHint] = useState<string | null>(null)

  const chosen = new Set(value.map((s) => s.skill_id))
  const suggestions = query ? options.filter((o) => !chosen.has(o.id)) : []

  function add(option: SkillOption) {
    if (!chosen.has(option.id)) onChange([...value, { skill_id: option.id, name: option.name, required: true }])
    setText("")
    setHint(null)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return
    // Enter ở đây là thêm kỹ năng, không gửi cả form
    event.preventDefault()
    const exact = suggestions.find((o) => o.name.toLowerCase() === text.trim().toLowerCase())
    const pick = exact ?? suggestions[0]
    if (pick) add(pick)
    else if (text.trim() && !isFetching) setHint(`"${text.trim()}" chưa có trong từ điển kỹ năng. Chọn một kỹ năng gần nghĩa trong gợi ý.`)
  }

  const setRequired = (skillId: number, required: boolean) =>
    onChange(value.map((s) => (s.skill_id === skillId ? { ...s, required } : s)))

  return (
    <div className="grid gap-3">
      <Input
        id={id}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setHint(null)
        }}
        onKeyDown={handleKeyDown}
        className="h-11"
        placeholder="Gõ tên kỹ năng, ví dụ ReactJS, Excel, Tiếng Anh"
        autoComplete="off"
      />
      {hint && <p className="text-[13px] text-warning">{hint}</p>}
      {suggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[13px] text-muted-foreground">Gợi ý:</span>
          {suggestions.map((option) => (
            <Button key={option.id} type="button" variant="outline" size="sm" onClick={() => add(option)}>
              <Plus data-icon="inline-start" />
              {option.name}
            </Button>
          ))}
        </div>
      )}
      {value.length > 0 && (
        <ul aria-label="Kỹ năng yêu cầu" className="divide-y rounded-lg border">
          {value.map((skill) => (
            <li key={skill.skill_id} className="flex items-center gap-3 py-2 pr-2 pl-3.5">
              <span className="min-w-0 flex-1 truncate text-sm font-medium">{skill.name}</span>
              <span role="group" aria-label={`Mức yêu cầu của ${skill.name}`} className="inline-flex rounded-md border p-0.5">
                {[
                  { required: true, label: "Bắt buộc" },
                  { required: false, label: "Ưu tiên" },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    aria-pressed={skill.required === opt.required}
                    onClick={() => setRequired(skill.skill_id, opt.required)}
                    className={cn(
                      "rounded-[calc(var(--radius)-2px)] px-2.5 py-1 text-[13px] transition-colors",
                      skill.required === opt.required ? "bg-primary font-semibold text-primary-foreground" : "text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Bỏ kỹ năng ${skill.name}`}
                onClick={() => onChange(value.filter((s) => s.skill_id !== skill.skill_id))}
              >
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-[13px] text-muted-foreground">
        Kỹ năng bắt buộc có trọng số cao hơn kỹ năng ưu tiên khi chấm điểm phù hợp của ứng viên.
      </p>
    </div>
  )
}
