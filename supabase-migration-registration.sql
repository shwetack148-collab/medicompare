-- MediCompare existing-project migration. Review object names/types before running.
-- This migration assumes the tables/columns from supabase-schema.sql already exist.
-- It does not drop tables, disable RLS, create public admin signup, or rewrite existing users.
begin;

-- Auth trigger: public signup can create only patient/doctor profiles. Existing profile rows
-- are left untouched; existing users must be reviewed and corrected by an authorized operator.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare requested_role text;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'role', 'patient');
  if requested_role not in ('patient','doctor') then requested_role := 'patient'; end if;
  insert into public.profiles(id, full_name, phone, role)
  values(new.id, nullif(new.raw_user_meta_data ->> 'full_name',''), nullif(new.raw_user_meta_data ->> 'phone',''), requested_role)
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Backfill only missing profile rows. Existing profile data/roles are never overwritten.
insert into public.profiles(id, full_name, phone, role)
select u.id,
       nullif(u.raw_user_meta_data ->> 'full_name',''),
       nullif(u.raw_user_meta_data ->> 'phone',''),
       case when u.raw_user_meta_data ->> 'role' in ('patient','doctor')
            then u.raw_user_meta_data ->> 'role' else 'patient' end
from auth.users u
on conflict (id) do nothing;

-- RLS helpers and update guards. Admin role assignment stays a controlled database operation.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create or replace function public.guard_profile_update()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Only an administrator can change a profile role';
  end if;
  return new;
end;
$$;
drop trigger if exists t_guard_profile on public.profiles;
create trigger t_guard_profile before update on public.profiles
for each row execute function public.guard_profile_update();

create or replace function public.guard_doctor_verification()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.verification_status is distinct from old.verification_status and not public.is_admin() then
    raise exception 'Only an administrator can change doctor verification';
  end if;
  return new;
end;
$$;
drop trigger if exists t_guard_doctor on public.doctors;
create trigger t_guard_doctor before update on public.doctors
for each row execute function public.guard_doctor_verification();

-- New metadata columns used by frontend document submissions.
alter table public.doctor_documents add column if not exists document_type text not null default 'registration';
alter table public.doctor_documents add column if not exists original_name text;
alter table public.doctors add column if not exists public_name text;
update public.doctors d set public_name=p.full_name from public.profiles p where p.id=d.user_id and d.public_name is null;

-- Ensure RLS remains enabled for tables used by the application.
alter table public.profiles enable row level security;
alter table public.specialities enable row level security;
alter table public.doctors enable row level security;
alter table public.doctor_specialities enable row level security;
alter table public.clinics enable row level security;
alter table public.doctor_clinics enable row level security;
alter table public.appointments enable row level security;
alter table public.doctor_documents enable row level security;

-- Drop/recreate only this migration's named policies. Audit other same-table policies first;
-- PostgreSQL permissive policies OR together, so conflicting broad policies must be removed.
-- Remove the policy names created by this repository's original supabase-schema.sql.
drop policy if exists p_self on public.profiles;
drop policy if exists p_ins on public.profiles;
drop policy if exists p_upd on public.profiles;
drop policy if exists d_public on public.doctors;
drop policy if exists d_ins on public.doctors;
drop policy if exists d_upd on public.doctors;
drop policy if exists a_sel on public.appointments;
drop policy if exists a_ins on public.appointments;
drop policy if exists a_upd on public.appointments;
drop policy if exists doc_own on public.doctor_documents;
drop policy if exists mc_profile_self_select on public.profiles;
create policy mc_profile_self_select on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());
drop policy if exists mc_profile_self_insert on public.profiles;
create policy mc_profile_self_insert on public.profiles for insert to authenticated
with check (id = auth.uid() and role in ('patient','doctor'));
drop policy if exists mc_profile_self_update on public.profiles;
create policy mc_profile_self_update on public.profiles for update to authenticated
using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

drop policy if exists mc_doctor_read on public.doctors;
create policy mc_doctor_read on public.doctors for select to authenticated
using (verification_status = 'approved' or user_id = auth.uid() or public.is_admin());
drop policy if exists mc_doctor_public_read on public.doctors;
create policy mc_doctor_public_read on public.doctors for select to anon
using (verification_status = 'approved');
drop policy if exists mc_doctor_insert on public.doctors;
create policy mc_doctor_insert on public.doctors for insert to authenticated
with check (user_id = auth.uid() and verification_status = 'pending'
  and exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='doctor'));
drop policy if exists mc_doctor_update on public.doctors;
create policy mc_doctor_update on public.doctors for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check ((user_id = auth.uid() and exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='doctor')) or public.is_admin());

drop policy if exists mc_specialities_read on public.specialities;
create policy mc_specialities_read on public.specialities for select to anon, authenticated using (true);
drop policy if exists mc_specialities_insert on public.specialities;
create policy mc_specialities_insert on public.specialities for insert to authenticated with check (true);
drop policy if exists mc_doctor_specialities_read on public.doctor_specialities;
create policy mc_doctor_specialities_read on public.doctor_specialities for select to anon, authenticated using (exists(select 1 from public.doctors d where d.id=doctor_id and d.verification_status='approved') or exists(select 1 from public.doctors d where d.id=doctor_id and (d.user_id=auth.uid() or public.is_admin())));
drop policy if exists mc_doctor_specialities_write on public.doctor_specialities;
create policy mc_doctor_specialities_write on public.doctor_specialities for all to authenticated
using (exists(select 1 from public.doctors d where d.id=doctor_id and (d.user_id=auth.uid() or public.is_admin())))
with check (exists(select 1 from public.doctors d where d.id=doctor_id and (d.user_id=auth.uid() or public.is_admin())));

