import prisma from '@/lib/prisma'
import { FileText, Download, ExternalLink, Lock } from 'lucide-react'
import PageHero from '@/components/PageHero'
import Reveal from '@/components/Reveal'

export const metadata = {
  title: 'Surat Publik',
  description: 'Template surat publik UKM Taekwondo Universitas Bumigora, seperti surat izin orang tua dan surat keterangan aktif organisasi.',
}

export default async function SuratPage() {
  const templates = await prisma.letterTemplate.findMany({
    where: { visibility: 'PUBLIC' },
    orderBy: [{ urutan: 'asc' }, { judul: 'asc' }],
  })

  return (
    <div>
      <PageHero
        label="Surat"
        title="Template Surat Publik"
        description="Dokumen yang dapat diunduh dan digunakan anggota atau pihak terkait. Surat internal pengurus tidak ditampilkan di halaman ini."
      />

      <section className="section-shell">
        <div className="container-tkd">
          {templates.length === 0 ? (
            <div className="card-surface flex flex-col items-center gap-3 py-16 text-center text-[var(--tkd-muted)]">
              <FileText className="h-8 w-8 text-[var(--tkd-primary)]" />
              <p>Belum ada template surat publik. Pengurus dapat menambahkannya dari panel admin.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {templates.map((item, index) => {
                const isUpload = item.fileUrl.startsWith('/api/uploads/')
                const isPdf = item.fileUrl.toLowerCase().endsWith('.pdf')
                return (
                  <Reveal key={item.id} delay={index * 70}>
                    <div className="card-surface card-hover flex h-full flex-col p-6">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--tkd-primary-tint)] text-[var(--tkd-primary)]">
                        <FileText className="h-5 w-5" />
                      </span>
                      <h2 className="mt-4 text-lg font-semibold leading-snug text-[var(--tkd-ink)]">{item.judul}</h2>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--tkd-muted)]">{item.deskripsi}</p>
                      <div className="mt-5 flex flex-wrap gap-2">
                        <a
                          href={item.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--tkd-primary)] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--tkd-primary-dark)]"
                        >
                          {isPdf ? <ExternalLink className="h-4 w-4" /> : <ExternalLink className="h-4 w-4" />}
                          Buka surat
                        </a>
                        {(isUpload || isPdf) && (
                          <a
                            href={`${item.fileUrl}?download=1`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--tkd-line)] px-3.5 py-2 text-sm font-semibold text-[var(--tkd-ink)] transition-colors hover:border-[var(--tkd-gold)]"
                          >
                            <Download className="h-4 w-4" /> Unduh
                          </a>
                        )}
                      </div>
                    </div>
                  </Reveal>
                )
              })}
            </div>
          )}

          <div className="mt-10 flex items-start gap-3 rounded-2xl border border-[var(--tkd-line)] bg-white/70 p-5 text-sm leading-relaxed text-[var(--tkd-muted)]">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tkd-primary)]" />
            <p>
              Surat internal seperti inventaris, berita acara serah terima, dan undangan makrab bersifat privat. Dokumen tersebut hanya dapat diakses pengurus melalui panel admin.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
