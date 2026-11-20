import { useQuery } from "@tanstack/react-query"

import { api } from "@/lib/api"
import type { Company } from "@/types/api"

export const useCompany = (id: number) =>
  useQuery({
    queryKey: ["company", id],
    queryFn: () => api.get<Company>(`/companies/${id}`),
    enabled: Number.isFinite(id),
    retry: false,
  })
