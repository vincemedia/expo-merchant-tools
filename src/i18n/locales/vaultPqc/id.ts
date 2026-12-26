// Indonesian copy for the Post-quantum Vault screens. Same keys as en/vaultPqc.ts.
export const vaultPqc = {
  title: 'Brankas pascakuantum',

  card: {
    holds: '{{amount}} BSV di dalam',
    hidden: 'Jumlah disembunyikan',
    problem: 'Perlu perhatian Anda'
  },

  page: {
    info: 'Tabungan yang terpisah dari pengeluaran sehari-hari. Uang hanya keluar dengan ponsel ini dan salah satu YubiKey brankas.',
    protectedBy: 'Dilindungi YubiKey Anda, pascakuantum',
    keys: 'YUBIKEY',
    oneKeyOnly:
      'Ponsel ini hanya mengenal kunci yang Anda pakai untuk memulihkan. Untuk memakai kunci lain, lupakan brankas ini di sini, lalu pulihkan dengan kunci itu.',
    fixedKeys: 'Kunci ini dipilih saat penyiapan. Jenis brankas ini tidak dapat menambah atau mengganti kunci nanti.',
    forget: 'Lupakan di ponsel ini',
    forgetTitle: 'Lupakan brankas ini di ponsel ini?',
    forgetBody:
      'Uang tetap ada di blockchain. Untuk mengambilnya kembali ke sini, Anda perlu frasa pemulihan dan salah satu kunci brankas ini.',
    forgetDone: 'Brankas dilupakan di ponsel ini',
    switchedOff: 'Versi ini tidak bisa menambah uang di sini. Anda bisa menarik semuanya.',
    damagedTitle: 'Catatan brankas ini tidak bisa dibaca',
    damagedBody: 'Lupakan di ponsel ini, lalu pulihkan dengan salah satu kuncinya. Uang tetap ada di blockchain.'
  },

  setup: {
    title: 'Penyiapan',
    beforeTitle: 'Sebelum mulai',
    replaces:
      'Penyiapan menggantikan isi kedua slot sentuh pada setiap kunci. Setelah itu kunci tidak lagi mengetikkan kode Yubico untuk layanan lain.',
    lostKeys:
      'Rahasianya hanya ada di kunci-kunci ini. Jika Anda kehilangan semuanya, uang di brankas ini hilang selamanya. Anda tidak bisa menambah kunci nanti.',
    accept: 'Saya mengerti',
    start: 'Pilih kunci',
    keysTitle: 'Tambahkan dua sampai lima kunci',
    keysBody: 'Tempelkan setiap kunci ke ponsel satu kali agar aplikasi bisa membacanya. Belum ada yang ditulis.',
    readFirst: 'Baca kunci',
    readNext: 'Baca kunci lain',
    keyName: 'Kunci {{number}}',
    alreadyListed: 'Kunci itu sudah ada di daftar.',
    inUse: 'Kunci itu sudah milik brankas pascakuantum. Pakai kunci lain.',
    slotTitle: 'Ganti isi kunci ini?',
    slotBody:
      'Slot sentuh kedua pada kunci ini sedang dipakai, misalnya untuk kata sandi atau login komputer. Penyiapan menghapusnya selamanya. Jika kunci ini membuka brankas pascakuantum di dompet lain atau di ponsel lain, kunci ini tidak akan pernah bisa membukanya lagi.',
    slotReplace: 'Ganti',
    checkNote:
      'Sebelum menulis, aplikasi mencari brankas sebelumnya di blockchain. Ini bisa memakan waktu beberapa menit.',
    writeTitle: 'Kunci {{number}} dari {{total}}',
    writeBody: 'Tempelkan salah satu kunci ini ke ponsel: {{names}}. Jaga agar tetap diam sampai selesai.',
    writeButton: 'Mulai menulis',
    saving: 'Menyelesaikan brankas Anda. Biarkan aplikasi tetap terbuka…',
    done: 'Brankas pascakuantum Anda siap',
    leaveTitle: 'Hentikan penyiapan?',
    leaveBody: 'Tidak ada brankas yang dibuat. Kunci yang sudah ditulis tetap berisi data barunya.',
    leaveStop: 'Hentikan',
    riskTitle: 'Brankas sebelumnya mungkin berisi uang',
    riskBody:
      'Blockchain menunjukkan brankas pascakuantum sebelumnya dari dompet ini, atau pemeriksaan tidak selesai. Penyiapan baru dapat menghapus satu-satunya cara membukanya.',
    riskRestore: 'Pulihkan',
    riskAnyway: 'Tetap siapkan',
    riskSureTitle: 'Lepaskan brankas sebelumnya?',
    riskSureBody: 'Uang di dalamnya bisa hilang selamanya. Ini tidak bisa dibatalkan.',
    riskSureGo: 'Lepaskan'
  },

  tap: {
    hold: 'Tempelkan kunci ke ponsel, atau colokkan…',
    reasonWithdraw: 'Tempelkan kunci untuk menarik uang',
    reasonRefill: 'Tempelkan kunci untuk bersiap menerima setoran',
    reasonRestore: 'Tempelkan kunci untuk memulihkan brankas Anda'
  },

  move: {
    balance: 'Di brankas ini: {{amount}}',
    signing: 'Sedang bekerja. Tempelkan kunci ke ponsel sampai selesai…',
    sending: 'Memindahkan uang Anda…',
    refillBody: 'Brankas ini perlu satu sentuhan kunci sebelum setoran berikutnya.',
    refill: 'Sentuh kunci dan lanjutkan',
    finishBody: 'Perpindahan sebelumnya belum selesai. Selesaikan dulu.',
    finish: 'Selesaikan',
    finished: 'Perpindahan sebelumnya sudah selesai',
    restTitle: 'Tarik semuanya?',
    restBody: 'Hanya {{amount}} BSV yang akan tersisa. Itu terlalu sedikit untuk dikunci lagi, jadi ikut ditarik.',
    firstTitle: 'Setoran pertama',
    firstBody:
      'Hanya kunci ini yang membuka brankas ini: {{names}}. Jika Anda kehilangan semuanya, uang hilang selamanya.',
    moreLeft_other: '{{count}} setoran masih ada di brankas. Tarik uang lagi untuk memindahkannya.',
    apart: '{{amount}} BSV tidak bisa dibuka dengan kunci brankas ini. Tetap di tempatnya.'
  },

  restore: {
    title: 'Pulihkan',
    intro: 'Frasa pemulihan Anda menemukan brankas di blockchain. Salah satu YubiKey-nya memulihkannya.',
    look: 'Cari brankas saya',
    looking: 'Memeriksa blockchain. Ini bisa memakan beberapa menit. Biarkan aplikasi tetap terbuka…',
    none: 'Tidak ditemukan brankas pascakuantum berisi uang untuk dompet ini.',
    found_other: 'Ditemukan {{count}} setoran, {{amount}} BSV. Belum dikonfirmasi oleh kunci.',
    unclear_other: '{{count}} tempat tidak bisa diperiksa. Cari lagi untuk memastikan.',
    withKey: 'Pulihkan dengan kunci',
    working: 'Memeriksa blockchain lagi. Lalu tempelkan kunci ke ponsel…',
    done_other: '{{count}} setoran dipulihkan',
    excluded_other: '{{count}} setoran bukan milik brankas kunci ini. Setoran itu dilewati.'
  }
} as const
