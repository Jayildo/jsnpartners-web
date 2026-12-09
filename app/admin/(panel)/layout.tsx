import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { AdminNav } from "@/components/admin/admin-nav";

async function Gate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <AdminNav />
      <main className="min-w-0 px-5 py-8 lg:px-10 lg:py-10">
        <Suspense fallback={<p className="text-sm text-ink/50">불러오는 중…</p>}>
          <Gate>{children}</Gate>
        </Suspense>
      </main>
    </div>
  );
}
