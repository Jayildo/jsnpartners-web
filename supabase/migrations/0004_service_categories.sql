-- Service categories rebuilt from the company's blog (2026-12):
-- conference, ceremony, workshop, fair, festival, party.
alter table jsn.works drop constraint if exists works_category_check;
update jsn.works set category = case category
  when 'web3' then 'conference'
  when 'ir' then 'conference'
  when 'exhibition' then 'fair'
  when 'corporate' then 'party'
  when 'other' then 'party'
  else category end
where category not in ('conference', 'ceremony', 'workshop', 'fair', 'festival', 'party');
alter table jsn.works add constraint works_category_check
  check (category in ('conference', 'ceremony', 'workshop', 'fair', 'festival', 'party'));
