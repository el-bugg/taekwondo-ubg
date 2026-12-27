import prisma from '@/lib/prisma'
import { markMessageRead, markAllMessagesRead, deleteMessage } from '@/app/actions/admin'
import ConfirmButton from '@/components/ConfirmButton'
import { CheckCheck, Mail, MailOpen, Trash2 } from 'lucide-react'

export const metadata = { title: 'Pesan Masuk' }

export default async function PesanMasuk() {
  const pesan = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } })
  const belumDibaca = pesan.filter(p => !p.sudahDibaca).length

  return (
    <div>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-[var(--tkd-ink)]">Pesan Masuk</h1>
          <p className="mt-1 text-[var(--tkd-muted)]">{pesan.length} pesan · {belumDibaca} belum dibaca</p>
        </div>
        {belumDibaca > 0 && (
          <form action={markAllMessagesRead}>
            <button type="submit" className="btn-outline btn-sm">
              <CheckCheck className="h-3.5 w-3.5" /> Tandai semua dibaca
            </button>
          </form>
        )}
      </div>

      {pesan.length === 0 ? (
        <div className="card-surface p-12 text-center text-[var(--tkd-muted)]">
          <Mail className="mx-auto mb-3 h-8 w-8 text-[var(--tkd-line)]" />
          Belum ada pesan masuk.
        </div>
      ) : (
        <div className="space-y-4">
          {pesan.map(p => {
            const anonim = !p.email.trim() || p.nama === 'Anonim'
            return (
            <div key={p.id} className={`card-surface p-5 ${!p.sudahDibaca ? 'border-l-4 border-l-[var(--tkd-primary)]' : ''}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-[var(--tkd-ink)]">{p.nama}</p>
                    {anonim && <span className="chip chip-muted">Anonim</span>}
                    {!p.sudahDibaca && <span className="chip chip-gold">Baru</span>}
                  </div>
                  {anonim ? (
                    <p className="text-sm italic text-[var(--tkd-muted)]">Tanpa nama dan email</p>
                  ) : (
                    <a href={`mailto:${p.email}`} className="text-sm text-[var(--tkd-primary)] hover:underline">{p.email}</a>
                  )}
                  <p className="mt-0.5 text-xs text-[var(--tkd-muted)]">
                    {p.createdAt.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!p.sudahDibaca && (
                    <form action={markMessageRead}>
                      <input type="hidden" name="id" value={p.id} />
                      <button type="submit" className="inline-flex items-center gap-1 text-xs font-medium text-[var(--tkd-primary)] hover:underline">
                        <MailOpen className="h-3.5 w-3.5" /> Tandai dibaca
                      </button>
                    </form>
                  )}
                  <ConfirmButton
                    action={async () => {
                      'use server'
                      const data = new FormData()
                      data.set('id', p.id)
                      await deleteMessage(data)
                      return { success: true }
                    }}
                    prompt={`Hapus pesan dari ${p.nama}?`}
                    description="Pesan akan dihapus permanen."
                    successMessage="Pesan dihapus"
                    buttonText={<><Trash2 className="h-3.5 w-3.5" /> Hapus</>}
                    buttonClass="inline-flex items-center gap-1 text-xs font-medium text-[var(--tkd-primary)] px-2 py-1"
                  />
                </div>
              </div>
              <p className="mt-3 whitespace-pre-line rounded-lg bg-[var(--tkd-bg)] p-3 text-sm leading-relaxed text-[var(--tkd-muted)]">{p.pesan}</p>
            </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
