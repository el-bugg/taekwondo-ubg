import { NextResponse } from "next/server"
import { PrismaClient } from "@prisma/client"
import * as XLSX from 'xlsx'
import { auth } from "@/lib/auth"

const prisma = new PrismaClient()

export async function GET() {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const attendances = await prisma.attendance.findMany({
    include: {
      user: true,
      session: true,
    },
    orderBy: { waktuAbsen: 'desc' },
  })

  const data = attendances.map(a => ({
    'Nama': a.user.nama,
    'NIM': a.user.nim ?? '-',
    'Tanggal Sesi': a.session.tanggal.toLocaleDateString('id-ID'),
    'Waktu Absen': a.waktuAbsen.toLocaleTimeString('id-ID'),
    'Lokasi': a.session.lokasi,
    'Metode': a.metode,
  }))

  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Absensi')
  const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'buffer' })

  return new NextResponse(buffer, {
    headers: {
      'Content-Disposition': 'attachment; filename="rekap-absensi.xlsx"',
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    },
  })
}
