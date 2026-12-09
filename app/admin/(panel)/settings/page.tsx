import { requireAdmin } from "@/lib/auth";
import { normalizeSettings } from "@/lib/settings";
import { PasswordForm, SettingsForm } from "@/components/admin/settings-form";
import { Card } from "@/components/admin/fields";
import { PageHeader } from "@/components/admin/page-header";

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("site_settings").select("data").eq("id", 1).maybeSingle();
  const settings = normalizeSettings(data?.data ?? {});

  return (
    <>
      <PageHeader title="사이트 설정" description="저장하면 국문·영문 사이트에 바로 반영됩니다." />
      <SettingsForm settings={settings} />
      <div className="mt-12">
        <Card title="내 계정" description="관리자 비밀번호를 바꿉니다.">
          <PasswordForm />
        </Card>
      </div>
    </>
  );
}
