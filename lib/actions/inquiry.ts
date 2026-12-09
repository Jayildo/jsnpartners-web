"use server";

import { after } from "next/server";
import { getDictionary } from "@/lib/dictionary";
import { toLocale } from "@/lib/i18n";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { SITE_URL } from "@/lib/site-url";
import { getSiteSettings } from "@/lib/data";

export type InquiryState = {
  status: "idle" | "success" | "error";
  error?: "required" | "email" | "consent" | "server";
  fields?: string[];
};

const ko = getDictionary("ko").form;

function text(form: FormData, key: string, max: number) {
  return String(form.get(key) ?? "").trim().slice(0, max);
}

/** Options are posted as indexes and stored as their Korean label so the admin inbox reads consistently. */
function option(form: FormData, key: string, list: string[]) {
  const i = Number(form.get(key));
  return Number.isInteger(i) && i >= 0 && i < list.length ? list[i] : "";
}

export async function submitInquiry(_prev: InquiryState, form: FormData): Promise<InquiryState> {
  // Honeypot: real visitors never see or fill this field.
  if (text(form, "website", 200)) return { status: "success" };

  const locale = toLocale(text(form, "locale", 2));
  const record = {
    locale,
    event_type: option(form, "event_type", ko.eventTypes),
    attendees: option(form, "attendees", ko.attendeeOptions),
    budget: option(form, "budget", ko.budgetOptions),
    event_date: text(form, "event_date", 100),
    name: text(form, "name", 100),
    company: text(form, "company", 150),
    email: text(form, "email", 200),
    phone: text(form, "phone", 40),
    message: text(form, "message", 5000),
    consent: form.get("consent") === "on",
  };

  const missing = (["event_type", "name", "company", "email", "message"] as const).filter((k) => !record[k]);
  if (missing.length) return { status: "error", error: "required", fields: [...missing] };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email)) return { status: "error", error: "email", fields: ["email"] };
  if (!record.consent) return { status: "error", error: "consent", fields: ["consent"] };

  if (!isSupabaseConfigured) {
    console.error("[inquiry] Supabase is not configured; inquiry was not stored.");
    return { status: "error", error: "server" };
  }

  const { error } = await createPublicClient().from("inquiries").insert(record);
  if (error) {
    console.error("[inquiry] insert failed:", error.message);
    return { status: "error", error: "server" };
  }

  after(() => notify(record));
  return { status: "success" };
}

/** Optional e-mail alert through Resend. Skipped silently when RESEND_API_KEY is not set. */
async function notify(record: Record<string, string | boolean>) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  const settings = await getSiteSettings();
  const to = process.env.INQUIRY_NOTIFY_EMAIL || settings.notify_email;
  if (!to) return;

  const rows = [
    ["행사 유형", record.event_type],
    ["예상 인원", record.attendees],
    ["예산", record.budget],
    ["예상 일정", record.event_date],
    ["성함", record.name],
    ["회사", record.company],
    ["이메일", record.email],
    ["연락처", record.phone],
    ["언어", record.locale],
  ]
    .map(([k, v]) => `${k}: ${v || "-"}`)
    .join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || "JS & PARTNERS <onboarding@resend.dev>",
        to: [to],
        reply_to: String(record.email),
        subject: `[홈페이지 문의] ${record.company} · ${record.event_type}`,
        text: `${rows}\n\n문의 내용:\n${record.message}\n\n관리자 페이지에서 확인: ${SITE_URL}/admin/inquiries`,
      }),
    });
    if (!res.ok) console.error("[inquiry] notify failed:", res.status, await res.text());
  } catch (e) {
    console.error("[inquiry] notify error:", e);
  }
}