drop policy if exists mc_clinics_read on public.clinics;
create policy mc_clinics_read on public.clinics for select to anon, authenticated using (true);
drop policy if exists mc_clinics_insert on public.clinics;
create policy mc_clinics_insert on public.clinics for insert to authenticated with check (true);
drop policy if exists mc_doctor_clinics_read on public.doctor_clinics;
create policy mc_doctor_clinics_read on public.doctor_clinics for select to anon, authenticated using (exists(select 1 from public.doctors d where d.id=doctor_id and d.verification_status='approved') or exists(select 1 from public.doctors d where d.id=doctor_id and (d.user_id=auth.uid() or public.is_admin())));
drop policy if exists mc_doctor_clinics_write on public.doctor_clinics;
create policy mc_doctor_clinics_write on public.doctor_clinics for all to authenticated
using (exists(select 1 from public.doctors d where d.id=doctor_id and (d.user_id=auth.uid() or public.is_admin())))
with check (exists(select 1 from public.doctors d where d.id=doctor_id and (d.user_id=auth.uid() or public.is_admin())));

drop policy if exists mc_appointment_select on public.appointments;
create policy mc_appointment_select on public.appointments for select to authenticated
using (patient_id=auth.uid() or exists(select 1 from public.doctors d where d.id=doctor_id and d.user_id=auth.uid()) or public.is_admin());
drop policy if exists mc_appointment_insert on public.appointments;
create policy mc_appointment_insert on public.appointments for insert to authenticated
with check (patient_id=auth.uid() and exists(select 1 from public.doctors d where d.id=doctor_id and d.verification_status='approved'));
drop policy if exists mc_appointment_update on public.appointments;
create policy mc_appointment_update on public.appointments for update to authenticated
using (patient_id=auth.uid() or exists(select 1 from public.doctors d where d.id=doctor_id and d.user_id=auth.uid()) or public.is_admin())
with check (patient_id=auth.uid() or exists(select 1 from public.doctors d where d.id=doctor_id and d.user_id=auth.uid()) or public.is_admin());

create or replace function public.guard_appointment_update()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if public.is_admin() then return new; end if;
  if old.patient_id = auth.uid() then
    if new.patient_id is distinct from old.patient_id or new.doctor_id is distinct from old.doctor_id
       or new.clinic_id is distinct from old.clinic_id or new.appt_date is distinct from old.appt_date
       or new.appt_time is distinct from old.appt_time or new.reason is distinct from old.reason
       or new.status <> 'cancelled' then
      raise exception 'Patients may only cancel their own appointments';
    end if;
  elsif exists(select 1 from public.doctors d where d.id=old.doctor_id and d.user_id=auth.uid()) then
    if new.patient_id is distinct from old.patient_id or new.doctor_id is distinct from old.doctor_id
       or new.clinic_id is distinct from old.clinic_id or new.appt_date is distinct from old.appt_date
       or new.appt_time is distinct from old.appt_time or new.reason is distinct from old.reason
       or old.status <> 'pending' or new.status not in ('confirmed','rejected') then
      raise exception 'Doctors may only confirm or reject pending appointments';
    end if;
  else
    raise exception 'Not authorized to update this appointment';
  end if;
  return new;
end;
$$;
drop trigger if exists mc_guard_appointment_update on public.appointments;
create trigger mc_guard_appointment_update before update on public.appointments
for each row execute function public.guard_appointment_update();

drop policy if exists mc_doctor_documents_select on public.doctor_documents;
create policy mc_doctor_documents_select on public.doctor_documents for select to authenticated
using (exists(select 1 from public.doctors d where d.id=doctor_id and (d.user_id=auth.uid() or public.is_admin())));
drop policy if exists mc_doctor_documents_insert on public.doctor_documents;
create policy mc_doctor_documents_insert on public.doctor_documents for insert to authenticated
with check (exists(select 1 from public.doctors d where d.id=doctor_id and d.user_id=auth.uid()));

-- Private bucket. Existing bucket settings are preserved; verify it is not public in Storage UI.
insert into storage.buckets(id,name,public) values('doctor-documents','doctor-documents',false)
on conflict (id) do nothing;
-- Profile photos are public display assets; medical registration files remain in the private bucket.
insert into storage.buckets(id,name,public) values('doctor-photos','doctor-photos',true)
on conflict (id) do nothing;
drop policy if exists mc_doctor_storage_read on storage.objects;
create policy mc_doctor_storage_read on storage.objects for select to authenticated
using (bucket_id='doctor-documents' and (public.is_admin() or (storage.foldername(name))[1]=auth.uid()::text));
drop policy if exists mc_doctor_storage_insert on storage.objects;
create policy mc_doctor_storage_insert on storage.objects for insert to authenticated
with check (bucket_id='doctor-documents' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists mc_doctor_photo_read on storage.objects;
create policy mc_doctor_photo_read on storage.objects for select to anon, authenticated
using (bucket_id='doctor-photos');
drop policy if exists mc_doctor_photo_insert on storage.objects;
create policy mc_doctor_photo_insert on storage.objects for insert to authenticated
with check (bucket_id='doctor-photos' and (storage.foldername(name))[1]=auth.uid()::text);

commit;

-- One-time admin bootstrap (run separately only after confirming the target UUID):
-- update public.profiles set role='admin' where id='<trusted existing auth.users UUID>';
-- For existing accounts, inspect auth.users metadata and profiles, then correct rows deliberately;
-- the auth trigger above does not backfill/update existing profiles.
