import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { moveWork, setWorkFlag } from "@/lib/actions/admin";
import { getDictionary } from "@/lib/dictionary";
import type { Work } from "@/lib/types";
import { ActionButton } from "@/components/admin/row-actions";
import { Notice, PageHeader } from "@/components/admin/page-header";

const categories = getDictionary("ko").categories;

export default async function WorksAdminPage({ searchParams }: PageProps<"/admin/works">) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const { data, error } = await supabase.from("works").select("*").order("sort_order", { ascending: true });
  const works = (data ?? []) as Work[];

  return (
    <>
      <PageHeader
        title="포트폴리오"
        description="순서는 사이트 표시 순서입니다. 화살표로 바꿀 수 있습니다."
        actions={
          <Link href="/admin/works/new" className="btn btn-dark !min-h-11">
            + 새 프로젝트
          </Link>
        }
      />
      {sp.deleted && <Notice>삭제했습니다.</Notice>}
      {error && <Notice tone="warn">불러오지 못했습니다: {error.message}</Notice>}

      <ul className="divide-y divide-ink/10 overflow-hidden rounded-2xl border border-ink/10 bg-white">
        {works.map((w, i) => (
          <li key={w.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
            <Link href={`/admin/works/${w.id}`} className="flex min-w-0 flex-1 items-center gap-4">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-ink/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {w.cover_url && <img src={w.cover_url} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold hover:underline">{w.title_ko}</p>
                <p className="mt-0.5 truncate text-sm text-ink/55">
                  {categories[w.category]} · {w.date_label_ko || "날짜 미입력"}
                  {!w.title_en && <span className="ml-2 text-amber-700">영문 미입력</span>}
                </p>
              </div>
            </Link>
            <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
              <ActionButton
                run={() => setWorkFlag(w.id, "published", !w.published)}
                className={w.published ? "bg-emerald-50 text-emerald-800" : "bg-ink/5 text-ink/60"}
              >
                {w.published ? "공개 중" : "비공개"}
              </ActionButton>
              <ActionButton run={() => setWorkFlag(w.id, "featured", !w.featured)} className={w.featured ? "bg-gold/20 text-gold-dark" : "bg-ink/5 text-ink/60"}>
                {w.featured ? "메인 노출" : "메인 미노출"}
              </ActionButton>
              <span className="mx-1 h-5 w-px bg-ink/10" />
              <ActionButton run={() => moveWork(w.id, "up")} className="hover:bg-ink/5">
                <span className={i === 0 ? "opacity-30" : ""} aria-label="위로">
                  ↑
                </span>
              </ActionButton>
              <ActionButton run={() => moveWork(w.id, "down")} className="hover:bg-ink/5">
                <span className={i === works.length - 1 ? "opacity-30" : ""} aria-label="아래로">
                  ↓
                </span>
              </ActionButton>
            </div>
          </li>
        ))}
        {!works.length && <li className="p-8 text-center text-ink/50">아직 프로젝트가 없습니다.</li>}
      </ul>
    </>
  );
}
