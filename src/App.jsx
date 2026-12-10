import {useState,useEffect} from 'react'
import {Routes,Route,Link,Navigate,useNavigate,useParams} from 'react-router-dom'
import {Stethoscope,Menu,X,Star,MapPin,GitCompare,ShieldCheck,Search,BadgeCheck,ExternalLink} from 'lucide-react'
import {useApp} from './context'
import {supabase} from './lib/supabase'
import {DOCTORS,REAL_DOCTORS,ALL,LISTING_LABEL,SPECIALITIES,CITIES,STATES,SLOTS} from './data/sample'

const Demo=()=><span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">SAMPLE · NOT A REAL DOCTOR</span>
const Page=({t,children})=><main className="mx-auto max-w-6xl px-4 py-8"><h1 className="mb-6 text-3xl font-bold text-blue-900">{t}</h1>{children}</main>

function Nav(){
  const {user,logout,compare}=useApp();const [o,setO]=useState(false)
 const L=[['/','Home'],['/doctors','Find Doctors'],['/doctors','Specialities'],['/about','About Us'],['/contact','Contact']]
 const dash=user&&`/${user.role}`
 return <header className="sticky top-0 z-10 bg-white shadow"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
 <Link to="/" className="flex items-center gap-2 text-xl font-bold text-teal-700"><Stethoscope/>MediCompare</Link>
 <nav className={`${o?'flex':'hidden'} absolute left-0 top-14 w-full flex-col gap-3 bg-white p-4 shadow md:static md:flex md:w-auto md:flex-row md:items-center md:p-0 md:shadow-none`} onClick={()=>setO(false)}>
  {L.map(([to,n])=><Link key={n} to={to} className="font-medium hover:text-teal-600">{n}</Link>)}
  {compare.length>0&&<Link to="/compare" className="font-medium text-blue-700">Compare ({compare.length})</Link>}
  {user?<><Link to={dash} className="btn">Dashboard</Link><button className="btn btn2" onClick={logout}>Logout</button></>:<><Link to="/login" className="font-medium">Login</Link><Link to="/register" className="btn">Register</Link></>}
 </nav><button className="md:hidden" onClick={()=>setO(!o)}>{o?<X/>:<Menu/>}</button></div></header>}

 const NA='Not available'
const Av=({d,big})=>d.photo?<img src={d.photo} className={`${big?'h-24 w-24':'h-16 w-16'} rounded-full bg-blue-100 object-cover`} alt=""/>:<div className={`${big?'h-24 w-24 text-2xl':'h-16 w-16'} flex shrink-0 items-center justify-center rounded-full bg-teal-100 font-bold text-teal-700`}>{d.name.replace('Dr. ','').split(' ').map(w=>w[0]).slice(0,2).join('')}</div>
const Tag=({d})=>d.demo?<Demo/>:<p className="rounded bg-slate-100 p-2 text-xs text-slate-600">{LISTING_LABEL}</p>
function DoctorCard({d}){
 const {compare,toggleCompare}=useApp()
 return <div className="card flex flex-col gap-2"><div className="flex gap-3"><Av d={d}/>
 <div><h3 className="font-bold">{d.name}</h3><p className="text-teal-700">{d.sp}</p><p className="text-sm text-slate-500">{d.qs||d.q}{d.exp!=null&&` · ${d.exp} yrs`}</p></div></div>
 <p className="text-sm"><MapPin className="inline h-4 w-4"/> {d.clinic}, {d.city}</p>
 <div className="flex items-center justify-between"><span className="text-lg font-bold">{d.fee!=null?`₹${d.fee}`:<span className="text-sm font-normal text-slate-500">Fee: {NA}</span>}</span>{d.rating!=null&&<span><Star className="inline h-4 w-4 fill-amber-400 text-amber-400"/> {d.rating}</span>}</div>
 {d.demo&&<p className="text-sm text-slate-500">{d.days}</p>}<Tag d={d}/>
 <div className="mt-auto flex gap-2"><Link className="btn flex-1" to={`/doctors/${d.id}`}>View Profile</Link>
 <button className={`btn ${compare.includes(d.id)?'':'btn2'}`} onClick={()=>toggleCompare(d.id)}><GitCompare className="h-4 w-4"/>{compare.includes(d.id)?'Added':'Compare'}</button></div></div>}

