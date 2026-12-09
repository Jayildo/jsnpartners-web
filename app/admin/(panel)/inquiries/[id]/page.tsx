import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { deleteInquiry } from "@/lib/actions/admin";
import { STATUS_LABEL, STATUS_STYLE, formatDateTime } from "@/lib/admin-labels";
import type { Inquiry } from "@/lib/types";
import { InquiryStatusForm } from "@/components/admin/inquiry-status-form";
import { ActionButton } from "@/components/admin/row-actions";

export default async function InquiryPage({ params }: PageProps<"/admin/inquiries/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("inquiries").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const q = data as Inquiry;

  const facts = [
    ["행사 유형", q.event_type],
    ["예상 인원", q.attendees],
    ["예산", q.budget],
    ["예상 일정", q.event_date],
    ["회사 / 기관", q.company],
    ["담당자", q.name],
    ["이메일", q.email],
    ["연락처", q.phone],
    ["접수 언어", q.locale === "en" ? "영문 사이트" : "국문 사이트"],
    ["접수일", formatDateTime(q.created_at)],
  ];

  return (
    <>
      <Link href="/admin/inquiries" className="text-sm text-ink/55 hover:text-ink">
        ← 문의함
      </Link>
      <div className="mt-4 mb-8 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{q.company}</h1>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[q.status]}`}>{STATUS_LABEL[q.status]}</span>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-ink/10 bg-white p-6">
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-semibold text-ink/45">{k}</dt>
                  <dd className="mt-1 break-all">{v || "-"}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap gap-2 border-t border-ink/10 pt-5">
              <a href={`mailto:${q.email}?subject=${encodeURIComponent("[JS & PARTNERS] 문의 주신 행사 관련 회신드립니다")}`} className="btn btn-dark !min-h-10 text-sm">
                이메일 회신
              </a>
              {q.phone && (
                <a href={`tel:${q.phone.replace(/[^0-9+]/g, "")}`} className="btn !min-h-10 border border-ink/15 text-sm">
                  전화 걸기
                </a>
              )}
            </div>
          </section>
          <section className="rounded-2xl border border-ink/10 bg-white p-6">
            <h2 className="text-sm font-semibold text-ink/45">문의 내용</h2>
            <p className="mt-3 leading-relaxed whitespace-pre-wrap">{q.message}</p>
          </section>
        </div>
        <div className="space-y-6">
          <section className="rounded-2xl border border-ink/10 bg-white p-6">
            <InquiryStatusForm inquiry={q} />
          </section>
          <ActionButton run={() => deleteInquiry(q.id)} confirmText="이 문의를 삭제합니다. 되돌릴 수 없습니다. 계속할까요?" className="text-red-700 hover:bg-red-50">
            문의 삭제
          </ActionButton>
        </div>
      </div>
    </>
  );
}
