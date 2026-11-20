import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { api } from "@/lib/api"
import type { Message, Notification } from "@/types/api"

// Hỏi thông báo mới mỗi phút khi trang đang mở
const POLL_MS = 60_000

export const useUnreadCount = (enabled: boolean) =>
  useQuery({
    queryKey: ["notifications", "unread"],
    queryFn: async () => (await api.get<{ count: number }>("/notifications/unread-count")).count,
    enabled,
    refetchInterval: POLL_MS,
  })

export const useNotifications = (enabled: boolean) =>
  useQuery({
    queryKey: ["notifications", "list"],
    queryFn: () => api.get<Notification[]>("/notifications", { limit: 20 }),
    enabled,
  })

export function useMarkRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number | "all") => api.post<Message>(id === "all" ? "/notifications/read-all" : `/notifications/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  })
}
