"use client";

import { useActionState } from "react";
import { changePassword, saveSettings, type ActionResult } from "@/lib/actions/admin";
import type { SiteSettings } from "@/lib/types";
import { ActionForm } from "./action-form";
import { BiField, Card, TextField } from "./fields";
import { ImageField } from "./image-field";
import { SaveBar } from "./save-bar";

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [state, action, pending] = useActionState<ActionResult, FormData>(saveSettings, { ok: true, message: "" });
  const s = settings;
  const stats = [0, 1, 2, 3].map((i) => s.stats[i] ?? { value: "", label: { ko: "", en: "" } });

  return (
    <ActionForm action={action} className="space-y-6">
      <Card title="메인 화면" description="사이트 첫 화면의 큰 제목과 배경 사진입니다. 제목의 줄바꿈은 그대로 반영됩니다.">
        <BiField name="hero.eyebrow" label="상단 작은 문구" ko={s.hero.eyebrow.ko} en={s.hero.eyebrow.en} />
        <BiField name="hero.title" label="메인 제목" ko={s.hero.title.ko} en={s.hero.title.en} multiline rows={2} requiredKo />
        <BiField name="hero.subtitle" label="설명 문구" ko={s.hero.subtitle.ko} en={s.hero.subtitle.en} multiline rows={2} />
        <div className="max-w-xl">
          <ImageField name="hero.image_url" defaultValue={s.hero.image_url} folder="hero" label="배경 사진" hint="어두운 오버레이가 덮이므로 밝고 현장감 있는 가로 사진이 좋습니다." />
        </div>
      </Card>

      <Card title="신뢰 지표" description="메인 사진 아래 숫자 4개입니다. 실제로 확인 가능한 숫자만 쓰는 것을 권장합니다. 값을 비우면 숨겨집니다.">
        {stats.map((st, i) => (
          <div key={i} className="grid gap-3 md:grid-cols-[140px_minmax(0,1fr)]">
            <TextField name={`stats.${i}.value`} label={`숫자 ${i + 1}`} defaultValue={st.value} placeholder="60+" />
            <BiField name={`stats.${i}.label`} label="설명" ko={st.label.ko} en={st.label.en} />
          </div>
        ))}
      </Card>

      <Card title="연락처">
        <div className="grid gap-5 md:grid-cols-2">
          <TextField name="contact.phone" label="대표 전화" defaultValue={s.contact.phone} required />
          <TextField name="contact.email" label="대표 이메일" type="email" defaultValue={s.contact.email} required />
          <TextField name="contact.kakao_url" label="카카오톡 채널 링크" defaultValue={s.contact.kakao_url} placeholder="https://pf.kakao.com/_xxxxx" hint="비워두면 카카오톡 버튼이 숨겨집니다." />
          <TextField name="contact.map_url" label="지도 링크" defaultValue={s.contact.map_url} hint="네이버 지도에서 장소 → 공유 → 링크 복사" />
        </div>
        <BiField name="contact.address" label="주소" ko={s.contact.address.ko} en={s.contact.address.en} />
        <BiField name="contact.hours" label="운영 시간 (선택)" ko={s.contact.hours.ko} en={s.contact.hours.en} placeholderKo="평일 09:00–18:00" placeholderEn="Weekdays 9am–6pm KST" />
      </Card>

      <Card title="회사 정보" description="하단(푸터)과 개인정보처리방침에 표시됩니다.">
        <BiField name="company.name" label="상호" ko={s.company.name.ko} en={s.company.name.en} />
        <BiField name="company.ceo" label="대표자" ko={s.company.ceo.ko} en={s.company.ceo.en} />
        <div className="grid gap-5 md:grid-cols-2">
          <TextField name="company.business_number" label="사업자등록번호" defaultValue={s.company.business_number} />
        </div>
        <BiField name="company.privacy_officer" label="개인정보 보호책임자" ko={s.company.privacy_officer.ko} en={s.company.privacy_officer.en} hint="이름과 직책. 예: 홍길동 (대표)" />
      </Card>

      <Card title="SNS" description="입력한 항목만 하단에 표시됩니다.">
        <div className="grid gap-5 md:grid-cols-2">
          <TextField name="social.instagram" label="Instagram" defaultValue={s.social.instagram} placeholder="https://instagram.com/..." />
          <TextField name="social.youtube" label="YouTube" defaultValue={s.social.youtube} placeholder="https://youtube.com/@..." />
          <TextField name="social.linkedin" label="LinkedIn" defaultValue={s.social.linkedin} placeholder="https://linkedin.com/company/..." />
          <TextField name="social.blog" label="블로그" defaultValue={s.social.blog} placeholder="https://blog.naver.com/..." />
        </div>
      </Card>

      <Card title="문의 알림">
        <div className="max-w-md">
          <TextField name="notify_email" label="새 문의 알림 받을 이메일" type="email" defaultValue={s.notify_email} hint="이메일 발송 설정(Resend)이 되어 있을 때 새 문의가 오면 이 주소로 알림이 갑니다." />
        </div>
      </Card>

      <SaveBar state={state} pending={pending} />
    </ActionForm>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<ActionResult, FormData>(changePassword, { ok: true, message: "" });
  return (
    <ActionForm action={action} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <TextField name="password" label="새 비밀번호" type="password" required hint="10자 이상" />
        <TextField name="confirm" label="새 비밀번호 확인" type="password" required />
      </div>
      <div className="flex items-center gap-4">
        <button type="submit" disabled={pending} className="btn btn-dark !min-h-10 text-sm disabled:opacity-60">
          {pending ? "변경 중…" : "비밀번호 변경"}
        </button>
        {state.message && <p key={state.at} className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-700"}`}>{state.message}</p>}
      </div>
    </ActionForm>
  );
}
