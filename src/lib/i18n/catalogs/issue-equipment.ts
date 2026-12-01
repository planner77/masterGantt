import type { MessageCatalog } from "../index";

export const issueEquipmentMessages = {
  "직접 입력한 Task: {name}": { en: "Task entered manually: {name}", vi: "Công việc nhập thủ công: {name}" },
  "Task 이름을 입력하거나 계층을 탐색하세요.": { en: "Type a task name or browse the hierarchy.", vi: "Nhập tên công việc hoặc duyệt theo cấp." },
  "Task {start}–{end} / 현재 펼친 {total}개": { en: "Tasks {start}–{end} of {total} visible", vi: "Công việc {start}–{end} trong {total} mục đang hiển thị" },
  "{name} Task 펼침/접힘": { en: "Expand or collapse task {name}", vi: "Mở hoặc thu gọn công việc {name}" },
  "직접 입력 사용": { en: "Use typed name", vi: "Dùng tên đã nhập" },
  "검색 취소": { en: "Cancel search", vi: "Hủy tìm kiếm" },
  "선택한 설비 보기": { en: "Review selected equipment", vi: "Xem thiết bị đã chọn" },
  "현재 조회할 수 없는 선택 항목": { en: "Selection unavailable in current results", vi: "Mục đã chọn không có trong dữ liệu hiện tại" },
  "전체와 유형은 추가 설비도 포함합니다.": { en: "All and type selections include future equipment.", vi: "Chọn tất cả hoặc loại bao gồm cả thiết bị được thêm sau này." },
  "설비 유형 및 개별 설비 선택": { en: "Select equipment types and individual equipment", vi: "Chọn loại thiết bị và từng thiết bị" },
  "{name} 설비 펼침/접힘": { en: "Expand/collapse {name} equipment", vi: "Mở/thu gọn thiết bị {name}" },
  "선택 유형 {types}개 · 명시 설비 {explicit}개 · 현재 대상 미확인": {en:"Types: {types} · Explicit equipment: {explicit} · Current equipment: unverified",vi:"Loại: {types} · Thiết bị chọn riêng: {explicit} · Thiết bị hiện tại: chưa xác minh"},
  "설비 다시 조회": { en: "Reload equipment", vi: "Tải lại thiết bị" },
  "관련 설비/설비군": {
    "en": "Related equipment / equipment types",
    "vi": "Thiết bị / loại thiết bị liên quan"
  },
  "설비군은 물류 유형의 설비 유형입니다. 전체와 유형은 앞으로 추가되는 설비도 포함합니다.": {
    "en": "Equipment groups are Equipment Types in the logistics catalog. All equipment and type selections also include future equipment.",
    "vi": "Nhóm thiết bị là loại thiết bị trong danh mục logistics. Chọn tất cả hoặc loại bao gồm cả thiết bị được thêm sau này."
  },
  "설비 선택 정보 조회 중…": {
    "en": "Loading equipment options…",
    "vi": "Đang tải lựa chọn thiết bị…"
  },
  "설비 정보를 확인하지 못했습니다. 최신 프로젝트를 확인하고 다시 조회하거나 미지정을 명시적으로 확인해 주세요.": {
    "en": "Equipment information could not be verified. Check the latest project and reload, or explicitly confirm no equipment.",
    "vi": "Không thể xác minh thông tin thiết bị. Kiểm tra dự án mới nhất và tải lại, hoặc xác nhận rõ không chỉ định thiết bị."
  },
  "미지정으로 진행 확인": {
    "en": "Confirm no equipment",
    "vi": "Xác nhận không chỉ định thiết bị"
  },
  "전체 설비": {
    "en": "All equipment",
    "vi": "Tất cả thiết bị"
  },
  "미지정/초기화": {
    "en": "None / clear",
    "vi": "Không chỉ định / xóa lựa chọn"
  },
  "현재 전체를 개별 선택으로 전환": {
    "en": "Convert current equipment to individual selections",
    "vi": "Chuyển thiết bị hiện tại thành lựa chọn riêng lẻ"
  },
  "전환 시점의 개별 설비를 선택했습니다. 이후 추가 설비는 자동 포함하지 않습니다.": {
    "en": "Individual equipment at the time of conversion is selected. Future equipment is not included automatically.",
    "vi": "Đã chọn riêng từng thiết bị tại thời điểm chuyển đổi. Thiết bị thêm sau sẽ không tự động được chọn."
  },
  "선택 유형 {types}개 · 명시 설비 {explicit}개 · 현재 대상 {resolved}개": {
    "en": "Types: {types} · Explicit equipment: {explicit} · Current equipment: {resolved}",
    "vi": "Loại: {types} · Thiết bị chọn riêng: {explicit} · Thiết bị hiện tại: {resolved}"
  },
  "설비 유형(설비군) 복수 선택": {
    "en": "Select equipment types (groups)",
    "vi": "Chọn nhiều loại thiết bị (nhóm)"
  },
  "유형 내 일부만 선택하려면 유형을 해제한 뒤 개별 설비를 선택하세요.": {
    "en": "To select only some equipment within a type, clear the type and select individual equipment.",
    "vi": "Để chọn một phần thiết bị trong loại, bỏ chọn loại rồi chọn từng thiết bị."
  },
  "개별 설비 복수 선택": {
    "en": "Select individual equipment",
    "vi": "Chọn nhiều thiết bị riêng lẻ"
  },
  "설비 검색": {
    "en": "Search equipment",
    "vi": "Tìm thiết bị"
  },
  "설비 유형 필터": {
    "en": "Filter equipment type",
    "vi": "Lọc loại thiết bị"
  },
  "유형으로 포함": {
    "en": "Included by type",
    "vi": "Được chọn theo loại"
  }
} satisfies MessageCatalog;
