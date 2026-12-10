import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/dictionary";
import { hasLocale, pick } from "@/lib/i18n";
import { getSiteSettings } from "@/lib/data";

// NOTE: Template drafted for the client. Have it reviewed before launch
// (especially the outsourcing / overseas transfer section).

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: getDictionary(lang).footer.privacy, robots: { index: true, follow: true } };
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const s = await getSiteSettings();
  const company = pick(s.company.name, lang);
  const officer = pick(s.company.privacy_officer, lang);

  const ko = [
    {
      h: "1. 수집하는 개인정보 항목",
      p: "회사는 홈페이지 문의 접수를 위해 성함, 회사·기관명, 이메일, 연락처(선택)와 문의 내용(행사 유형, 예상 인원, 예산 범위, 예상 일정 포함)을 수집합니다.",
    },
    { h: "2. 수집·이용 목적", p: "행사 문의 확인, 상담 및 제안서·견적 제공, 문의 이력 관리에 이용합니다. 그 밖의 목적으로는 이용하지 않습니다." },
    { h: "3. 보유 및 이용 기간", p: "문의 처리 완료 후 1년간 보관한 뒤 지체 없이 파기합니다. 관계 법령에 보존 의무가 있는 경우 해당 기간 동안 보관합니다." },
    { h: "4. 제3자 제공", p: "회사는 정보주체의 동의 또는 법령에 근거한 경우를 제외하고 개인정보를 제3자에게 제공하지 않습니다." },
    {
      h: "5. 처리 위탁 및 국외 이전",
      p: "회사는 홈페이지 운영을 위해 다음 업체에 개인정보 처리를 위탁합니다. Supabase Inc.(데이터베이스 저장, 저장 위치: 싱가포르), Vercel Inc.(웹사이트 호스팅 및 문의 전송 처리, 미국). 이메일 알림을 사용하는 경우 Resend(이메일 발송, 미국)를 통해 문의 내용이 담당자에게 전달됩니다. 국외로 이전되는 항목은 1항과 같으며, 문의 접수 시 네트워크를 통해 전송되어 위 보유 기간 동안 보관됩니다.",
    },
    { h: "6. 정보주체의 권리", p: "정보주체는 언제든지 개인정보 열람, 정정, 삭제, 처리 정지를 요구할 수 있으며, 아래 연락처로 요청하시면 지체 없이 조치합니다." },
    { h: "7. 파기 절차 및 방법", p: "보유 기간이 지난 개인정보는 데이터베이스에서 복구할 수 없는 방법으로 삭제합니다." },
    {
      h: "8. 개인정보 보호책임자",
      p: `${officer ? `책임자: ${officer} / ` : ""}이메일: ${s.contact.email} / 전화: ${s.contact.phone}`,
    },
  ];

  const en = [
    { h: "1. Information we collect", p: "To handle inquiries we collect your name, company or organization, email, phone number (optional) and the details of your inquiry (event type, expected attendance, budget range and timing)." },
    { h: "2. Purpose", p: "We use this information only to review your inquiry, provide consultation, proposals and quotes, and keep a record of the inquiry." },
    { h: "3. Retention", p: "We keep inquiry data for one year after the inquiry has been handled and then delete it, unless the law requires a longer period." },
    { h: "4. Sharing", p: "We do not share personal information with third parties except with your consent or where required by law." },
    { h: "5. Processors and transfers", p: "We use Supabase Inc. (database, stored in Singapore), Vercel Inc. (hosting and form processing, USA) and, if email alerts are enabled, Resend (email delivery, USA)." },
    { h: "6. Your rights", p: "You may ask to access, correct, delete or stop the processing of your personal information at any time using the contact details below." },
    { h: "7. Deletion", p: "Data past its retention period is permanently deleted from our database." },
    { h: "8. Contact", p: `${officer ? `Privacy officer: ${officer} / ` : ""}Email: ${s.contact.email} / Phone: ${s.contact.phone}` },
  ];

  const sections = lang === "ko" ? ko : en;

  return (
    <section className="pb-28 pt-32 md:pt-40">
      <div className="container-x max-w-3xl">
        <h1 className="text-[clamp(2.4rem,6vw,4.5rem)] leading-[1] font-extrabold tracking-[-0.045em]">{lang === "ko" ? "개인정보처리방침" : "Privacy Policy"}</h1>
        <p className="mt-5 text-white/70">
          {lang === "ko"
            ? `${company}(이하 "회사")는 개인정보 보호법에 따라 정보주체의 개인정보를 보호하고 관련 고충을 원활하게 처리하기 위해 다음과 같이 개인정보처리방침을 수립·공개합니다.`
            : `${company} ("we") handles personal information in accordance with the Personal Information Protection Act of Korea, as described below.`}
        </p>
        <div className="mt-12 space-y-10">
          {sections.map((sec) => (
            <div key={sec.h}>
              <h2 className="text-lg font-bold">{sec.h}</h2>
              <p className="mt-3 leading-relaxed text-white/75">{sec.p}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
