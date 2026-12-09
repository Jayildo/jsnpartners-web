import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { STATUS_LABEL, STATUS_STYLE, formatDateTime } from "@/lib/admin-labels";
import { INQUIRY_STATUSES, type Inquiry, type InquiryStatus } from "@/lib/types";
import { Notice, PageHeader } from "@/components/admin/page-header";

const PAGE_SIZE = 50;

export default async function InquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const status = (INQUIRY_STATUSES as readonly string[]).includes(String(sp.status)) ? (sp.status as InquiryStatus) : null;
  const page = Math.max(1, Number(sp.page) || 1);

  let query = supabase
    .from("inquiries")
    .select("id, created_at, status, locale, event_type, attendees, budget, event_date, name, company, email", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (status) query = query.eq("status", status);
  else query = query.neq("status", "spam");

  const { data, count, error } = await query;
  const rows = (data ?? []) as Pick<Inquiry, "id" | "created_at" | "status" | "locale" | "event_type" | "attendees" | "budget" | "event_date" | "name" | "company" | "email">[];
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  const tabs: { key: InquiryStatus | null; label: string }[] = [{ key: null, label: "전체" }, ...INQUIRY_STATUSES.map((s) => ({ key: s, label: STATUS_LABEL[s] }))];

  return (
    <>
      <PageHeader
        title="문의함"
        description="홈페이지 문의 폼으로 들어온 요청입니다. 처리 상태와 메모를 남겨 관리하세요."
        actions={
          <a href={`/admin/export/inquiries${status ? `?status=${status}` : ""}`} className="btn !min-h-10 border border-ink/15 bg-white text-sm">
            엑셀(CSV) 내려받기
          </a>
        }
      />
      {sp.deleted && <Notice>삭제했습니다.</Notice>}
      {error && <Notice tone="warn">불러오지 못했습니다: {error.message}</Notice>}

      <div className="mb-4 flex flex-wrap gap-1.5">
        {tabs.map((t) => (
          <Link
            key={t.label}
            href={t.key ? `/admin/inquiries?status=${t.key}` : "/admin/inquiries"}
            className={`rounded-full px-3.5 py-1.5 text-sm ${status === t.key ? "bg-ink text-white" : "bg-white text-ink/70 hover:text-ink"}`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-ink/10 text-xs text-ink/50">
            <tr>
              <th className="px-4 py-3 font-semibold">접수일</th>
              <th className="px-4 py-3 font-semibold">상태</th>
              <th className="px-4 py-3 font-semibold">회사 / 담당자</th>
              <th className="px-4 py-3 font-semibold">행사</th>
              <th className="px-4 py-3 font-semibold">규모 · 예산</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/8">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-paper/60">
                <td className="whitespace-nowrap px-4 py-3 text-ink/60">
                  <Link href={`/admin/inquiries/${r.id}`} className="block">
                    {formatDateTime(r.created_at)}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[r.status]}`}>{STATUS_LABEL[r.status]}</span>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/inquiries/${r.id}`} className="font-semibold hover:underline">
                    {r.company}
                  </Link>
                  <span className="block text-ink/55">
                    {r.name} · {r.email}
                    {r.locale === "en" && <span className="ml-1.5 rounded bg-sky-50 px-1 text-[0.7rem] text-sky-800">EN</span>}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {r.event_type}
                  {r.event_date && <span className="block text-ink/55">{r.event_date}</span>}
                </td>
                <td className="px-4 py-3 text-ink/70">{[r.attendees, r.budget].filter(Boolean).join(" · ") || "-"}</td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-ink/50">
                  문의가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="mt-4 flex gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={`/admin/inquiries?${new URLSearchParams({ ...(status ? { status } : {}), page: String(p) })}`}
              className={`rounded-md px-3 py-1.5 text-sm ${p === page ? "bg-ink text-white" : "bg-white"}`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
