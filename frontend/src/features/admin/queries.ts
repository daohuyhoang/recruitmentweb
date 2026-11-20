import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { api } from "@/lib/api"
import type {
  AdminCategory,
  AdminSkill,
  AdminStats,
  AdminUser,
  AppSettings,
  CategoryInput,
  JobDetail,
  JobStatus,
  Message,
  Page,
  Role,
  SkillInput,
  UserStatus,
} from "@/types/api"

export const useAdminStats = () => useQuery({ queryKey: ["admin", "stats"], queryFn: () => api.get<AdminStats>("/admin/stats") })

export type UserFilters = { page: number; size: number; role?: Role; status?: UserStatus; q?: string }

export const useAdminUsers = (filters: UserFilters) =>
  useQuery({
    queryKey: ["admin", "users", filters],
    queryFn: () => api.get<Page<AdminUser>>("/admin/users", filters),
    placeholderData: keepPreviousData,
  })

export function useSetUserStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status, reason }: { id: number; status: UserStatus; reason?: string }) =>
      api.put<AdminUser>(`/admin/users/${id}/status`, { status, reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] })
    },
  })
}

// Chuỗi rỗng = mọi trạng thái. Backend mặc định chỉ trả tin chờ duyệt nên luôn gửi tham số này
export type AdminJobFilters = { page: number; size: number; status: JobStatus | ""; q?: string }

export const useAdminJobs = (filters: AdminJobFilters) =>
  useQuery({
    queryKey: ["admin", "jobs", filters],
    queryFn: () => api.get<Page<JobDetail>>("/admin/jobs", { ...filters, status: filters.status || "all" }),
    placeholderData: keepPreviousData,
  })

export function useReviewJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, action, reason }: { id: number; action: "approve" | "reject"; reason?: string }) =>
      api.post<JobDetail>(`/admin/jobs/${id}/review`, { action, reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] })
      queryClient.invalidateQueries({ queryKey: ["jobs"] })
    },
  })
}

export const useAdminCategories = () =>
  useQuery({ queryKey: ["admin", "categories"], queryFn: () => api.get<AdminCategory[]>("/admin/categories") })

export function useSaveCategory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id?: number; data: CategoryInput }) =>
      id ? api.put<AdminCategory>(`/admin/categories/${id}`, data) : api.post<AdminCategory>("/admin/categories", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] })
      queryClient.invalidateQueries({ queryKey: ["categories"] })
    },
  })
}

export function useDeleteCategory() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete<Message>(`/admin/categories/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] })
      queryClient.invalidateQueries({ queryKey: ["categories"] })
    },
  })
}

export type SkillFilters = { page: number; size: number; q?: string }

export const useAdminSkills = (filters: SkillFilters) =>
  useQuery({
    queryKey: ["admin", "skills", filters],
    queryFn: () => api.get<Page<AdminSkill>>("/admin/skills", filters),
    placeholderData: keepPreviousData,
  })

export function useSaveSkill() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id?: number; data: SkillInput }) =>
      id ? api.put<AdminSkill>(`/admin/skills/${id}`, data) : api.post<AdminSkill>("/admin/skills", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "skills"] })
      queryClient.invalidateQueries({ queryKey: ["skill-options"] })
    },
  })
}

export function useDeleteSkill() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete<Message>(`/admin/skills/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "skills"] })
      queryClient.invalidateQueries({ queryKey: ["skill-options"] })
    },
  })
}

export const useAppSettings = () => useQuery({ queryKey: ["admin", "settings"], queryFn: () => api.get<AppSettings>("/admin/settings") })

export function useSaveSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: Partial<Pick<AppSettings, "match_weights" | "skill_weights" | "top_k" | "cv_rules">>) =>
      api.put<AppSettings>("/admin/settings", data),
    onSuccess: (settings) => {
      queryClient.setQueryData(["admin", "settings"], settings)
      // Trọng số mới làm điểm so khớp đã hiển thị không còn đúng
      queryClient.invalidateQueries({ queryKey: ["match-weights"] })
      queryClient.invalidateQueries({ queryKey: ["top-matches"] })
      queryClient.invalidateQueries({ queryKey: ["job-match"] })
    },
  })
}
