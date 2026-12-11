-- Home hero subtitle. Service descriptions on the about page live in the
-- dictionary, not in jsn.site_settings.

update jsn.site_settings
set data = jsonb_set(
  jsonb_set(
    data,
    '{hero,subtitle,ko}',
    to_jsonb('기획부터 현장 운영, 보고서까지 처음과 끝을 책임집니다.'::text)
  ),
  '{hero,subtitle,en}',
  to_jsonb('We take responsibility from planning through on-site operations to the final report.'::text)
)
where id = 1;
