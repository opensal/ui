-- Staff accounts and who may do what. Run it with `npm run db:setup`. It can run again: a file that was done is left out.
-- The first part is what Better Auth 1.7 needs, as its own tool wrote it. After a new version of it, compare with `npx auth generate`.

create table "user" ("id" text not null primary key, "name" text not null, "email" text not null unique, "emailVerified" boolean not null, "image" text, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz default CURRENT_TIMESTAMP not null, "twoFactorEnabled" boolean);
create table "session" ("id" text not null primary key, "expiresAt" timestamptz not null, "token" text not null unique, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz not null, "ipAddress" text, "userAgent" text, "userId" text not null references "user" ("id") on delete cascade, "strong" boolean not null, "provedAt" timestamptz, "seenAt" timestamptz, "tries" integer not null, "place" text);
create table "account" ("id" text not null primary key, "accountId" text not null, "providerId" text not null, "userId" text not null references "user" ("id") on delete cascade, "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" timestamptz, "refreshTokenExpiresAt" timestamptz, "scope" text, "password" text, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz not null);
create table "verification" ("id" text not null primary key, "identifier" text not null, "value" text not null, "expiresAt" timestamptz not null, "createdAt" timestamptz default CURRENT_TIMESTAMP not null, "updatedAt" timestamptz default CURRENT_TIMESTAMP not null);
create table "twoFactor" ("id" text not null primary key, "secret" text not null, "backupCodes" text not null, "userId" text not null references "user" ("id") on delete cascade, "verified" boolean, "failedVerificationCount" integer, "lockedUntil" timestamptz);
create table "passkey" ("id" text not null primary key, "name" text, "publicKey" text not null, "userId" text not null references "user" ("id") on delete cascade, "credentialID" text not null, "counter" integer not null, "deviceType" text not null, "backedUp" boolean not null, "transports" text, "createdAt" timestamptz, "aaguid" text);
create table "rateLimit" ("id" text not null primary key, "key" text not null unique, "count" integer not null, "lastRequest" bigint not null);
create index "session_userId_idx" on "session" ("userId");
create index "account_userId_idx" on "account" ("userId");
create index "verification_identifier_idx" on "verification" ("identifier");
create index "twoFactor_secret_idx" on "twoFactor" ("secret");
create index "twoFactor_userId_idx" on "twoFactor" ("userId");
create index "passkey_userId_idx" on "passkey" ("userId");
create index "passkey_credentialID_idx" on "passkey" ("credentialID");

-- One clinic, with the jobs and rules it made itself.
create table clinic (id text primary key, name text not null, kind text not null default '', jobs jsonb not null default '[]', rules jsonb not null default '{}', made timestamptz not null default now());

-- Everybody who works here, is invited, or left. Rights are read again for every request, so a change counts at once.
create table staff (
  id text primary key, clinic_id text not null references clinic (id), user_id text unique references "user" ("id"), email text not null,
  name text not null, initials text not null, hue text not null default 'blue', job text not null, owner boolean not null default false, about text not null default '', phone text not null default '',
  places text[] not null, rights text[] not null, reach text not null check (reach in ('all', 'own', 'names')),
  state text not null check (state in ('invited', 'joining', 'working', 'off')),
  npi text, license jsonb, license_checked boolean not null default false, hours text, starts text not null default '', until date, details jsonb not null default '{}',
  invited_by text, invited_at timestamptz, off_at timestamptz, seen_at timestamptz
);
create unique index staff_email on staff (lower(email)) where state <> 'off';
create unique index one_owner on staff (clinic_id) where owner;

-- The secret in an invite link is kept only as a hash. It works once.
create table staff_invite (staff_id text primary key references staff (id) on delete cascade, token_hash text not null unique, ends timestamptz not null, sent integer not null default 1);

-- Every sign-in, every failed one, and every change to who may do what. Lines are added, never changed.
create table staff_log (id bigserial primary key, at timestamptz not null default now(), what text not null, clinic_id text, staff_id text, user_id text, to_staff text, detail text, email_mark text, ip text, agent text);
create index staff_log_tries on staff_log (email_mark, at) where what = 'wrong-password';
create index staff_log_clinic on staff_log (clinic_id, at);
create function staff_log_stays() returns trigger language plpgsql as $$ begin raise exception 'The log is never changed'; end $$;
create trigger staff_log_stays before update or delete on staff_log for each row execute function staff_log_stays();
create trigger staff_log_whole before truncate on staff_log for each statement execute function staff_log_stays();
