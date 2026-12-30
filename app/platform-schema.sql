begin;

create table public.kaunga_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('administrator', 'investor', 'buyer', 'supplier')),
  active boolean not null default true
);

create table public.kaunga_enquiries (
  id uuid primary key default gen_random_uuid(),
  reference text generated always as ('KSG-' || upper(replace(id::text, '-', ''))) stored unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  category text not null check (category in ('gold-investment','gold-buy','gold-supply','gem-buy','gem-sell','partnership','documents','general')),
  name text not null,
  organisation text not null default '',
  country text not null,
  email text not null,
  telephone text not null default '',
  description text not null,
  details jsonb not null default '{}',
  consent_at timestamptz not null default now(),
  status text not null default 'Received' check (status in ('Received','Under Review','Verification Pending','Qualified','Negotiation','Completed','Declined')),
  assigned_to text not null default '',
  internal_notes text not null default '',
  follow_up text not null default ''
);

create table public.kaunga_listings (
  id text primary key check (id ~ '^[A-Za-z0-9-]{1,40}$'),
  material text not null check (material in ('gold','gemstones')),
  facts jsonb not null check (jsonb_typeof(facts) = 'object' and length(facts->>'name') between 1 and 120 and jsonb_typeof(facts->'name') = 'string'),
  state text not null default 'Draft' check (state in ('Draft','Approved','Published','Archived')),
  publication jsonb check (publication is null or jsonb_typeof(publication) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

create table public.kaunga_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  storage_path text not null unique check (storage_path ~ '^[A-Za-z0-9/_-]+[.]pdf$'),
  enquiry_id uuid references public.kaunga_enquiries(id),
  cleared_for_access boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.kaunga_document_access (
  document_id uuid references public.kaunga_documents(id) on delete cascade,
  user_id uuid references public.kaunga_users(user_id) on delete cascade,
  primary key (document_id, user_id)
);

create table public.kaunga_events (
  id bigint generated always as identity primary key,
  actor uuid,
  table_name text not null,
  record_id text not null,
  state text,
  follow_up text,
  happened_at timestamptz not null default now()
);

create table public.kaunga_subscriptions (
  email text primary key,
  subscribed_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);

alter table public.kaunga_subscriptions enable row level security;
revoke all on public.kaunga_subscriptions from public, anon, authenticated;
grant select, insert, update, delete on public.kaunga_subscriptions to service_role;

create function public.kaunga_subscribe(p_email text) returns void language sql set search_path = '' as $$
  insert into public.kaunga_subscriptions(email) values (p_email)
    on conflict(email) do nothing;
$$;
revoke all on function public.kaunga_subscribe(text) from public, anon, authenticated;
grant execute on function public.kaunga_subscribe(text) to service_role;

create table public.kaunga_rate_limits (
  key text primary key,
  attempts integer not null,
  reset_at timestamptz not null
);

create index kaunga_enquiry_created on public.kaunga_enquiries(created_at desc);
create index kaunga_listings_state on public.kaunga_listings(state);
create index kaunga_access_user on public.kaunga_document_access(user_id);
create index kaunga_events_record on public.kaunga_events(table_name, record_id, happened_at desc);

alter table public.kaunga_users enable row level security;
alter table public.kaunga_enquiries enable row level security;
alter table public.kaunga_listings enable row level security;
alter table public.kaunga_documents enable row level security;
alter table public.kaunga_document_access enable row level security;
alter table public.kaunga_events enable row level security;
alter table public.kaunga_rate_limits enable row level security;
revoke all on public.kaunga_users, public.kaunga_enquiries, public.kaunga_listings, public.kaunga_documents, public.kaunga_document_access, public.kaunga_events, public.kaunga_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on public.kaunga_users, public.kaunga_enquiries, public.kaunga_listings, public.kaunga_documents, public.kaunga_document_access, public.kaunga_events, public.kaunga_rate_limits to service_role;
grant usage, select on sequence public.kaunga_events_id_seq to service_role;

create function public.kaunga_allow(p_key text, p_max int, p_seconds int) returns boolean
language sql set search_path = '' as $$
  insert into public.kaunga_rate_limits as limits (key, attempts, reset_at)
    values (p_key, 1, statement_timestamp() + make_interval(secs => p_seconds))
  on conflict (key) do update set
    attempts = case when limits.reset_at <= statement_timestamp() then 1 else least(limits.attempts, p_max) + 1 end,
    reset_at = case when limits.reset_at <= statement_timestamp() then excluded.reset_at else limits.reset_at end
  returning attempts <= p_max;
$$;
revoke all on function public.kaunga_allow(text,int,int) from public, anon, authenticated;
grant execute on function public.kaunga_allow(text,int,int) to service_role;

create function public.kaunga_audit_record() returns trigger language plpgsql set search_path = '' as $$
declare
  prior jsonb;
  current_record jsonb;
begin
  new.updated_at := clock_timestamp();
  current_record := to_jsonb(new);
  if tg_op = 'UPDATE' then prior := to_jsonb(old); end if;
  if tg_table_name = 'kaunga_listings' then
    if tg_op = 'INSERT' and new.state <> 'Draft' then raise exception 'Create listings as drafts'; end if;
    if tg_op = 'UPDATE' then
      if new.state = 'Approved' and old.state not in ('Draft','Approved') then raise exception 'Return to draft before approval'; end if;
      if new.state = 'Published' and new.state is distinct from old.state and (old.state <> 'Approved' or nullif(old.facts->>'availability','') is null) then raise exception 'Approve listing before publication'; end if;
      if (old.state <> 'Draft' or new.state <> 'Draft') and (old.facts is distinct from new.facts or old.material is distinct from new.material) then
        raise exception 'Listing data may only change while in Draft';
      end if;
    end if;
  end if;
  insert into public.kaunga_events(actor, table_name, record_id, state, follow_up)
  values (new.updated_by, tg_table_name, new.id::text, coalesce(current_record->>'status', current_record->>'state'),
    case when prior->>'follow_up' is distinct from current_record->>'follow_up' then nullif(current_record->>'follow_up','') end);
  return new;
end;
$$;
revoke all on function public.kaunga_audit_record() from public, anon, authenticated;
create trigger kaunga_track_enquiry before insert or update on public.kaunga_enquiries for each row execute function public.kaunga_audit_record();
create trigger kaunga_track_listing before insert or update on public.kaunga_listings for each row execute function public.kaunga_audit_record();

create function public.kaunga_set_document_access(p_document uuid, p_user uuid, p_actor uuid, p_revoke boolean)
returns void language plpgsql set search_path = '' as $$
begin
  if p_revoke then
    delete from public.kaunga_document_access where document_id = p_document and user_id = p_user;
  else
    insert into public.kaunga_document_access(document_id, user_id) values (p_document, p_user)
      on conflict do nothing;
  end if;
  insert into public.kaunga_events(actor, table_name, record_id, state)
    values (p_actor, 'kaunga_documents', p_document::text, case when p_revoke then 'Revoked ' else 'Granted ' end || p_user::text);
end;
$$;
revoke all on function public.kaunga_set_document_access(uuid,uuid,uuid,boolean) from public, anon, authenticated;
grant execute on function public.kaunga_set_document_access(uuid,uuid,uuid,boolean) to service_role;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
  values ('kaunga-restricted', 'kaunga-restricted', false, 10485760, array['application/pdf'])
  on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

commit;