function Home(){
 const nav=useNavigate();const {doctors}=useApp();const [q,setQ]=useState({name:'',sp:'',city:''})
 const go=()=>nav(`/doctors?name=${q.name}&sp=${q.sp}&city=${q.city}`)
 return <>
 <section className="bg-gradient-to-br from-blue-700 to-teal-500 px-4 py-20 text-center text-white">
 <h1 className="mx-auto max-w-3xl text-4xl font-extrabold md:text-5xl">Find the Right Doctor. Compare. Choose. Book.</h1>
 <div className="mx-auto mt-8 grid max-w-4xl gap-2 rounded-2xl bg-white p-3 text-slate-800 md:grid-cols-4">
 <input className="input" placeholder="Doctor name" value={q.name} onChange={e=>setQ({...q,name:e.target.value})}/>
 <select className="input" value={q.sp} onChange={e=>setQ({...q,sp:e.target.value})}><option value="">Speciality</option>{SPECIALITIES.map(s=><option key={s}>{s}</option>)}</select>
 <select className="input" value={q.city} onChange={e=>setQ({...q,city:e.target.value})}><option value="">City</option>{CITIES.map(s=><option key={s}>{s}</option>)}</select>
 <button className="btn" onClick={go}><Search className="h-4 w-4"/>Search</button></div></section>
 <Page t="Popular Specialities"><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{SPECIALITIES.map(s=><Link key={s} to={`/doctors?sp=${s}`} className="card text-center font-semibold text-blue-800">{s}</Link>)}</div>
 <h2 className="mb-4 mt-10 text-2xl font-bold">Featured Doctors</h2><p className="mb-4 text-sm text-slate-600">Approved doctors are listed from MediCompare profiles. Independent directory profiles are not verified by MediCompare.</p><div className="grid gap-4 md:grid-cols-3">{[...doctors,...REAL_DOCTORS].map(d=><DoctorCard key={d.id} d={d}/>)}</div>
 <h2 className="mb-4 mt-10 text-2xl font-bold">How MediCompare Works</h2><div className="grid gap-4 md:grid-cols-3">{['1. Search doctors','2. Compare fees, experience, ratings','3. Request an appointment'].map(s=><div key={s} className="card font-semibold">{s}</div>)}</div>
 <h2 className="mb-4 mt-10 text-2xl font-bold">Why Choose MediCompare</h2><div className="grid gap-4 md:grid-cols-3">{['Show fees when publicly available','Listing sources are clearly identified','Designed for doctor discovery across India'].map(s=><div key={s} className="card"><ShieldCheck className="mb-2 text-teal-600"/>{s}</div>)}</div>
 <h2 className="mb-4 mt-10 text-2xl font-bold">Testimonials <span className="text-sm text-amber-700">(sample testimonials)</span></h2><div className="grid gap-4 md:grid-cols-2">{['“Easy to compare fees.” — Sample Patient A','“Clean and simple.” — Sample Patient B'].map(s=><div key={s} className="card italic">{s}</div>)}</div></Page></>}
