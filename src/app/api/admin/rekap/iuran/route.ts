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

  const payments = await prisma.duesPayment.findMany({
    include: { user: true, period: true },
    orderBy: { period: { periode: 'desc' } }
  })

  const data = payments.map(p => ({
    Periode: p.period.periode,
    Nominal: p.period.nominal,
    Nama: p.user.nama,
    NIM: p.user.nim,
    Status: p.status,
    Verifikator: p.diverifikasiOleh || '-'
  }))

  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, "Iuran")
  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

  return new NextResponse(buffer, {
    headers: {
      'Content-Disposition': 'attachment; filename="rekap_iuran.xlsx"',
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    }
  })
}