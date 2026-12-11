-- Home hero title and subtitle. Line breaks in the titles are real newlines.

update jsn.site_settings
set data = jsonb_set(
  jsonb_set(
    jsonb_set(
      jsonb_set(
        data,
        '{hero,title,ko}',
        to_jsonb(E'행사, 교육, 이벤트\n전문가가 하면 다릅니다'::text)
      ),
      '{hero,title,en}',
      to_jsonb(E'Events, training, promotions.\nIt shows when experts run them.'::text)
    ),
    '{hero,subtitle,ko}',
    to_jsonb('Seoul Meta Week, Korea Blockchain Week 오프닝 파티, 범부처 의료기기 R&D 어워즈를 진행했습니다. 무대와 음향은 직접 합니다.'::text)
  ),
  '{hero,subtitle,en}',
  to_jsonb('We ran Seoul Meta Week, the Korea Blockchain Week opening party and the Medical Device R&D Awards. Stage and sound are done in-house.'::text)
)
where id = 1;
