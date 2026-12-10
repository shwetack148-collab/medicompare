
import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from './lib/supabase'

const C = createContext()
export const useApp = () => useContext(C)

const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(() =>
    supabase ? null : load('mc_user', null)
  )
  const [compare, setCompare] = useState([])
  const [appts, setAppts] = useState(() =>
    supabase ? [] : load('mc_appts', [])
  )
  const [pending, setPending] = useState(() =>
    load('mc_pending', [
      {
        id: 'p1',
        name: 'Dr. Sample Applicant',
        reg: 'DEMO-0001',
        city: 'Pune',
        status: 'pending'
      }
    ])
  )

  const demo = !supabase

  async function loadAppointments() {
    if (!supabase) return

    const { data, error } = await supabase
      .from('demo_appointments')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Could not load appointments:', error.message)
      return
    }

    setAppts(data.map(a => ({
      id: a.id,
      doctorId: a.doctor_id,
      doctor: a.doctor_name,
      clinic: a.clinic,
      patient: a.patient_email,
      date: a.appointment_date,
      time: a.appointment_time,
      reason: a.reason,
      status: a.status,
      simulated: true
    })))
  }

  async function loadAccount(authUser) {
    if (!authUser) {
      setUser(null)
      setAppts([])
      return
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, phone, role')
      .eq('id', authUser.id)
      .maybeSingle()

    setUser({
      id: authUser.id,
      email: authUser.email,
      name: profile?.full_name || authUser.email?.split('@')[0],
      phone: profile?.phone || '',
      role: profile?.role || 'patient'
    })

    await loadAppointments()
  }

  useEffect(() => {
    if (!supabase) {
      localStorage.setItem('mc_user', JSON.stringify(user))
      localStorage.setItem('mc_appts', JSON.stringify(appts))
      localStorage.setItem('mc_pending', JSON.stringify(pending))
      return
    }

    let active = true

    async function initialize() {
      const { data, error } = await supabase.auth.getSession()

      if (!active) return

      if (error) {
        console.error(error.message)
        return
      }

      await loadAccount(data.session?.user || null)
    }

    initialize()

    return () => {
      active = false
    }
  }, [])

  async function login(email, password) {
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) return error.message

      await loadAccount(data.user)
      return null
    }

    setUser({
      email,
      role: 'patient',
      name: email.split('@')[0]
    })

    return null
  }

  async function register(form) {
    if (supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: {
            full_name: form.name,
            phone: form.phone
          }
        }
      })

      if (error) return error.message

      if (!data.session) {
        return 'Account created! Please confirm your email before logging in.'
      }

      await loadAccount(data.user)
      return null
    }

    setUser({
      email: form.email,
      name: form.name,
      phone: form.phone,
      role: form.role || 'patient'
    })

    return null
  }

  async function logout() {
    if (supabase) {
      const { error } = await supabase.auth.signOut()
      if (error) return error.message
      setAppts([])
    }

    setUser(null)
    return null
  }

  const toggleCompare = id =>
    setCompare(current =>
      current.includes(id)
        ? current.filter(x => x !== id)
        : current.length < 3
          ? [...current, id]
          : (alert('You can compare up to 3 doctors.'), current)
    )

  async function addAppt(appointment) {
    if (appts.some(a =>
      a.doctorId === appointment.doctorId &&
      a.date === appointment.date &&
      a.time === appointment.time &&
      !['Cancelled', 'Rejected'].includes(a.status)
    )) {
      return 'This slot is already requested. Choose another.'
    }

    if (supabase) {
      const { data: authData } = await supabase.auth.getUser()
      const authUser = authData.user

      if (!authUser) return 'Please log in again.'

      const { data, error } = await supabase
        .from('demo_appointments')
        .insert({
          patient_id: authUser.id,
          doctor_id: appointment.doctorId,
          doctor_name: appointment.doctor,
          clinic: appointment.clinic,
          patient_email: authUser.email,
          appointment_date: appointment.date,
          appointment_time: appointment.time,
          reason: appointment.reason
        })
        .select()
        .single()

      if (error) return error.message

      await loadAppointments()
      return null
    }

    setAppts(current => [
      ...current,
      {
        ...appointment,
        id: Date.now(),
        status: 'Pending',
        simulated: true
      }
    ])

    return null
  }

  async function setStatus(id, status) {
    if (supabase) {
      if (status !== 'Cancelled') {
        return 'Only cancellation is enabled for live appointment requests right now.'
      }

      const { error } = await supabase
        .from('demo_appointments')
        .update({ status: 'Cancelled' })
        .eq('id', id)

      if (error) return error.message

      await loadAppointments()
      return null
    }

    setAppts(current =>
      current.map(a => a.id === id ? { ...a, status } : a)
    )

    return null
  }

  const review = (id, status) =>
    setPending(current =>
      current.map(p => p.id === id ? { ...p, status } : p)
    )

  return (
    <C.Provider value={{
      user,
      setUser,
      compare,
      toggleCompare,
      appts,
      addAppt,
      setStatus,
      pending,
      review,
      login,
      register,
      logout,
      demo
    }}>
      {children}
    </C.Provider>
  )
}
