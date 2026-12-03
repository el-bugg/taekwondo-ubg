import { MapPin } from 'lucide-react'
import prisma from '@/lib/prisma'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'

export default async function Agenda() {
  const now = new Date()
  const [mendatang, selesai] = await Promise.all([
    prisma.event.findMany({ where: { tanggal: { gte: now } }, orderBy: { tanggal: 'asc' } }),
    prisma.event.findMany({ where: { tanggal: { lt: now } }, orderBy: { tanggal: 'desc' } }),
  ])

  const EventCard = ({ item, past = false }: { item: typeof mendatang[0], past?: boolean }) => (
    <div className={`card-surface card-hover flex items-start gap-4 p-5 ${past ? 'opacity-75' : ''}`}>
      <div className={`grid h-16 w-14 shrink-0 place-items-center rounded-xl text-center text-white ${past ? 'bg-[#6B7699]' : 'bg-[var(--tkd-primary)]'}`}>
        <span className="text-2xl font-bold leading-none tabular-nums">{new Date(item.tanggal).getDate()}</span>
        <span className="mt-1 text-[0.6rem] uppercase tracking-wide text-white/80">{new Date(item.tanggal).toLocaleString('id-ID', { month: 'short', year: '2-digit' })}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-[0.68rem] font-semibold ${past ? 'bg-[#EFEAE2] text-[var(--tkd-muted)]' : 'border border-[var(--tkd-line)] bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]'}`}>{item.kategori}</span>
          {past && <span className="text-xs text-[var(--tkd-muted)]">Selesai</span>}
        </div>
        <h3 className="mt-1.5 font-semibold leading-snug text-[var(--tkd-ink)]">{item.judul}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--tkd-muted)]"><MapPin className="h-3.5 w-3.5" />{item.lokasi}</p>
        {item.deskripsi && <p className="mt-2 text-sm leading-relaxed text-[var(--tkd-muted)]">{item.deskripsi}</p>}
      </div>
    </div>
  )

  return (
    <div>
      <PageHero
        label="Agenda"
        title="Agenda Kegiatan"
        description="Kejuaraan, ujian sabuk, dan pelatihan bersama. Simpan tanggalnya agar tidak terlewat."
      />

      <section className="section-shell">
        <div className="container-tkd max-w-3xl">
          {mendatang.length > 0 && (
            <>
              <h2 className="mb-6 flex items-center gap-3 text-xl font-semibold text-[var(--tkd-ink)]">
                <span className="h-6 w-[3px] rounded-full bg-[var(--tkd-gold)]" />
                Agenda mendatang
              </h2>
              <div className="mb-14 space-y-3">
                {mendatang.map((item, index) => (
                  <Reveal key={item.id} delay={index * 70}><EventCard item={item} /></Reveal>
                ))}
              </div>
            </>
          )}
          {selesai.length > 0 && (
            <>
              <h2 className="mb-6 flex items-center gap-3 text-xl font-semibold text-[var(--tkd-ink)]">
                <span className="h-6 w-[3px] rounded-full bg-[var(--tkd-line)]" />
                Kegiatan sebelumnya
              </h2>
              <div className="space-y-3">
                {selesai.map((item, index) => (
                  <Reveal key={item.id} delay={index * 50}><EventCard item={item} past /></Reveal>
                ))}
              </div>
            </>
          )}
          {mendatang.length === 0 && selesai.length === 0 && (
            <div className="card-surface py-16 text-center text-[var(--tkd-muted)]">Belum ada agenda kegiatan.</div>
          )}
        </div>
      </section>
    </div>
  )
}
