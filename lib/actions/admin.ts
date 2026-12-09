"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { assertAdmin, type AdminContext } from "@/lib/auth";
import { TAGS } from "@/lib/data";
import { MEDIA_BUCKET } from "@/lib/supabase/env";
import { normalizeSettings } from "@/lib/settings";
import { createSessionClient } from "@/lib/supabase/server";
import { INQUIRY_STATUSES, WORK_CATEGORIES, type InquiryStatus, type SiteSettings, type WorkCategory } from "@/lib/types";

export type ActionResult = { ok: boolean; message: string; at?: number };

const str = (f: FormData, k: string, max = 2000) => String(f.get(k) ?? "").trim().slice(0, max);
const done = (message: string): ActionResult => ({ ok: true, message, at: Date.now() });
const fail = (message: string): ActionResult => ({ ok: false, message, at: Date.now() });

function errorMessage(e: unknown) {
  const msg = e instanceof Error ? e.message : String(e);
  if (msg.includes("duplicate key") && msg.includes("slug")) return "이미 사용 중인 주소(slug)입니다. 다른 값을 입력하세요.";
  if (msg.includes("Not signed in") || msg.includes("Not an admin")) return "로그인이 만료되었습니다. 다시 로그인하세요.";
  return `저장하지 못했습니다: ${msg}`;
}

