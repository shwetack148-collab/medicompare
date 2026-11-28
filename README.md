# MediCompare (academic demo)
Doctor discovery and appointment comparison. React + Vite + Tailwind + Lucide + Supabase.

## Real listings
Find Doctors shows two real listings compiled from public pages (sriraghavaclinic.com, currexhospital.com/dr-manjunath). Fees, photos, ratings and reviews are not shown because none were confirmed or permitted. Edit `REAL_DOCTORS` in `src/data/sample.js` to add more; use `null` for unconfirmed fields.

## Run (Windows PowerShell)
```
cd medicompare
npm install
npm run dev
```
Open http://localhost:5173. With no `.env` file it runs in **DEMO MODE**: local sample data, simulated login and bookings (NOT secure, NOT a real backend).
Demo logins: any email/password. Choose role Patient, Doctor, or Admin (demo) on the login page.

## Supabase (optional, untested)
1. Create a project at supabase.com. 2. Run `supabase-schema.sql` in the SQL Editor. 3. Copy `.env.example` to `.env`, fill URL + anon key (never the service-role key). 4. Restart `npm run dev`.
Login/registration then use Supabase Auth; the rest of the data is still local sample data until wired up.

## Features
Landing page, search, filters, sorting, compare up to 3, doctor profiles, simulated appointment requests with duplicate-slot prevention, patient/doctor/admin dashboards, admin approve/reject, responsive nav, INR, Indian cities/states. All doctors are fictional (DEMO DATA label, never "verified").

## Future work
Wire all pages to Supabase, real file uploads to a private bucket, reviews, notifications, NMC/State Council verification, availability calendar.

## Examiner explanation
"MediCompare lets patients compare doctors by fee, experience, rating and location, then request appointments. It has three roles: patients, doctors (who stay pending until an admin verifies them) and admins. The frontend is complete and runs in demo mode with clearly labelled fictional data. The SQL schema includes row-level security so doctors cannot approve themselves, and it is ready to connect to Supabase."
