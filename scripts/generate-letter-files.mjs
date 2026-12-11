import fs from 'node:fs'
import path from 'node:path'
import PDFDocument from 'pdfkit'
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
  ImageRun,
  TabStopType,
} from 'docx'

const root = process.cwd()
const outDir = path.join(root, 'public', 'templates')
const logoPath = path.join(root, 'public', 'logo.jpg')
const logo = fs.readFileSync(logoPath)

const NAVY = '101F63'
const RED = 'CE1126'
const MUTED = '5A6380'
const INK = '0C1638'
const LINE = 'E2E6F2'

const letters = [
  {
    slug: 'surat-izin-orang-tua',
    meta: 'Izin Orang Tua',
    perihal: 'Surat Izin Orang Tua/Wali',
    body: 'parent',
  },
  {
    slug: 'surat-keterangan-aktif-organisasi',
    meta: 'Keterangan Aktif',
    perihal: 'Surat Keterangan Aktif Organisasi',
    body: 'active',
  },
]

function writePdf(letter) {
  const file = path.join(outDir, `${letter.slug}.pdf`)
  const doc = new PDFDocument({ size: 'A4', margins: { top: 50, bottom: 50, left: 56, right: 56 } })
  const stream = fs.createWriteStream(file)
  doc.pipe(stream)

  const left = 56
  const right = 539
  const width = right - left

  doc.image(logo, left, 46, { width: 54, height: 54 })
  doc.font('Helvetica-Bold').fontSize(7).fillColor(`#${RED}`).text('UNIT KEGIATAN MAHASISWA', left + 68, 50, { characterSpacing: 1.5 })
  doc.font('Helvetica-Bold').fontSize(16).fillColor(`#${NAVY}`).text('Taekwondo Universitas Bumigora', left + 68, 61)
  doc.font('Helvetica').fontSize(8).fillColor(`#${MUTED}`).text('Sekretariat: [Alamat sekretariat] · [Kota] · Instagram: [@akun]', left + 68, 82)

  doc.moveTo(left, 112).lineTo(right, 112).lineWidth(0.8).strokeColor(`#${NAVY}`).stroke()
  doc.moveTo(left, 115).lineTo(right, 115).lineWidth(1.8).strokeColor(`#${NAVY}`).stroke()

  doc.font('Helvetica-Bold').fontSize(7).fillColor(`#${RED}`).text('SURAT PUBLIK', right - 140, 124, { width: 140, align: 'right', characterSpacing: 1 })
  doc.font('Helvetica').fontSize(8.5).fillColor(`#${MUTED}`).text(`${letter.meta}\nPeriode [Periode]`, right - 140, 136, { width: 140, align: 'right' })

  const metaY = 156
  doc.font('Helvetica').fontSize(7.5).fillColor(`#${MUTED}`).text('NOMOR', left, metaY)
  doc.font('Helvetica-Bold').fontSize(9).fillColor(`#${INK}`).text('[Nomor surat]', left + 90, metaY, { width: width - 90, align: 'right' })
  doc.font('Helvetica').fontSize(7.5).fillColor(`#${MUTED}`).text('PERIHAL', left, metaY + 14)
  doc.font('Helvetica-Bold').fontSize(9).fillColor(`#${INK}`).text(letter.perihal, left + 90, metaY + 14, { width: width - 90, align: 'right' })
  doc.moveTo(left, metaY + 30).lineTo(right, metaY + 30).lineWidth(0.5).strokeColor(`#${LINE}`).stroke()

  let y = metaY + 44
  doc.font('Times-Roman').fontSize(11).fillColor(`#${INK}`)
  doc.text('[Kota], [Tanggal Bulan Tahun]', right - 200, y, { width: 200, align: 'right' })
  y += 22

  const paragraph = (text, gap = 9) => {
    doc.font('Times-Roman').fontSize(11).fillColor(`#${INK}`).text(text, left, y, { width, align: 'justify', lineGap: 2 })
    y = doc.y + gap
  }

  const field = (label, value) => {
    doc.font('Helvetica').fontSize(9).fillColor(`#${MUTED}`).text(label, left, y + 1, { width: 150 })
    doc.font('Helvetica-Bold').fontSize(10).fillColor(`#${INK}`).text(value, left + 160, y, { width: width - 160 })
    const rowHeight = Math.max(doc.y - y, 15)
    doc.moveTo(left, y + rowHeight + 2).lineTo(right, y + rowHeight + 2).lineWidth(0.5).strokeColor(`#${LINE}`).stroke()
    y += rowHeight + 9
  }

  if (letter.body === 'parent') {
    paragraph('Yang bertanda tangan di bawah ini:')
    field('Nama orang tua/wali', '[Nama lengkap]')
    field('NIK', '[NIK]')
    field('Alamat', '[Alamat lengkap]')
    field('Nomor kontak', '[Nomor HP]')

    y += 2
    paragraph('Dengan ini menyatakan bahwa saya adalah orang tua/wali dari:')
    field('Nama mahasiswa', '[Nama lengkap mahasiswa]')
    field('NIM', '[NIM]')
    field('Program studi', '[Program studi]')
    field('Fakultas', '[Fakultas]')

    paragraph('Memberikan izin kepada anak saya untuk mengikuti kegiatan latihan rutin, kejuaraan, dan kegiatan lain yang diselenggarakan oleh UKM Taekwondo Universitas Bumigora, sepanjang kegiatan tersebut dilaksanakan sesuai ketentuan yang berlaku.')
    paragraph('Saya memahami bahwa kegiatan olahraga memiliki risiko cedera. Saya menyetujui anak saya mengikuti kegiatan dengan pengawasan pelatih dan pengurus, serta bersedia mengikuti prosedur keselamatan yang ditetapkan.')
    paragraph('Demikian surat izin ini saya buat dengan sadar dan tanpa paksaan untuk dipergunakan sebagaimana mestinya.')

    y += 10
    const colWidth = 200
    const sign = (x, cap, role, name) => {
      doc.font('Times-Roman').fontSize(10.5).fillColor(`#${MUTED}`).text(cap, x, y, { width: colWidth })
      doc.fillColor(`#${INK}`).text(role, x, y + 15, { width: colWidth })
      const lineY = y + 62
      doc.moveTo(x, lineY).lineTo(x + 175, lineY).lineWidth(0.7).strokeColor(`#${INK}`).stroke()
      doc.font('Helvetica-Bold').fontSize(10).fillColor(`#${INK}`).text(name, x, lineY + 5, { width: colWidth })
    }
    sign(left, 'Mengetahui,', 'Ketua UKM Taekwondo', '[Nama Ketua] — NIM [NIM]')
    sign(left + 270, 'Hormat saya,', 'Orang Tua/Wali', '[Nama Orang Tua/Wali]')
  } else {
    paragraph('Yang bertanda tangan di bawah ini, Ketua UKM Taekwondo Universitas Bumigora, dengan ini menerangkan bahwa:')
    field('Nama', '[Nama lengkap]')
    field('NIM', '[NIM]')
    field('Program studi', '[Program studi]')
    field('Fakultas', '[Fakultas]')
    field('Jabatan', '[Jabatan / Anggota]')
    field('Periode kepengurusan', '[Periode]')

    paragraph('Adalah benar yang bersangkutan merupakan anggota aktif UKM Taekwondo Universitas Bumigora dan berpartisipasi dalam kegiatan organisasi selama periode tersebut.')
    paragraph('Surat keterangan ini dibuat untuk keperluan [tujuan penggunaan surat] dan dipergunakan sebagaimana mestinya.')
    paragraph('Demikian surat keterangan ini kami sampaikan. Atas perhatiannya kami ucapkan terima kasih.')

    y += 10
    const x = left + 270
    doc.font('Times-Roman').fontSize(10.5).fillColor(`#${MUTED}`).text('Hormat kami,', x, y)
    doc.fillColor(`#${INK}`).text('Ketua UKM Taekwondo', x, y + 15)
    const lineY = y + 62
    doc.moveTo(x, lineY).lineTo(x + 175, lineY).lineWidth(0.7).strokeColor(`#${INK}`).stroke()
    doc.font('Helvetica-Bold').fontSize(10).fillColor(`#${INK}`).text('[Nama Ketua] — NIM [NIM]', x, lineY + 5)
  }

  const footerY = 752
  doc.moveTo(left, footerY).lineTo(right, footerY).lineWidth(0.5).strokeColor(`#${LINE}`).stroke()
  doc.font('Helvetica-Bold').fontSize(7).fillColor(`#${RED}`).text('TAEKWONDO UBG', left, footerY + 6)
  doc.font('Helvetica').fontSize(7).fillColor(`#${MUTED}`).text(' · Disiplin · Sportif · Prestasi', left + 58, footerY + 6)
  doc.text('Dokumen resmi UKM Taekwondo Universitas Bumigora', left, footerY + 6, { width, align: 'right' })

  doc.end()
  return new Promise(resolve => stream.on('finish', resolve))
}

