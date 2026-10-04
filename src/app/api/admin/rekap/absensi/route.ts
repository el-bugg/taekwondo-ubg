import prisma from '@/lib/prisma'
import { NextResponse } from 'next/server'
import * as XLSX from 'xlsx'
import { requireRole } from '@/lib/authz'

export async function GET() {
  try {
    await requireRole('ADMIN')
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const attendances = await prisma.attendance.findMany({
    include: { user: true, session: true },
    orderBy: { waktuAbsen: 'desc' }
  })

  const data = attendances.map(a => ({
    Tanggal: new Date(a.session.tanggal).toLocaleDateString(),
    Lokasi: a.session.lokasi,
    Nama: a.user.nama,
    NIM: a.user.nim,
    Waktu_Absen: a.waktuAbsen.toLocaleString(),
    Metode: a.metode
  }))

  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, "Absensi")
  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

  return new NextResponse(buffer, {
    headers: {
      'Content-Disposition': 'attachment; filename="rekap_absensi.xlsx"',
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    }
  })
}