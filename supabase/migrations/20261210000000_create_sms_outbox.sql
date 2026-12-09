-- SMS outbox queue consumed securely by the Android Termux SMS relay Edge Function
create table if not exists public.sms_outbox (
  id uuid primary key default gen_random_uuid(),
  order_number text not null,
  phone text not null,
  message text not null,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed')),
  attempts integer not null default 0,
  error_message text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create index if not exists sms_outbox_pending_created_idx
  on public.sms_outbox (created_at asc)
  where status = 'pending';

alter table public.sms_outbox enable row level security;

-- Lock down table exclusively to service_role (Edge Functions)
revoke all on table public.sms_outbox from public, anon, authenticated;
