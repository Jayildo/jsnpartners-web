-- Clients table now holds both hosts we worked for ('client') and the partner
-- companies we deliver events with ('partner'). role_* describes a partner's field.
alter table jsn.clients
  add column if not exists kind text not null default 'client',
  add column if not exists role_ko text not null default '',
  add column if not exists role_en text not null default '';

alter table jsn.clients drop constraint if exists clients_kind_check;
alter table jsn.clients add constraint clients_kind_check check (kind in ('client', 'partner'));
