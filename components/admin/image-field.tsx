"use client";

import { useRef, useState } from "react";
import { uploadImage } from "@/lib/upload";

/** Single image picker. The chosen URL is submitted through a hidden input named `name`. */
export function ImageField({ name, defaultValue, folder, label, hint, aspect = "aspect-[16/10]", contain }: { name: string; defaultValue?: string | null; folder: string; label: string; hint?: string; aspect?: string; contain?: boolean }) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function onFile(file?: File) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      setUrl(await uploadImage(file, folder));
    } catch (e) {
      setError(`업로드 실패: ${e instanceof Error ? e.message : e}`);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <p className="mb-2 text-sm font-semibold">{label}</p>
      <input type="hidden" name={name} value={url} />
      <div className={`relative overflow-hidden rounded-xl border border-dashed border-ink/20 bg-white ${aspect}`}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className={`h-full w-full ${contain ? "object-contain p-4" : "object-cover"}`} />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-ink/40">이미지 없음</div>
        )}
        {busy && <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-sm">업로드 중…</div>}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className="rounded-lg border border-ink/15 bg-white px-3 py-1.5 text-sm hover:border-ink/40" onClick={() => input.current?.click()} disabled={busy}>
          {url ? "이미지 변경" : "이미지 올리기"}
        </button>
        {url && (
          <button type="button" className="rounded-lg px-3 py-1.5 text-sm text-red-700 hover:bg-red-50" onClick={() => setUrl("")}>
            제거
          </button>
        )}
      </div>
      {hint && <p className="mt-1 text-xs text-ink/50">{hint}</p>}
      {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
    </div>
  );
}
