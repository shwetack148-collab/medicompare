-- MediCompare schema. Run in Supabase > SQL Editor. NOT yet tested against a live project.
create table profiles(id uuid primary key references auth.users on delete cascade,full_name text,phone text,role text not null default 'patient' check(role in('patient','doctor','admin')),created_at timestamptz default now());
create table specialities(id serial primary key,name text unique not null);
create table doctors(id uuid primary key default gen_random_uuid(),user_id uuid unique references profiles(id) on delete cascade,qualifications text,registration_number text,experience_years int check(experience_years>=0),fee_inr numeric(8,2) check(fee_inr>=0),city text,state text,languages text[],photo_url text,verification_status text not null default 'pending' check(verification_status in('pending','approved','rejected')),created_at timestamptz default now());
create table doctor_specialities(doctor_id uuid references doctors on delete cascade,speciality_id int references specialities,primary key(doctor_id,speciality_id));
create table clinics(id uuid primary key default gen_random_uuid(),name text not null,address text,city text,state text);
create table doctor_clinics(doctor_id uuid references doctors on delete cascade,clinic_id uuid references clinics on delete cascade,primary key(doctor_id,clinic_id));
create table availability(id uuid primary key default gen_random_uuid(),doctor_id uuid references doctors on delete cascade,clinic_id uuid references clinics,weekday int check(weekday between 0 and 6),start_time time,end_time time);
create table appointments(id uuid primary key default gen_random_uuid(),patient_id uuid references profiles not null,doctor_id uuid references doctors not null,clinic_id uuid references clinics,appt_date date not null,appt_time time not null,reason text,status text not null default 'pending' check(status in('pending','confirmed','rejected','cancelled','completed')),created_at timestamptz default now());
create unique index no_double_booking on appointments(doctor_id,clinic_id,appt_date,appt_time) where status in('pending','confirmed');
create table doctor_documents(id uuid primary key default gen_random_uuid(),doctor_id uuid references doctors on delete cascade,storage_path text not null,created_at timestamptz default now());
create table reviews(id uuid primary key default gen_random_uuid(),doctor_id uuid references doctors on delete cascade,patient_id uuid references profiles,rating int check(rating between 1 and 5),comment text,created_at timestamptz default now());
create table notifications(id uuid primary key default gen_random_uuid(),user_id uuid references profiles on delete cascade,message text,read boolean default false,created_at timestamptz default now());
create table audit_logs(id uuid primary key default gen_random_uuid(),actor_id uuid,action text,target text,created_at timestamptz default now());
create index on doctors(city);create index on appointments(patient_id);create index on appointments(doctor_id);

create function is_admin() returns boolean language sql security definer as $$select exists(select 1 from profiles where id=auth.uid() and role='admin')$$;
-- stop users making themselves admin / doctors approving themselves
create function guard_profile() returns trigger language plpgsql as $$begin if new.role<>old.role and not is_admin() then raise exception 'role change not allowed';end if;return new;end$$;
create trigger t_guard_profile before update on profiles for each row execute function guard_profile();
create function guard_doctor() returns trigger language plpgsql as $$begin if new.verification_status<>old.verification_status and not is_admin() then raise exception 'only admins can change verification';end if;return new;end$$;
create trigger t_guard_doctor before update on doctors for each row execute function guard_doctor();

alter table profiles enable row level security;alter table doctors enable row level security;alter table appointments enable row level security;alter table doctor_documents enable row level security;alter table reviews enable row level security;alter table notifications enable row level security;alter table audit_logs enable row level security;
create policy p_self on profiles for select using(id=auth.uid() or is_admin());
create policy p_ins on profiles for insert with check(id=auth.uid() and role='patient');
create policy p_upd on profiles for update using(id=auth.uid() or is_admin());
create policy d_public on doctors for select using(verification_status='approved' or user_id=auth.uid() or is_admin());
create policy d_ins on doctors for insert with check(user_id=auth.uid() and verification_status='pending');
create policy d_upd on doctors for update using(user_id=auth.uid() or is_admin());
create policy a_sel on appointments for select using(patient_id=auth.uid() or doctor_id in(select id from doctors where user_id=auth.uid()) or is_admin());
create policy a_ins on appointments for insert with check(patient_id=auth.uid());
create policy a_upd on appointments for update using(patient_id=auth.uid() or doctor_id in(select id from doctors where user_id=auth.uid()) or is_admin());
create policy doc_own on doctor_documents for all using(doctor_id in(select id from doctors where user_id=auth.uid()) or is_admin());
create policy r_read on reviews for select using(true);create policy r_ins on reviews for insert with check(patient_id=auth.uid());
create policy n_own on notifications for all using(user_id=auth.uid());
create policy l_admin on audit_logs for select using(is_admin());
-- Documents: create a PRIVATE storage bucket named 'doctor-documents' (Storage > New bucket, Public OFF).
-- Make an admin: after signing up, run: update profiles set role='admin' where id='<your-user-uuid>';
