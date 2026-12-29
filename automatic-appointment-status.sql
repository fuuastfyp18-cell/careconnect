-- CareConnect automatic appointment status updates (Pakistan time: Asia/Karachi)
-- Run this in Supabase SQL Editor AFTER the original schema has been created.
-- This schedule-based workflow does NOT claim that a patient checked in or that a doctor actually began a consultation.

-- 1) Store the actual scheduled start time as a timezone-aware timestamp.
alter table public.appointments
  add column if not exists scheduled_at timestamptz;

-- 2) Keep scheduled_at in sync with the existing date + time text fields.
create or replace function public.set_appointment_scheduled_at()
returns trigger
language plpgsql
as $$
begin
  if new.date is not null and nullif(trim(new.time), '') is not null then
    new.scheduled_at := (new.date + trim(new.time)::time) at time zone 'Asia/Karachi';
  else
    new.scheduled_at := null;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_set_appointment_scheduled_at on public.appointments;
create trigger trg_set_appointment_scheduled_at
before insert or update of date, time on public.appointments
for each row execute function public.set_appointment_scheduled_at();

-- Backfill appointments that already exist.
update public.appointments
set scheduled_at = (date + trim(time)::time) at time zone 'Asia/Karachi'
where date is not null and nullif(trim(time), '') is not null;

-- 3) Move status forward according to the appointment's scheduled time.
-- The appointment is marked "Appointment Started" at its scheduled start,
-- and "Appointment Time Passed" 60 minutes later.
create or replace function public.update_appointment_statuses_by_schedule()
returns void
language sql
security definer
set search_path = public
as $$
  update public.appointments
  set status = case
    when now() < scheduled_at then 'Confirmed'
    when now() < scheduled_at + interval '60 minutes' then 'Appointment Started'
    else 'Appointment Time Passed'
  end
  where scheduled_at is not null
    and status in ('Confirmed', 'Appointment Started')
    and now() >= scheduled_at;
$$;

-- 4) Run the updater every minute using Supabase pg_cron.
create extension if not exists pg_cron with schema pg_catalog;

select cron.unschedule(jobid)
from cron.job
where jobname = 'careconnect-update-appointment-statuses';

select cron.schedule(
  'careconnect-update-appointment-statuses',
  '* * * * *',
  $$select public.update_appointment_statuses_by_schedule();$$
);
