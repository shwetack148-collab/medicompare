import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase } from './lib/supabase'

const C = createContext()
export const useApp = () => useContext(C)
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
const PENDING_DOCTOR_KEY = 'mc_pending_doctor_application'

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => supabase ? null : read('mc_user', null))
  const [compare, setCompare] = useState([])
  const [appts, setAppts] = useState(() => supabase ? [] : read('mc_appts', []))
  const [doctors, setDoctors] = useState([])
  const [doctorProfile, setDoctorProfile] = useState(null)
  const [pending, setPending] = useState([])
  const [loadingAccount, setLoadingAccount] = useState(Boolean(supabase))
  const demo = !supabase

  const loadAppointments = useCallback(async (account) => {
    if (!supabase || !account) return
    const { data, error } = await supabase.from('appointments')
      .select('id,patient_id,doctor_id,clinic_id,appt_date,appt_time,reason,status,doctors(public_name,doctor_clinics(clinics(name)))')
      .order('created_at', { ascending: false })
    if (error) { console.error('Could not load appointments:', error.message); return }
    setAppts((data || []).map(a => ({ id:a.id, doctorId:a.doctor_id, doctor:a.doctors?.public_name ? `Dr. ${a.doctors.public_name}` : 'Doctor', clinic:a.doctors?.doctor_clinics?.[0]?.clinics?.name || '', patient:account.email, patientId:a.patient_id, date:a.appt_date, time:a.appt_time, reason:a.reason, status:a.status })))
  }, [])

  const loadDoctor = useCallback(async (account) => {
    if (!supabase || account?.role !== 'doctor') { setDoctorProfile(null); return }
    const { data, error } = await supabase.from('doctors').select('*,profiles(full_name,phone),doctor_specialities(specialities(name)),doctor_clinics(clinics(*)),doctor_documents(id,storage_path,document_type,original_name,created_at)').eq('user_id', account.id).maybeSingle()
    if (error) { console.error('Could not load doctor profile:', error.message); return }
    if (!data) { setDoctorProfile(null); return }
    const docs=await Promise.all((data.doctor_documents||[]).map(async doc=>{const {data:urlData}=await supabase.storage.from('doctor-documents').createSignedUrl(doc.storage_path,300);return {...doc,signed_url:urlData?.signedUrl}}))
    setDoctorProfile({...data,doctor_documents:docs})
  }, [])

  const loadAccount = useCallback(async authUser => {
    if (!authUser) { setUser(null); setDoctorProfile(null); setAppts([]); return null }
    const { data: profile, error } = await supabase.from('profiles').select('id,full_name,phone,role').eq('id', authUser.id).maybeSingle()
    if (error) throw error
    // The database profile is authoritative; auth metadata is never used to grant admin access.
    const account = { id:authUser.id, email:authUser.email, name:profile?.full_name || authUser.user_metadata?.full_name || authUser.email?.split('@')[0], phone:profile?.phone || '', role:profile?.role || 'patient' }
    setUser(account)
    await Promise.all([loadAppointments(account), loadDoctor(account)])
    return account
  }, [loadAppointments, loadDoctor])

  const loadPublicDoctors = useCallback(async () => {
    if (!supabase) return
    const { data, error } = await supabase.from('doctors').select('id,user_id,public_name,qualifications,experience_years,fee_inr,city,state,languages,photo_url,verification_status,doctor_specialities(specialities(name)),doctor_clinics(clinics(name,address,city,state))').eq('verification_status','approved')
    if (error) { console.error('Could not load approved doctors:', error.message); return }
    setDoctors((data || []).map(d => { const clinic=d.doctor_clinics?.[0]?.clinics; const photo=d.photo_url ? supabase.storage.from('doctor-photos').getPublicUrl(d.photo_url).data.publicUrl : null; return { id:d.id, name:d.public_name ? `Dr. ${d.public_name}` : 'Doctor', sp:d.doctor_specialities?.[0]?.specialities?.name || 'Not available', q:d.qualifications, qs:d.qualifications, exp:d.experience_years, fee:d.fee_inr, clinic:clinic?.name || 'Not available', address:clinic?.address, city:d.city || clinic?.city || '', rating:null, langs:d.languages, photo, demo:false, verified:true } }))
  }, [])

  const loadApplications = useCallback(async account => {
    if (!supabase || account?.role !== 'admin') { setPending([]); return null }
    const { data, error } = await supabase.from('doctors').select('id,user_id,qualifications,registration_number,experience_years,fee_inr,city,state,verification_status,profiles(full_name,phone),doctor_specialities(specialities(name)),doctor_clinics(clinics(name,address,city,state)),doctor_documents(id,storage_path,document_type,original_name)').order('created_at',{ascending:false})
    if (error) return error.message
    const applications=await Promise.all((data||[]).map(async doctor=>({...doctor,doctor_documents:await Promise.all((doctor.doctor_documents||[]).map(async doc=>{const {data:urlData}=await supabase.storage.from('doctor-documents').createSignedUrl(doc.storage_path,300);return {...doc,signed_url:urlData?.signedUrl}}))})))
    setPending(applications)
    return null
  }, [])

  useEffect(() => {
    if (!supabase) { localStorage.setItem('mc_user',JSON.stringify(user)); localStorage.setItem('mc_appts',JSON.stringify(appts)); return }
    let active=true
    const start=async()=>{ try { const {data,error}=await supabase.auth.getSession(); if(error) throw error; if(active) { const account=await loadAccount(data.session?.user || null); await Promise.all([loadPublicDoctors(),loadApplications(account)]) } } catch(e) { console.error('Could not initialize account:',e.message) } finally { if(active)setLoadingAccount(false) } }
    start()
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{ queueMicrotask(async()=>{ if(!active)return; try { const account=await loadAccount(session?.user || null); await loadApplications(account) } catch(e){console.error('Could not load account:',e.message)} }) })
    return()=>{active=false;subscription.unsubscribe()}
  }, [loadAccount,loadApplications,loadPublicDoctors])

  async function login(email,password) {
    if (!supabase) { setUser({email,role:'patient',name:email.split('@')[0]}); return null }
    const {data,error}=await supabase.auth.signInWithPassword({email,password}); if(error)return error.message
    try { const account=await loadAccount(data.user); if(account.role==='doctor'){const pendingApplication=read(PENDING_DOCTOR_KEY,null);if(pendingApplication){const saveError=await persistDoctorApplication(account,pendingApplication);if(saveError)return saveError}} await loadApplications(account); await loadPublicDoctors(); return {role:account.role} } catch(e){return e.message}
  }

  async function persistDoctorApplication(account, form) {
    if (!supabase || account?.role!=='doctor' || !form) return null
    const details=form.details || form
    const {data:existing,error:findError}=await supabase.from('doctors').select('id').eq('user_id',account.id).maybeSingle()
    if(findError)return findError.message
    const doctorValues={user_id:account.id,public_name:details.full_name||account.name,qualifications:details.qualifications,registration_number:details.registration_number,experience_years:Number(details.experience_years),fee_inr:Number(details.fee_inr),city:details.city,state:details.state,languages:Array.isArray(details.languages)?details.languages:details.languages?.split(',').map(x=>x.trim()).filter(Boolean)}
    let doctorId=existing?.id
    if(existing){const {error}=await supabase.from('doctors').update(doctorValues).eq('id',doctorId);if(error)return error.message}
    else {const {data,error}=await supabase.from('doctors').insert(doctorValues).select('id').single();if(error)return error.message;doctorId=data.id}
    let {data:speciality,error:specialityError}=await supabase.from('specialities').select('id').eq('name',details.speciality).maybeSingle()
    if(specialityError)return specialityError.message
    if(!speciality){const result=await supabase.from('specialities').insert({name:details.speciality}).select('id').single();speciality=result.data;specialityError=result.error;if(specialityError)return specialityError.message}
    const {error:linkError}=await supabase.from('doctor_specialities').upsert({doctor_id:doctorId,speciality_id:speciality.id});if(linkError)return linkError.message
    const {data:found,error:findClinicError}=await supabase.from('clinics').select('id').eq('name',details.clinic_name).eq('address',details.clinic_address).eq('city',details.city).maybeSingle()
    if(findClinicError)return findClinicError.message
    let clinicId=found?.id
    if(!clinicId){const {data:clinic,error:clinicError}=await supabase.from('clinics').insert({name:details.clinic_name,address:details.clinic_address,city:details.city,state:details.state}).select('id').single();if(clinicError)return clinicError.message;clinicId=clinic.id}
    if(clinicId){const {error}=await supabase.from('doctor_clinics').upsert({doctor_id:doctorId,clinic_id:clinicId});if(error)return error.message}
    if(details.photo instanceof File){const photoPath=`${account.id}/${doctorId}/${crypto.randomUUID()}-${details.photo.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;const {error}=await supabase.storage.from('doctor-photos').upload(photoPath,details.photo,{upsert:false});if(error)return error.message;const {error:updateError}=await supabase.from('doctors').update({photo_url:photoPath}).eq('id',doctorId);if(updateError)return updateError.message}
    for(const file of form.files || []){
      const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,'_'),path=`${account.id}/${doctorId}/${crypto.randomUUID()}-${safeName}`
      const {error:uploadError}=await supabase.storage.from('doctor-documents').upload(path,file,{upsert:false});if(uploadError)return uploadError.message
      const {error:metaError}=await supabase.from('doctor_documents').insert({doctor_id:doctorId,storage_path:path,document_type:file.type.startsWith('image/')?'registration':'registration',original_name:file.name});if(metaError)return metaError.message
    }
    localStorage.removeItem(PENDING_DOCTOR_KEY)
    await loadDoctor(account)
    return null
  }

  
async function register(form) {
  const role = form.role === 'doctor' ? 'doctor' : 'patient';

  if (!supabase) {
    setUser({
      email: form.email,
      name: form.name,
      phone: form.phone,
      role
    });
    return null;
  }

  // Explicitly send the selected role to Supabase Auth metadata.
  const signupData = {
    full_name: form.name,
    phone: form.phone,
    role: role
  };

  console.log('MediCompare signup role:', signupData.role);

  const { data, error } = await supabase.auth.signUp({
    email: form.email,
    password: form.password,
    options: {
      data: signupData
    }
  });

  if (error) return error.message;

  // Save doctor application details for completion after email confirmation.
  if (role === 'doctor') {
    localStorage.setItem(
      PENDING_DOCTOR_KEY,
      JSON.stringify({
        details: form.details,
        files: []
      })
    );
  }

  if (!data.session) {
    return 'Account created. Confirm your email, then log in to finish saving your doctor application.';
  }

  try {
    const account = await loadAccount(data.user);

    if (role === 'doctor') {
      const saveError = await persistDoctorApplication(account, form);
      if (saveError) return saveError;
    }

    return null;
  } catch (e) {
    return e.message;
  }
}

  async function completePendingDoctorApplication(account=user) {
    const saved=read(PENDING_DOCTOR_KEY,null);if(!saved)return null
    const error=await persistDoctorApplication(account,saved);if(!error)await loadApplications(account);return error
  }

  async function logout(){if(supabase){const {error}=await supabase.auth.signOut();if(error)return error.message}setUser(null);setAppts([]);setDoctorProfile(null);return null}
  const toggleCompare=id=>setCompare(current=>current.includes(id)?current.filter(x=>x!==id):current.length<3?[...current,id]:(alert('You can compare up to 3 doctors.'),current))

  async function addAppt(a){
    if(!supabase)return 'Appointment requests require a connected Supabase project.'
    if(user?.role!=='patient')return 'Log in as a patient to request an appointment.'
    const {data:clinic}=await supabase.from('doctor_clinics').select('clinic_id').eq('doctor_id',a.doctorId).limit(1).maybeSingle()
    const {error}=await supabase.from('appointments').insert({patient_id:user.id,doctor_id:a.doctorId,clinic_id:clinic?.clinic_id || null,appt_date:a.date,appt_time:a.time,reason:a.reason})
    if(error)return error.message
    await loadAppointments(user);return null
  }
  async function setStatus(id,status){
    if(!supabase)return 'Appointment updates require a connected Supabase project.'
    const {error}=await supabase.from('appointments').update({status}).eq('id',id);if(error)return error.message;await loadAppointments(user);return null
  }
  async function updateDoctorProfile(values){
    if(!supabase || user?.role!=='doctor' || !doctorProfile)return 'Doctor profile is unavailable.'
    const allowed={fee_inr:Number(values.fee_inr),city:values.city,state:values.state,languages:values.languages.split(',').map(x=>x.trim()).filter(Boolean),qualifications:values.qualifications}
    const {error}=await supabase.from('doctors').update(allowed).eq('id',doctorProfile.id);if(error)return error.message;await loadDoctor(user);return null
  }
  async function uploadDoctorDocuments(files){
    if(!supabase || user?.role!=='doctor' || !doctorProfile)return 'Doctor profile is unavailable.'
    for(const file of files){const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,'_'),path=`${user.id}/${doctorProfile.id}/${crypto.randomUUID()}-${safeName}`;const {error}=await supabase.storage.from('doctor-documents').upload(path,file,{upsert:false});if(error)return error.message;const {error:metaError}=await supabase.from('doctor_documents').insert({doctor_id:doctorProfile.id,storage_path:path,document_type:'registration',original_name:file.name});if(metaError)return metaError.message}
    await loadDoctor(user);return null
  }
  async function review(id,status){if(user?.role!=='admin')return 'Admin access required.';const {error}=await supabase.from('doctors').update({verification_status:status}).eq('id',id);if(error)return error.message;await loadApplications(user);await loadPublicDoctors();return null}

  return <C.Provider value={{user,setUser,compare,toggleCompare,appts,addAppt,setStatus,doctors,doctorProfile,pending,review,login,register,logout,demo,loadingAccount,updateDoctorProfile,uploadDoctorDocuments,completePendingDoctorApplication}}>{children}</C.Provider>
}