function Doctors(){

const {doctors}=useApp();const p=new URLSearchParams(location.search)
 const [f,setF]=useState({name:p.get('name')||'',sp:p.get('sp')||'',city:p.get('city')||'',fee:5000,exp:0,rating:0,sort:'low',demo:!supabase})
 const set=k=>e=>setF({...f,[k]:e.target.value})
 let r=[...doctors,...REAL_DOCTORS,...(f.demo?DOCTORS:[])].filter(d=>d.name.toLowerCase().includes(f.name.toLowerCase())&&(!f.sp||d.sp===f.sp)&&(!f.city||d.city===f.city)&&(d.fee==null?f.fee>=5000:d.fee<=f.fee)&&(d.exp==null?f.exp===0:d.exp>=f.exp)&&(d.rating==null?f.rating===0:d.rating>=f.rating))
 const k={low:'fee',high:'fee',exp:'exp',rating:'rating'}[f.sort],sg=f.sort==='low'?1:-1,v=d=>d[k]==null?Infinity:sg*d[k]
 r=[...r].sort((a,b)=>v(a)===v(b)?0:v(a)-v(b))
 return <Page t="Find Doctors"><p className="mb-4 text-sm text-slate-600">Independent listings are compiled from each doctor's or hospital's public website. Fictional sample profiles are labelled clearly and are not real doctors. Missing details are shown as "Not available". MediCompare does not book appointments with independently listed doctors.</p>
 <div className="card mb-6 grid gap-2 md:grid-cols-4">
 <input className="input" placeholder="Name" value={f.name} onChange={set('name')}/>
 <select className="input" value={f.sp} onChange={set('sp')}><option value="">All specialities</option>{SPECIALITIES.map(s=><option key={s}>{s}</option>)}</select>
 <select className="input" value={f.city} onChange={set('city')}><option value="">All cities</option>{CITIES.map(s=><option key={s}>{s}</option>)}</select>
 <select className="input" value={f.sort} onChange={set('sort')}><option value="low">Lowest fee</option><option value="high">Highest fee</option><option value="exp">Most experienced</option><option value="rating">Highest rated</option></select>
 <label className="text-sm">Max fee ₹{f.fee}<input type="range" min="300" max="5000" step="100" value={f.fee} onChange={e=>setF({...f,fee:+e.target.value})} className="w-full"/></label>
 <select className="input" onChange={e=>setF({...f,exp:+e.target.value})}><option value="0">Any experience</option><option value="5">5+ yrs</option><option value="10">10+ yrs</option><option value="15">15+ yrs</option></select>
 <select className="input" onChange={e=>setF({...f,rating:+e.target.value})}><option value="0">Any rating</option><option value="4">4+</option><option value="4.5">4.5+</option></select>
 {!supabase&&<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.demo} onChange={e=>setF({...f,demo:e.target.checked})}/>Also show fictional DEMO doctors</label>}</div>
 <p className="mb-4 text-xs text-slate-500">Fee, experience and rating filters hide a doctor only when you narrow them; unknown values are never guessed. Rating data is not collected for real listings.</p>
 <p className="mb-3 text-sm text-slate-600">Showing {r.length} profile(s).</p><div className="grid gap-4 md:grid-cols-3">{r.map(d=><DoctorCard key={d.id} d={d}/>)}</div>{!r.length&&<p>No doctors match your filters. Try clearing a filter or increasing the maximum fee.</p>}</Page>}

function Details(){
 const {id}=useParams();const {user,addAppt,doctors}=useApp();const d=[...doctors,...REAL_DOCTORS,...DOCTORS].find(x=>x.id===id);const nav=useNavigate()
 const [a,setA]=useState({date:'',time:SLOTS[0],reason:''});const [m,setM]=useState('')
 if(!d)return <Page t="Doctor not found"/>
 const submit = async () => {
  if (!user) return nav('/login')

if (!a.date || !a.reason) {
    return setM('Fill date and reason.')
  }

  setM('Saving appointment request...')

  const error = await addAppt({
    doctorId: d.id,
    doctor: d.name,
    clinic: d.clinic,
    patient: user.email,
    ...a
  }) 
  
 setM(error || 'Appointment request saved successfully!')
}
  const Row=({l,v})=><p><b>{l}:</b> {v||NA}</p>
 return <Page t={d.name}><div className="grid gap-6 md:grid-cols-2"><div className="card space-y-1"><Av d={d} big/><Tag d={d}/>
 <Row l="Speciality" v={d.sp}/><Row l="Qualifications" v={d.q}/><Row l="Experience" v={d.exp!=null&&`${d.exp}+ years`}/><Row l="Consultation fee" v={d.fee!=null&&`₹${d.fee}`}/>
 <Row l="Clinic / hospital" v={d.clinic}/><Row l="Address" v={d.address||`${d.city}`}/><Row l="Timings" v={d.days}/><Row l="Languages" v={d.langs&&d.langs.join(', ')}/>
 {d.interests&&<Row l="Areas of interest (per source)" v={d.interests}/>}
 {d.demo?<p className="italic">Sample review: “Helpful and polite.” <span className="text-xs">(sample)</span></p>
 :<><a href={d.source} target="_blank" rel="noopener noreferrer" className="btn mt-2"><ExternalLink className="h-4 w-4"/>View original profile</a>
 <p><Link className="text-sm text-blue-700 underline" to={`/correction/${d.id}`}>Request profile correction or removal</Link></p></>}</div>
 {(d.demo||d.verified)?<div className="card space-y-2"><h2 className="font-bold">{d.demo?"Request Appointment (simulated)":"Request Appointment"}</h2>
 <input type="date" className="input" min={new Date().toISOString().slice(0,10)} onChange={e=>setA({...a,date:e.target.value})}/>
 <select className="input" onChange={e=>setA({...a,time:e.target.value})}>{SLOTS.map(s=><option key={s}>{s}</option>)}</select>
 <textarea className="input" placeholder="Reason for consultation" onChange={e=>setA({...a,reason:e.target.value})}/>
 <button className="btn w-full" onClick={submit}>Submit Request</button>{m&&<p className="text-sm text-blue-800">{m}</p>}</div>
 :<div className="card"><h2 className="font-bold">Appointments</h2><p className="text-sm">MediCompare does not take bookings for this doctor. Please contact the clinic or hospital through the original profile page.</p></div>}</div></Page>}

