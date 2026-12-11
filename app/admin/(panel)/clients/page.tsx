import { requireAdmin } from "@/lib/auth";
import type { Client, ClientKind } from "@/lib/types";
import { ClientEditor } from "@/components/admin/client-editor";
import { PageHeader } from "@/components/admin/page-header";

const SECTIONS: { kind: ClientKind; title: string; description: string }[] = [
  {
    kind: "client",
    title: "고객사 · 주최사",
    description: "함께 행사를 진행한 주최사입니다. 메인 화면 '고객사와 파트너' 섹션에 표시됩니다.",
  },
  {
    kind: "partner",
    title: "협력 파트너",
    description: "영상·조명·제작·통역 등 행사를 함께 만드는 협력사입니다. 무대와 음향은 직접 수행하므로 협력 분야에 적지 않습니다.",
  },
];

export default async function ClientsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("clients").select("*").order("sort_order", { ascending: true });
  const all = (data ?? []) as Client[];

  return (
    <>
      <PageHeader
        title="고객사 · 협력사"
        description="로고가 없으면 이름이 글자로 표시됩니다. 로고는 해당 회사의 동의를 받은 경우에만 올려주세요."
      />
      {SECTIONS.map((section) => {
        const list = all.filter((c) => (c.kind ?? "client") === section.kind);
        return (
          <section key={section.kind} className="mb-12">
            <h2 className="text-lg font-bold">{section.title}</h2>
            <p className="mt-1 mb-4 text-sm text-ink/60">{section.description}</p>
            <div className="space-y-3">
              {list.map((c, i) => (
                <ClientEditor key={c.id} client={c} isFirst={i === 0} isLast={i === list.length - 1} />
              ))}
            </div>
            <h3 className="mt-6 mb-3 text-sm font-semibold text-ink/60">새로 추가</h3>
            <ClientEditor key={`new-${section.kind}-${list.length}`} kind={section.kind} />
          </section>
        );
      })}
    </>
  );
}
