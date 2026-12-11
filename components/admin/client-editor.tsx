"use client";

import { useActionState } from "react";
import { deleteClient, moveClient, saveClient, type ActionResult } from "@/lib/actions/admin";
import type { Client, ClientKind } from "@/lib/types";
import { ActionForm } from "./action-form";
import { ImageField } from "./image-field";
import { ActionButton } from "./row-actions";

export function ClientEditor({ client, kind = client?.kind ?? "client", isFirst, isLast }: { client?: Client; kind?: ClientKind; isFirst?: boolean; isLast?: boolean }) {
  const [state, action, pending] = useActionState<ActionResult, FormData>(saveClient, { ok: true, message: "" });

  return (
    <ActionForm action={action} className="grid gap-5 rounded-2xl border border-ink/10 bg-white p-5 md:grid-cols-[220px_minmax(0,1fr)]">
      <input type="hidden" name="id" value={client?.id ?? ""} />
      <input type="hidden" name="kind" value={kind} />
      <ImageField name="logo_url" defaultValue={client?.logo_url} folder="clients" label="로고 (선택)" aspect="aspect-[5/2]" contain hint="투명 배경 PNG·SVG 권장. 사이트에는 회색조로 표시됩니다." />
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">
              이름 (국문) <span className="text-gold-dark">*</span>
            </span>
            <input name="name_ko" defaultValue={client?.name_ko} required className="field !min-h-11 !py-2.5" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">이름 (English)</span>
            <input name="name_en" defaultValue={client?.name_en} className="field !min-h-11 !py-2.5" />
          </label>
          {kind === "partner" && (
            <>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">협력 분야 (국문)</span>
                <input name="role_ko" defaultValue={client?.role_ko} placeholder="예: LED · 영상 · 중계" className="field !min-h-11 !py-2.5" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">협력 분야 (English)</span>
                <input name="role_en" defaultValue={client?.role_en} placeholder="e.g. LED, video, streaming" className="field !min-h-11 !py-2.5" />
              </label>
            </>
          )}
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" defaultChecked={client?.published ?? true} className="h-4 w-4 accent-ink" />
          사이트에 표시
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" disabled={pending} className="btn btn-dark !min-h-10 text-sm disabled:opacity-60">
            {pending ? "저장 중…" : client ? "저장" : "추가"}
          </button>
          {client && (
            <>
              <ActionButton run={() => moveClient(client.id, "up")} className={`hover:bg-ink/5 ${isFirst ? "opacity-30" : ""}`}>
                ↑
              </ActionButton>
              <ActionButton run={() => moveClient(client.id, "down")} className={`hover:bg-ink/5 ${isLast ? "opacity-30" : ""}`}>
                ↓
              </ActionButton>
              <ActionButton run={() => deleteClient(client.id)} confirmText={`'${client.name_ko}'을(를) 삭제할까요?`} className="text-red-700 hover:bg-red-50">
                삭제
              </ActionButton>
            </>
          )}
          {state.message && <span key={state.at} className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-700"}`}>{state.message}</span>}
        </div>
      </div>
    </ActionForm>
  );
}
