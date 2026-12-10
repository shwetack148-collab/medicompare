import {useState} from 'react'
import {Routes,Route,Link,Navigate,useNavigate,useParams} from 'react-router-dom'
import {Stethoscope,Menu,X,Star,MapPin,GitCompare,ShieldCheck,Search,BadgeCheck,ExternalLink} from 'lucide-react'
import {useApp} from './context'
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
const Av=({d,big})=>d.demo?<img src={d.photo} className={`${big?'h-24 w-24':'h-16 w-16'} rounded-full bg-blue-100`} alt=""/>:<div className={`${big?'h-24 w-24 text-2xl':'h-16 w-16'} flex shrink-0 items-center justify-center rounded-full bg-teal-100 font-bold text-teal-700`}>{d.name.replace('Dr. ','').split(' ').map(w=>w[0]).slice(0,2).join('')}</div>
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
 const nav=useNavigate();const [q,setQ]=useState({name:'',sp:'',city:''})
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
 <h2 className="mb-4 mt-10 text-2xl font-bold">Featured Doctors</h2><p className="mb-4 text-sm text-slate-600">Browse independent public-source listings and clearly labelled fictional sample profiles. Sample profiles are not real doctors and cannot be used to book real appointments.</p><div className="grid gap-4 md:grid-cols-3">{ALL.map(d=><DoctorCard key={d.id} d={d}/>)}</div>
 <h2 className="mb-4 mt-10 text-2xl font-bold">How MediCompare Works</h2><div className="grid gap-4 md:grid-cols-3">{['1. Search doctors','2. Compare fees, experience, ratings','3. Request an appointment'].map(s=><div key={s} className="card font-semibold">{s}</div>)}</div>
 <h2 className="mb-4 mt-10 text-2xl font-bold">Why Choose MediCompare</h2><div className="grid gap-4 md:grid-cols-3">{['Show fees when publicly available','Listing sources are clearly identified','Designed for doctor discovery across India'].map(s=><div key={s} className="card"><ShieldCheck className="mb-2 text-teal-600"/>{s}</div>)}</div>
 <h2 className="mb-4 mt-10 text-2xl font-bold">Testimonials <span className="text-sm text-amber-700">(sample testimonials)</span></h2><div className="grid gap-4 md:grid-cols-2">{['“Easy to compare fees.” — Sample Patient A','“Clean and simple.” — Sample Patient B'].map(s=><div key={s} className="card italic">{s}</div>)}</div></Page></>}
function Doctors(){

const p=new URLSearchParams(location.search)
 const [f,setF]=useState({name:p.get('name')||'',sp:p.get('sp')||'',city:p.get('city')||'',fee:5000,exp:0,rating:0,sort:'low',demo:true})
 const set=k=>e=>setF({...f,[k]:e.target.value})
 let r=(f.demo?ALL:REAL_DOCTORS).filter(d=>d.name.toLowerCase().includes(f.name.toLowerCase())&&(!f.sp||d.sp===f.sp)&&(!f.city||d.city===f.city)&&(d.fee==null?f.fee>=5000:d.fee<=f.fee)&&(d.exp==null?f.exp===0:d.exp>=f.exp)&&(d.rating==null?f.rating===0:d.rating>=f.rating))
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
 <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.demo} onChange={e=>setF({...f,demo:e.target.checked})}/>Also show fictional DEMO doctors</label></div>
 <p className="mb-4 text-xs text-slate-500">Fee, experience and rating filters hide a doctor only when you narrow them; unknown values are never guessed. Rating data is not collected for real listings.</p>
 <p className="mb-3 text-sm text-slate-600">Showing {r.length} profile(s).</p><div className="grid gap-4 md:grid-cols-3">{r.map(d=><DoctorCard key={d.id} d={d}/>)}</div>{!r.length&&<p>No doctors match your filters. Try clearing a filter or increasing the maximum fee.</p>}</Page>}

