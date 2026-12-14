-- Malzeme ve sevkiyat kayıtlarını okuma yetkisi:
-- yönetici hepsini, saha mühendisi yalnızca kendisine (iptal edilmemiş) iş emri
-- atanmış projelerinkini görebilir. (007'de giriş yapan herkese açıktı.)

create or replace function proje_atanan(p_proje_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from is_emirleri ie
    join is_emri_muhendisleri m on m.is_emri_id = ie.id
    where ie.proje_id = p_proje_id
      and ie.durum <> 'iptal_edildi'
      and m.muhendis_id = auth.uid()
  )
$$;

drop policy if exists "proje_malzemeleri_select" on proje_malzemeleri;
create policy "proje_malzemeleri_select" on proje_malzemeleri for select to authenticated
  using (auth_rol() = 'yonetici' or proje_atanan(proje_id));

drop policy if exists "proje_sevkiyatlari_select" on proje_sevkiyatlari;
create policy "proje_sevkiyatlari_select" on proje_sevkiyatlari for select to authenticated
  using (auth_rol() = 'yonetici' or proje_atanan(proje_id));

-- Satırlar, görülebilen sevkiyatlarla sınırlıdır (alt sorguya da RLS uygulanır)
drop policy if exists "sevkiyat_satirlari_select" on proje_sevkiyat_satirlari;
create policy "sevkiyat_satirlari_select" on proje_sevkiyat_satirlari for select to authenticated
  using (exists (select 1 from proje_sevkiyatlari s where s.id = sevkiyat_id));
