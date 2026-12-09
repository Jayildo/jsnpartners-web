import Link from "next/link";
import { WorkEditor } from "@/components/admin/work-editor";
import { PageHeader } from "@/components/admin/page-header";

export default function NewWorkPage() {
  return (
    <>
      <Link href="/admin/works" className="text-sm text-ink/55 hover:text-ink">
        ← 포트폴리오
      </Link>
      <div className="mt-4">
        <PageHeader title="새 프로젝트" description="저장하면 사진을 올리고 내용을 계속 수정할 수 있습니다. 공개 체크 전까지는 사이트에 보이지 않습니다." />
      </div>
      <WorkEditor />
    </>
  );
}
