import { Clock } from "lucide-react"

import { useAuth } from "@/features/auth/auth-context"

/** Nhà tuyển dụng mới đăng ký phải chờ admin duyệt mới đăng tin được */
export function PendingNotice() {
  const { user } = useAuth()
  if (user?.status !== "pending") return null
  return (
    <div role="status" className="mb-6 flex gap-3 rounded-lg border border-warning/30 bg-warning-soft p-4 text-sm text-warning">
      <Clock className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-semibold">Tài khoản đang chờ quản trị viên duyệt</p>
        <p className="mt-0.5 leading-relaxed">
          Trong lúc chờ, bạn có thể hoàn thiện hồ sơ công ty. Chức năng đăng tin sẽ mở ngay khi tài khoản được duyệt, bạn sẽ nhận
          được thông báo.
        </p>
      </div>
    </div>
  )
}
