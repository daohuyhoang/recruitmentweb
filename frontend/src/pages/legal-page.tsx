import { PageBanner } from "@/components/layout/page-banner"
import { Card } from "@/components/ui/card"

type LegalSection = { title: string; items: string[] }

const TERMS: LegalSection[] = [
  {
    title: "1. Phạm vi áp dụng",
    items: [
      "Điều khoản này áp dụng cho mọi người dùng KhớpViệc: ứng viên, nhà tuyển dụng và quản trị viên.",
      "Khi đăng ký tài khoản, bạn đồng ý với điều khoản này và chính sách bảo mật đi kèm.",
    ],
  },
  {
    title: "2. Tài khoản",
    items: [
      "Mỗi người dùng chịu trách nhiệm giữ bí mật mật khẩu và mọi hoạt động trên tài khoản của mình.",
      "Tài khoản nhà tuyển dụng phải được quản trị viên duyệt trước khi đăng tin. Thông tin công ty phải đúng với giấy phép kinh doanh.",
      "Quản trị viên có quyền khóa tài khoản vi phạm và ghi rõ lý do khóa.",
    ],
  },
  {
    title: "3. Tin tuyển dụng",
    items: [
      "Tin tuyển dụng phải mô tả đúng vị trí, mức lương, địa điểm và yêu cầu thật của công ty.",
      "Không đăng tin thu phí ứng viên, tin đa cấp, tin có nội dung phân biệt giới tính, tuổi, vùng miền.",
      "Mọi tin được quản trị viên kiểm duyệt trước khi hiển thị. Tin bị từ chối sẽ kèm lý do để nhà tuyển dụng sửa.",
    ],
  },
  {
    title: "4. Hồ sơ và CV",
    items: [
      "Ứng viên chịu trách nhiệm về tính trung thực của thông tin trong CV.",
      "Điểm phù hợp và gợi ý sửa CV do hệ thống tính tự động, chỉ mang tính tham khảo, không phải cam kết tuyển dụng.",
      "Nhà tuyển dụng chỉ được dùng hồ sơ ứng viên cho mục đích tuyển dụng vị trí ứng viên đã nộp.",
    ],
  },
  {
    title: "5. Thay đổi điều khoản",
    items: ["KhớpViệc có thể cập nhật điều khoản. Thay đổi quan trọng sẽ được thông báo trên website trước khi áp dụng."],
  },
]

const PRIVACY: LegalSection[] = [
  {
    title: "1. Dữ liệu được thu thập",
    items: [
      "Thông tin tài khoản: họ tên, email, số điện thoại, mật khẩu (lưu dưới dạng mã hóa bcrypt, không ai đọc được).",
      "Hồ sơ ứng viên: CV tải lên hoặc tạo trên website, kỹ năng, kinh nghiệm, học vấn, mong muốn về lương và địa điểm.",
      "Thông tin công ty của nhà tuyển dụng: tên, mã số thuế, địa chỉ, thông tin liên hệ.",
    ],
  },
  {
    title: "2. Mục đích sử dụng",
    items: [
      "So khớp CV với tin tuyển dụng để gợi ý việc phù hợp cho ứng viên và xếp hạng ứng viên cho nhà tuyển dụng.",
      "Đánh giá CV và gợi ý cách sửa theo từng vị trí.",
      "Gửi thông báo về trạng thái hồ sơ, lịch phỏng vấn và kết quả duyệt tin.",
    ],
  },
  {
    title: "3. Ai được xem dữ liệu của bạn",
    items: [
      "Nhà tuyển dụng chỉ xem được CV và thông tin liên hệ của ứng viên đã nộp hồ sơ vào tin của họ.",
      "Ghi chú nội bộ của nhà tuyển dụng về hồ sơ không hiển thị với ứng viên.",
      "Quản trị viên xem được thông tin tài khoản để duyệt và xử lý vi phạm.",
      "KhớpViệc không bán hay chia sẻ dữ liệu cá nhân cho bên thứ ba.",
    ],
  },
  {
    title: "4. Quyền của bạn",
    items: [
      "Xem và sửa thông tin cá nhân, hồ sơ tìm việc trong trang Tài khoản.",
      "Xóa CV, rút hồ sơ đã nộp khi nhà tuyển dụng chưa ra quyết định.",
      "Tắt tùy chọn cho phép nhà tuyển dụng tìm thấy hồ sơ.",
    ],
  },
  {
    title: "5. Lưu trữ và bảo mật",
    items: [
      "File CV được lưu trên máy chủ của KhớpViệc, chỉ tải được khi đã đăng nhập đúng tài khoản có quyền.",
      "Phiên đăng nhập dùng mã JWT có thời hạn. Đăng xuất trên máy dùng chung sau khi sử dụng.",
    ],
  },
]

const PAGES = {
  terms: {
    title: "Điều khoản sử dụng",
    description: "Quy định khi sử dụng KhớpViệc để tìm việc và tuyển dụng.",
    sections: TERMS,
  },
  privacy: {
    title: "Chính sách bảo mật",
    description: "Dữ liệu nào được thu thập, dùng vào việc gì và ai được xem.",
    sections: PRIVACY,
  },
}

export function LegalPage({ kind }: { kind: keyof typeof PAGES }) {
  const page = PAGES[kind]
  return (
    <main>
      <PageBanner title={page.title} breadcrumb={[{ to: "/", label: "Trang chủ" }, { label: page.title }]} description={page.description} />
      <div className="mx-auto max-w-3xl px-4 pt-8 pb-16 sm:px-6">
        <Card className="gap-0 py-0">
          {page.sections.map((section) => (
            <section key={section.title} className="border-t p-6 first:border-t-0 sm:p-8">
              <h2 className="text-xl font-bold">{section.title}</h2>
              <ul className="mt-4 grid gap-2.5">
                {section.items.map((item) => (
                  <li key={item} className="flex gap-3 leading-relaxed">
                    <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </Card>
        <p className="mt-4 text-[13px] text-muted-foreground">Cập nhật lần cuối: 18/11/2026. Website là sản phẩm đồ án tốt nghiệp.</p>
      </div>
    </main>
  )
}