/** Remove uploaded files from storage when the records that used them are deleted (best effort). */
async function removeMedia(supabase: AdminContext["supabase"], urls: (string | null | undefined)[]) {
  const marker = `/storage/v1/object/public/${MEDIA_BUCKET}/`;
  const paths = urls
    .filter((u): u is string => Boolean(u && u.includes(marker)))
    .map((u) => decodeURIComponent(u.split(marker)[1]));
  if (paths.length) await supabase.storage.from(MEDIA_BUCKET).remove(paths);
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ---------------------------------------------------------------------------
// Works
// ---------------------------------------------------------------------------

const WORK_TEXT_FIELDS = ["title", "summary", "story", "host", "date_label", "venue", "participants", "scope"] as const;

export async function saveWork(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const id = str(form, "id", 64);
  const slug = str(form, "slug", 120).toLowerCase();
  const category = str(form, "category", 20) as WorkCategory;
  const titleKo = str(form, "title_ko", 300);

  if (!titleKo) return fail("국문 프로젝트명을 입력하세요.");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return fail("주소(slug)는 영문 소문자, 숫자, 하이픈(-)만 사용할 수 있습니다. 예: seoul-meta-week-2025");
  if (!WORK_CATEGORIES.includes(category)) return fail("분류를 선택하세요.");

  let gallery: string[] = [];
  try {
    const parsed = JSON.parse(str(form, "gallery", 20000) || "[]");
    gallery = Array.isArray(parsed) ? parsed.filter((u) => typeof u === "string").slice(0, 40) : [];
  } catch {
    return fail("사진 목록을 읽지 못했습니다. 새로고침 후 다시 시도하세요.");
  }

  const record: Record<string, unknown> = {
    slug,
    category,
    event_date: str(form, "event_date", 10) || null,
    cover_url: str(form, "cover_url", 1000) || null,
    gallery,
    featured: form.get("featured") === "on",
    published: form.get("published") === "on",
  };
  for (const name of WORK_TEXT_FIELDS) {
    const max = name === "story" ? 20000 : 2000;
    record[`${name}_ko`] = str(form, `${name}_ko`, max);
    record[`${name}_en`] = str(form, `${name}_en`, max);
  }

  let newId: string | null = null;
  try {
    const { supabase } = await assertAdmin();
    if (id) {
      const { error } = await supabase.from("works").update(record).eq("id", id);
      if (error) throw new Error(error.message);
    } else {
      const { data: last } = await supabase.from("works").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
      record.sort_order = (last?.sort_order ?? 0) + 10;
      const { data, error } = await supabase.from("works").insert(record).select("id").single();
      if (error) throw new Error(error.message);
      newId = data.id;
    }
  } catch (e) {
    return fail(errorMessage(e));
  }

  updateTag(TAGS.works);
  if (newId) redirect(`/admin/works/${newId}?created=1`);
  return done("저장했습니다. 사이트에 바로 반영됩니다.");
}

export async function deleteWork(id: string) {
  const { supabase } = await assertAdmin();
  const { data } = await supabase.from("works").select("cover_url, gallery").eq("id", id).maybeSingle();
  const { error } = await supabase.from("works").delete().eq("id", id);
  if (error) throw new Error(error.message);
  if (data) await removeMedia(supabase, [data.cover_url, ...(data.gallery ?? [])]);
  updateTag(TAGS.works);
  redirect("/admin/works?deleted=1");
}

export async function setWorkFlag(id: string, flag: "published" | "featured", value: boolean) {
  const { supabase } = await assertAdmin();
  const { error } = await supabase.from("works").update({ [flag]: value }).eq("id", id);
  if (error) throw new Error(error.message);
  updateTag(TAGS.works);
}

async function move(table: "works" | "clients", id: string, direction: "up" | "down") {
  const { supabase } = await assertAdmin();
  let query = supabase.from(table).select("id, sort_order");
  if (table === "clients") {
    // Clients and partners are listed separately, so reorder within the row's own kind.
    const { data: row } = await supabase.from("clients").select("kind").eq("id", id).maybeSingle();
    if (row?.kind) query = query.eq("kind", row.kind);
  }
  const { data, error } = await query.order("sort_order", { ascending: true });
  if (error || !data) throw new Error(error?.message ?? "load failed");
  const i = data.findIndex((r) => r.id === id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= data.length) return;
  [data[i], data[j]] = [data[j], data[i]];
  // Renumber everything so ties from manual edits never block reordering.
  await Promise.all(
    data.map((row, index) => supabase.from(table).update({ sort_order: (index + 1) * 10 }).eq("id", row.id)),
  );
}

export async function moveWork(id: string, direction: "up" | "down") {
  await move("works", id, direction);
  updateTag(TAGS.works);
}

// ---------------------------------------------------------------------------
// Inquiries
// ---------------------------------------------------------------------------

export async function updateInquiry(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const id = str(form, "id", 64);
  const status = str(form, "status", 20) as InquiryStatus;
  if (!INQUIRY_STATUSES.includes(status)) return fail("상태 값이 올바르지 않습니다.");
  try {
    const { supabase } = await assertAdmin();
    const { error } = await supabase
      .from("inquiries")
      .update({ status, admin_note: str(form, "admin_note", 5000) })
      .eq("id", id);
    if (error) throw new Error(error.message);
  } catch (e) {
    return fail(errorMessage(e));
  }
  return done("저장했습니다.");
}

export async function deleteInquiry(id: string) {
  const { supabase } = await assertAdmin();
  const { error } = await supabase.from("inquiries").delete().eq("id", id);
  if (error) throw new Error(error.message);
  redirect("/admin/inquiries?deleted=1");
}

// ---------------------------------------------------------------------------
// Clients
// ---------------------------------------------------------------------------

export async function saveClient(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const id = str(form, "id", 64);
  const nameKo = str(form, "name_ko", 200);
  if (!nameKo) return fail("국문 이름을 입력하세요.");
  const kind = str(form, "kind", 20) === "partner" ? "partner" : "client";
  const record = {
    kind,
    name_ko: nameKo,
    name_en: str(form, "name_en", 200),
    role_ko: kind === "partner" ? str(form, "role_ko", 100) : "",
    role_en: kind === "partner" ? str(form, "role_en", 100) : "",
    logo_url: str(form, "logo_url", 1000) || null,
    website: str(form, "website", 500) || null,
    published: form.get("published") === "on",
  };
  try {
    const { supabase } = await assertAdmin();
    if (id) {
      const { error } = await supabase.from("clients").update(record).eq("id", id);
      if (error) throw new Error(error.message);
    } else {
      const { data: last } = await supabase.from("clients").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
      const { error } = await supabase.from("clients").insert({ ...record, sort_order: (last?.sort_order ?? 0) + 10 });
      if (error) throw new Error(error.message);
    }
  } catch (e) {
    return fail(errorMessage(e));
  }
  updateTag(TAGS.clients);
  return done(id ? "저장했습니다." : "추가했습니다.");
}

export async function deleteClient(id: string) {
  const { supabase } = await assertAdmin();
  const { data } = await supabase.from("clients").select("logo_url").eq("id", id).maybeSingle();
  const { error } = await supabase.from("clients").delete().eq("id", id);
  if (error) throw new Error(error.message);
  if (data) await removeMedia(supabase, [data.logo_url]);
  updateTag(TAGS.clients);
}

export async function moveClient(id: string, direction: "up" | "down") {
  await move("clients", id, direction);
  updateTag(TAGS.clients);
}

// ---------------------------------------------------------------------------
// Settings & account
// ---------------------------------------------------------------------------

export async function saveSettings(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const l = (k: string, max = 500) => ({ ko: str(form, `${k}.ko`, max), en: str(form, `${k}.en`, max) });

  const stats = [0, 1, 2, 3]
    .map((i) => ({ value: str(form, `stats.${i}.value`, 20), label: l(`stats.${i}.label`, 60) }))
    .filter((s) => s.value);

  const settings: SiteSettings = normalizeSettings({
    hero: {
      eyebrow: l("hero.eyebrow", 120),
      title: l("hero.title", 200),
      subtitle: l("hero.subtitle", 400),
      image_url: str(form, "hero.image_url", 1000),
    },
    stats,
    contact: {
      phone: str(form, "contact.phone", 40),
      email: str(form, "contact.email", 200),
      address: l("contact.address", 300),
      kakao_url: str(form, "contact.kakao_url", 500),
      map_url: str(form, "contact.map_url", 1000),
      hours: l("contact.hours", 100),
    },
    company: {
      name: l("company.name", 100),
      ceo: l("company.ceo", 100),
      business_number: str(form, "company.business_number", 40),
      privacy_officer: l("company.privacy_officer", 100),
    },
    social: {
      instagram: str(form, "social.instagram", 500),
      youtube: str(form, "social.youtube", 500),
      linkedin: str(form, "social.linkedin", 500),
      blog: str(form, "social.blog", 500),
    },
    notify_email: str(form, "notify_email", 200),
  });

  if (!settings.hero.title.ko) return fail("메인 제목(국문)을 입력하세요.");
  if (!settings.contact.phone || !settings.contact.email) return fail("대표 전화와 이메일은 비워둘 수 없습니다.");
  for (const url of [settings.contact.kakao_url, settings.contact.map_url, ...Object.values(settings.social)]) {
    if (url && !/^https?:\/\//.test(url)) return fail(`링크는 https:// 로 시작해야 합니다: ${url}`);
  }

  try {
    const { supabase } = await assertAdmin();
    const { error } = await supabase.from("site_settings").upsert({ id: 1, data: settings });
    if (error) throw new Error(error.message);
  } catch (e) {
    return fail(errorMessage(e));
  }
  updateTag(TAGS.settings);
  return done("저장했습니다. 사이트에 바로 반영됩니다.");
}

export async function changePassword(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const password = str(form, "password", 200);
  const confirm = str(form, "confirm", 200);
  if (password.length < 10) return fail("비밀번호는 10자 이상으로 설정하세요.");
  if (password !== confirm) return fail("두 비밀번호가 일치하지 않습니다.");
  try {
    const { supabase } = await assertAdmin();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw new Error(error.message);
  } catch (e) {
    return fail(errorMessage(e));
  }
  return done("비밀번호를 변경했습니다.");
}