function Details(){
 const {id}=useParams();const d=ALL.find(x=>x.id===id);const {user,addAppt}=useApp();const nav=useNavigate()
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
 {d.demo?<div className="card space-y-2"><h2 className="font-bold">Request Appointment (simulated)</h2>
 <input type="date" className="input" min={new Date().toISOString().slice(0,10)} onChange={e=>setA({...a,date:e.target.value})}/>
 <select className="input" onChange={e=>setA({...a,time:e.target.value})}>{SLOTS.map(s=><option key={s}>{s}</option>)}</select>
 <textarea className="input" placeholder="Reason for consultation" onChange={e=>setA({...a,reason:e.target.value})}/>
 <button className="btn w-full" onClick={submit}>Submit Request</button>{m&&<p className="text-sm text-blue-800">{m}</p>}</div>
 :<div className="card"><h2 className="font-bold">Appointments</h2><p className="text-sm">MediCompare does not take bookings for this doctor. Please contact the clinic or hospital through the original profile page.</p></div>}</div></Page>}

function Correction(){
 const {id}=useParams();const d=ALL.find(x=>x.id===id);const [f,setF]=useState({type:'correction',email:'',msg:''});const [ok,setOk]=useState(false)
 const send=()=>{if(!f.email||!f.msg)return;const l=JSON.parse(localStorage.getItem('mc_corrections')||'[]');l.push({doctor:d?.name,...f,at:new Date().toISOString()});localStorage.setItem('mc_corrections',JSON.stringify(l));setOk(true)}
 return <Page t="Request profile correction or removal"><div className="card max-w-lg space-y-2"><p>Profile: <b>{d?.name||'Unknown'}</b></p>
 <select className="input" onChange={e=>setF({...f,type:e.target.value})}><option value="correction">Correct information</option><option value="removal">Remove this profile</option></select>
 <input className="input" placeholder="Your email" onChange={e=>setF({...f,email:e.target.value})}/><textarea className="input" placeholder="Details" onChange={e=>setF({...f,msg:e.target.value})}/>
 <button className="btn" onClick={send}>Submit request</button>
 {ok&&<p className="text-sm text-blue-800">Saved in this browser only (demo). Before launch this must be wired to an admin inbox/database and answered promptly.</p>}</div></Page>}

function Compare(){
 const {compare,toggleCompare}=useApp();const ds=ALL.filter(d=>compare.includes(d.id))
 const rows=[['Speciality','sp'],['Qualification','qs'],['Experience (yrs)','exp'],['Fee (₹)','fee'],['Clinic','clinic'],['City','city'],['Rating','rating'],['Availability','days']]
 const cell=(d,k)=>(k==='qs'?d.qs||d.q:d[k])??NA
 return <Page t="Compare Doctors">{!ds.length?<p>Select doctors from <Link className="underline" to="/doctors">Find Doctors</Link>.</p>:
 <div className="card overflow-x-auto"><table className="w-full text-left"><thead><tr><th/>{ds.map(d=><th key={d.id} className="p-2">{d.name}<button className="ml-2 text-xs text-red-600" onClick={()=>toggleCompare(d.id)}>remove</button></th>)}</tr></thead>
 <tbody>{rows.map(([l,k])=><tr key={k} className="border-t"><td className="p-2 font-semibold">{l}</td>{ds.map(d=><td key={d.id} className="p-2">{cell(d,k)}</td>)}</tr>)}</tbody></table>
 <p className="mt-3 text-xs text-slate-500">{LISTING_LABEL} (applies to non-demo listings)</p></div>}</Page>}

