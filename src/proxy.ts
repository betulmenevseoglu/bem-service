import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl

  const isAuthPage = pathname.startsWith('/login')
  const isApiRoute = pathname.startsWith('/api')
  if (isApiRoute) return NextResponse.next()

  let response = NextResponse.next({ request })

  // Oturum burada doğrulanır ve süresi dolduysa yenilenir. Yalnızca çerezin varlığına
  // bakmak, geçersiz çerezde "/" ile "/login" arasında sonsuz yönlendirmeye yol açıyordu
  // (server component'ler yenilenen çerezi yazamaz, bunu yalnızca proxy yapabilir).
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
          Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v))
        },
      },
    }
  )
  // Korumalı sayfalarda getClaims: imzayı yerelde doğrular (ES256), her geçişte ağa çıkmaz.
  // Giriş sayfasında getUser: sunucuda iptal edilmiş bir oturum burada kesin olarak
  // elenir; böylece sayfa ile proxy farklı karar verip döngüye giremez.
  const oturumVar = isAuthPage
    ? !!(await supabase.auth.getUser()).data.user
    : !!(await supabase.auth.getClaims()).data?.claims

  function yonlendir(hedef: string) {
    const url = request.nextUrl.clone()
    url.pathname = hedef
    url.search = ''
    const yonlendirme = NextResponse.redirect(url)
    // Yenilenen ya da silinen oturum çerezleri yönlendirmede de tarayıcıya gitmeli
    response.cookies.getAll().forEach(c => yonlendirme.cookies.set(c))
    return yonlendirme
  }

  if (!oturumVar && !isAuthPage) return yonlendir('/login')

  // ?error=... ile gelinen giriş sayfasından geri göndermeyiz (döngü oluşmasın)
  if (oturumVar && isAuthPage && !searchParams.has('error')) return yonlendir('/')

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|icons|manifest.json|logo-bem.png).*)'],
}
