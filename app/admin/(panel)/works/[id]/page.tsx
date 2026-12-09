import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { deleteWork } from "@/lib/actions/admin";
import type { Work } from "@/lib/types";
import { WorkEditor } from "@/components/admin/work-editor";
import { PageHeader } from "@/components/admin/page-header";
import { ActionButton } from "@/components/admin/row-actions";

export default async function EditWorkPage({ params, searchParams }: PageProps<"/admin/works/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("works").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const work = data as Work;

  return (
    <>
      <Link href="/admin/works" className="text-sm text-ink/55 hover:text-ink">
        ← 포트폴리오
      </Link>
      <div className="mt-4">
        <PageHeader
          title={work.title_ko}
          actions={
            <>
              {work.published && (
                <a href={`/ko/works/${work.slug}`} target="_blank" className="btn !min-h-10 border border-ink/15 bg-white text-sm">
                  사이트에서 보기 ↗
                </a>
              )}
              <ActionButton run={() => deleteWork(work.id)} confirmText="이 프로젝트와 올린 사진을 모두 삭제합니다. 되돌릴 수 없습니다. 계속할까요?" className="!px-4 !py-2 text-red-700 hover:bg-red-50">
                삭제
              </ActionButton>
            </>
          }
        />
      </div>
      <WorkEditor work={work} created={Boolean(sp.created)} />
    </>
  );
}