function Auth({reg,doc}){
 const {login,register,demo}=useApp();const nav=useNavigate();const [f,setF]=useState({role:'patient'});const [e,setE]=useState('')
 const s=k=>ev=>setF({...f,[k]:ev.target.value})
 const go=async()=>{if(!f.email||!f.password)return setE('Email and password required.')
  if(reg&&f.password!==f.confirm)return setE('Passwords do not match.')
  const r=reg?await register({...f,role:doc?'doctor':'patient'}):await login(f.email,f.password,f.role,f.name);
  r?setE(r):nav(`/${doc?'doctor':f.role}`)}
 return <Page t={doc?'Doctor Registration':reg?'Patient Registration':'Login'}><div className="card mx-auto max-w-lg space-y-2">
 {demo&&<p className="rounded bg-amber-100 p-2 text-sm">DEMO MODE: no real backend, not secure. Do not enter real passwords.</p>}
 {reg&&<input className="input" placeholder="Full name" onChange={s('name')}/>}<input className="input" placeholder="Email" onChange={s('email')}/>
 {reg&&<input className="input" placeholder="Phone (+91 XXXXXXXXXX)" pattern="[6-9][0-9]{9}" onChange={s('phone')}/>}
 {doc&&<><select className="input" onChange={s('sp')}>{SPECIALITIES.map(x=><option key={x}>{x}</option>)}</select>
 {['Qualifications','Medical registration number (e.g. NMC / State Council)','Years of experience','Consultation fee (₹)','Clinic name','Clinic address','City','Languages spoken'].map(p=><input key={p} className="input" placeholder={p}/>)}
 <select className="input">{STATES.map(x=><option key={x}>{x}</option>)}</select>
 <label className="text-sm">Profile photo<input type="file" accept="image/*" className="input"/></label><label className="text-sm">Registration document<input type="file" className="input"/></label>
 <p className="text-xs text-slate-500">Files are not uploaded in demo mode. Status stays PENDING until an admin verifies you.</p></>}
 <input type="password" className="input" placeholder="Password" onChange={s('password')}/>
 {reg&&<input type="password" className="input" placeholder="Confirm password" onChange={s('confirm')}/>}
 {!reg&&<select className="input" onChange={s('role')}><option value="patient">Patient</option><option value="doctor">Doctor</option><option value="admin">Admin (demo)</option></select>}
 {e&&<p className="text-red-600">{e}</p>}<button className="btn w-full" onClick={go}>{reg?'Register':'Login'}</button>
 {!reg&&<p className="text-sm">New? <Link className="underline" to="/register">Patient</Link> · <Link className="underline" to="/doctor-register">Doctor</Link></p>}</div></Page>}