function Correction(){
 const {id}=useParams();const {doctors}=useApp();const d=[...doctors,...REAL_DOCTORS,...DOCTORS].find(x=>x.id===id);const [f,setF]=useState({type:'correction',email:'',msg:''});const [ok,setOk]=useState(false)
 const send=()=>{if(!f.email||!f.msg)return;const l=JSON.parse(localStorage.getItem('mc_corrections')||'[]');l.push({doctor:d?.name,...f,at:new Date().toISOString()});localStorage.setItem('mc_corrections',JSON.stringify(l));setOk(true)}
 return <Page t="Request profile correction or removal"><div className="card max-w-lg space-y-2"><p>Profile: <b>{d?.name||'Unknown'}</b></p>
 <select className="input" onChange={e=>setF({...f,type:e.target.value})}><option value="correction">Correct information</option><option value="removal">Remove this profile</option></select>
 <input className="input" placeholder="Your email" onChange={e=>setF({...f,email:e.target.value})}/><textarea className="input" placeholder="Details" onChange={e=>setF({...f,msg:e.target.value})}/>
 <button className="btn" onClick={send}>Submit request</button>
 {ok&&<p className="text-sm text-blue-800">Saved in this browser only (demo). Before launch this must be wired to an admin inbox/database and answered promptly.</p>}</div></Page>}

function Compare(){
 const {compare,toggleCompare,doctors}=useApp();const ds=[...doctors,...REAL_DOCTORS,...DOCTORS].filter(d=>compare.includes(d.id))
 const rows=[['Speciality','sp'],['Qualification','qs'],['Experience (yrs)','exp'],['Fee (₹)','fee'],['Clinic','clinic'],['City','city'],['Rating','rating'],['Availability','days']]
 const cell=(d,k)=>(k==='qs'?d.qs||d.q:d[k])??NA
 return <Page t="Compare Doctors">{!ds.length?<p>Select doctors from <Link className="underline" to="/doctors">Find Doctors</Link>.</p>:
 <div className="card overflow-x-auto"><table className="w-full text-left"><thead><tr><th/>{ds.map(d=><th key={d.id} className="p-2">{d.name}<button className="ml-2 text-xs text-red-600" onClick={()=>toggleCompare(d.id)}>remove</button></th>)}</tr></thead>
 <tbody>{rows.map(([l,k])=><tr key={k} className="border-t"><td className="p-2 font-semibold">{l}</td>{ds.map(d=><td key={d.id} className="p-2">{cell(d,k)}</td>)}</tr>)}</tbody></table>
 <p className="mt-3 text-xs text-slate-500">{LISTING_LABEL} (applies to non-demo listings)</p></div>}</Page>}


