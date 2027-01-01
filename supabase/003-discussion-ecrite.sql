-- Discussion écrite avec l'agent : distingue les appels vocaux des échanges écrits.
-- À exécuter une fois, après 002-agenda.sql.
alter table calls add column if not exists channel text not null default 'voice'
  check (channel in ('voice', 'chat'));
