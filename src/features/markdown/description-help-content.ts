export const markdownHelpCopy = {
  ko: { title: "Markdown 문법 도움말", shortcut: "단축키 없음", close: "도움말 닫기", syntax: "원문", result: "표시 결과",
    note: "예시는 본문을 변경하지 않습니다. 이미지·첨부·HTML/JSX·스크립트는 지원하지 않습니다. 링크는 HTTP(S)만 지원합니다. 중첩 목록은 원문에서 들여쓰기하며 Tab은 폼 이동에 사용합니다. 시각적 편집의 체크 목록은 빈 문단에 [ ] 뒤 공백으로 시작합니다. 원문은 - [ ]를 사용합니다. 취소선·표 문법은 원문에서 입력한 뒤 시각적 편집으로 확인하세요.",
    labels: ["제목 1~6", "문단·줄바꿈", "굵게·기울임·취소선", "인용", "글머리표 목록", "번호 목록", "체크 목록", "중첩 목록", "인라인 코드", "코드 블록", "표", "링크", "구분선"] },
  en: { title: "Markdown syntax help", shortcut: "No keyboard shortcut", close: "Close help", syntax: "Source", result: "Rendered example",
    note: "Examples do not change your draft. Images, attachments, HTML/JSX and scripts are unsupported. Links support HTTP(S) only. Indent nested lists in Source; Tab navigates the form. In Visual, start a checklist with [ ] and a space in an empty paragraph; Source uses - [ ]. Enter strikethrough and table syntax in Source, then switch to Visual.",
    labels: ["Headings 1–6", "Paragraphs and line breaks", "Bold, italic and strikethrough", "Quote", "Bulleted list", "Numbered list", "Checklist", "Nested list", "Inline code", "Code block", "Table", "Link", "Thematic break"] },
  vi: { title: "Trợ giúp cú pháp Markdown", shortcut: "Không có phím tắt", close: "Đóng trợ giúp", syntax: "Mã nguồn", result: "Kết quả hiển thị",
    note: "Ví dụ không thay đổi bản nháp. Không hỗ trợ ảnh, tệp đính kèm, HTML/JSX hoặc tập lệnh. Liên kết chỉ hỗ trợ HTTP(S). Thụt lề danh sách lồng trong mã nguồn; Tab di chuyển trong biểu mẫu. Ở chế độ trực quan, bắt đầu danh sách kiểm tra bằng [ ] và dấu cách trong đoạn trống; mã nguồn dùng - [ ]. Nhập cú pháp gạch ngang và bảng trong mã nguồn rồi chuyển sang trực quan.",
    labels: ["Tiêu đề 1–6", "Đoạn văn và xuống dòng", "Đậm, nghiêng và gạch ngang", "Trích dẫn", "Danh sách dấu đầu dòng", "Danh sách đánh số", "Danh sách kiểm tra", "Danh sách lồng", "Mã nội dòng", "Khối mã", "Bảng", "Liên kết", "Đường phân cách"] },
};
export const markdownHelpExamples = [
  "# H1\n\n## H2\n\n### H3\n\n#### H4\n\n##### H5\n\n###### H6", "Paragraph one.\n\nLine one  \nLine two.",
  "**Bold** / *Italic* / ~~Removed~~", "> Quote", "- Item A\n- Item B", "1. First\n2. Second",
  "- [ ] Pending\n- [x] Done", "- Parent\n  - Child", "`value`", "```text\nvalue\n```",
  "| A | B |\n| --- | --- |\n| 1 | 2 |", "[Example](https://example.com)", "---",
];


export const markdownHelpLabelKeys = ["helpHeading", "helpParagraph", "helpFormatting", "helpQuote", "helpBullet", "helpNumber", "helpChecklist", "helpNested", "helpInlineCode", "helpCodeBlock", "helpTable", "helpLink", "helpRule"] as const;

export function markdownHelpUi(locale: keyof typeof markdownHelpCopy): Record<string, string> {
  const ui = markdownHelpCopy[locale];
  return { helpTitle: ui.title, helpClose: ui.close, helpSource: ui.syntax, helpResult: ui.result, helpNote: ui.note,
    ...Object.fromEntries(markdownHelpLabelKeys.map((key, i) => [key, ui.labels[i]])) };
}
