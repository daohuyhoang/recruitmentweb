import type {
  ApplicationStatus,
  CompanySize,
  CvSectionState,
  EducationLevel,
  EmploymentType,
  Gender,
  IssueSeverity,
  JobStatus,
  Role,
  SkillType,
  UserStatus,
  WorkMode,
} from "@/types/api"

export const GENDER_LABELS: Record<Gender, string> = { male: "Nam", female: "Nữ", other: "Khác" }

export const ISSUE_SEVERITY: Record<IssueSeverity, { label: string; variant: "danger" | "warning" | "secondary" }> = {
  high: { label: "Cần sửa ngay", variant: "danger" },
  medium: { label: "Nên sửa", variant: "warning" },
  low: { label: "Có thể cải thiện", variant: "secondary" },
}

export const CV_SECTION_LABELS: Record<string, string> = {
  personal: "Thông tin cá nhân",
  objective: "Mục tiêu nghề nghiệp",
  experiences: "Kinh nghiệm làm việc",
  educations: "Học vấn",
  skills: "Kỹ năng",
  strengths: "Điểm mạnh",
}

export const CV_SECTION_STATE: Record<CvSectionState, { label: string; variant: "success" | "warning" | "danger" }> = {
  ok: { label: "Đạt", variant: "success" },
  warning: { label: "Cần xem lại", variant: "warning" },
  missing: { label: "Còn thiếu", variant: "danger" },
}

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  full_time: "Toàn thời gian",
  part_time: "Bán thời gian",
  internship: "Thực tập",
  contract: "Hợp đồng",
}

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  onsite: "Tại văn phòng",
  remote: "Từ xa",
  hybrid: "Linh hoạt",
}

export const EDUCATION_LABELS: Record<EducationLevel, string> = {
  none: "Không yêu cầu",
  high_school: "Trung học phổ thông",
  college: "Cao đẳng",
  university: "Đại học",
  master: "Thạc sĩ",
  doctor: "Tiến sĩ",
}

export const APPLICATION_STATUS: Record<
  ApplicationStatus,
  { label: string; variant: "secondary" | "info" | "warning" | "success" | "danger" }
> = {
  submitted: { label: "Đã nộp", variant: "secondary" },
  viewed: { label: "Đã xem", variant: "info" },
  interview: { label: "Phỏng vấn", variant: "warning" },
  accepted: { label: "Đạt", variant: "success" },
  rejected: { label: "Từ chối", variant: "danger" },
  withdrawn: { label: "Đã rút", variant: "secondary" },
}

export const CRITERIA_LABELS: Record<string, string> = {
  experience: "Kinh nghiệm",
  education: "Học vấn",
  location: "Địa điểm",
  salary: "Mức lương",
}

export const ROLE_LABELS: Record<Role, string> = { candidate: "Ứng viên", employer: "Nhà tuyển dụng", admin: "Quản trị viên" }

export const USER_STATUS: Record<UserStatus, { label: string; variant: "success" | "warning" | "danger" }> = {
  active: { label: "Đang hoạt động", variant: "success" },
  pending: { label: "Chờ duyệt", variant: "warning" },
  locked: { label: "Đã khóa", variant: "danger" },
}

export const JOB_STATUS: Record<JobStatus, { label: string; variant: "secondary" | "info" | "warning" | "success" | "danger" }> = {
  draft: { label: "Bản nháp", variant: "secondary" },
  pending: { label: "Chờ duyệt", variant: "warning" },
  approved: { label: "Đang hiển thị", variant: "success" },
  rejected: { label: "Bị từ chối", variant: "danger" },
  closed: { label: "Đã đóng", variant: "secondary" },
}

export const COMPANY_SIZE_LABELS: Record<CompanySize, string> = {
  "1-10": "1–10 nhân viên",
  "11-50": "11–50 nhân viên",
  "51-200": "51–200 nhân viên",
  "201-500": "201–500 nhân viên",
  "500+": "Trên 500 nhân viên",
}

export const SKILL_TYPE_LABELS: Record<SkillType, string> = {
  hard: "Chuyên môn",
  soft: "Kỹ năng mềm",
  language: "Ngoại ngữ",
  tool: "Công cụ",
}