const Stat=({l,v})=><div className="card"><p className="text-sm text-slate-500">{l}</p><p className="text-3xl font-bold text-teal-700">{v}</p></div>
function ApptList({list,actions}){return list.length?<div className="space-y-2">{list.map(a=><div key={a.id} className="card flex flex-wrap items-center justify-between gap-2"><div><p className="font-semibold">{a.doctor}</p><p className="text-sm">{a.date} {a.time} · {a.reason} · <b>{a.status}</b> <span className="text-xs text-amber-700">(simulated)</span></p></div><div className="flex gap-2">{actions(a)}</div></div>)}</div>:<p>None yet.</p>}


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
          v={mine.filter(a => ['Pending', 'Confirmed'].includes(a.status)).length}
        />
        <Stat
          l="Completed/Cancelled"
          v={mine.filter(a => ['Completed', 'Cancelled'].includes(a.status)).length}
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
          ['Pending', 'Confirmed'].includes(a.status) && (
            <button
              className="btn btn2"
              onClick={async () => {
                const error = await setStatus(a.id, 'Cancelled');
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
 const {user,appts,setStatus,demo}=useApp()
 const [fee,setFee]=useState(800)
 const [av,setAv]=useState('Mon-Fri 10:00-16:00')

 if(!user)return <Navigate to="/login"/>

 return <Page t="Doctor Dashboard">
  <div className="mb-6 grid gap-4 md:grid-cols-3">
   <Stat l="Verification" v="PENDING"/>
   <Stat l="Requests" v={appts.length}/>
   <Stat l="Fee ₹" v={fee}/>
  </div>

  <p className="mb-4 text-sm">
   Your profile stays hidden from the public until an admin approves it.
   You cannot approve yourself.
  </p>

 <div className="card mb-6 grid gap-2 md:grid-cols-2">
   <input type="number" className="input" value={fee}
    onChange={e=>setFee(e.target.value)}/>
   <input className="input" value={av}
    onChange={e=>setAv(e.target.value)}/>
  </div>

 <h2 className="mb-2 font-bold">Appointment Requests</h2>

  <ApptList list={appts} actions={a=>
   demo && a.status==='Pending' && <>
    <button className="btn"
     onClick={()=>setStatus(a.id,'Confirmed')}>
     Confirm
    </button>
    <button className="btn btn2"
     onClick={()=>setStatus(a.id,'Rejected')}>
     Reject
    </button>
   </>
  }/>

  {!demo && <p className="mt-3 text-sm text-gray-600">
   Live appointment confirmation and rejection are not enabled yet.
  </p>}
 </Page>
}


function Admin(){
 const {user,pending,review,appts}=useApp()
 if(user?.role!=='admin')return <Page t="Admins only"><p>Login with the Admin (demo) role.</p></Page>
 return <Page t="Admin Dashboard"><div className="mb-6 grid gap-4 md:grid-cols-4"><Stat l="Doctors (sample)" v={DOCTORS.length}/><Stat l="Pending" v={pending.filter(p=>p.status==='pending').length}/><Stat l="Approved" v={pending.filter(p=>p.status==='approved').length}/><Stat l="Appointments" v={appts.length}/></div>
 <h2 className="mb-2 font-bold">Doctor Applications</h2><div className="space-y-2">{pending.map(p=><div key={p.id} className="card flex flex-wrap items-center justify-between gap-2"><span>{p.name} · Reg {p.reg} · {p.city} · <b>{p.status}</b></span>
 <span className="flex gap-2"><button className="btn" onClick={()=>review(p.id,'approved')}>Approve</button><button className="btn btn2" onClick={()=>review(p.id,'rejected')}>Reject</button></span></div>)}</div></Page>}

const About=()=><Page t="About Us"><div className="card">MediCompare is a doctor-discovery and comparison project. It includes independent listings compiled from publicly available doctor or hospital websites, alongside clearly labelled fictional sample profiles used to demonstrate the interface. Independent listings are not verified or endorsed by MediCompare. Sample profiles are not real doctors.</div></Page>
const Contact=()=>{const [s,setS]=useState(false);return <Page t="Contact Us"><div className="card max-w-lg space-y-2"><input className="input" placeholder="Name"/><input className="input" placeholder="Email"/><textarea className="input" placeholder="Message"/><button className="btn" onClick={()=>setS(true)}>Send</button>{s&&<p>Demo: message not actually sent.</p>}<p className="text-sm">hello@medicompare.example (placeholder)</p></div></Page>}

export default function App(){return <><Nav/><Routes>
 <Route path="/" element={<Home/>}/><Route path="/doctors" element={<Doctors/>}/><Route path="/doctors/:id" element={<Details/>}/><Route path="/compare" element={<Compare/>}/><Route path="/correction/:id" element={<Correction/>}/>
 <Route path="/login" element={<Auth/>}/><Route path="/register" element={<Auth reg/>}/><Route path="/doctor-register" element={<Auth reg doc/>}/>
 <Route path="/patient" element={<Patient/>}/><Route path="/doctor" element={<DoctorDash/>}/><Route path="/admin" element={<Admin/>}/><Route path="/about" element={<About/>}/><Route path="/contact" element={<Contact/>}/></Routes>
 <footer className="mt-10 bg-blue-900 p-6 text-center text-sm text-blue-100">© MediCompare · Independent listings and clearly labelled sample profiles · hello@medicompare.example · Home · Find Doctors · About · Contact</footer></>}