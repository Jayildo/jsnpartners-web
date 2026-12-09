import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { STATUS_LABEL, STATUS_STYLE, formatDateTime } from "@/lib/admin-labels";
import type { Inquiry } from "@/lib/types";
import { PageHeader } from "@/components/admin/page-header";

export default async function DashboardPage() {
  const { supabase, email } = await requireAdmin();
  const count = (q: PromiseLike<{ count: number | null }>) => q.then((r) => r.count ?? 0);

  const [newCount, activeCount, published, drafts, recent, missingEn] = await Promise.all([
    count(supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "new")),
    count(supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "in_progress")),
    count(supabase.from("works").select("id", { count: "exact", head: true }).eq("published", true)),
    count(supabase.from("works").select("id", { count: "exact", head: true }).eq("published", false)),
    supabase.from("inquiries").select("id, created_at, status, company, name, event_type").neq("status", "spam").order("created_at", { ascending: false }).limit(6),
    count(supabase.from("works").select("id", { count: "exact", head: true }).eq("published", true).eq("title_en", "")),
  ]);

  const rows = (recent.data ?? []) as Pick<Inquiry, "id" | "created_at" | "status" | "company" | "name" | "event_type">[];
  const tiles = [
    { label: "신규 문의", value: newCount, href: "/admin/inquiries?status=new", accent: newCount > 0 },
    { label: "상담 중", value: activeCount, href: "/admin/inquiries?status=in_progress" },
    { label: "공개 프로젝트", value: published, href: "/admin/works" },
    { label: "비공개(임시저장)", value: drafts, href: "/admin/works" },
  ];

  return (
    <>
      <PageHeader title="대시보드" description={`${email} 계정으로 로그인했습니다.`} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className={`rounded-2xl border p-5 transition-colors hover:border-ink/30 ${t.accent ? "border-gold bg-gold/10" : "border-ink/10 bg-white"}`}>
            <p className="text-sm text-ink/60">{t.label}</p>
            <p className="mt-2 font-serif text-5xl">{t.value}</p>
          </Link>
        ))}
      </div>

      {missingEn > 0 && (
        <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          공개 중인 프로젝트 {missingEn}개에 영문 제목이 없습니다. 영문 사이트에는 국문으로 표시됩니다.
        </p>
      )}

      <section className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">최근 문의</h2>
          <Link href="/admin/inquiries" className="text-sm text-ink/60 hover:text-ink">
            전체 보기 →
          </Link>
        </div>
        <ul className="divide-y divide-ink/8 overflow-hidden rounded-2xl border border-ink/10 bg-white">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/inquiries/${r.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-paper/60">
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[r.status]}`}>{STATUS_LABEL[r.status]}</span>
                <span className="font-semibold">{r.company}</span>
                <span className="text-sm text-ink/55">
                  {r.name} · {r.event_type}
                </span>
                <span className="ml-auto text-sm text-ink/45">{formatDateTime(r.created_at)}</span>
              </Link>
            </li>
          ))}
          {!rows.length && <li className="px-4 py-10 text-center text-ink/50">아직 문의가 없습니다.</li>}
        </ul>
      </section>

      <section className="mt-10 grid gap-3 md:grid-cols-3">
        {[
          { href: "/admin/works/new", title: "프로젝트 추가", body: "행사가 끝나면 사진과 함께 바로 올리세요." },
          { href: "/admin/clients", title: "주최사 로고 관리", body: "메인 화면의 '함께한 주최사' 영역입니다." },
          { href: "/admin/settings", title: "연락처 · 문구 수정", body: "전화, 카카오톡 링크, 메인 문구, 수치를 바꿉니다." },
        ].map((c) => (
          <Link key={c.href} href={c.href} className="rounded-2xl border border-ink/10 bg-white p-5 hover:border-ink/30">
            <p className="font-semibold">{c.title} →</p>
            <p className="mt-1 text-sm text-ink/55">{c.body}</p>
          </Link>
        ))}
      </section>
    </>
  );
}
