import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query"

import { useAuth } from "@/features/auth/auth-context"
import { api } from "@/lib/api"
import type {
  ApplicationStatus,
  Company,
  CompanyInput,
  CvDetail,
  EmployerApplication,
  EmployerStats,
  JobDetail,
  JobInput,
  JobStatus,
  MatchWeights,
  Message,
  Page,
} from "@/types/api"

// Tin hoặc hồ sơ đổi thì số liệu tổng quan và danh sách việc làm công khai cũng đổi
function invalidateEmployer(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: ["employer"] })
  queryClient.invalidateQueries({ queryKey: ["jobs"] })
}

export const useEmployerStats = () => useQuery({ queryKey: ["employer", "stats"], queryFn: () => api.get<EmployerStats>("/employer/stats") })

export const useMyCompany = () => useQuery({ queryKey: ["employer", "company"], queryFn: () => api.get<Company>("/employer/company") })

export function useUpdateCompany() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CompanyInput) => api.put<Company>("/employer/company", data),
    onSuccess: (company) => {
      queryClient.setQueryData(["employer", "company"], company)
      queryClient.invalidateQueries({ queryKey: ["me"] })
      queryClient.invalidateQueries({ queryKey: ["company", company.id] })
    },
  })
}

export type EmployerJobFilters = { page: number; size: number; status?: JobStatus }

export const useEmployerJobs = (filters: EmployerJobFilters) =>
  useQuery({
    queryKey: ["employer", "jobs", filters],
    queryFn: () => api.get<Page<JobDetail>>("/employer/jobs", filters),
    placeholderData: keepPreviousData,
  })

export const useEmployerJob = (id: number) =>
  useQuery({
    queryKey: ["employer", "job", id],
    queryFn: () => api.get<JobDetail>(`/employer/jobs/${id}`),
    enabled: Number.isFinite(id),
    retry: false,
  })

export function useSaveJob(id?: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: JobInput) => (id ? api.put<JobDetail>(`/employer/jobs/${id}`, data) : api.post<JobDetail>("/employer/jobs", data)),
    onSuccess: (job) => {
      invalidateEmployer(queryClient)
      queryClient.setQueryData(["employer", "job", job.id], job)
      queryClient.invalidateQueries({ queryKey: ["job", job.id] })
    },
  })
}

export type JobAction = { id: number; action: "close" | "reopen" | "delete"; deadline?: string }

export function useJobAction() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, action, deadline }: JobAction): Promise<unknown> =>
      action === "delete"
        ? api.delete<Message>(`/employer/jobs/${id}`)
        : api.post<JobDetail>(`/employer/jobs/${id}/${action}`, undefined, { deadline }),
    onSuccess: (_, { id }) => {
      invalidateEmployer(queryClient)
      queryClient.invalidateQueries({ queryKey: ["job", id] })
    },
  })
}

export function useRescoreJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.post<Message>(`/employer/jobs/${id}/rescore`),
    onSuccess: () => invalidateEmployer(queryClient),
  })
}

export type ApplicantFilters = {
  page: number
  size: number
  job_id?: number
  status?: ApplicationStatus
  min_score?: number
  sort: "score" | "newest"
}

export const useApplicants = (filters: ApplicantFilters) =>
  useQuery({
    queryKey: ["employer", "applications", filters],
    queryFn: () => api.get<Page<EmployerApplication>>("/employer/applications", filters),
    placeholderData: keepPreviousData,
  })

/** Mở hồ sơ lần đầu thì backend tự chuyển sang Đã xem và báo cho ứng viên, nên phải làm mới danh sách */
export function useApplicant(id: number | null) {
  const queryClient = useQueryClient()
  return useQuery({
    queryKey: ["employer", "application", id],
    queryFn: async () => {
      const app = await api.get<EmployerApplication>(`/employer/applications/${id}`)
      if (app.history.at(-1)?.to_status === "viewed") {
        queryClient.invalidateQueries({ queryKey: ["employer", "applications"] })
        queryClient.invalidateQueries({ queryKey: ["employer", "stats"] })
      }
      return app
    },
    enabled: id !== null,
  })
}

export const useApplicantCv = (id: number, enabled: boolean) =>
  useQuery({
    queryKey: ["employer", "application-cv", id],
    queryFn: () => api.get<CvDetail>(`/employer/applications/${id}/cv`),
    enabled,
  })

export type StatusUpdate = { status: "viewed" | "interview" | "accepted" | "rejected"; note?: string; interview_at?: string }

export function useUpdateApplicantStatus(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: StatusUpdate) => api.put<EmployerApplication>(`/employer/applications/${id}/status`, data),
    onSuccess: (app) => {
      invalidateEmployer(queryClient)
      queryClient.setQueryData(["employer", "application", id], app)
    },
  })
}

export function useUpdateApplicantNote(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (note: string | null) => api.put<EmployerApplication>(`/employer/applications/${id}/note`, { employer_note: note }),
    onSuccess: (app) => {
      queryClient.setQueryData(["employer", "application", id], app)
      queryClient.invalidateQueries({ queryKey: ["employer", "applications"] })
    },
  })
}

export const useMatchWeights = () =>
  useQuery({ queryKey: ["match-weights"], queryFn: () => api.get<MatchWeights>("/match-weights"), staleTime: 5 * 60_000 })

/** Chỉ tài khoản đã được duyệt mới đăng, sửa, mở lại tin */
export const useCanPost = () => useAuth().user?.status === "active"
