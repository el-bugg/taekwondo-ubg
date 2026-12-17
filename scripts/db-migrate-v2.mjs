import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { createClient } from '@libsql/client'

function resolveDatabaseUrl() {
  const raw = process.env.DATABASE_URL || 'file:./dev.db'
  if (!raw.startsWith('file:')) return raw
  if (raw === 'file:./dev.db') {
    return 'file:' + path.join(process.cwd(), 'prisma', 'dev.db').split(path.sep).join('/')
  }
  return raw
}

const client = createClient({
  url: resolveDatabaseUrl(),
  authToken: process.env.DATABASE_AUTH_TOKEN,
})

async function tableExists(name) {
  const result = await client.execute({
    sql: "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
    args: [name],
  })
  return result.rows.length > 0
}

async function columns(table) {
  const result = await client.execute(`PRAGMA table_info("${table}")`)
  return result.rows.map(row => String(row.name))
}

try {
  if (!(await tableExists('SiteSetting'))) {
    console.log('Database kosong; migrasi v2 dilewati (skema dibuat oleh db-init).')
    process.exit(0)
  }

  const version = await client.execute({
    sql: 'SELECT value FROM "SiteSetting" WHERE key = ?',
    args: ['schema_version'],
  })
  const alreadyV2 = Number(version.rows[0]?.value ?? 0) >= 2

  if (await tableExists('GalleryItem')) {
    const galleryColumns = await columns('GalleryItem')
    if (!galleryColumns.includes('ratio')) {
      await client.execute(`CREATE TABLE IF NOT EXISTS "GalleryItem_v2" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "fotoUrl" TEXT,
        "videoUrl" TEXT,
        "caption" TEXT,
        "ratio" TEXT NOT NULL DEFAULT 'auto',
        "width" INTEGER,
        "height" INTEGER,
        "urutan" INTEGER NOT NULL DEFAULT 0,
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`)
      const has = name => galleryColumns.includes(name)
      const select = [
        '"id"',
        has('fotoUrl') ? '"fotoUrl"' : 'NULL',
        has('videoUrl') ? '"videoUrl"' : 'NULL',
        has('caption') ? '"caption"' : 'NULL',
        "'auto'",
        has('urutan') ? 'COALESCE("urutan", 0)' : '0',
        has('createdAt') ? 'COALESCE("createdAt", CURRENT_TIMESTAMP)' : 'CURRENT_TIMESTAMP',
      ].join(', ')
      await client.execute(`INSERT OR IGNORE INTO "GalleryItem_v2" ("id", "fotoUrl", "videoUrl", "caption", "ratio", "urutan", "createdAt")
        SELECT ${select} FROM "GalleryItem"`)
      await client.execute('DROP TABLE "GalleryItem"')
      await client.execute('ALTER TABLE "GalleryItem_v2" RENAME TO "GalleryItem"')
      console.log('Galeri lama dipindahkan ke skema masonry.')
    }
  }

  if (await tableExists('GalleryItem')) {
    if (!(await tableExists('GalleryPost'))) {
      await client.execute(`CREATE TABLE IF NOT EXISTS "GalleryPost" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "caption" TEXT,
        "tanggal" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "ratio" TEXT NOT NULL DEFAULT 'auto',
        "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`)
    }
    const galleryColumnsNow = await columns('GalleryItem')
    if (!galleryColumnsNow.includes('postId')) {
      await client.execute('ALTER TABLE "GalleryItem" ADD COLUMN "postId" TEXT')
    }
    await client.execute(`INSERT OR IGNORE INTO "GalleryPost" ("id", "caption", "tanggal", "ratio", "createdAt")
      SELECT "id",
        ${galleryColumnsNow.includes('caption') ? '"caption"' : 'NULL'},
        COALESCE("createdAt", CURRENT_TIMESTAMP),
        ${galleryColumnsNow.includes('ratio') ? `COALESCE("ratio", 'auto')` : `'auto'`},
        COALESCE("createdAt", CURRENT_TIMESTAMP)
      FROM "GalleryItem" WHERE "postId" IS NULL`)
    await client.execute('UPDATE "GalleryItem" SET "postId" = "id" WHERE "postId" IS NULL')
  }

  const settingsMap = [
    ['link_carrd', 'carrd_url'],
    ['link_maps', 'maps_url'],
    ['link_wa_channel', 'wa_channel'],
    ['contact_ig', 'contact_instagram'],
    ['instagram', 'contact_instagram'],
    ['campus_address', 'contact_address'],
    ['site_history', 'history_text'],
    ['site_vision', 'vision_text'],
    ['site_mission', 'mission_text'],
  ]
  for (const [oldKey, newKey] of settingsMap) {
    await client.execute({
      sql: `INSERT INTO "SiteSetting" ("id", "key", "value")
        SELECT ?, ?, "value" FROM "SiteSetting"
        WHERE "key" = ? AND NOT EXISTS (SELECT 1 FROM "SiteSetting" WHERE "key" = ?)`,
      args: [randomUUID(), newKey, oldKey, newKey],
    })
  }

  if (await tableExists('News')) {
    const newsColumns = await columns('News')
    if (!newsColumns.includes('sumberNama')) await client.execute('ALTER TABLE "News" ADD COLUMN "sumberNama" TEXT')
    if (!newsColumns.includes('sumberUrl')) await client.execute('ALTER TABLE "News" ADD COLUMN "sumberUrl" TEXT')
  }

  if (await tableExists('Officer')) {
    const officerColumns = await columns('Officer')
    if (!officerColumns.includes('nim')) await client.execute('ALTER TABLE "Officer" ADD COLUMN "nim" TEXT')
    if (!officerColumns.includes('instagram')) await client.execute('ALTER TABLE "Officer" ADD COLUMN "instagram" TEXT')
  }

  if (await tableExists('Registration')) {
    const regColumns = await columns('Registration')
    if (!regColumns.includes('asalInstansi')) await client.execute(`ALTER TABLE "Registration" ADD COLUMN "asalInstansi" TEXT NOT NULL DEFAULT ''`)
    if (!regColumns.includes('baruPertamaKali')) await client.execute('ALTER TABLE "Registration" ADD COLUMN "baruPertamaKali" BOOLEAN NOT NULL DEFAULT true')
    if (!regColumns.includes('alamatAsal')) await client.execute(`ALTER TABLE "Registration" ADD COLUMN "alamatAsal" TEXT NOT NULL DEFAULT ''`)
    if (!regColumns.includes('alamatDomisili')) await client.execute(`ALTER TABLE "Registration" ADD COLUMN "alamatDomisili" TEXT NOT NULL DEFAULT ''`)
    if (!regColumns.includes('komitmen')) await client.execute('ALTER TABLE "Registration" ADD COLUMN "komitmen" BOOLEAN NOT NULL DEFAULT false')
  }

  if (await tableExists('UploadFile')) {
    const uploadColumns = await columns('UploadFile')
    if (!uploadColumns.includes('isPublic')) await client.execute('ALTER TABLE "UploadFile" ADD COLUMN "isPublic" BOOLEAN NOT NULL DEFAULT false')
    if (!uploadColumns.includes('width')) await client.execute('ALTER TABLE "UploadFile" ADD COLUMN "width" INTEGER')
    if (!uploadColumns.includes('height')) await client.execute('ALTER TABLE "UploadFile" ADD COLUMN "height" INTEGER')

    const sources = []
    const addSource = async (table, column, extra = '') => {
      if (!(await tableExists(table))) return
      const cols = await columns(table)
      if (!cols.includes(column)) return
      if (extra && !extra.every(name => cols.includes(name))) return
      sources.push(`SELECT REPLACE("${column}", '/api/uploads/', '') FROM "${table}" WHERE "${column}" LIKE '/api/uploads/%'`)
    }
    await addSource('GalleryItem', 'fotoUrl')
    await addSource('GalleryItem', 'videoUrl')
    await addSource('News', 'gambarUrl')
    await addSource('Officer', 'fotoUrl')
    await addSource('Achievement', 'fotoUrl')
    await addSource('LetterTemplate', 'fileUrl', ['visibility'])
    if (sources.length > 0) {
      const extraPublicFilter = await tableExists('LetterTemplate') && (await columns('LetterTemplate')).includes('visibility')
        ? ` AND "visibility" = 'PUBLIC'`
        : ''
      const list = sources.map(sql => (sql.includes('"LetterTemplate"') ? sql + extraPublicFilter : sql)).join(' UNION ')
      await client.execute(`UPDATE "UploadFile" SET "isPublic" = 1 WHERE "filename" IN (${list})`)
    }
  }

  if (!alreadyV2) {
    const legacyTables = [
      'Attendance',
      'BeltExam',
      'DuesPayment',
      'DuesPeriod',
      'Material',
      'Announcement',
      'TrainingSession',
      'MemberProfile',
      'GalleryAlbum',
      'Document',
      'ActivityLog',
      'User',
    ]
    for (const table of legacyTables) {
      await client.execute(`DROP TABLE IF EXISTS "${table}"`)
    }
    console.log('Tabel area anggota dan akun lama dihapus.')
  }

  const currentVersion = Number(version.rows[0]?.value ?? 0)
  if (currentVersion < 2) {
    await client.execute({
      sql: 'INSERT INTO "SiteSetting" ("id", "key", "value") VALUES (?, ?, ?) ON CONFLICT("key") DO UPDATE SET "value" = excluded."value"',
      args: [randomUUID(), 'schema_version', '2'],
    })
  }
  console.log(alreadyV2 ? 'Skema v2 sudah aktif; pemeriksaan tambahan selesai.' : 'Migrasi v2 selesai.')
} finally {
  client.close()
}
