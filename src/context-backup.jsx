import {createContext,useContext,useState,useEffect} from 'react'
import {supabase} from './lib/supabase'
const C=createContext()
export const useApp=()=>useContext(C)
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
export function AppProvider({children}){
 const [user,setUser]=useState(()=>load('mc_user',null))
 const [compare,setCompare]=useState([])
 const [appts,setAppts]=useState(()=>load('mc_appts',[]))
 const [pending,setPending]=useState(()=>load('mc_pending',[{id:'p1',name:'Dr. Sample Applicant',reg:'DEMO-0001',city:'Pune',status:'pending'}]))
 useEffect(()=>localStorage.setItem('mc_user',JSON.stringify(user)),[user])
 useEffect(()=>localStorage.setItem('mc_appts',JSON.stringify(appts)),[appts])
 useEffect(()=>localStorage.setItem('mc_pending',JSON.stringify(pending)),[pending])
 const demo=!supabase
 async function login(email,password,role='patient',name){
  if(supabase){const {error}=await supabase.auth.signInWithPassword({email,password});if(error)return error.message}
  setUser({email,role,name:name||email.split('@')[0]});return null}
 async function register(f){
  if(supabase){const {error}=await supabase.auth.signUp({email:f.email,password:f.password,options:{data:{full_name:f.name,phone:f.phone}}});if(error)return error.message}
  setUser({email:f.email,name:f.name,phone:f.phone,role:f.role||'patient'});return null}
 const logout=async()=>{if(supabase)await supabase.auth.signOut();setUser(null)}
 const toggleCompare=id=>setCompare(c=>c.includes(id)?c.filter(x=>x!==id):c.length<3?[...c,id]:(alert('You can compare up to 3 doctors.'),c))
 function addAppt(a){
  if(appts.some(x=>x.doctorId===a.doctorId&&x.date===a.date&&x.time===a.time&&!['Cancelled','Rejected'].includes(x.status)))return 'This slot is already requested. Choose another.'
  setAppts([...appts,{...a,id:Date.now(),status:'Pending',simulated:true}]);return null}
 const setStatus=(id,status)=>setAppts(appts.map(a=>a.id===id?{...a,status}:a))
 const review=(id,status)=>setPending(pending.map(p=>p.id===id?{...p,status}:p))
 return <C.Provider value={{user,setUser,compare,toggleCompare,appts,addAppt,setStatus,pending,review,login,register,logout,demo}}>{children}</C.Provider>}
