import { NextResponse, type NextRequest } from "next/server";
import { createSessionClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { STATUS_LABEL, formatDateTime } from "@/lib/admin-labels";
import { INQUIRY_STATUSES, type Inquiry } from "@/lib/types";

function cell(value: unknown) {
  const s = String(value ?? "");
  // Guard against spreadsheet formula injection from user-submitted text.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured) return new NextResponse("Not configured", { status: 503 });
  const supabase = await createSessionClient();
  const { data: user } = await supabase.auth.getUser();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!user.user || !isAdmin) return new NextResponse("Unauthorized", { status: 401 });

  const status = request.nextUrl.searchParams.get("status");
  let query = supabase.from("inquiries").select("*").order("created_at", { ascending: false }).limit(5000);
  if (status && (INQUIRY_STATUSES as readonly string[]).includes(status)) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) return new NextResponse(error.message, { status: 500 });

  const header = ["접수일", "상태", "행사 유형", "예상 인원", "예산", "예상 일정", "회사", "담당자", "이메일", "연락처", "문의 내용", "메모", "언어"];
  const lines = (data as Inquiry[]).map((q) =>
    [formatDateTime(q.created_at), STATUS_LABEL[q.status], q.event_type, q.attendees, q.budget, q.event_date, q.company, q.name, q.email, q.phone, q.message, q.admin_note, q.locale]
      .map(cell)
      .join(","),
  );
  const csv = "﻿" + [header.map(cell).join(","), ...lines].join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="inquiries-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
