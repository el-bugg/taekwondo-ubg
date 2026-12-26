/**
 * Membuat Google Form "Data Prestasi UKM Taekwondo UBG" beserta Spreadsheet jawabannya.
 *
 * Cara pakai:
 * 1. Buka https://script.google.com lalu login dengan akun Google Anda, klik "New project".
 * 2. Hapus isi editor, tempel seluruh isi file ini.
 * 3. Klik "Run" pada fungsi buatFormPrestasi, lalu izinkan akses yang diminta.
 * 4. Buka "Execution log": link edit form, link isi form, dan link Spreadsheet jawaban tampil di sana.
 * 5. Pertanyaan upload foto belum didukung Apps Script. Tambahkan manual di form:
 *    "Add question" -> pilih tipe "File upload" -> judul "Foto atlet (opsional)" -> matikan "Required".
 */

function buatFormPrestasi() {
  const form = FormApp.create('Form Data Prestasi UKM Taekwondo UBG');
  form.setDescription(
    'Isi satu prestasi untuk satu atlet. Data ini dipakai pengurus UKM Taekwondo Universitas Bumigora untuk halaman Prestasi di situs resmi.'
  );
  form.setCollectEmail(false);
  form.setAllowResponseEdits(true);
  form.setShowLinkToRespondAgain(true);
  form.setConfirmationMessage(
    'Terima kasih! Data prestasi sudah dikirim ke pengurus UKM Taekwondo UBG.'
  );

  form
    .addTextItem()
    .setTitle('Judul prestasi')
    .setHelpText('Contoh: Juara 1 Kyorugi Putra')
    .setRequired(true);

  form
    .addTextItem()
    .setTitle('Kejuaraan')
    .setHelpText('Nama kejuaraan. Contoh: Bintang Mataram Cup 2')
    .setRequired(true);

  form
    .addMultipleChoiceItem()
    .setTitle('Tingkat kejuaraan')
    .setChoiceValues(['Internasional', 'Nasional', 'Provinsi'])
    .setRequired(true);

  form
    .addTextItem()
    .setTitle('Nama atlet')
    .setHelpText('Satu formulir untuk satu atlet. Untuk kategori tim, buat satu isian per atlet.')
    .setRequired(true);

  form
    .addTextItem()
    .setTitle('NIM')
    .setHelpText('Opsional. Kosongkan jika bukan mahasiswa Universitas Bumigora.')
    .setValidation(
      FormApp.createTextValidation()
        .requireNumber()
        .setHelpText('NIM hanya berisi angka.')
        .build()
    );

  form
    .addListItem()
    .setTitle('Program studi')
    .setHelpText('Opsional. Pilih program studi Universitas Bumigora.')
    .setChoiceValues([
      'S1 Ilmu Komputer',
      'S1 Teknologi Informasi',
      'S1 Rekayasa Perangkat Lunak',
      'S1 Teknologi Pangan',
      'D3 Rekayasa Perangkat Lunak',
      'D3 Sistem Informasi',
      'S1 Sastra Inggris',
      'S1 Pariwisata',
      'S1 Hukum',
      'S1 Kedokteran',
      'Profesi Dokter',
      'S1 Gizi',
      'S1 Farmasi',
      'S1 Manajemen',
      'S1 Akuntansi',
      'S1 Bisnis Digital',
      'S1 Desain Komunikasi Visual',
      'S1 Seni Pertunjukan',
      'S1 Pendidikan Bahasa Inggris',
      'S1 Pendidikan Kepelatihan Olahraga',
      'S1 Pendidikan Teknologi Informasi',
    ]);

  form
    .addTextItem()
    .setTitle('Kategori')
    .setHelpText('Contoh: Kyorugi / Poomsae')
    .setRequired(true);

  form
    .addDateItem()
    .setTitle('Tanggal kegiatan')
    .setHelpText('Tanggal pelaksanaan kejuaraan. Tahun prestasi mengikuti tanggal ini.')
    .setRequired(true);

  form
    .addTextItem()
    .setTitle('Instagram atlet (opsional)')
    .setHelpText('Contoh: @username atau tautan instagram.com/username');

  form.setPublished(true);

  const sheet = SpreadsheetApp.create('Jawaban Form Data Prestasi UKM Taekwondo UBG');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  Logger.log('Link edit form : ' + form.getEditUrl());
  Logger.log('Link isi form  : ' + form.getPublishedUrl());
  Logger.log('Spreadsheet    : ' + sheet.getUrl());
}