function Auth({reg,doc}) {
  const {login,register,demo}=useApp();
  const nav=useNavigate();
  const [f,setF]=useState({});
  const [e,setE]=useState('');
  const [busy,setBusy]=useState(false);

  const s=k=>ev=>setF(x=>({...x,[k]:ev.target.value}));

  const forgotPassword=async()=>{
    setE('');
    if(!f.email) return setE('Enter your email address first.');
    setBusy(true);

    const {error}=await supabase.auth.resetPasswordForEmail(f.email,{
      redirectTo: `${window.location.origin}/reset-password`
    });

    setBusy(false);
    setE(error?error.message:'Password recovery email sent. Check your inbox.');
  };

  const go=async()=>{
    setE('');

    if(!f.email||!f.password)
      return setE('Email and password are required.');

    if(reg&&(!f.name||!f.phone))
      return setE('Name and phone are required.');

    if(reg&&f.password!==f.confirm)
      return setE('Passwords do not match.');

    if(doc&&['speciality','qualifications','registration_number','experience_years','fee_inr','clinic_name','clinic_address','city','state','languages'].some(k=>!f[k]))
      return setE('Complete all doctor application fields.');

    if(doc&&!f.documents?.length)
      return setE('Upload your medical registration document.');

    setBusy(true);

    const result=reg
      ?await register({...f,role:doc?'doctor':'patient',details:{...f},files:Array.from(f.documents||[])})
      :await login(f.email,f.password);

    setBusy(false);

    if(typeof result==='string'&&result){
      setE(result);
      return;
    }

    nav(doc?'/doctor':reg?'/patient':`/${result?.role||'patient'}`);
  };

  return (
    <Page t={doc?'Doctor Registration':reg?'Patient Registration':'Login'}>
      <div className="card mx-auto max-w-lg space-y-2">

        {demo&&<p className="rounded bg-amber-100 p-2 text-sm">
          DEVELOPMENT MODE: authentication is simulated and not secure.
        </p>}

        {reg&&<>
          <input required className="input" placeholder="Full name" onChange={s('name')}/>
          <input required type="email" className="input" placeholder="Email" onChange={s('email')}/>
          <input required type="tel" className="input" placeholder="Phone number" onChange={s('phone')}/>
        </>}

        {!reg&&
          <input required type="email" className="input" placeholder="Email" onChange={s('email')}/>
        }

        {doc&&<>
          <select required className="input" value={f.speciality||''} onChange={s('speciality')}>
            <option value="">Medical speciality</option>
            {SPECIALITIES.map(x=><option key={x}>{x}</option>)}
          </select>

          <input required className="input" placeholder="Qualifications" onChange={s('qualifications')}/>
          <input required className="input" placeholder="Medical registration number" onChange={s('registration_number')}/>
          <input required type="number" min="0" className="input" placeholder="Years of experience" onChange={s('experience_years')}/>
          <input required type="number" min="0" step="0.01" className="input" placeholder="Consultation fee (INR)" onChange={s('fee_inr')}/>
          <input required className="input" placeholder="Clinic / hospital name" onChange={s('clinic_name')}/>
          <input required className="input" placeholder="Clinic address" onChange={s('clinic_address')}/>
          <input required className="input" placeholder="City" onChange={s('city')}/>

          <select required className="input" value={f.state||''} onChange={s('state')}>
            <option value="">State</option>
            {STATES.map(x=><option key={x}>{x}</option>)}
          </select>

          <input required className="input" placeholder="Languages (comma separated)" onChange={s('languages')}/>

          <label className="text-sm">
            Profile photo (optional)
            <input type="file" accept="image/*" className="input"
              onChange={ev=>setF(x=>({...x,photo:ev.target.files?.[0]}))}/>
          </label>

          <label className="text-sm">
            Medical registration document
            <input type="file" accept="application/pdf,image/*" required className="input"
              onChange={ev=>setF(x=>({...x,documents:ev.target.files}))}/>
          </label>

          <p className="text-xs text-slate-500">
            If email confirmation is enabled, sign in after confirming and complete your application.
          </p>
        </>}

        <input type="password" className="input" placeholder="Password" onChange={s('password')}/>

        {reg&&
          <input type="password" className="input" placeholder="Confirm password" onChange={s('confirm')}/>
        }

        {e&&<p className="text-sm text-red-600">{e}</p>}

        <button className="btn w-full" disabled={busy} onClick={go}>
          {busy?'Please wait…':reg?'Register':'Login'}
        </button>

        {!reg&&<>
          <button type="button" disabled={busy} onClick={forgotPassword}
            className="w-full text-sm text-blue-700 underline">
            Forgot Password?
          </button>

          <p className="text-sm">
            New? <Link className="underline" to="/register">Patient</Link>
            {' · '}
            <Link className="underline" to="/doctor-register">Doctor</Link>
          </p>
        </>}

      </div>
    </Page>
  );
}




