"use client";

import { useActionState, useState } from "react";
import { saveWork, type ActionResult } from "@/lib/actions/admin";
import { getDictionary } from "@/lib/dictionary";
import { WORK_CATEGORIES, type Work } from "@/lib/types";
import { BiField, Card, Toggle } from "./fields";
import { GalleryField } from "./gallery-field";
import { ImageField } from "./image-field";
import { SaveBar } from "./save-bar";
import { ActionForm } from "./action-form";

const categoriesKo = getDictionary("ko").categories;

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function WorkEditor({ work, created }: { work?: Work; created?: boolean }) {
  const [state, action, pending] = useActionState<ActionResult, FormData>(saveWork, {
    ok: true,
    message: created ? "새 프로젝트를 만들었습니다." : "",
  });
  const [slug, setSlug] = useState(work?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(work));
  const folder = `works/${work?.slug || "new"}`;

  return (
    <ActionForm action={action} className="space-y-6">
      <input type="hidden" name="id" value={work?.id ?? ""} />

      <Card title="공개 설정">
        <div className="flex flex-wrap gap-8">
          <Toggle name="published" label="사이트에 공개" defaultChecked={work?.published ?? false} hint="체크 해제하면 임시저장 상태로 숨겨집니다." />
          <Toggle name="featured" label="메인 화면에 노출" defaultChecked={work?.featured ?? false} hint="메인의 Selected Works에 최대 3개까지 표시됩니다." />
        </div>
      </Card>

      <Card title="기본 정보">
        <BiField
          name="title"
          label="프로젝트명"
          ko={work?.title_ko}
          en={work?.title_en}
          requiredKo
          hint="영문을 비워두면 영문 사이트에 국문이 표시됩니다."
        />
        <div className="grid gap-6 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">
              분류 <span className="text-gold-dark">*</span>
            </span>
            <select name="category" defaultValue={work?.category ?? "conference"} className="field !min-h-11 !py-2.5">
              {WORK_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {categoriesKo[c]}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">
              페이지 주소 <span className="text-gold-dark">*</span>
            </span>
            <div className="flex items-center rounded-xl border border-ink/14 bg-white pl-3 text-sm text-ink/45 focus-within:border-ink">
              /works/
              <input
                name="slug"
                value={slug}
                required
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value.toLowerCase());
                }}
                className="min-h-11 w-full rounded-r-xl bg-transparent py-2.5 pr-3 text-base text-ink outline-none"
              />
            </div>
            <span className="mt-1.5 block text-xs text-ink/50">영문 소문자·숫자·하이픈. 공개 후에는 바꾸지 않는 것을 권장합니다.</span>
          </label>
        </div>
        <BiField name="summary" label="한 줄 소개" ko={work?.summary_ko} en={work?.summary_en} multiline rows={2} hint="목록과 상세 페이지 상단에 표시됩니다." />
      </Card>

      <Card title="행사 정보" description="상세 페이지의 Project Facts에 표시됩니다. 비워둔 항목은 숨겨집니다.">
        <BiField name="host" label="주최 / 클라이언트" ko={work?.host_ko} en={work?.host_en} />
        <div className="grid gap-6 lg:grid-cols-[1fr_200px]">
          <BiField name="date_label" label="일정 (표시용)" ko={work?.date_label_ko} en={work?.date_label_en} placeholderKo="2025년 12월 22일" placeholderEn="December 22, 2025" />
          <label className="block">
            <span className="mb-2 block text-sm font-semibold">정렬용 날짜</span>
            <input type="date" name="event_date" defaultValue={work?.event_date ?? ""} className="field !min-h-11 !py-2.5 md:mt-5" />
          </label>
        </div>
        <BiField name="venue" label="장소" ko={work?.venue_ko} en={work?.venue_en} />
        <BiField name="participants" label="규모" ko={work?.participants_ko} en={work?.participants_en} placeholderKo="120여 명" placeholderEn="120+ attendees" />
        <BiField name="scope" label="운영 범위" ko={work?.scope_ko} en={work?.scope_en} multiline rows={2} />
      </Card>

      <Card title="프로젝트 스토리" description="행사 목표, 어려웠던 점, 결과(참가자 수, 만족도 등 숫자)를 적으면 신뢰도가 크게 올라갑니다.">
        <BiField name="story" label="본문" ko={work?.story_ko} en={work?.story_en} multiline rows={8} />
      </Card>

      <Card title="사진" description="대표 이미지는 목록과 상세 상단에, 현장 사진은 상세 페이지에 표시됩니다. 큰 사진은 자동으로 줄여서 올립니다.">
        <div className="max-w-xl">
          <ImageField name="cover_url" defaultValue={work?.cover_url} folder={folder} label="대표 이미지" hint="가로형 사진 권장 (예: 2400×1600)" />
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold">현장 사진</p>
          <GalleryField name="gallery" defaultValue={work?.gallery ?? []} folder={folder} />
        </div>
      </Card>

      {/* Suggest a slug from the English title for new projects until the user edits it. */}
      {!slugTouched && (
        <SlugSuggester
          onSuggest={(v) => {
            setSlug(slugify(v));
          }}
        />
      )}

      <SaveBar state={state} pending={pending} label={work ? "저장" : "만들기"} />
    </ActionForm>
  );
}

function SlugSuggester({ onSuggest }: { onSuggest: (value: string) => void }) {
  return (
    <input
      type="hidden"
      ref={(el) => {
        const form = el?.form;
        if (!form) return;
        const en = form.elements.namedItem("title_en") as HTMLInputElement | null;
        const handler = () => en && onSuggest(en.value);
        en?.addEventListener("input", handler);
        return () => en?.removeEventListener("input", handler);
      }}
    />
  );
}
