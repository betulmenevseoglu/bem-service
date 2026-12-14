import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

// Proje oluşturma yalnızca yöneticiye açık
export default async function YeniProjeLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('rol').eq('id', user.id).single()
  if (profile?.rol !== 'yonetici') redirect('/projeler')

  return children
}