function ResetPassword() {
  const nav = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' && session) {
        setVerified(true);
        setMessage('Recovery verified. Enter your new password.');
      }
    });

    // Check whether a recovery session already exists
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setVerified(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const updatePassword = async () => {
    setMessage('');

    if (!verified) {
      setMessage('Please open the password recovery link from your email again.');
      return;
    }

    if (password.length < 8) {
      setMessage('Password must contain at least 8 characters.');
      return;
    }

    if (password !== confirm) {
      setMessage('Passwords do not match.');
      return;
    }

    setBusy(true);

    const { error } = await supabase.auth.updateUser({
      password: password
    });

    setBusy(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage('Password updated successfully! Redirecting to login...');

    await supabase.auth.signOut();

    setTimeout(() => nav('/login'), 1500);
  };

  return (
    <Page t="Create New Password">
      <div className="card mx-auto max-w-lg space-y-3">
        <p>Enter a new password for your MediCompare account.</p>

        {!verified && (
          <p className="rounded bg-amber-100 p-3 text-sm text-amber-800">
            Waiting for password recovery verification.
            Please open the recovery link from your email.
          </p>
        )}

        <input
          type="password"
          className="input"
          placeholder="New password (minimum 8 characters)"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />

        <input
          type="password"
          className="input"
          placeholder="Confirm new password"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
        />

        {message && (
          <p className="text-sm text-blue-800">{message}</p>
        )}

        <button
          className="btn w-full"
          disabled={busy || !verified}
          onClick={updatePassword}
        >
          {busy ? 'Updating…' : 'Update Password'}
        </button>
      </div>
    </Page>
  );
}




function Patient() {
  const { user, setUser, appts, setStatus } = useApp();
  const mine = appts.filter(a => a.patient === user?.email);
  const [n, setN] = useState(user?.name);

  if (!user) return <Navigate to="/login" />;

  return (
    <Page t={`Welcome, ${user.name}`}>
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Stat l="Total" v={mine.length} />
        <Stat
          l="Upcoming"
          v={mine.filter(a => ['pending', 'confirmed'].includes(a.status?.toLowerCase())).length}
        />
        <Stat
          l="Completed/Cancelled"
          v={mine.filter(a => ['completed', 'cancelled'].includes(a.status?.toLowerCase())).length}
        />
      </div>

      <div className="card mb-6 flex gap-2">
        <input
          className="input"
          value={n}
          onChange={e => setN(e.target.value)}
        />
        <button className="btn" onClick={() => setUser({ ...user, name: n })}>
          Save profile
        </button>
      </div>

      <h2 className="mb-2 font-bold">My Appointments</h2>

      <ApptList
        list={mine}
        actions={a =>
          ['pending', 'confirmed'].includes(a.status?.toLowerCase()) && (
            <button
              className="btn btn2"
              onClick={async () => {
                const error = await setStatus(a.id, 'cancelled');
                if (error) alert(error);
              }}
            >
              Cancel
            </button>
          )
        }
      />
    </Page>
  );
}



function DoctorDash(){
 const {user,appts,setStatus,demo,doctorProfile,updateDoctorProfile,uploadDoctorDocuments,completePendingDoctorApplication}=useApp();const [message,setMessage]=useState('');const [busy,setBusy]=useState(false)
 const [fields,setFields]=useState({fee_inr:doctorProfile?.fee_inr??'',city:doctorProfile?.city??'',state:doctorProfile?.state??'',languages:(doctorProfile?.languages||[]).join(', '),qualifications:doctorProfile?.qualifications??''})
 useEffect(()=>{setFields({fee_inr:doctorProfile?.fee_inr??'',city:doctorProfile?.city??'',state:doctorProfile?.state??'',languages:(doctorProfile?.languages||[]).join(', '),qualifications:doctorProfile?.qualifications??''})},[doctorProfile])
 if(!user)return <Navigate to="/login"/>;if(user.role!=='doctor')return <Navigate to={`/${user.role}`}/>;
 const save=async()=>{setBusy(true);let error=await completePendingDoctorApplication();if(!error)error=await updateDoctorProfile(fields);setBusy(false);setMessage(error||'Profile saved.')}
 return <Page t="Doctor Dashboard">{demo?<p className="card">Development mode: no real doctor profile is connected.</p>:!doctorProfile?<p className="card">No doctor application found yet. Register as a doctor to submit an application.</p>:<><div className="mb-6 grid gap-4 md:grid-cols-3"><Stat l="Verification" v={doctorProfile.verification_status}/><Stat l="Appointment requests" v={appts.length}/><Stat l="Consultation fee (INR)" v={doctorProfile.fee_inr??'—'}/></div><p className="mb-4 text-sm">Your verification status is managed by MediCompare administrators.</p><div className="card mb-6 grid gap-2 md:grid-cols-2"><p><b>Speciality:</b> {doctorProfile.doctor_specialities?.map(x=>x.specialities?.name).filter(Boolean).join(', ')||'—'}</p><p><b>Registration:</b> {doctorProfile.registration_number||'—'}</p><p><b>Experience:</b> {doctorProfile.experience_years??'—'} years</p><p><b>Clinic:</b> {doctorProfile.doctor_clinics?.map(x=>x.clinics?.name).filter(Boolean).join(', ')||'—'}</p><p><b>Clinic address:</b> {doctorProfile.doctor_clinics?.map(x=>x.clinics?.address).filter(Boolean).join('; ')||'—'}</p><input className="input" placeholder="Qualifications" value={fields.qualifications} onChange={e=>setFields({...fields,qualifications:e.target.value})}/><input type="number" min="0" className="input" placeholder="Fee (INR)" value={fields.fee_inr} onChange={e=>setFields({...fields,fee_inr:e.target.value})}/><input className="input" placeholder="City" value={fields.city} onChange={e=>setFields({...fields,city:e.target.value})}/><input className="input" placeholder="State" value={fields.state} onChange={e=>setFields({...fields,state:e.target.value})}/><input className="input" placeholder="Languages, comma separated" value={fields.languages} onChange={e=>setFields({...fields,languages:e.target.value})}/><button className="btn" disabled={busy} onClick={save}>{busy?'Saving…':'Save profile'}</button>{message&&<p>{message}</p>}</div><p className="mb-2 font-bold">Submitted documents</p><ul>{doctorProfile.doctor_documents?.map(x=><li key={x.id}><a className="underline" href={x.signed_url} target="_blank" rel="noreferrer">{x.original_name||x.document_type}</a></li>)}</ul><label className="my-3 block text-sm">Upload registration document (PDF or image)<input type="file" accept="application/pdf,image/*" className="input" onChange={async ev=>{const files=Array.from(ev.target.files||[]);if(!files.length)return;setBusy(true);const error=await uploadDoctorDocuments(files);setBusy(false);setMessage(error||"Documents uploaded.");ev.target.value=""}}/></label><h2 className="mb-2 font-bold">Appointment Requests</h2><ApptList list={appts} actions={a=>a.status==='pending'&&<><button className="btn" onClick={()=>setStatus(a.id,'confirmed')}>Confirm</button><button className="btn btn2" onClick={()=>setStatus(a.id,'rejected')}>Reject</button></>}/></>}</Page>
}

function Admin(){
 const {user,pending,review,appts}=useApp();const [message,setMessage]=useState('')
 if(!user)return <Navigate to="/login"/>;if(user.role!=='admin')return <Page t="Access denied"><p>This account does not have administrator access.</p></Page>
 const act=async(id,status)=>{const error=await review(id,status);setMessage(error||`Application ${status}.`)}
 return <Page t="Admin Dashboard"><div className="mb-6 grid gap-4 md:grid-cols-3"><Stat l="Applications" v={pending.length}/><Stat l="Pending review" v={pending.filter(p=>p.verification_status==='pending').length}/><Stat l="Appointments" v={appts.length}/></div>{message&&<p className="mb-3">{message}</p>}<h2 className="mb-2 font-bold">Doctor Applications</h2><div className="space-y-3">{pending.map(p=><div key={p.id} className="card space-y-2"><p className="font-bold">{p.profiles?.full_name||'Doctor'} · {p.verification_status}</p><p>{p.doctor_specialities?.map(x=>x.specialities?.name).filter(Boolean).join(', ')||'Speciality unavailable'} · {p.qualifications||'Qualifications unavailable'}</p><p>Reg: {p.registration_number||'—'} · Experience: {p.experience_years??'—'} years · Fee: ₹{p.fee_inr??'—'}</p><p>{p.city||'—'}, {p.state||'—'} · Clinic: {p.doctor_clinics?.map(x=>x.clinics?.name).filter(Boolean).join(', ')||'—'} · {p.doctor_clinics?.map(x=>x.clinics?.address).filter(Boolean).join('; ')||'Address unavailable'}</p><div>Documents: {p.doctor_documents?.length?p.doctor_documents.map(x=><a key={x.id} className="mr-2 underline" href={x.signed_url} target="_blank" rel="noreferrer">{x.original_name||x.document_type}</a>):'None submitted'}</div><div className="flex gap-2">{p.verification_status!=='approved'&&<button className="btn" onClick={()=>act(p.id,'approved')}>Approve</button>}{p.verification_status!=='rejected'&&<button className="btn btn2" onClick={()=>act(p.id,'rejected')}>Reject</button>}</div></div>)}</div>{!pending.length&&<p>No applications found.</p>}</Page>
}
const About=()=><Page t="About Us"><div className="card">MediCompare is a doctor-discovery and comparison project. It includes independent listings compiled from publicly available doctor or hospital websites, alongside clearly labelled fictional sample profiles used to demonstrate the interface. Independent listings are not verified or endorsed by MediCompare. Sample profiles are not real doctors.</div></Page>
const Contact=()=>{const [s,setS]=useState(false);return <Page t="Contact Us"><div className="card max-w-lg space-y-2"><input className="input" placeholder="Name"/><input className="input" placeholder="Email"/><textarea className="input" placeholder="Message"/><button className="btn" onClick={()=>setS(true)}>Send</button>{s&&<p>Demo: message not actually sent.</p>}<p className="text-sm">hello@medicompare.example (placeholder)</p></div></Page>}

export default function App(){return <><Nav/><Routes>
 <Route path="/" element={<Home/>}/><Route path="/doctors" element={<Doctors/>}/><Route path="/doctors/:id" element={<Details/>}/><Route path="/compare" element={<Compare/>}/><Route path="/correction/:id" element={<Correction/>}/>
 <Route path="/login" element={<Auth/>}/><Route path="/register" element={<Auth reg/>}/><Route path="/doctor-register" element={<Auth reg doc/>}/>
 <Route path="/reset-password" element={<ResetPassword />} />
 <Route path="/patient" element={<Patient/>}/><Route path="/doctor" element={<DoctorDash/>}/><Route path="/admin" element={<Admin/>}/><Route path="/about" element={<About/>}/><Route path="/contact" element={<Contact/>}/></Routes>
 <footer className="mt-10 bg-blue-900 p-6 text-center text-sm text-blue-100">© MediCompare · Independent listings and clearly labelled sample profiles · hello@medicompare.example · Home · Find Doctors · About · Contact</footer></>}
