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

  const payments = await prisma.duesPayment.findMany({
    include: { user: true, period: true },
    orderBy: { period: { periode: 'desc' } },
  })

  const data = payments.map(p => ({
    'Nama': p.user.nama,
    'NIM': p.user.nim ?? '-',
    'Periode': p.period.periode,
    'Nominal': p.period.nominal,
    'Status': p.status,
  }))

  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Iuran')
  const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'buffer' })

  return new NextResponse(buffer, {
    headers: {
      'Content-Disposition': 'attachment; filename="rekap-iuran.xlsx"',
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    },
  })
}
