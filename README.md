# JS & PARTNERS 홈페이지

jsnpartners.co.kr 리뉴얼. 국문·영문 공개 사이트와 업체가 직접 운영하는 관리자 페이지(`/admin`)로 구성된다.

| 구성 | 사용 |
|---|---|
| 프레임워크 | Next.js 16 (App Router, Cache Components) · React 19 · Tailwind CSS 4 |
| 데이터 / 로그인 / 이미지 | Supabase 공유 프로젝트 `others`(싱가포르) 안의 전용 스키마 `jsn`, Storage `jsn-media` 버킷, Auth |
| 호스팅 | Vercel, 함수 리전 `icn1`(서울) |
| 문의 알림 (선택) | Resend |

## 구조

```
app/[lang]/            공개 사이트 (ko, en): 홈 · works · works/[slug] · contact · privacy
app/admin/             관리자: 대시보드 · 문의함 · 포트폴리오 · 주최사 로고 · 사이트 설정
app/admin/export/      문의 CSV 내려받기
lib/data.ts            공개 데이터 조회 ("use cache" + cacheTag). 관리자 저장 시 updateTag로 즉시 갱신
lib/actions/           서버 액션 (문의 접수, 관리자 CRUD)
lib/seed.ts            기존 사이트에서 옮긴 초기 콘텐츠 (DB가 없으면 읽기 전용 미리보기로 사용)
supabase/migrations/   스키마, RLS, Storage 정책
supabase/seed.sql      초기 데이터 (scripts/generate-seed.mts로 생성)
proxy.ts               언어 리다이렉트(/ → /ko|/en), 관리자 세션 갱신
```

권한은 DB의 RLS가 최종 판단한다. 공개 사용자는 공개된 콘텐츠 읽기와 문의 등록만 할 수 있고, `jsn.admins`에 등록된 계정만 수정·문의 열람이 가능하다.

## 처음 설정

1. Supabase `others` 프로젝트 SQL Editor에서 `supabase/migrations/0001_init.sql`, `0002_expose_jsn_schema.sql`, `supabase/seed.sql` 순서로 실행 (적용 완료)
   - 0002는 Data API 노출 스키마 목록에 `jsn`을 추가한다. 다른 앱 스키마를 새로 노출하면 이 목록도 함께 갱신할 것.
3. Authentication → Users → **Add user**로 업체 관리자 계정 생성 (Auto Confirm 체크)
4. 관리자 권한 부여:
   ```sql
   insert into jsn.admins (user_id)
   select id from auth.users where email = 'admin@example.com';
   ```
5. Auth는 같은 프로젝트의 다른 앱과 공유된다. 관리자 권한은 `jsn.admins`에 등록된 계정에만 있으므로 가입 설정은 건드리지 않는다.
6. Vercel 프로젝트에 `.env.example`의 값 입력 후 배포
   - `NEXT_PUBLIC_SITE_URL`은 비워두면 MVP 모드: `*.vercel.app` 주소 기준으로 동작하고 사이트 전체가 noindex.
7. 도메인 연결: Vercel에 `jsnpartners.co.kr` 추가 → DNS 레코드 변경 (Cafe24 도메인 관리) → `NEXT_PUBLIC_SITE_URL=https://jsnpartners.co.kr` 설정 후 재배포하면 검색 노출 시작

## 로컬 개발

```bash
npm install
cp .env.example .env.local   # 값 입력
npm run dev
```

`.env.local`이 없으면 `lib/seed.ts` 내용으로 공개 사이트만 미리보기된다. 문의 저장과 관리자 페이지는 Supabase가 필요하다.

## 운영 메모

- 기존 Cafe24 주소(`/board/...`, `/skin-base` 등)는 `next.config.ts`에서 새 주소로 301 리다이렉트한다.
- 문의 폼 스팸 방어는 허니팟과 DB 길이 제한뿐이다. 스팸이 늘면 Cloudflare Turnstile을 추가한다.
- `seed/` 이미지 중 Seoul Meta Week 사진만 업체 실사진이고 나머지는 Unsplash 스톡이다. 업체 실사진으로 교체할 것.
- 개인정보처리방침(`app/[lang]/privacy`)은 초안이다. 오픈 전에 업체 확인을 받을 것.
