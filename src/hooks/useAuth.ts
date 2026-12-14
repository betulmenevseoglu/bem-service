'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Profile } from '@/types'

// Menü, profil sunucudan gelene kadar boş kalmasın diye son profil cihazda saklanır
const ONBELLEK = 'bem-profil'

function onbellektenOku(userId: string): Profile | null {
  try {
    const p = JSON.parse(localStorage.getItem(ONBELLEK) ?? 'null') as Profile | null
    return p?.id === userId ? p : null
  } catch { return null }
}

function onbellegeYaz(profile: Profile | null) {
  try {
    if (profile) localStorage.setItem(ONBELLEK, JSON.stringify(profile))
    else localStorage.removeItem(ONBELLEK)
  } catch {}
}

export function useAuth() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function getProfile() {
      // getSession yereldir (ağa çıkmaz); veri erişimini zaten RLS korur
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { setLoading(false); return }
      const onceki = onbellektenOku(session.user.id)
      if (onceki) setProfile(onceki)
      // loading, güncel profil gelene kadar true kalır (SifreDegistirGuard eski veriye bakmasın)
      const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).single()
      if (data) { setProfile(data); onbellegeYaz(data) }
      setLoading(false)
    }
    getProfile()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === 'SIGNED_OUT') { setProfile(null); onbellegeYaz(null) }
      if (event === 'SIGNED_IN') getProfile()
    })
    return () => subscription.unsubscribe()
  }, [])

  async function signOut() {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  return { profile, loading, signOut }
}
