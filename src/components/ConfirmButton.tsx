'use client'

import { useState, useTransition, useEffect } from 'react'
import { toast } from 'sonner'

type ConfirmButtonProps = {
  action: () => Promise<unknown> | unknown;
  prompt?: string;
  description?: string;
  buttonText?: React.ReactNode;
  buttonClass?: string;
  confirmClass?: string;
  confirmText?: string;
  successMessage?: string;
}

export default function ConfirmButton({
  action,
  prompt = 'Apakah Anda yakin?',
  description = 'Tindakan ini tidak dapat dibatalkan.',
  buttonText = 'Hapus',
  buttonClass = 'text-xs text-[var(--tkd-primary)] hover:text-[var(--tkd-primary-dark)] font-medium px-2',
  confirmClass = 'bg-[var(--tkd-primary)] hover:bg-[var(--tkd-primary)] text-white',
  confirmText = 'Hapus',
  successMessage = 'Aksi berhasil dilakukan',
}: ConfirmButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  const handleConfirm = () => {
    startTransition(async () => {
      try {
        const result = await action()
        if (result && typeof result === 'object' && 'error' in result && typeof result.error === 'string') {
            toast.error(result.error)
        } else {
            toast.success(successMessage)
            setIsOpen(false)
        }
      } catch (error: unknown) {
        toast.error(error instanceof Error ? error.message : 'Terjadi kesalahan')
      }
    })
  }

  return (
    <>
      <button 
        type="button" 
        className={buttonClass} 
        onClick={(e) => { e.preventDefault(); setIsOpen(true) }}
      >
        {buttonText}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={() => !isPending && setIsOpen(false)}>
          <div className="bg-[var(--tkd-surface)] rounded-xl shadow-xl max-w-sm w-full p-6 animate-fade-in-up" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-[var(--tkd-ink)] mb-2">{prompt}</h3>
            <p className="text-sm text-[var(--tkd-muted)] mb-6">{description}</p>
            <div className="flex justify-end gap-3">
              <button 
                type="button" 
                onClick={() => setIsOpen(false)}
                className="btn-outline !px-4 !py-2 !text-sm"
                disabled={isPending}
              >
                Batal
              </button>
              <button 
                type="button" 
                onClick={handleConfirm}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${confirmClass}`}
                disabled={isPending}
              >
                {isPending ? 'Memproses...' : confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
