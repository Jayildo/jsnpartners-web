-- Stage and sound are performed by JS & PARTNERS, not by partner vendors.
-- Only the hero title is rewritten, and only when it still matches the previous copy.
-- Partner role labels that name stage or sound are stripped. Lighting and other fields stay.

update jsn.site_settings
set data = jsonb_set(
  jsonb_set(
    data,
    '{hero,title,ko}',
    to_jsonb(E'무대와 음향은 저희가 직접 하고,\n영상·통역 업체는 따로 찾지 않으셔도 됩니다'::text)
  ),
  '{hero,title,en}',
  to_jsonb(E'We do stage and sound ourselves.\nNo need to hire video and interpreters separately.'::text)
)
where id = 1
  and data #>> '{hero,title,ko}' = E'무대, 영상, 통역 업체를\n따로 찾지 않으셔도 됩니다';

update jsn.clients
set
  role_ko = nullif(
    btrim(regexp_replace(regexp_replace(coalesce(role_ko, ''), '(무대|음향)(\s*·\s*)?', '', 'g'), '(^\s*·\s*|\s*·\s*$)', '', 'g')),
    ''
  ),
  role_en = nullif(
    btrim(regexp_replace(
      regexp_replace(coalesce(role_en, ''), '(staging|stage|sound)(\s*(&|·|,)\s*)?', '', 'gi'),
      '(^\s*(&|·|,)\s*|\s*(&|·|,)\s*$)',
      '',
      'g'
    )),
    ''
  )
where kind = 'partner'
  and (
    coalesce(role_ko, '') ~ '무대|음향'
    or coalesce(role_en, '') ~* 'staging|stage|sound'
  );
