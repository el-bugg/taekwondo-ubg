'use client'

import { deleteBerita } from "@/app/actions/konten"

export function DeleteBeritaButton({ id }: { id: string }) {
  return (
    <form
      action={async () => {
        if (!confirm('Hapus berita ini?')) return
        await deleteBerita(id)
      }}
    >
      <button type="submit" className="text-xs text-red-600 hover:text-red-800 font-medium">
        Hapus
      </button>
    </form>
  )
}
