-- KOURI + : secure wallet & payment confirmation
-- Payments can only be written by server-side SECURITY DEFINER functions guarded by a shared secret.
create schema if not exists kouriplus_private;
revoke all on schema kouriplus_private from public, anon, authenticated;

create table if not exists kouriplus_private.secrets (
  name text primary key,
  value_hash text not null
);

alter table public.kouriplus_profiles add column if not exists wallet_balance numeric not null default 0;
alter table public.kouriplus_payments add column if not exists purpose text not null default 'ride';
alter table public.kouriplus_payments add column if not exists credited boolean not null default false;

-- Lock wallet_balance against client-side tampering
create or replace function kouriplus_private.protect_wallet()
returns trigger language plpgsql as $$
begin
  if coalesce(current_setting('kouriplus.wallet_write', true), '') <> 'on' then
    if tg_op = 'INSERT' then
      new.wallet_balance := 0;
    else
      new.wallet_balance := old.wallet_balance;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists trg_protect_wallet on public.kouriplus_profiles;
create trigger trg_protect_wallet before insert or update on public.kouriplus_profiles
for each row execute function kouriplus_private.protect_wallet();

-- Payments: public read only, writes only via functions below
drop policy if exists "Public can view own payments or all" on public.kouriplus_payments;
drop policy if exists "kouriplus_payments_read" on public.kouriplus_payments;
create policy "kouriplus_payments_read" on public.kouriplus_payments for select using (true);

create or replace function kouriplus_private.check_secret(p_secret text)
returns void language plpgsql security definer set search_path = kouriplus_private, public, extensions as $$
begin
  if not exists (select 1 from kouriplus_private.secrets
                 where name = 'payment_server' and value_hash = encode(extensions.digest(p_secret, 'sha256'), 'hex')) then
    raise exception 'unauthorized';
  end if;
end $$;

create or replace function public.kouriplus_create_payment(
  p_secret text, p_user_id uuid, p_ride_id uuid, p_amount numeric, p_method text,
  p_reference text, p_transaction text, p_phone text, p_checkout text, p_purpose text)
returns void language plpgsql security definer set search_path = public, kouriplus_private, extensions as $$
begin
  perform kouriplus_private.check_secret(p_secret);
  insert into public.kouriplus_payments(user_id, ride_id, amount, currency, method, reference_id, transaction_id,
                                        payer_phone, checkout_url, status, purpose)
  values (p_user_id, p_ride_id, p_amount, 'HTG', p_method, p_reference, p_transaction, p_phone, p_checkout, 'pending',
          coalesce(p_purpose, 'ride'));
end $$;

-- Marks a payment completed exactly once; credits wallet for top-ups. Returns new balance (or null).
create or replace function public.kouriplus_confirm_payment(p_secret text, p_reference text, p_transaction text)
returns numeric language plpgsql security definer set search_path = public, kouriplus_private, extensions as $$
declare
  pay public.kouriplus_payments%rowtype;
  new_bal numeric;
begin
  perform kouriplus_private.check_secret(p_secret);
  update public.kouriplus_payments
     set status = 'completed',
         transaction_id = coalesce(nullif(p_transaction, ''), transaction_id),
         updated_at = now()
   where reference_id = p_reference and status <> 'completed'
  returning * into pay;

  if not found then
    select * into pay from public.kouriplus_payments where reference_id = p_reference;
    if pay.purpose = 'topup' and pay.user_id is not null then
      select wallet_balance into new_bal from public.kouriplus_profiles where id = pay.user_id;
    end if;
    return new_bal;
  end if;

  if pay.purpose = 'topup' and pay.user_id is not null and not pay.credited then
    perform set_config('kouriplus.wallet_write', 'on', true);
    update public.kouriplus_profiles set wallet_balance = wallet_balance + pay.amount, updated_at = now()
     where id = pay.user_id returning wallet_balance into new_bal;
    update public.kouriplus_payments set credited = true where id = pay.id;
  end if;
  return new_bal;
end $$;

-- Debit wallet for ride payment (server only)
create or replace function public.kouriplus_debit_wallet(p_secret text, p_user_id uuid, p_amount numeric)
returns numeric language plpgsql security definer set search_path = public, kouriplus_private, extensions as $$
declare new_bal numeric;
begin
  perform kouriplus_private.check_secret(p_secret);
  perform set_config('kouriplus.wallet_write', 'on', true);
  update public.kouriplus_profiles set wallet_balance = wallet_balance - p_amount, updated_at = now()
   where id = p_user_id and wallet_balance >= p_amount returning wallet_balance into new_bal;
  if new_bal is null then raise exception 'insufficient_balance'; end if;
  return new_bal;
end $$;

revoke all on function public.kouriplus_create_payment(text, uuid, uuid, numeric, text, text, text, text, text, text) from public;
revoke all on function public.kouriplus_confirm_payment(text, text, text) from public;
revoke all on function public.kouriplus_debit_wallet(text, uuid, numeric) from public;
grant execute on function public.kouriplus_create_payment(text, uuid, uuid, numeric, text, text, text, text, text, text) to anon, authenticated, service_role;
grant execute on function public.kouriplus_confirm_payment(text, text, text) to anon, authenticated, service_role;
grant execute on function public.kouriplus_debit_wallet(text, uuid, numeric) to anon, authenticated, service_role;