const tableBorders = {
  top: { style: BorderStyle.NONE },
  bottom: { style: BorderStyle.SINGLE, size: 2, color: LINE },
  left: { style: BorderStyle.NONE },
  right: { style: BorderStyle.NONE },
}

function fieldRow(label, value) {
  return new TableRow({
    children: [
      new TableCell({
        width: { size: 33, type: WidthType.PERCENTAGE },
        margins: { top: 60, bottom: 60, left: 0, right: 120 },
        borders: tableBorders,
        children: [new Paragraph({ children: [new TextRun({ text: label, size: 19, color: MUTED })] })],
      }),
      new TableCell({
        width: { size: 67, type: WidthType.PERCENTAGE },
        margins: { top: 60, bottom: 60, left: 0, right: 0 },
        borders: tableBorders,
        children: [new Paragraph({ children: [new TextRun({ text: value, size: 21, bold: true, color: INK })] })],
      }),
    ],
  })
}

function fields(rows) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: { insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
    rows: rows.map(([label, value]) => fieldRow(label, value)),
  })
}

function bodyParagraph(text, options = {}) {
  return new Paragraph({
    spacing: { after: 160, line: 300 },
    alignment: AlignmentType.JUSTIFIED,
    children: [new TextRun({ text, size: 22, font: 'Times New Roman', color: INK, ...options })],
  })
}

