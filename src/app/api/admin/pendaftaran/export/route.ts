import type { NextRequest } from 'next/server'
import prisma from '@/lib/prisma'
import { auth } from '@/lib/auth'
import * as XLSX from 'xlsx'
import { Document, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from 'docx'
import PDFDocument from 'pdfkit'

export const runtime = 'nodejs'

const statusLabels: Record<string, string> = {
  PENDING: 'Menunggu',
  APPROVED: 'Disetujui',
  REJECTED: 'Ditolak',
}

function tanggal(value: Date) {
  return value.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

export async function GET(request: NextRequest) {
  const session = await auth()
  if (!session?.user || session.user.invalid || session.user.role !== 'ADMIN' || session.user.mustChangePassword) {
    return new Response('Unauthorized', { status: 401 })
  }

  const search = request.nextUrl.searchParams
  const format = search.get('format') ?? 'xlsx'
  const id = search.get('id') ?? ''
  const q = (search.get('q') ?? '').trim()
  const status = ['PENDING', 'APPROVED', 'REJECTED'].includes(search.get('status') ?? '') ? search.get('status')! : ''
  const sort = search.get('sort') === 'nama' ? 'nama' : 'terbaru'

  const registrations = await prisma.registration.findMany({
    where: {
      ...(id ? { id } : {}),
      ...(status ? { status: status as 'PENDING' | 'APPROVED' | 'REJECTED' } : {}),
      ...(q && !id
        ? {
            OR: [
              { nama: { contains: q } },
              { nim: { contains: q } },
              { email: { contains: q } },
              { noWa: { contains: q } },
              { asalInstansi: { contains: q } },
              { fakultas: { contains: q } },
              { prodi: { contains: q } },
              { alamatAsal: { contains: q } },
              { alamatDomisili: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: sort === 'nama' ? { nama: 'asc' } : { createdAt: 'desc' },
  })

  const pengalamanLabel = (r: { baruPertamaKali: boolean; sabukSaatIni: string }) =>
    r.baruPertamaKali ? 'Pemula (baru pertama kali)' : `Sabuk ${r.sabukSaatIni || '—'}`

  const rows = registrations.map((r, index) => ({
    No: index + 1,
    Nama: r.nama,
    'NIM/NISN': r.nim || '',
    'Asal Instansi': r.asalInstansi,
    Fakultas: r.fakultas,
    'Program Studi': r.prodi,
    Angkatan: r.angkatan,
    'No WhatsApp': r.noWa,
    Email: r.email,
    Pengalaman: pengalamanLabel(r),
    Status: statusLabels[r.status],
    'Tanggal Daftar': tanggal(r.createdAt),
    'Alamat Asal': r.alamatAsal,
    Domisili: r.alamatDomisili,
    'Alasan Bergabung': r.alasan,
    Komitmen: r.komitmen ? 'Ya, siap menerima sanksi' : 'Belum dikonfirmasi',
    'Catatan Admin': r.catatanAdmin ?? '',
  }))

  const identitas = (registrations[0]?.nim || registrations[0]?.nama || '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
  const baseName = id && identitas ? `pendaftar-${identitas}` : `pendaftar-taekwondo-ubg-${new Date().toISOString().slice(0, 10)}`

  if (format === 'xlsx') {
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(rows)
    ws['!cols'] = [
      { wch: 4 }, { wch: 26 }, { wch: 14 }, { wch: 26 }, { wch: 20 }, { wch: 22 }, { wch: 10 },
      { wch: 16 }, { wch: 28 }, { wch: 24 }, { wch: 11 }, { wch: 18 },
      { wch: 32 }, { wch: 32 }, { wch: 44 }, { wch: 24 }, { wch: 26 },
    ]
    XLSX.utils.book_append_sheet(wb, ws, 'Pendaftar')
    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
    return new Response(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${baseName}.xlsx"`,
      },
    })
  }

  if (format === 'docx') {
    const header = ['No', 'Nama', 'NIM/NISN', 'Asal Instansi', 'Fakultas / Prodi', 'Kontak', 'Pengalaman', 'Status']
    const table = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          tableHeader: true,
          children: header.map(h => new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: h, bold: true })] })] })),
        }),
        ...registrations.map((r, index) => new TableRow({
          children: [
            String(index + 1),
            r.nama,
            r.nim || '—',
            r.asalInstansi,
            r.fakultas || r.prodi ? `${r.fakultas || '—'} / ${r.prodi || '—'}` : '—',
            `${r.noWa} · ${r.email}`,
            pengalamanLabel(r),
            statusLabels[r.status],
          ].map(value => new TableCell({ children: [new Paragraph(String(value))] })),
        })),
      ],
    })

    const doc = new Document({
      sections: [{
        children: [
          new Paragraph({ children: [new TextRun({ text: 'Daftar Pendaftar UKM Taekwondo Universitas Bumigora', bold: true, size: 28 })], spacing: { after: 120 } }),
          new Paragraph(`Dicetak ${tanggal(new Date())} · ${registrations.length} pendaftar`),
          new Paragraph({ text: '' }),
          table,
        ],
      }],
    })
    const buffer = await Packer.toBuffer(doc)
    return new Response(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${baseName}.docx"`,
      },
    })
  }

  if (format === 'pdf') {
    const pdf = await new Promise<Buffer>((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 40 })
      const chunks: Buffer[] = []
      doc.on('data', (chunk: Buffer) => chunks.push(chunk))
      doc.on('end', () => resolve(Buffer.concat(chunks)))
      doc.on('error', reject)

      doc.font('Helvetica-Bold').fontSize(14).text('Daftar Pendaftar UKM Taekwondo UBG', { align: 'center' })
      doc.moveDown(0.3)
      doc.font('Helvetica').fontSize(9).text(`Dicetak ${tanggal(new Date())} - ${registrations.length} pendaftar`, { align: 'center' })
      doc.moveDown(1)

      registrations.forEach((r, index) => {
        if (doc.y > 720) doc.addPage()
        doc.font('Helvetica-Bold').fontSize(10).text(`${index + 1}. ${r.nama} (${r.nim || 'NIM/NISN -'})`)
        doc.font('Helvetica').fontSize(9).fillColor('#333333')
        doc.text(`${r.asalInstansi} | ${r.fakultas || r.prodi ? `${r.fakultas || '—'} - ${r.prodi || '—'}` : 'Bukan mahasiswa UBG'} | Angkatan ${r.angkatan || '—'}`)
        doc.text(`Pengalaman: ${pengalamanLabel(r)}`)
        doc.text(`WA ${r.noWa} | ${r.email} | Status: ${statusLabels[r.status]} | Daftar ${tanggal(r.createdAt)}`)
        doc.text(`Alamat asal: ${r.alamatAsal || '—'}`)
        doc.text(`Domisili: ${r.alamatDomisili || '—'}`)
        doc.text(`Komitmen: ${r.komitmen ? 'Ya, siap mengikuti aturan dan menerima sanksi' : 'Belum dikonfirmasi'}`)
        if (r.catatanAdmin) doc.text(`Catatan admin: ${r.catatanAdmin}`)
        doc.moveDown(0.6)
      })

      doc.end()
    })

    return new Response(new Uint8Array(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${baseName}.pdf"`,
      },
    })
  }

  return new Response('Format tidak didukung', { status: 400 })
}
