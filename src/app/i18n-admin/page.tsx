import Link from "next/link";
import { LocalizedText } from "@/components/localized-text";
import { I18nAdmin } from "@/features/i18n-admin/i18n-admin";

export default function I18nAdminPage() {
  return <section className="workspace-section admin-page">
    <div className="section-heading"><div>
      <p className="eyebrow"><LocalizedText text="전역 기준정보" /></p>
      <h1><LocalizedText text="다국어 관리" /></h1>
      <p><LocalizedText text="앱에서 사용하는 문구를 비교하고 관리합니다." /></p>
    </div></div>
    <div><Link className="secondary-button" href="/project-master-admin"><LocalizedText text="프로젝트 기준정보로 돌아가기" /></Link></div>
    <I18nAdmin />
  </section>;
}
