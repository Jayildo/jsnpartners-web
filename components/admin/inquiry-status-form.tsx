"use client";

import { useActionState } from "react";
import { updateInquiry, type ActionResult } from "@/lib/actions/admin";
import { STATUS_LABEL } from "@/lib/admin-labels";
import { INQUIRY_STATUSES, type Inquiry } from "@/lib/types";
import { ActionForm } from "./action-form";

export function InquiryStatusForm({ inquiry }: { inquiry: Pick<Inquiry, "id" | "status" | "admin_note"> }) {
  const [state, action, pending] = useActionState<ActionResult, FormData>(updateInquiry, { ok: true, message: "" });
  return (
    <ActionForm action={action} className="space-y-4">
      <input type="hidden" name="id" value={inquiry.id} />
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">처리 상태</legend>
        <div className="flex flex-wrap gap-2">
          {INQUIRY_STATUSES.map((s) => (
            <label key={s}>
              <input type="radio" name="status" value={s} defaultChecked={inquiry.status === s} className="peer sr-only" />
              <span className="chip !min-h-9 bg-white">{STATUS_LABEL[s]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="mb-2 block text-sm font-semibold">내부 메모</span>
        <textarea name="admin_note" defaultValue={inquiry.admin_note} rows={5} className="field resize-y" placeholder="통화 내용, 견적 금액, 다음 연락일 등 (고객에게 보이지 않습니다)" />
      </label>
      <div className="flex items-center gap-4">
        <button type="submit" disabled={pending} className="btn btn-dark !min-h-11 disabled:opacity-60">
          {pending ? "저장 중…" : "저장"}
        </button>
        {state.message && <p key={state.at} className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-700"}`}>{state.message}</p>}
      </div>
    </ActionForm>
  );
}
