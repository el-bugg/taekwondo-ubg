'use client'

import { deleteBerita } from "@/app/actions/konten"
import ConfirmButton from "./ConfirmButton"

export function DeleteBeritaButton({ id }: { id: string }) {
  return (
    <ConfirmButton
      action={async () => {
        await deleteBerita(id)
        return { success: true }
      }}
      prompt="Hapus berita ini?"
      description="Berita yang dihapus tidak dapat dikembalikan."
      buttonClass="text-xs text-[var(--tkd-primary)] hover:text-[var(--tkd-primary-dark)] font-medium px-2 py-1"
    />
  )
}
