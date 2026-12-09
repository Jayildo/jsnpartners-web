"use client";

import { useRef, useState } from "react";
import { uploadImage } from "@/lib/upload";

/** Multi-photo gallery with reorder and remove. Submitted as a JSON array in a hidden input. */
export function GalleryField({ name, defaultValue, folder }: { name: string; defaultValue: string[]; folder: string }) {
  const [items, setItems] = useState<string[]>(defaultValue);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const list = Array.from(files);
    const uploaded: string[] = [];
    for (const [i, file] of list.entries()) {
      setProgress(`업로드 중… ${i + 1} / ${list.length}`);
      try {
        uploaded.push(await uploadImage(file, folder));
      } catch (e) {
        setError(`${file.name} 업로드 실패: ${e instanceof Error ? e.message : e}`);
      }
    }
    setItems((prev) => [...prev, ...uploaded]);
    setProgress(null);
    if (input.current) input.current.value = "";
  }

  const move = (i: number, d: -1 | 1) =>
    setItems((prev) => {
      const next = [...prev];
      const j = i + d;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(items)} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {items.map((src, i) => (
          <figure key={src} className="group relative overflow-hidden rounded-lg border border-ink/10 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="aspect-[4/3] w-full object-cover" />
            <figcaption className="flex items-center justify-between gap-1 p-1.5 text-xs">
              <span className="pl-1 text-ink/50">{i + 1}</span>
              <span className="flex gap-1">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded px-2 py-1 hover:bg-ink/5 disabled:opacity-30" aria-label="앞으로">
                  ←
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="rounded px-2 py-1 hover:bg-ink/5 disabled:opacity-30" aria-label="뒤로">
                  →
                </button>
                <button type="button" onClick={() => setItems((p) => p.filter((_, k) => k !== i))} className="rounded px-2 py-1 text-red-700 hover:bg-red-50">
                  삭제
                </button>
              </span>
            </figcaption>
          </figure>
        ))}
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={Boolean(progress)}
          className="flex aspect-[4/3] flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-ink/25 bg-white text-sm text-ink/60 hover:border-ink/50"
        >
          <span className="text-2xl leading-none">+</span>
          {progress ?? "사진 추가 (여러 장 선택 가능)"}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
      <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => onFiles(e.target.files)} />
    </div>
  );
}