function signCell(lines, align = AlignmentType.LEFT) {
  return new TableCell({
    width: { size: 50, type: WidthType.PERCENTAGE },
    borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
    children: [
      new Paragraph({ alignment: align, children: [new TextRun({ text: lines[0], size: 21, font: 'Times New Roman', color: MUTED })] }),
      new Paragraph({ alignment: align, children: [new TextRun({ text: lines[1], size: 21, font: 'Times New Roman', color: INK })] }),
      new Paragraph({ spacing: { before: 700 }, alignment: align, border: { top: { style: BorderStyle.SINGLE, size: 4, color: INK } }, children: [new TextRun({ text: lines[2], size: 20, bold: true, font: 'Times New Roman', color: INK })] }),
    ],
  })
}

function createDocx(letter) {
  const header = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: { insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 12, type: WidthType.PERCENTAGE },
            borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
            children: [new Paragraph({ children: [new ImageRun({ data: logo, transformation: { width: 52, height: 52 }, type: 'jpg' })] })],
          }),
          new TableCell({
            width: { size: 88, type: WidthType.PERCENTAGE },
            borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } },
            children: [
              new Paragraph({ children: [new TextRun({ text: 'UNIT KEGIATAN MAHASISWA', size: 14, bold: true, color: RED, characterSpacing: 30 })] }),
              new Paragraph({ children: [new TextRun({ text: 'Taekwondo Universitas Bumigora', size: 32, bold: true, color: NAVY })] }),
              new Paragraph({ children: [new TextRun({ text: 'Sekretariat: [Alamat sekretariat] · [Kota] · Instagram: [@akun]', size: 15, color: MUTED })] }),
            ],
          }),
        ],
      }),
    ],
  })

  const children = [
    header,
    new Paragraph({ spacing: { before: 160, after: 160 }, border: { bottom: { style: BorderStyle.DOUBLE, size: 6, color: NAVY } }, children: [] }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { after: 0 },
      children: [new TextRun({ text: 'SURAT PUBLIK', size: 14, bold: true, color: RED, characterSpacing: 20 })],
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { after: 120 },
      children: [new TextRun({ text: `${letter.meta} · Periode [Periode]`, size: 16, color: MUTED })],
    }),
    new Paragraph({
      tabStops: [{ type: TabStopType.RIGHT, position: 9000 }],
      border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: LINE } },
      spacing: { after: 60 },
      children: [new TextRun({ text: 'Nomor\t', size: 16, color: MUTED }), new TextRun({ text: '[Nomor surat]', size: 17, bold: true, color: INK })],
    }),
    new Paragraph({
      tabStops: [{ type: TabStopType.RIGHT, position: 9000 }],
      border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: LINE } },
      spacing: { after: 240 },
      children: [new TextRun({ text: 'Perihal\t', size: 16, color: MUTED }), new TextRun({ text: letter.perihal, size: 17, bold: true, color: INK })],
    }),
    new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { after: 200 }, children: [new TextRun({ text: '[Kota], [Tanggal Bulan Tahun]', size: 22, font: 'Times New Roman', color: INK })] }),
  ]

  if (letter.body === 'parent') {
    children.push(
      bodyParagraph('Yang bertanda tangan di bawah ini:'),
      fields([
        ['Nama orang tua/wali', '[Nama lengkap]'],
        ['NIK', '[NIK]'],
        ['Alamat', '[Alamat lengkap]'],
        ['Nomor kontak', '[Nomor HP]'],
      ]),
      bodyParagraph('Dengan ini menyatakan bahwa saya adalah orang tua/wali dari:'),
      fields([
        ['Nama mahasiswa', '[Nama lengkap mahasiswa]'],
        ['NIM', '[NIM]'],
        ['Program studi', '[Program studi]'],
        ['Fakultas', '[Fakultas]'],
      ]),
      bodyParagraph('Memberikan izin kepada anak saya untuk mengikuti kegiatan latihan rutin, kejuaraan, dan kegiatan lain yang diselenggarakan oleh UKM Taekwondo Universitas Bumigora, sepanjang kegiatan tersebut dilaksanakan sesuai ketentuan yang berlaku.'),
      bodyParagraph('Saya memahami bahwa kegiatan olahraga memiliki risiko cedera. Saya menyetujui anak saya mengikuti kegiatan dengan pengawasan pelatih dan pengurus, serta bersedia mengikuti prosedur keselamatan yang ditetapkan.'),
      bodyParagraph('Demikian surat izin ini saya buat dengan sadar dan tanpa paksaan untuk dipergunakan sebagaimana mestinya.'),
      new Paragraph({ spacing: { before: 300 } }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: { insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
        rows: [new TableRow({ children: [signCell(['Mengetahui,', 'Ketua UKM Taekwondo', '[Nama Ketua] — NIM [NIM]']), signCell(['Hormat saya,', 'Orang Tua/Wali', '[Nama Orang Tua/Wali]'])] })],
      }),
    )
  } else {
    children.push(
      bodyParagraph('Yang bertanda tangan di bawah ini, Ketua UKM Taekwondo Universitas Bumigora, dengan ini menerangkan bahwa:'),
      fields([
        ['Nama', '[Nama lengkap]'],
        ['NIM', '[NIM]'],
        ['Program studi', '[Program studi]'],
        ['Fakultas', '[Fakultas]'],
        ['Jabatan', '[Jabatan / Anggota]'],
        ['Periode kepengurusan', '[Periode]'],
      ]),
      bodyParagraph('Adalah benar yang bersangkutan merupakan anggota aktif UKM Taekwondo Universitas Bumigora dan berpartisipasi dalam kegiatan organisasi selama periode tersebut.'),
      bodyParagraph('Surat keterangan ini dibuat untuk keperluan [tujuan penggunaan surat] dan dipergunakan sebagaimana mestinya.'),
      bodyParagraph('Demikian surat keterangan ini kami sampaikan. Atas perhatiannya kami ucapkan terima kasih.'),
      new Paragraph({ spacing: { before: 300 } }),
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: { insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
        rows: [new TableRow({ children: [new TableCell({ width: { size: 50, type: WidthType.PERCENTAGE }, children: [] }), signCell(['Hormat kami,', 'Ketua UKM Taekwondo', '[Nama Ketua] — NIM [NIM]'])] })],
      }),
    )
  }

  children.push(
    new Paragraph({ spacing: { before: 600 }, border: { top: { style: BorderStyle.SINGLE, size: 2, color: LINE } }, children: [new TextRun({ text: 'TAEKWONDO UBG · Disiplin · Sportif · Prestasi', size: 14, bold: true, color: RED })] }),
    new Paragraph({ children: [new TextRun({ text: 'Dokumen resmi UKM Taekwondo Universitas Bumigora', size: 14, color: MUTED })] }),
  )

  return new Document({
    sections: [{ properties: { page: { margin: { top: 850, bottom: 850, left: 1000, right: 1000 } } }, children }],
  })
}

for (const letter of letters) {
  await writePdf(letter)
  const buffer = await Packer.toBuffer(createDocx(letter))
  fs.writeFileSync(path.join(outDir, `${letter.slug}.docx`), buffer)
  console.log(`Generated ${letter.slug}.pdf and ${letter.slug}.docx`)
}
