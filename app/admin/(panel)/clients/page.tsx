import { requireAdmin } from "@/lib/auth";
import type { Client } from "@/lib/types";
import { ClientEditor } from "@/components/admin/client-editor";
import { PageHeader } from "@/components/admin/page-header";

export default async function ClientsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("clients").select("*").order("sort_order", { ascending: true });
  const clients = (data ?? []) as Client[];

  return (
    <>
      <PageHeader title="주최사 · 로고" description="메인 화면 '함께한 주최사' 줄에 표시됩니다. 로고가 없으면 이름이 글자로 표시됩니다. 로고 사용은 해당 기관의 동의를 받은 경우에만 올려주세요." />
      <div className="space-y-3">
        {clients.map((c, i) => (
          <ClientEditor key={c.id} client={c} isFirst={i === 0} isLast={i === clients.length - 1} />
        ))}
      </div>
      <h2 className="mt-10 mb-3 text-lg font-bold">새로 추가</h2>
      <ClientEditor key={`new-${clients.length}`} />
    </>
  );
}
