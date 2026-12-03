-- DetailDesk 009 – polecenia partnerów (kody polecające, prowizje). Widoczne wyłącznie dla administratora.

create table if not exists public.partners (
  code text primary key check (code ~ '^[A-Z0-9_-]{2,32}$'),
  name text not null,
  commission_pct numeric(5, 2) not null check (commission_pct >= 0 and commission_pct <= 100),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.partners enable row level security;
drop policy if exists partners_admin on public.partners;
create policy partners_admin on public.partners for select to authenticated using (public.is_admin());
revoke all on public.partners from anon;
revoke insert, update, delete on public.partners from authenticated;
grant select on public.partners to authenticated;
grant all on public.partners to service_role;

insert into public.partners (code, name, commission_pct) values ('KFDETAILING', 'KF Detailing Store', 20)
on conflict (code) do nothing;

-- kod polecający studia (zapisywany przy rejestracji)
alter table public.studios add column if not exists referral_code text references public.partners (code) on update cascade on delete set null;
create index if not exists studios_referral_idx on public.studios (referral_code);

-- studio nie widzi swojego kodu polecającego (polecenia – tylko administrator): uprawnienia kolumnowe
revoke select on public.studios from authenticated;
grant select (id, slug, name, email_from_name, contact_email, logo_url, plan, active_until, trial_reminders, stripe_customer_id, stripe_subscription_id,
              created_at, phone, blocked, blocked_at, terms_accepted_at, terms_version) on public.studios to authenticated;

-- wpłata pamięta kod polecający (prowizja zostaje w raporcie także po usunięciu studia)
alter table public.payments add column if not exists referral_code text;
update public.payments p set referral_code = s.referral_code from public.studios s where s.id = p.studio_id and p.referral_code is null;

create or replace function public.admin_mark_paid(p_studio uuid, p_amount_cents int, p_invoice text default null, p_paid_on date default null, p_months int default 1)
returns json language plpgsql security definer set search_path = public as $$
declare v_pay public.payments; v_until timestamptz; v_name text; v_ref text;
begin
  if not public.is_admin() then raise exception 'Brak uprawnień'; end if;
  if p_amount_cents is null or p_amount_cents <= 0 then raise exception 'Podaj kwotę'; end if;
  select name, referral_code into v_name, v_ref from public.studios where id = p_studio;
  if v_name is null then raise exception 'Nie znaleziono studia'; end if;
  insert into public.payments (studio_id, amount_cents, paid_on, invoice_number, studio_name, studio_nip, months, created_by, referral_code)
  values (p_studio, p_amount_cents, coalesce(p_paid_on, (now() at time zone 'Europe/Warsaw')::date), nullif(trim(p_invoice), ''),
          v_name, public.studio_nip(p_studio), coalesce(p_months, 1), auth.jwt() ->> 'email', v_ref)
  returning * into v_pay;
  v_until := public.extend_studio_subscription(p_studio, coalesce(p_months, 1), 'payment', 'payment:' || v_pay.id, p_amount_cents, auth.jwt() ->> 'email');
  return json_build_object('id', v_pay.id, 'active_until', v_until);
end $$;

-- status abonamentu studia z punktu widzenia partnera
create or replace function public.referral_status(p_plan text, p_until timestamptz, p_blocked boolean) returns text
language sql immutable as $$
  select case when p_blocked or p_until <= now() then 'nieaktywne' when p_plan = 'trial' then 'okres próbny' else 'płaci' end;
$$;

create or replace function public.admin_list_partners()
returns table (code text, name text, commission_pct numeric, active boolean, studios bigint, paying bigint, paid_cents bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Brak uprawnień'; end if;
  return query select p.code, p.name, p.commission_pct, p.active,
    (select count(*) from public.studios s where s.referral_code = p.code),
    (select count(*) from public.studios s where s.referral_code = p.code and public.referral_status(s.plan, s.active_until, s.blocked) = 'płaci'),
    (select coalesce(sum(x.amount_cents), 0)::bigint from public.payments x where x.referral_code = p.code)
  from public.partners p order by p.created_at;
end $$;

-- polecone studia partnera: tylko dane studia (nazwa, data, status, wpłaty) – bez danych klientów studiów
create or replace function public.admin_list_referrals(p_partner text)
returns table (studio_id uuid, studio_name text, slug text, registered_at timestamptz, status text, paid_cents bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Brak uprawnień'; end if;
  return query select s.id, s.name, s.slug, s.created_at, public.referral_status(s.plan, s.active_until, s.blocked),
    (select coalesce(sum(x.amount_cents), 0)::bigint from public.payments x where x.studio_id = s.id)
  from public.studios s where s.referral_code = p_partner order by s.created_at desc;
end $$;

-- raport miesięczny dla partnera: wpłaty w miesiącu i prowizja; studia usunięte – z danych wpłaty
create or replace function public.admin_partner_report(p_partner text, p_from date, p_to date)
returns table (studio_name text, registered_at timestamptz, status text, paid_cents bigint, commission_cents bigint)
language plpgsql stable security definer set search_path = public as $$
declare v_pct numeric;
begin
  if not public.is_admin() then raise exception 'Brak uprawnień'; end if;
  select commission_pct into v_pct from public.partners where code = p_partner;
  if v_pct is null then raise exception 'Nie znaleziono partnera'; end if;
  return query
    with st as (
      select s.id, s.name, s.created_at, public.referral_status(s.plan, s.active_until, s.blocked) as st
      from public.studios s where s.referral_code = p_partner and s.created_at::date <= p_to
    ), pay as (
      select x.studio_id, min(x.studio_name) as studio_name, sum(x.amount_cents)::bigint as cents
      from public.payments x where x.referral_code = p_partner and x.paid_on between p_from and p_to
      group by x.studio_id, case when x.studio_id is null then x.studio_name end
    )
    select coalesce(st.name, pay.studio_name), st.created_at, coalesce(st.st, 'usunięte'), coalesce(pay.cents, 0)::bigint,
           round(coalesce(pay.cents, 0) * v_pct / 100)::bigint
    from st full outer join pay on pay.studio_id = st.id
    order by coalesce(st.created_at, now()), 1;
end $$;

revoke all on function public.admin_list_partners(), public.admin_list_referrals(text), public.admin_partner_report(text, date, date) from public, anon;
grant execute on function public.admin_list_partners(), public.admin_list_referrals(text), public.admin_partner_report(text, date, date) to authenticated;
