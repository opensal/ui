-- The Provider app on a phone or a tablet.
-- A long random word that only this phone has, kept there behind the face or the finger. Here is only its hash, and it goes when the session goes.
alter table "session" add column "deviceKey" text;
-- What was already done for a phone, so the same thing sent again is not done twice. It holds a short answer, never a record.
create table phone_once (id text primary key, at timestamptz not null default now(), done boolean not null default false, answer jsonb);
create index phone_once_at on phone_once (at);
