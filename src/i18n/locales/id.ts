// id: the app's own words. Same keys as src/i18n/en.ts, with this
// language's own plural forms. __tests__/i18nCatalog.test.ts checks it.
import { vaultPqc } from './vaultPqc/id'

export const id = {
  common: {
    continue: 'Lanjutkan',
    notNow: 'Nanti saja',
    cancel: 'Batal',
    done: 'Selesai',
    close: 'Tutup',
    save: 'Simpan',
    back: 'Kembali',
    next: 'Berikutnya',
    ok: 'OK',
    tryAgain: 'Coba lagi',
    copy: 'Salin',
    copied: 'Tersalin',
    share: 'Bagikan',
    edit: 'Ubah',
    remove: 'Hapus',
    delete: 'Hapus',
    retry: 'Coba lagi',
    learnMore: 'Pelajari lebih lanjut',
    settings: 'Pengaturan',
    openSettings: 'Buka Pengaturan',
    yes: 'Ya',
    no: 'Tidak'
  },
  failure: {
    funds: {
      title: '{{asset}} tidak cukup',
      shortfall:
        'Anda perlu {{amount}} {{asset}} lagi, termasuk biaya jaringan. Tidak ada yang keluar dari dompet Anda.',
      balance: 'Saldo {{asset}} Anda tidak cukup untuk pembayaran dan biayanya. Tidak ada yang keluar dari dompet Anda.'
    },
    networkPermission: {
      title: 'Jaringan Lokal nonaktif',
      body: 'BSV Wallet memerlukannya untuk menjangkau ponsel mereka. Tidak ada yang keluar dari dompet Anda.'
    },
    wrongNetwork: {
      title: 'Jaringan berbeda'
    },
    declined: {
      title: 'Mereka tidak menerimanya'
    },
    unsaved: {
      title: 'Belum tersimpan',
      body: 'Pembayaran sampai di ponsel ini tetapi belum ada di dompet. Simpan dulu sebelum menyerahkan apa pun.'
    },
    unverified: {
      title: 'Mereka tidak dapat memverifikasinya',
      body: 'Ponsel mereka perlu internet untuk memeriksanya. Setelah mereka daring, pindai kode mereka lagi. Tidak ada yang keluar dari dompet Anda.'
    },
    tooLarge: {
      title: 'Terlalu besar untuk kode'
    },
    unknown: {
      title: 'Pembayaran gagal',
      body: 'Pembayaran tidak berhasil. Periksa Aktivitas sebelum mencoba lagi.'
    }
  },
  resend: {
    noRecord: 'Pembayaran ini tidak dapat dikirim ulang: dompet ini tidak memiliki catatan cara pembuatannya.',
    noRecipient: 'Pembayaran ini tidak dapat dikirim ulang: tidak tercatat untuk siapa pembayaran ini.',
    noTransaction: 'Transaksi tidak ditemukan untuk dikirim ulang. Coba lagi saat Anda daring.',
    noMessageBox: 'Mengirim ulang memerlukan penyiapan yang selesai di Pengaturan › Lanjutan.',
    notReady: 'Dompet Anda belum siap. Coba lagi sebentar lagi.'
  },
  stuck: {
    what: {
      undelivered: 'Belum pernah diserahkan',
      refused: 'Jaringan menolaknya',
      inFlight: 'Masih menuju jaringan',
      held: 'Ditahan sampai Anda memeriksa'
    },
    fix: {
      resend: 'Kirim ulang',
      check: 'Periksa'
    },
    title: {
      one: 'Satu pembayaran butuh Anda',
      many_other: '{{count}} pembayaran butuh Anda'
    },
    body: {
      mixed: 'Pembayaran belum selesai. Buka untuk melihat apa yang dibutuhkan masing-masing.',
      undeliveredOne: 'Pembayaran tidak sampai kepada mereka. Tidak ada uang yang terpakai.',
      undeliveredMany: 'Pembayaran tidak sampai kepada siapa pun. Tidak ada uang yang terpakai.',
      refusedOne: 'Jaringan menolaknya.',
      refusedMany: 'Jaringan menolaknya.',
      inFlightOne: 'Belum sampai ke jaringan.',
      inFlightMany: 'Belum sampai ke jaringan.',
      heldOne: 'Menunggu Anda memeriksanya.',
      heldMany: 'Menunggu Anda memeriksanya.'
    },
    sheet: {
      title: 'Butuh Anda',
      lead: 'Setiap item terbuka di tempat Anda bisa memperbaikinya.'
    }
  },
  settings: {
    searchAtBottom: {
      label: 'Pencarian di bawah',
      description: 'Pindahkan bilah Beranda dalam jangkauan jempol'
    },
    panes: {
      profile: 'Profil Anda',
      handles: 'Handle',
      signIns: 'Masuk',
      connectedSites: 'Situs terhubung',
      appIcon: 'Ikon aplikasi'
    },
    quick: {
      heading: 'Pengaturan cepat',
      backUp: {
        title: 'Cadangkan dompet ini',
        body: 'Dua belas kata yang dapat memulihkan semuanya.'
      },
      backedUp: {
        title: 'Cadangan Anda',
        body: 'Periksa kata-katanya, atau buat cadangan baru.'
      },
      currency: {
        title: 'Mata uang tampilan',
        body: 'Mata uang untuk menghitung saldo Anda.'
      },
      theme: {
        title: 'Mode gelap',
        body: 'Ikuti ponsel, atau pilih terang atau gelap.'
      },
      export: {
        title: 'Ekspor untuk pembukuan',
        body: 'Pembayaran Anda dalam CSV atau PDF.'
      }
    }
  },
  receive: {
    nearbyHint:
      'Mereka memindai kode ini dan membayar dari ponsel ke ponsel, lewat Wi-Fi atau Bluetooth. Tanpa internet.',
    legacy: {
      label: 'Alamat lama',
      helpLabel: 'Tentang alamat lama',
      lead: 'Alamat BSV biasa, jenis yang dikenal setiap dompet sejak awal.',
      offLabel: 'Tidak tersedia saat ini. {{why}}',
      offToken: 'Alamat hanya menerima BSV, bukan {{ticker}}.',
      offNetwork: 'Jaringan ini tidak punya jalur alamat, jadi tidak ada yang dapat dipindahkan dari alamat.',
      reasonsLabel: 'MENGAPA BUKAN PILIHAN UTAMA',
      reasons: {
        chain:
          'Alamat adalah skrip di blockchain. Semua yang dibayarkan ke sana dapat dibaca bersamaan, sedangkan tautan menetap di tempat baru setiap kali.',
        amount: 'Alamat tidak dapat membawa jumlah, jadi Anda harus menyebutkan jumlahnya sendiri.',
        sweep:
          'Dana yang masuk ke sini tiba lewat pemindahan, bukan langsung ke saldo Anda, jadi muncul sedikit lebih lambat.'
      },
      kept: 'Alamat ini masih ada karena dompet lama atau bursa mungkin tidak mengenal yang lain. Jika itu asal pembayaran Anda, gunakan ini.'
    }
  },
  radio: {
    helpLabel: 'Mengapa ini tidak tersedia',
    title: '{{radio}} tidak digunakan',
    wifi: 'Wi-Fi',
    bluetooth: 'Bluetooth',
    lead: 'Ini adalah lompatan langsung antara dua ponsel, bukan koneksi internet Anda. Pembayaran terdekat tidak pernah membutuhkannya.',
    outcome:
      'Tidak ada yang hilang. Kode di layar membawa seluruh pembayaran sendiri. Pembayar memindainya dengan kamera, dan butuh beberapa detik lebih lama.',
    reasonsLabel: 'BIASANYA SALAH SATU INI',
    wifiReasons: {
      off: 'Wi-Fi dimatikan, atau ponsel dalam mode pesawat.',
      denied: 'Ponsel ini tidak diizinkan menjangkau perangkat di sekitarnya.',
      range: 'Kedua ponsel tidak dapat saling melihat lewat Wi-Fi di tempat Anda berdiri.'
    },
    bluetoothReasons: {
      off: 'Bluetooth dimatikan.',
      denied: 'Ponsel ini tidak diizinkan menggunakannya.',
      busy: 'Bluetooth ponsel sedang sibuk atau tidak tersedia.'
    }
  },
  firstWallet: {
    creating: 'Membuat dompet',
    offlineTitle: 'Sambungkan ke internet',
    why: 'Dompet Anda perlu terhubung sekali, agar dapat memastikan pembayaran itu nyata.',
    blocked: 'Anda dapat membuat dompet begitu daring.',
    homeBlocked:
      'Sambungkan ke internet untuk menyelesaikan penyiapan. Bayar dan Terima bayaran berfungsi begitu Anda terhubung.'
  },
  addContact: {
    scan: 'Pindai kodenya',
    show: 'Tampilkan kode saya',
    scanHint: 'Arahkan ke kode kontak mereka',
    mine: {
      title: 'Kode kontak Anda',
      lead: 'Mereka memindai ini untuk menambahkan Anda. Kode ini juga membayar Anda, jadi kode yang sama berfungsi di kasir.',
      noHandle: 'Anda belum mengklaim handle, jadi mereka akan menamai Anda sendiri.',
      copy: 'Salin tautan',
      copied: 'Tautan kontak Anda ada di papan klip'
    },
    wrongTill: 'Itu permintaan pembayaran, bukan seseorang.',
    wrongNearby: 'Itu kode pembayaran terdekat, bukan seseorang.',
    wrongSignIn: 'Itu kode masuk situs web, bukan seseorang.',
    wrongAddress: 'Itu alamat Bitcoin. Alamat adalah tempat mengirim koin, bukan seseorang.',
    wrongUnknown: 'Itu bukan kode yang dapat dibaca dompet ini.',
    already: '{{name}} sudah ada di kontak Anda',
    open: 'Buka',
    searching: 'Mencari…'
  },
  contact: {
    gone: 'Kontak ini sudah tidak ada di kontak Anda.',
    noPayments: 'Belum ada pembayaran di antara Anda.'
  },
  screens: {
    settings: {
      title: 'Pengaturan',
      info: '*Handle* dan *cadangan* Anda ada di atas, lalu tampilan, suara, dan peringatan aplikasi. Lebih bawah: ekspor CSV atau PDF untuk akuntan Anda, bantuan, dan terakhir *Lanjutan*: jaringan yang Anda pakai dan alat untuk pengembang.',
      yourWallet: 'Dompet Anda',
      testnetNoPrice: 'Koin testnet tidak punya harga, jadi total tetap dalam BSV',
      saveFailed: 'Tidak berhasil disimpan. Coba lagi.',
      sections: {
        account: 'Akun',
        backups: 'Cadangan',
        appearance: 'Tampilan',
        notifications: 'Notifikasi & suara',
        data: 'Data',
        support: 'Dukungan',
        advanced: 'Lanjutan'
      },
      rows: {
        handlesValue: '{{count}} dipakai',
        connectedSitesValue: 'Situs yang memakai dompet Anda',
        backups: 'Cadangan',
        backupsSummary: '{{sync}} · {{backup}}',
        syncOff: 'Sync mati',
        syncOn: 'Sync aktif',
        syncNoSeed: 'Sync tidak tersedia',
        backedUp: 'Dicadangkan',
        notBackedUp: 'Belum dicadangkan',
        sweep: 'Pindahkan uang dari dompet lama',
        darkMode: 'Mode gelap',
        displayCurrency: 'Mata uang tampilan',
        testnetValue: 'BSV (testnet)',
        denomination: 'Denominasi',
        hideBalances: 'Sembunyikan saldo',
        hideBalancesHint: 'Tampilkan •••• sebagai ganti jumlah',
        vaultButton: 'Tombol brankas',
        vaultButtonHint: 'Tampilkan Brankas di aksi cepat Anda',
        paymentAlerts: 'Peringatan pembayaran',
        paymentAlertsHint: 'Saat uang masuk atau keluar',
        sounds: 'Suara',
        soundsHint: 'Putar suara saat uang masuk atau keluar',
        phoneNotifications: 'Notifikasi ponsel',
        notifyOn: 'Aktif',
        notifyOff: 'Nonaktif',
        notifyNotSet: 'Belum diatur',
        livePayments: 'Pembayaran langsung',
        livePaymentsHint: 'Terima pembayaran langsung saat Terima terbuka',
        export: 'Ekspor untuk pembukuan',
        exportValue: 'CSV atau PDF',
        help: 'Bantuan & dukungan',
        why: 'Mengapa BSV Wallet',
        tour: 'Ikuti tur'
      },
      theme: {
        system: 'Otomatis',
        light: 'Terang',
        dark: 'Gelap'
      },
      toast: {
        balancesHidden: 'Saldo disembunyikan',
        balancesHiddenBody: 'Jumlah tampil sebagai •••• sampai Anda melihat lagi.',
        balancesVisible: 'Saldo terlihat',
        balancesVisibleBody: 'Jumlah ditampilkan di seluruh aplikasi.',
        alertsOn: 'Peringatan pembayaran aktif',
        alertsOnBody: 'Anda langsung tahu begitu uang tiba.',
        alertsOff: 'Peringatan pembayaran mati',
        alertsOffBody: 'Anda tidak akan diberi tahu saat pembayaran tiba.',
        liveOn: 'Pembayaran langsung aktif',
        liveOnBody: 'Orang dapat membayar Anda langsung saat Terima terbuka.',
        liveOff: 'Pembayaran langsung mati',
        liveOffBody: 'Pembayaran tetap sampai kepada Anda. Pembayaran tiba saat Anda membuka aplikasi lagi.',
        amountsIn: 'Jumlah kini ditampilkan dalam {{unit}}'
      },
      denomination: {
        description:
          'Apakah jumlah bitcoin ditulis dalam BSV atau satoshi. Satu BSV sama dengan 100 juta satoshi, jadi hanya angkanya yang berubah, bukan uangnya.'
      },
      signIns: {
        count_other: '{{count}} situs web',
        none: 'Tidak ada'
      }
    },
    welcome: {
      skip: 'Lewati',
      screenDot: 'Layar {{n}}',
      settingUp: 'Menyiapkan dompet Anda',
      gotIt: 'Mengerti',
      signInPrompt: 'Pernah memakai BSV Wallet? <b>Masuk</b>',
      why: {
        easy: {
          title: 'Tanpa keahlian kripto',
          body: 'Cara kerjanya seperti aplikasi pembayaran mana pun. Ketuk, bayar, selesai.'
        },
        fees: {
          title: 'Lebih hemat',
          body: 'Bitcoin SV berbiaya kurang dari satu sen, berapa pun yang Anda kirim. Kartu memungut sekitar 3% + 30¢.'
        },
        data: {
          title: 'Kami tidak menginginkan data Anda',
          body: 'Tanpa email, nomor telepon, atau ID. Tidak ada yang bisa bocor atau dijual, dan hanya Anda yang dapat membuka dompet Anda.'
        }
      },
      fees: {
        heading: 'BIAYA UNTUK SEKOTAK TELUR $6',
        card: 'Kartu',
        bsv: 'Bitcoin SV',
        cardFee: '47¢',
        bsvFee: 'di bawah 1¢'
      },
      error: {
        refused: 'Ponsel ini tidak mau menyimpan kunci dompet. Coba lagi.',
        failed: 'Dompet tidak dapat dibuat. Coba lagi.',
        notPurchased: 'Dompet Anda tidak dapat dibuat, sehingga langganan Anda tidak terkonfirmasi. Coba lagi.'
      },
      claim: {
        pending: 'Dompet Anda siap. @{{handle}} belum terkonfirmasi ({{reason}}); akan dicoba lagi.',
        refused: 'Dompet Anda siap, tetapi @{{handle}} tidak dapat diklaim: {{reason}}.'
      }
    },
    home: {
      pay: 'Bayar',
      getPaid: 'Terima bayaran',
      vault: 'Brankas',
      backUp: 'Cadangkan dompet ini',
      tour: 'Ikuti tur',
      recentActivity: 'Aktivitas terbaru',
      contacts: 'Kontak',
      seeAll: 'Lihat semua aktivitas',
      openFailed: {
        title: 'Dompet Anda tidak dapat dibuka',
        body: 'Masih ada di ponsel ini. Buka kunci untuk melanjutkan.',
        historyPending: 'Riwayat Anda belum kembali dari Sync.',
        withoutHistory: 'Lanjutkan tanpa riwayat'
      }
    },
    profile: {
      info: 'Ini Anda, seperti yang dilihat teman-teman Anda. *Foto* dan *@handle* Anda. Buat jadi menarik.',
      editPicture: 'Ubah gambar',
      copied: '{{handle}} disalin',
      copyHandle: 'Salin {{handle}}',
      pending: 'Masih dikonfirmasi. Akan dicoba lagi saat Anda membuka aplikasi.',
      changeHandle: 'Ganti handle',
      getHandle: 'Dapatkan handle',
      handleValue: 'Gratis, atau milik Anda sendiri',
      payCode: 'Kode bayar Anda',
      payCodeValue: 'Terima bayaran',
      security: 'Keamanan',
      backupPhrase: 'Frasa cadangan',
      backedUp: 'Dicadangkan',
      notBackedUp: 'Belum dicadangkan',
      vault: 'Brankas',
      yourData: 'Data Anda',
      export: 'Ekspor transaksi',
      exportValue: 'CSV atau PDF',
      forgetThis: 'Lupakan dompet ini',
      forget: 'Lupakan dompet',
      photoTitle: 'Foto profil',
      imageUpdated: 'Gambar diperbarui',
      avatarUpdated: 'Avatar diperbarui',
      walletN: 'Dompet {{n}}'
    },
    signIn: {
      title: 'Masuk',
      scanTitle: 'Pindai untuk masuk',
      scanInfo:
        'Masuk ke situs web? Pindai kode QR yang ditampilkannya dan dompet Anda membuktikan itu Anda. *Tanpa kata sandi*, dan *tanpa akses ke uang Anda*.',
      scanHeading: 'Pindai kode masuk situs web',
      scanBody: 'Situs web yang bekerja dengan dompet BSV menampilkan kode untuk masuk. Tanpa kata sandi.',
      whatIs: 'Apa itu Masuk dengan Web3?',
      openCamera: 'Buka kamera',
      cameraHint: 'Arahkan ke kode masuk di situs web',
      signedIn: 'Masuk ke {{domain}}',
      youAre: 'Anda masuk sebagai <b>{{name}}</b>.\nAnda dapat kembali ke situs web sekarang.',
      you: 'Anda',
      scanAnother: 'Pindai kode lain',
      notSignedIn: 'Belum masuk',
      scanAgain: 'Pindai lagi',
      wantsIn: '{{domain}} ingin Anda masuk',
      signingInAs: 'MASUK SEBAGAI',
      thisWallet: 'Dompet ini',
      willGet: '{{domain}} AKAN MENDAPAT',
      getsIdentity: 'Identitas publik Anda, dan hanya yang Anda pilih untuk dibagikan',
      getsProof: 'Bukti bahwa ini benar-benar Anda, ditandatangani oleh dompet Anda',
      getsSpend:
        'Dapat membelanjakan hingga {{amount}} BSV sekali bayar ({{daily}} per hari) tanpa bertanya; lebih dari itu selalu meminta Anda',
      getsNothing: 'Tidak ada pembayaran tanpa bertanya kepada Anda terlebih dahulu',
      signing: 'Menandatangani…',
      noAnswer: 'Situs web tidak menjawab. Coba kode baru.',
      didntWork: 'Gagal masuk.',
      aboutTitle: 'Masuk dengan Web3',
      aboutLead: 'Seperti “Masuk dengan Google”, tetapi Anda yang memiliki kuncinya.',
      about: {
        noPassword: {
          h: 'Tanpa kata sandi, cukup dompet Anda',
          p: 'Daripada membuat akun lagi dengan kata sandi, Anda membuktikan siapa Anda dengan dompet. Idenya sama dengan “Masuk dengan Google”, tetapi tanpa perusahaan besar di tengah. Anda yang memiliki kuncinya.'
        },
        how: {
          h: 'Cara kerjanya',
          p: 'Situs web menampilkan kode QR berisi teka-teki sekali pakai. Dompet Anda menyelesaikannya dengan menandatanganinya memakai pengenal Anda, rahasia yang tidak pernah meninggalkan ponsel. Situs memeriksa tanda tangan terhadap kunci publik Anda. Jika cocok, situs tahu itu Anda.'
        },
        brc: {
          h: 'Jadi apa itu BRC-100?',
          p: 'Ini adalah buku aturan terbuka yang membuat aplikasi BSV mana pun dapat berbicara dengan dompet BSV mana pun dengan cara yang sama: menanyakan siapa Anda, meminta tanda tangan, dan hanya menerima yang Anda setujui. Anggap seperti USB-C, tetapi untuk dompet dan aplikasi.'
        },
        gets: {
          h: 'Yang didapat situs, dan yang tidak',
          p: 'Situs mendapatkan identitas publik Anda dan apa pun yang Anda pilih untuk dibagikan. Situs tidak pernah mendapatkan frasa pemulihan Anda, dan hanya dapat membelanjakan yang Anda izinkan: layar masuk menyebutkan berapa banyak, jika ada, yang boleh dibelanjakan tanpa bertanya.'
        },
        safer: {
          h: 'Mengapa lebih aman',
          p: 'Tidak ada kata sandi yang bisa bocor, ditebak, atau dipakai ulang. Situs palsu tidak punya apa pun untuk dicuri, dan Anda melihat dengan jelas siapa yang meminta setiap kali. Selain itu, satu identitas berlaku di semua aplikasi yang mendukungnya.'
        }
      }
    },
    signIns: {
      signedOut: 'Keluar dari {{site}}',
      signedOutBody: 'Mereka tidak dapat melihat dompet Anda lagi.',
      signedOutAll_other: 'Keluar dari {{count}} situs web',
      signedOutAllBody_other: 'Mereka tidak dapat melihat dompet Anda lagi.',
      emptyTitle: 'Belum ada masuk',
      emptyBody:
        'Situs web yang Anda masuki dengan dompet muncul di sini, sehingga Anda dapat keluar dari situs tersebut.',
      connectedNow: 'Terhubung sekarang',
      signedInWhen: 'Masuk {{when}}',
      signOutOf: 'Keluar dari {{site}}',
      signOut: 'Keluar',
      signOutAll: 'Keluar dari semua situs web',
      signInToSite: 'Masuk ke situs web'
    },
    connectedSites: {
      emptyTitle: 'Tidak ada situs terhubung',
      emptyBody:
        'Situs yang Anda izinkan memakai atau membelanjakan dari dompet Anda muncul di sini. Anda dapat menghapus aksesnya kapan saja.',
      error: 'Situs terhubung tidak dapat dimuat.',
      notVerified: 'Belum diverifikasi',
      monthly: 'Hingga {{amount}} BSV setiap bulan, sampai Anda menghapusnya',
      spent: '{{amount}} BSV dibelanjakan bulan ini',
      noSpending: 'Dapat memakai dompet Anda. Tanpa batas pengeluaran.',
      count_other: '{{count}} izin',
      removeLabel: 'Hapus {{site}}',
      confirmTitle: 'Hapus {{site}}?',
      confirmBody:
        'Situs kehilangan semua akses ke dompet Anda, termasuk pengeluaran bulanannya. Situs dapat meminta lagi.',
      removed: '{{site}} dihapus',
      partial: 'Sebagian akses {{site}} masih ada. Coba lagi.',
      failed: '{{site}} tidak dapat dihapus. Coba lagi.'
    },
    handles: {
      infoPaid:
        'Setiap dompet punya *handle* gratis: dengan itulah orang membayar Anda. Ketuk salah satunya untuk menyalin.',
      info: 'Setiap dompet punya *handle*: dengan itulah orang membayar Anda. Ketuk salah satunya untuk menyalin.',
      inUse: 'DIPAKAI',
      copied: '{{handle}} disalin',
      thisWallet: 'dompet ini',
      copyThisWallet: '{{handle}}, dompet ini. Salin',
      copyHandle: '{{handle}}. Salin',
      noHandleLabel: 'Dompet {{n}}, belum ada handle',
      noHandle: 'Belum ada handle',
      free: 'Gratis',
      paid: 'Dibayar',
      owned: 'DIMILIKI',
      oneEach: 'Satu handle untuk setiap dompet',
      ownedBody:
        'Setiap handle berbayar punya langganannya sendiri. Memindahkan handle berbayar ke dompet lain belum tersedia.'
    },
    appIcon: {
      refused: 'Ponsel ini tidak mengizinkan ikon diubah',
      unsupported: 'Build aplikasi ini tidak dapat mengubah ikon layar utamanya.',
      devKeeps:
        'Layar utama Anda tetap memakai ikon yang ada: build pengembangan membutuhkannya untuk memulai aplikasi.',
      shown: 'Layar utama Anda juga menampilkannya.'
    }
  },
  print: {
    recoveryPhrase: 'Frasa pemulihan',
    sliceTitle: 'Keping kunci {{n}} dari {{total}}',
    printId: 'ID Cetak {{id}}',
    defaultWalletName: 'Dompet {{n}}',
    designs: {
      minimal: {
        name: 'Minimal',
        blurb: 'Putih dan bersih, hemat tinta'
      },
      satoshi: {
        name: 'Satoshi',
        blurb: 'Koin emas asli di atas pancaran sinar'
      },
      classic: {
        name: 'Klasik',
        blurb: 'Dompet kertas lipat tiga, dalam warna kuning hangat'
      },
      banknote: {
        name: 'Uang kertas',
        blurb: 'Pita anyaman dan rosette, seperti uang kertas'
      },
      dragon: {
        name: 'Naga',
        blurb: 'Naga besar berukir di balik semuanya'
      },
      certificate: {
        name: 'Sertifikat',
        blurb: 'Sertifikat berbingkai dengan medali'
      },
      plain: {
        name: 'Satu halaman penuh',
        blurb: 'Satu halaman penuh untuk masing-masing, dengan paling banyak bacaan'
      }
    },
    note: {
      walletId: 'ID DOMPET',
      payInCheck: 'Setor & periksa',
      sliceSafe: 'Aman ditampilkan. Memindainya membayar\ndompet ini; tidak dapat membelanjakan darinya.',
      seedSafe: 'Aman ditampilkan. Tidak dapat membelanjakan.',
      derivation: 'DERIVASI · BIP39, TANPA PASSPHRASE',
      wallet: 'Dompet',
      keys: 'Kunci',
      privileged: 'Istimewa',
      moreWallets: "+{{rest}} lagi: m/0'/n' dan m/1'/n', n = 0–{{last}}",
      phraseEyebrow: 'FRASA PEMULIHAN · {{n}} KATA',
      scanOrType: 'Pindai untuk\nmemulihkan, atau\nketik\n{{n}} kata.',
      keepFolded: 'Tetap\nterlipat.',
      neverPhotograph: 'Jangan\ndifoto.',
      sliceEyebrow: 'KEPING KUNCI {{n}} DARI {{total}}',
      scanThisAndOne: 'Pindai ini dan satu keping lain untuk memulihkan.',
      sliceWord: 'Keping kunci',
      ofTotal: 'dari {{total}}',
      sliceSub: 'Dua dari tiga mengembalikan dompet Anda',
      seedSub: 'Setiap dompet di ponsel Anda, terlipat di dalam',
      label: 'LABEL',
      toRestore: 'Untuk memulihkan',
      restoreSlice: 'Buka BSV Wallet, ketuk Masuk, lalu\nPindai keping kunci, dan pindai dua mana pun.',
      restoreSeed: 'Buka BSV Wallet, ketuk Masuk, lalu\nketik atau pindai {{n}} kata Anda.',
      private: 'PRIBADI',
      footSlice: 'Keping {{n}} dari {{total}}',
      footSeed: 'Cadangan frasa seed'
    },
    page: {
      foldCover: 'Sampul',
      foldPublic: 'Publik',
      foldPrivate: 'Pribadi',
      foldPrivateSmall: 'pribadi',
      foldInside: 'di dalam',
      foldLabelIt: 'Beri label',
      foldAndKeep: 'dan simpan',
      foldItSafe: 'dengan aman',
      cutHeading: 'Gunting, lipat, beri label',
      cut1: 'Gunting di sepanjang garis penuh, sampai ke tepi kertas.',
      cut2: 'Lipat sepertiga <b>kanan</b> ke dalam, di atas bagian tengah, pada tanda putus-putus: bagian pribadi kini ada di dalam.',
      cut3: 'Lipat sepertiga <b>kiri</b> ke belakang, di balik bagian tengah, sehingga sampul menghadap keluar.',
      cut4Slice: 'Tulis label di sampul dengan kata-kata biasa, dan simpan terpisah dari keping Anda yang lain.',
      cut4Seed: 'Tulis label di sampul dengan kata-kata biasa, dan simpan di tempat yang hanya dapat Anda jangkau.',
      keepSlice:
        'Halaman ini berisi keping kunci {{n}} dari {{total}} milik Anda. Siapa pun yang memiliki dua keping dapat mengambil uang Anda: simpan seperti uang tunai, dan jangan pernah memotret atau mengunggahnya. Buang potongan sisanya.',
      keepSeed:
        'Halaman ini berisi frasa pemulihan Anda. Siapa pun yang memilikinya dapat mengambil uang Anda: simpan seperti uang tunai, dan jangan pernah memotret atau mengunggahnya. Buang potongan sisanya.',
      printed: 'Dicetak {{date}}',
      kindSlice: 'Cadangan keping kunci · bsvwallet.app',
      kindSeed: 'Cadangan frasa pemulihan · bsvwallet.app',
      ledeSlice:
        '{{needed}} mana pun dari {{total}} keping Anda mengembalikan dompet Anda. Satu keping saja tidak bisa.',
      ledePrintId: '<b>ID Cetak {{id}}</b>. Hanya keping dengan ID Cetak yang sama yang dapat dipakai bersama.',
      scanToRestore: 'Pindai untuk memulihkan',
      scanThisCode: 'Pindai kode ini, dan satu keping lain, di BSV Wallet.',
      sliceCode: 'Kode keping',
      walletIdTitle: 'ID dompet',
      walletNoteSlice:
        'Sama di setiap cetakan dompet ini. Tidak dapat membelanjakan: memindainya membayar dompet ini. Untuk mencocokkan keping, gunakan ID Cetak.',
      walletNoteSeed: 'Aman ditampilkan: memindainya membayar dompet ini. Tidak dapat membelanjakan.',
      bringSlice: 'Kembalikan dompet Anda',
      bringSeed: 'Kembalikan dompet Anda',
      getApp: 'Pasang BSV Wallet di ponsel mana pun dan buka.',
      stepSignInSlice: 'Ketuk <b>Masuk</b>, lalu <b>Pindai keping kunci</b>.',
      stepScanSlices: 'Pindai {{needed}} mana pun dari {{total}} keping Anda.',
      comesBackLegacy:
        'Saldo harian Anda kembali. Ini keping yang lebih lama. Dengan dua di antaranya, salah satu YubiKey brankas Anda dan PIN-nya, brankas Anda juga dapat dibuka, jadi simpan dengan aman.',
      comesBack: 'Dompet Anda kembali, lengkap dengan saldo dan riwayatnya.',
      stepSignInSeed: 'Ketuk <b>Masuk</b>, lalu ketik {{n}} kata atau pindai kodenya.',
      walletsComeBack: 'Dompet Anda kembali, lengkap dengan saldo dan riwayatnya.',
      keepSafe: 'Simpan dengan aman',
      keepSlice1: 'Simpan setiap keping di tempat berbeda.',
      keepSlice2: 'Dua keping bersama dapat membelanjakan uang Anda: jaga halaman ini seaman uang tunai.',
      keepSlice3: 'Jangan pernah memotret, memindai, atau mengunggahnya.',
      keepSlice4: 'Berikan satu kepada orang yang Anda percaya, dan beri tahu untuk apa itu.',
      keepSlice5: 'Setahun sekali, periksa bahwa Anda masih dapat menemukan dua keping.',
      ledeSeed:
        '{{n}} kata ini adalah setiap dompet di ponsel Anda. Siapa pun yang memilikinya dapat mengambil uang Anda.',
      codeTitle: 'Kata yang sama, sebagai kode',
      codeNote: 'Pindai di BSV Wallet sebagai ganti mengetik kata. Sama privatnya dengan katanya sendiri.',
      derivationTitle: 'Derivasi · seed BIP39, tanpa passphrase · jalur hardened BIP32',
      colWallet: 'Dompet',
      colKeys: 'Kunci',
      colPrivileged: 'Kunci istimewa',
      keepSeed1: 'Simpan halaman ini di tempat yang hanya dapat Anda jangkau, seperti brankas.',
      keepSeed2: 'Jangan pernah memotret, memindai, atau mengunggahnya, atau mengetik katanya di situs web.',
      keepSeed3: 'Tidak ada seorang pun dari BSV Wallet yang akan meminta ini.',
      keepSeed4: 'Setahun sekali, periksa bahwa Anda masih dapat menemukannya.',
      footSeed: 'Frasa pemulihan · {{n}} kata',
      labelName: 'Label',
      labelHint:
        'Di mana disimpan atau siapa yang memegangnya, dengan kata biasa: “Laci meja”, “Sam”. Jangan yang menyebut kripto atau dompet.',
      numberWords: {
        zero: 'nol',
        one: 'satu',
        two: 'dua',
        three: 'tiga'
      }
    },
    labels: {
      neverPhotograph: 'Jangan difoto',
      wordsRange: 'Kata {{from}}–{{to}}',
      theWords: '{{n}} kata',
      phraseQrTitle: 'Frasa sebagai kode QR',
      phraseQrSub: 'Pindai untuk memulihkan semua {{n}} kata',
      acceptedTitle: 'BitcoinSV Diterima Di Sini',
      walletsTitle: 'Dompet pada frasa ini',
      goesWith: 'Frasa pemulihan · {{part}}',
      sliceBig: 'Keping\n{{n}} dari {{total}}',
      sliceSub: 'Dua mana pun mengembalikan dompet Anda',
      wordsHead: 'KATA {{from}}–{{to}} DARI {{total}}',
      phraseHead: 'FRASA PEMULIHAN',
      set: 'SET {{set}}',
      setPart: 'SET {{set}} · {{part}}',
      orPay: 'atau bayar <b>{{handle}}</b>',
      walletsNote: 'Frasa ({{goesWith}}) memulihkan semuanya · Aman dibagikan: tidak ada kunci di sini',
      colWallet: 'DOMPET',
      colKeys: 'KUNCI',
      colPrivileged: 'ISTIMEWA',
      moreWallets: "+{{rest}} lagi: m/0'/n' dan m/1'/n'",
      seedNote: 'Seed BIP39, tanpa passphrase',
      seedNoteTag: 'Seed BIP39, tanpa passphrase · “{{tag}}”',
      size62: 'Gulungan 62 mm'
    },
    sheet: {
      chooseDesign: 'Pilih desain',
      labelPrinter: 'Cetak di printer label',
      descLabelsSlice: 'Label 50 × 30 mm untuk setiap keping, hitam-putih.',
      descLabelsSeed: 'Dua label 50 × 30 mm untuk frasa Anda, hitam-putih, beserta stiker yang Anda tambahkan.',
      descDesignsSlice:
        'Setiap keping dicetak di halamannya sendiri, untuk digunting dan dilipat. Setiap desain tercetak bagus hanya dengan tinta hitam.',
      descDesignsSeed:
        'Frasa Anda dicetak di satu halaman, untuk digunting dan dilipat. Setiap desain tercetak bagus hanya dengan tinta hitam.',
      advanced: 'Opsi lanjutan',
      advancedInfo:
        'Tambah label: nama untuk setiap halaman, dicetak di tempat Anda biasa menulis tangan. Cetak di printer label: gambar hitam-putih 50 × 30 mm untuk printer termal seperti Niimbot.',
      addCustomLabel: 'Tambah label kustom',
      addLabels: 'Tambah label',
      customBlurb: 'Teks Anda sendiri, seperti “celengan”',
      labelsBlurbSlice: 'Dicetak di setiap keping, di tempat Anda biasa menulis tangan',
      labelsBlurbSeed: 'Dicetak di halaman, di tempat Anda biasa menulis tangan',
      labelsHint: 'Kata biasa, seperti “Laci meja” atau “Sam”: jangan yang menyebut kripto atau dompet.',
      labelPrinterBlurb: 'Label 50 × 30 mm hitam-putih, untuk printer termal seperti Niimbot',
      acceptedSticker: 'Stiker diterima di sini',
      acceptedBlurb: 'Kode QR yang dapat dipindai siapa pun untuk membayar Anda. Aman dibagikan.',
      shopName: 'Nama toko (opsional)',
      walletsSticker: 'Stiker dompet',
      walletsBlurb: 'Setiap dompet yang dipulihkan frasa ini, beserta jalurnya. Aman dibagikan.',
      introSlice:
        'Label untuk setiap keping, sebagai gambar untuk dicetak di <site>labelprint.bsvb.net</site> atau dari aplikasi pencetak label Anda.',
      introSeed:
        'Kata-katanya, lalu kode QR, sebagai gambar untuk dicetak di <site>labelprint.bsvb.net</site> atau dari aplikasi pencetak label Anda.',
      printSlices: 'Cetak 3 keping saya',
      printPhrase: 'Cetak frasa saya',
      labelFor: 'Label',
      labelForSlice: 'Label untuk keping {{n}}',
      yourLabels: 'Label Anda',
      makeLabels: 'Buat label',
      labelsFailed: 'Label tidak dapat dibuat. Coba lagi.',
      printThem: 'Cetak di <site>labelprint.bsvb.net</site> atau dari aplikasi pencetak label Anda.',
      printIt: 'Cetak di <site>labelprint.bsvb.net</site> atau dari aplikasi pencetak label Anda.',
      labelsSecret:
        'Setiap label menampilkan ID Cetak yang sama. Hanya label dengan ID Cetak yang sama yang dapat dipakai bersama. Gambar dihapus dari ponsel ini saat Anda menutupnya.',
      sizeHeading: 'UKURAN',
      moreSizes: 'Ukuran lainnya',
      yourSticker: 'Stiker Anda',
      makeSticker: 'Buat stiker',
      stickerIntro: 'Cetak di <site>labelprint.bsvb.net</site>'
    },
    slice: {
      printAgainTitle: 'Cetak set baru?',
      printAgainBody:
        'Cetakan baru membuat set baru dengan ID Cetak baru. Halaman dari cetakan lama tidak akan berfungsi dengan yang baru. Hancurkan halaman lama setelah yang baru aman.',
      printAgainGo: 'Cetak set baru',
      scanHint: 'Gunakan keping dengan ID Cetak yang sama.',
      walletHere:
        'Itu adalah keping kunci, dan ponsel ini sudah punya dompet. Keping tidak pernah menggantikannya. Untuk memulihkan dari keping Anda, cadangkan dompet ini, lalu lupakan di Pengaturan › Lupakan dompet.',
      mixedSet:
        'Keping-keping itu tidak membentuk dompet bersama. Kemungkinan berasal dari cetakan berbeda. Pastikan setiap keping menampilkan ID Cetak yang sama.',
      duplicate: 'Keping itu sudah Anda pindai. Pindai yang lain.',
      printMismatch:
        'Keping-keping ini berasal dari cetakan berbeda dan tidak dapat digabungkan. Gunakan keping dengan ID Cetak yang sama.',
      differentWallet: 'Keping itu berasal dari dompet lain.'
    },
    art: {
      backedUp: 'Dicadangkan',
      email: 'Email',
      ads: 'Iklan',
      phoneNumber: 'Nomor telepon',
      tracking: 'Pelacakan',
      idScan: 'Pindai ID',
      onlyYouHold: 'Hanya Anda\nyang memegang kunci',
      yourMoney: 'Uang Anda',
      yourData: 'Data Anda',
      nothingShared: 'Tidak ada yang dibagikan',
      tapAndPay: 'Ketuk dan bayar',
      underOneCent: 'Biaya di bawah 1¢',
      safeForSavings: 'Aman untuk tabungan',
      paid: 'Dibayar',
      savings: 'Tabungan',
      storedSafely: 'Tersimpan dengan aman',
      onlyYouCanOpen: 'Hanya Anda yang bisa membukanya',
      unlocked: 'Terbuka',
      unlocking: 'Membuka…',
      getPaid: 'Terima bayaran',
      paidByCard: 'Dibayar dengan kartu',
      paidWithBsv: 'Dibayar dengan Bitcoin SV',
      connectWallet: 'Hubungkan dompet',
      tapHere: 'Ketuk di sini',
      slicesJoined: 'Keping kunci digabung menjadi kunci Anda',
      slicesScanned: '{{n}} dari {{total}} keping kunci dipindai',
      keyWhole: 'Kunci Anda utuh kembali'
    },
    tour: {
      yourWallets: 'Dompet Anda',
      signIn: 'Masuk',
      findAnything: 'Temukan apa saja',
      getHelp: 'Dapatkan bantuan',
      payAndGetPaid: 'Bayar & terima pembayaran',
      searchFilter: 'Cari & filter\npembayaran',
      yourPeople: 'Orang-orang Anda',
      addWallet: 'Tambah dompet',
      homeTour: 'Tur layar Beranda',
      skip: 'Lewati',
      stepOf: 'Langkah {{n}} dari {{total}}',
      video: 'Video tur',
      loadingVideo: 'Memuat video',
      expandVideo: 'Perbesar video tur',
      closeVideo: 'Tutup video tur',
      hideSubtitles: 'Sembunyikan subtitle',
      showSubtitles: 'Tampilkan subtitle',
      minimise: 'Perkecil ke picture in picture',
      reviewsLater: 'Ulasan dibuka setelah BSV Wallet ada di toko aplikasi',
      enjoying: 'Suka BSV Wallet?',
      rate: 'Beri nilai BSV Wallet',
      reviewBody: 'Ulasan membantu orang lain menemukannya, dan memberi tahu kami apa yang perlu diperbaiki.',
      fiveStars: 'Lima bintang',
      leaveReview: 'Tulis ulasan',
      watchAgain: 'Tonton lagi'
    }
  },
  backup: {
    explainer: {
      title: 'Frasa atau keping?',
      description: 'Dua cara menyimpan kunci Anda. Salah satunya membuka dompet; menyimpan keduanya lebih aman.',
      good: 'Baik',
      watchOut: 'Waspada',
      pickIf: 'Pilih ini jika ',
      seed: {
        tab: 'Frasa',
        what: '12 kata dalam urutan tetap. Ketik di BSV Wallet pada ponsel baru dan dompet Anda terbuka; data dompet Anda ikut kembali.',
        pro1: 'Satu hal untuk dijaga, tidak ada yang dibagikan',
        pro2: 'Cepat diketik di ponsel baru',
        pro3: 'Standar: dompet lain juga memahaminya',
        con1: 'Siapa pun yang menemukan kertas itu dapat mengambil semuanya',
        con2: 'Jika hilang bersama ponsel, uangnya hilang',
        best: 'Anda punya satu tempat aman untuk selembar kertas, seperti brankas di rumah.'
      },
      slices: {
        tab: 'Keping',
        what: 'Kunci Anda dipotong menjadi tiga keping. Dua keping mana pun membuka dompet; satu keping saja tidak berguna.',
        pro1: 'Tidak ada satu tempat yang menyimpan semuanya',
        pro2: 'Kehilangan satu keping tidak masalah',
        pro3: 'Pencuri yang menemukan satu keping tidak mendapat apa-apa',
        con1: 'Tiga hal untuk disimpan, di tiga tempat',
        con2: 'Pemulihan memerlukan dua di antaranya',
        best: 'Anda tidak ingin bergantung pada satu tempat, atau ingin orang tepercaya membantu Anda memulihkan.'
      }
    },
    briefing: {
      understand: 'Saya mengerti',
      availableSoon: '{{label}} (tersedia sebentar lagi)',
      progress: '{{n}} dari {{total}}',
      revealPhrase: 'Tampilkan frasa pemulihan Anda',
      revealSlices: 'Tampilkan keping kunci Anda',
      hold: 'Tekan dan tahan untuk menampilkan',
      private: {
        title: 'Apakah layar Anda privat?',
        body: 'Berada di tempat pribadi, dengan ponsel Anda sendiri. Tanpa kamera, tanpa berbagi layar, dan tanpa orang yang membantu Anda.',
        button: 'Layar saya privat',
        promise: 'Jaga layar Anda tetap privat'
      },
      what: {
        titlePhrase: 'Apa itu frasa pemulihan?',
        titleSlices: 'Apa itu keping kunci?',
        bodyPhrase:
          '12 kata yang adalah dompet Anda. Siapa pun yang memilikinya dapat membuka dompet beserta seluruh isinya. Lindungi seperti uang.',
        bodySlices:
          'Kunci dompet Anda, dibagi menjadi tiga. Dua keping mana pun dapat membuka dompet beserta seluruh isinya. Lindungi seperti uang.',
        promisePhrase: 'Lindungi frasa Anda',
        promiseSlices: 'Lindungi keping Anda'
      },
      take: {
        title: 'Siapa pun yang memilikinya dapat mengambil uang Anda',
        bodyPhrase:
          'Jika seseorang mendapatkan frasa pemulihan Anda, mereka dapat memindahkan semua isi dompet Anda. Tidak ada yang dapat menghentikan atau membatalkannya.',
        bodySlices:
          'Jika seseorang mendapatkan keping kunci Anda, mereka dapat memindahkan semua isi dompet Anda. Tidak ada yang dapat menghentikan atau membatalkannya.'
      },
      share: {
        title: 'Jangan pernah membagikannya',
        bodyPhrase:
          'Jangan dengan teman, keluarga, atau siapa pun yang mengaku dukungan. BSV Wallet tidak akan pernah meminta frasa pemulihan Anda.',
        bodySlices:
          'Jangan dengan teman, keluarga, atau siapa pun yang mengaku dukungan. BSV Wallet tidak akan pernah meminta keping kunci Anda.',
        promise: 'Jangan pernah membagikannya'
      },
      write: {
        title: 'Tuliskan',
        bodyPhrase: 'Di atas kertas. Jangan ambil tangkapan layar, dan jangan simpan di ponsel atau komputer.',
        bodySlices:
          'Setiap keping di kertas tersendiri, disimpan di tempat berbeda. Jangan ambil tangkapan layar atau simpan secara digital.',
        promise: 'Tulis tangan, jangan secara digital'
      },
      lose: {
        title: 'Jangan sampai hilang',
        bodyPhrase:
          'Frasa pemulihan Anda adalah jalan kembali jika ponsel ini hilang. Jika keduanya hilang, uang Anda hilang selamanya: tidak ada yang dapat memulihkannya. Mengubah Face ID atau sidik jari Anda juga menghapus kunci dompet dari ponsel ini. Setelah itu hanya frasa pemulihan Anda yang dapat mengembalikan dompet.',
        bodySlices:
          'Keping kunci Anda adalah jalan kembali jika ponsel ini hilang. Jika keduanya hilang, uang Anda hilang selamanya: tidak ada yang dapat memulihkannya. Mengubah Face ID atau sidik jari Anda juga menghapus kunci dompet dari ponsel ini. Setelah itu hanya keping kunci Anda yang dapat mengembalikan dompet.',
        promise: 'Jangan sampai hilang'
      },
      ready: {
        title: 'Siap?',
        bodyPhrase: 'Anda tahu apa itu frasa pemulihan, risikonya, dan cara menjaganya tetap aman.',
        bodySlices: 'Anda tahu apa itu keping kunci, risikonya, dan cara menjaganya tetap aman.',
        button: 'Mulai'
      }
    },
    art: {
      recoveryPhrase: 'Frasa pemulihan',
      cameras: 'Kamera',
      screenSharing: 'Berbagi layar',
      someoneHelping: 'Ada yang membantu',
      totalBalance: 'Total saldo',
      sentToSomeone: 'Dikirim ke orang lain',
      someoneElse: 'Orang lain',
      support: '“Dukungan”',
      scamMessage: 'Halo! Untuk memeriksa dompet Anda, kirimkan 12 kata Anda kepada saya.',
      scam: 'PENIPUAN',
      friends: 'Teman',
      family: 'Keluarga',
      screenshot: 'Tangkapan layar',
      notesApp: 'Aplikasi catatan',
      cloud: 'Cloud',
      wallet: 'Dompet',
      walletBack: 'Dompet kembali',
      private: 'Pribadi',
      writtenDown: 'Sudah dicatat',
      neverShared: 'Tidak pernah dibagikan'
    },
    phraseParts: {
      say: 'Ucapkan "{{word}}"',
      writingLabel: 'Mode menulis, kata {{from}} sampai {{to}}',
      writingWords: 'Kata {{from}}–{{to}} dari 12',
      closeWriting: 'Tutup mode menulis',
      wroteAll: 'Selesai, saya sudah menulis 12',
      nextFour: '4 kata berikutnya',
      largeLabel: 'Frasa pemulihan, besar',
      yourPhrase: 'Frasa pemulihan Anda',
      prevTip: 'Tips sebelumnya',
      nextTip: 'Tips berikutnya',
      tipOf: 'Tips {{n}} dari {{total}}'
    },
    encrypt: {
      title: 'Enkripsi & sinkronkan',
      pm: 'Pengelola kata sandi',
      cloud: 'Penyimpanan cloud',
      protect: 'Lindungi cadangan',
      connect: 'Hubungkan',
      connectTo: 'Hubungkan {{name}}',
      connecting: 'Menghubungkan…',
      connectingTo: 'Menghubungkan ke {{name}}…',
      intro:
        'Tempel frasa pemulihan atau kunci pribadi Anda, atau pindai dua dari tiga keping kunci atau kode QR kunci pribadi. Kata atau kunci dari dompet BSV lain juga bisa: koinnya masuk.',
      savedPm: 'Disimpan sebagai catatan aman, di samping kata sandi Anda.',
      savedCloud: 'Disimpan sebagai berkas kecil terenkripsi di drive Anda.',
      pickPassword:
        'Pilih kata sandi untuk mengunci cadangan Anda, agar {{name}} tidak dapat membacanya. Jangan sampai hilang: kami tidak dapat meresetnya.',
      pickPasswordAnon:
        'Pilih kata sandi untuk mengunci cadangan Anda, agar mereka tidak dapat membacanya. Jangan sampai hilang: kami tidak dapat menyetel ulangnya.',
      password: 'Kata sandi',
      repeatPassword: 'Ulangi kata sandi',
      hidePassword: 'Sembunyikan kata sandi',
      showPassword: 'Tampilkan kata sandi',
      passwordHint: 'Minimal 8 karakter. Makin panjang makin kuat.',
      strength1: 'Terlalu pendek',
      strength2: 'Cukup',
      strength3: 'Baik',
      strength4: 'Kuat',
      mismatch: 'Kata sandi tidak cocok.',
      unavailable: 'Belum tersedia',
      unavailableBody:
        'Menyimpan ke {{name}} hadir di pembaruan berikutnya. Tidak ada yang disimpan. Frasa atau keping kunci Anda mencadangkan dompet ini saat ini.',
      approve: 'Anda akan menyetujui akses di {{name}}. Akan terbuka sebentar lagi.',
      pointScope: 'BSV Wallet hanya dapat menambah dan membaca cadangannya sendiri di {{name}}, tidak lebih.',
      pointPassword: 'Kata sandi cadangan Anda tidak pernah meninggalkan ponsel ini.',
      syncNotice: 'BSV Wallet Sync sudah menyimpan salinan terenkripsi pembayaran dan kontak Anda.',
      otherWay: 'Cadangkan dengan cara lain',
      info: {
        pm: {
          title: 'Apa itu pengelola kata sandi?',
          description: 'Brankas untuk semua kata sandi Anda.',
          h1: 'Satu aplikasi, semua kata sandi Anda',
          p1: 'Aplikasi ini mengingat setiap kata sandi dan mengisikannya untuk Anda, sehingga Anda hanya perlu mengingat satu: kata sandi yang membukanya.',
          h2: 'Terkunci rapat',
          p2: 'Semua isinya dikunci sebelum meninggalkan ponsel Anda. Bahkan perusahaan pembuatnya tidak dapat melihat isinya.',
          h3: 'Mengapa bagus untuk cadangan Anda',
          p3: 'Cadangan Anda berada di samping kata sandi Anda, di setiap perangkat yang Anda pakai. Dapatkan ponsel baru, masuk, dan cadangan sudah ada.'
        },
        cloud: {
          title: 'Apa itu penyimpanan cloud?',
          description: 'Berkas Anda, disimpan daring.',
          h1: 'Berkas yang mengikuti Anda',
          p1: 'Berkas Anda disimpan di internet, bukan hanya di ponsel, sehingga tetap ada jika ponsel hilang atau rusak.',
          h2: 'Anda mungkin sudah punya',
          p2: 'iPhone dilengkapi iCloud Drive dan ponsel Android dilengkapi Google Drive. Dropbox bisa dipakai di keduanya.',
          h3: 'Mengapa bagus untuk cadangan Anda',
          p3: 'Kami mengunci cadangan Anda dengan kata sandi terlebih dahulu, sehingga berkas di drive Anda tidak berguna bagi orang lain. Hanya Anda yang dapat membukanya.'
        }
      }
    },
    sync: {
      title: 'BSV Wallet Sync',
      justNow: 'baru saja',
      minAgo: '{{n}} mnt lalu',
      hourAgo: '{{n}} jam lalu',
      dayAgo: '{{n}} hr lalu',
      line: {
        unavailable: 'Tidak tersedia di build ini',
        noSeed: 'Tidak tersedia: dompet ini tidak punya frasa pemulihan',
        off: 'Mati. Pembayaran baru tidak disimpan.',
        syncing: 'Menyinkronkan…',
        offline: 'Menunggu koneksi',
        failed: 'Tidak dapat menyinkronkan. Akan dicoba lagi segera.',
        syncedAt: 'Terbaru, {{ago}}',
        synced: 'Terbaru',
        waiting: 'Memulai…'
      },
      on: 'Sync aktif',
      off: 'Sync mati',
      offDetail: 'Pembayaran baru tidak disimpan sekarang. Salinan sinkron Anda tetap ada sampai Anda menghapusnya.',
      turnOffTitle: 'Matikan Sync?',
      turnOffBody:
        'Frasa pemulihan Anda mengembalikan uang Anda, tetapi tidak semuanya: tanpa Sync, sebagian riwayat dompet ini dan detail yang diperlukan untuk membelanjakan uang kembalian tidak dapat dipulihkan di ponsel baru.',
      turnOff: 'Matikan',
      keysUnreadable: 'Kunci dompet Anda tidak dapat dibaca. Buka kunci dompet dan coba lagi.',
      deleted: 'Salinan sinkron Anda dihapus.',
      nothingToDelete: 'Tidak ada yang perlu dihapus.',
      deleteFailed: 'Salinan sinkron Anda tidak dapat dihapus. Periksa koneksi Anda dan coba lagi.',
      deleteTitle: 'Hapus salinan sinkron Anda?',
      deleteBody:
        'Ini menghapus semua yang disimpan Sync untuk dompet ini dan mematikan Sync. Uang Anda tetap ada di dompet.',
      heroTitle: 'Jangan pernah kehilangan riwayat Anda',
      heroBody:
        'Sync menyimpan salinan terenkripsi pembayaran, catatan, dan kontak dompet ini. Dapatkan ponsel baru atau instal ulang, pulihkan dengan frasa pemulihan atau keping Anda, dan semuanya kembali.',
      pointEncrypted:
        'Terenkripsi ujung ke ujung dengan kunci dompet Anda sendiri. Hanya frasa atau keping Anda yang dapat membukanya.',
      pointFree: 'Gratis, dan aktif kecuali Anda mematikannya',
      pointDelete: 'Matikan dan hapus kapan saja',
      thisWallet: 'Sinkronkan dompet ini',
      now: 'Sinkronkan sekarang',
      planLabel: 'Paket: Gratis.',
      plan: 'Paket',
      free: 'Gratis',
      deleting: 'Menghapus…',
      deleteCopy: 'Hapus salinan sinkron'
    },
    sweep: {
      failed:
        'Satu langkah gagal di tengah jalan. Periksa Aktivitas dulu, lalu cari lagi: apa pun yang masih ada di kunci lama akan ditemukan lagi.',
      none: 'Tidak ada yang dipindahkan. Koin masih ada di kunci lama, jadi Anda dapat mencoba lagi.',
      partial: 'Hanya sebagian yang dipindahkan. Sisanya masih di kunci lama: cari lagi untuk memasukkan sisanya.',
      busy: 'Jaringan sedang sibuk. Tunggu semenit sebelum mencari lagi.',
      tokens_other:
        '{{count}} output satu satoshi tampak seperti token dan tertinggal di tempatnya. Simpan kunci lama untuk menjangkaunya.',
      dust_other: '{{count}} koin bernilai kurang dari biaya pemindahan, dan tertinggal.',
      other_other: '{{count}} output bukan pembayaran biasa dan tertinggal. Simpan kunci lama.'
    },
    history: {
      failedTitle: 'Riwayat tidak dipulihkan',
      failedBody:
        'Sync tidak dapat mengembalikan pembayaran dan saldo dompet Anda. Coba lagi, atau buka dompet tanpa itu. Tanpa itu dompet mungkin tampak kosong di sini, tetapi uang Anda masih ada di blockchain.',
      skip: 'Lanjutkan tanpa riwayat',
      stillFailed: 'Sync masih belum menjawab. Coba lagi dalam semenit.',
      skipped:
        'Dompet Anda terbuka, tanpa riwayatnya. Saldo dan pembayaran lama Anda mungkin tidak tampak di sini. Uang Anda tetap ada di blockchain.',
      restored: 'Pembayaran dan kontak Anda kembali dari Sync.',
      restoredUnchecked:
        'Riwayat Anda kembali dari Sync, meski bagian terbarunya tidak dapat diperiksa. Akan menyusul.',
      noBackup: 'Tidak ada riwayat Sync untuk dompet ini, jadi dimulai dari awal.',
      noSeed: 'Dompet ini tidak punya frasa pemulihan, jadi tidak ada riwayat Sync. Dompet dimulai dari awal.',
      pending: 'Riwayatnya mungkin masih dalam perjalanan. Periksa saldo dan pembayaran Anda sebentar lagi.'
    },
    sheet: {
      titleAck: 'Cadangkan',
      titleSlices: 'Keping kunci',
      titlePhrase: 'Frasa pemulihan',
      titleVerify: 'Periksa cadangan Anda',
      titleYourSlices: 'Keping kunci Anda',
      titleCheckSlices: 'Periksa keping Anda',
      titleDone: 'Cadangan',
      cantConfirm: 'Tidak dapat memastikan ini Anda. Coba lagi saat Anda siap.',
      notRecorded: 'Cadangan Anda tidak dapat dicatat. Periksa koneksi Anda dan coba lagi.',
      printCancelled: 'Pencetakan dibatalkan. Tidak ada yang disimpan.',
      cantSplit: 'Frasa 24 kata dompet ini tidak dapat dibagi menjadi keping. Cadangkan dengan frasa saja.',
      twoThings: 'Cadangkan dua hal',
      needsBoth: 'Ponsel baru membutuhkan keduanya.',
      partKey: '1 · KUNCI ANDA',
      keyLine: 'Membuka dompet Anda. Simpan satu, atau keduanya agar lebih aman. Hanya Anda yang bisa.',
      showPhrase: 'Tampilkan frasa saya',
      showSlices: 'Tampilkan keping saya',
      partData: '2 · DATA DOMPET ANDA',
      dataLine: 'Pembayaran dan kontak Anda, yang tidak dapat dikembalikan oleh kunci Anda saja.',
      onByDefault: 'Aktif secara default',
      syncOff: 'Mati: aktifkan, atau simpan salinan sendiri di bawah',
      exporting: 'Mengekspor…',
      export: 'Ekspor salinan',
      exportNote: 'Tidak dienkripsi, jadi simpan di tempat pribadi. Pengaturan › Lanjutan mengembalikannya.',
      confirming: 'Memastikan ini Anda…',
      hexIntro:
        'Dompet ini dipulihkan dari sebuah kunci, jadi kuncinya yang Anda tulis. Salin dengan teliti, empat karakter sekali tulis.',
      wordsIntro: 'Tulis empat sekali tulis. Ketuk kata untuk melihatnya besar.',
      showLarge: 'Tampilkan semua kata besar',
      hideAgain: 'Sembunyikan lagi',
      copyPhrase: 'Salin frasa pemulihan',
      printPhrase: 'Cetak frasa pemulihan',
      print: 'Cetak',
      keepingSafe: 'Menjaganya tetap aman',
      writtenIt: 'Saya sudah menuliskannya',
      writeFour: 'Tulis 4 sekali tulis',
      pickWords: 'Pilih kata yang benar untuk membuktikan Anda telah menyimpan frasa dengan aman.',
      wordNum: 'Kata #{{n}}',
      notWord: 'Itu bukan kata #{{n}}. Periksa kertas Anda.',
      saving: 'Menyimpan…',
      confirm: 'Konfirmasi cadangan',
      slicesIntro:
        'Kunci Anda, dibagi menjadi tiga. Dua keping mana pun mengembalikan dompet ini.\nSetiap keping dicetak sebagai kode QR di halamannya sendiri.',
      sliceOf: 'Keping {{n}} dari 3',
      keepingThemSafe: 'Menjaganya tetap aman',
      printSlices: 'Cetak 3 keping saya',
      checkPages:
        'Periksa halamannya sebelum lanjut: tiga keping, masing-masing dengan kode QR-nya. Memindai dua keping mana pun mengembalikan dompet ini.',
      allPrinted: 'Ketiga keping sudah dicetak. Saya akan menyimpannya di tempat berbeda.',
      printAgain: 'Cetak lagi',
      backedUp: 'Dompet dicadangkan',
      doneSlices: 'Simpan setiap keping di tempat berbeda. Dua keping mana pun dapat mengembalikan dompet.',
      donePhrase: 'Simpan kertas Anda di tempat aman. Anda dapat melihat kata-katanya lagi di sini kapan saja.',
      thisWallet: 'Dompet ini',
      whereToKeep: 'Tempat menyimpannya',
      keepSafe1:
        'Pastikan tidak ada yang dapat melihat layar Anda, bahkan dari balik bahu atau lewat kamera di belakang Anda.',
      keepSafe2: 'Jangan pernah mengetiknya ke situs web atau aplikasi, atau membagikannya.',
      keepSafe3: 'Tidak ada seorang pun dari BSV Wallet yang akan meminta ini.',
      keepSafe4: 'Jangan ambil tangkapan layar. Foto bisa terbagikan secara tidak sengaja.',
      keepSafe5: 'Kata yang disalin tersimpan di clipboard, tempat aplikasi lain dapat membacanya. Kertas lebih aman.',
      slicePlace1: 'Simpan yang ini: Kertas, di rumah',
      slicePlace2: 'Simpan yang ini: Pengelola kata sandi',
      slicePlace3: 'Simpan yang ini: Orang tepercaya',
      sliceHint1: 'Berikan satu kepada orang yang Anda percaya, dan beri tahu untuk apa itu.',
      sliceHint2: 'Jangan simpan keping bersama ponsel Anda, atau di dompet atau tas Anda.',
      sliceHint3: 'Label polos saja: jangan tulis "kripto" atau "dompet".',
      sliceHint4: 'Periksa setahun sekali bahwa Anda masih dapat menemukan setidaknya dua keping.',
      storeHint1: 'Simpan kertas di tempat yang hanya dapat Anda jangkau, seperti laci terkunci atau brankas.',
      storeHint2: 'Jangan simpan bersama ponsel Anda, atau di dompet atau tas Anda.',
      storeHint3:
        'Tulis salinan kedua dan simpan di tempat lain, untuk berjaga-jaga jika terjadi kebakaran atau banjir.',
      storeHint4: 'Jangan beri label "kripto" atau "dompet". Kertas polos kurang menarik perhatian.',
      storeHint5: 'Jangan pernah mengetiknya di ponsel atau komputer, bahkan di aplikasi catatan.',
      storeHint6: 'Beri tahu orang yang Anda percaya di mana tempatnya, tetapi bukan isinya.'
    },
    import: {
      title: 'Impor dompet',
      titleDone: 'Dompet diimpor',
      titleOld: 'Uang dari dompet lama',
      ownBackup:
        'Itu cadangan BSV Wallet, dan ponsel ini sudah memiliki dompet. Impor tidak pernah mengganti dompet. Untuk memulihkan cadangan itu, cadangkan dompet ini, lalu lupakan di Pengaturan › Lupakan dompet.',
      electrumSeed:
        'Kata-kata ini dalam format ElectrumSV sendiri, yang tidak dapat dibaca BSV Wallet. Di dompet itu, kirim koin ke alamat BSV Wallet Anda, atau ekspor kunci pribadi dan impor kuncinya di sini.',
      unrecognised:
        'Itu bukan frasa pemulihan atau kunci pribadi yang dikenali BSV Wallet. Periksa kata dan urutannya.',
      looksKey: 'Kunci pribadi',
      looksPhrase: 'Frasa {{n}} kata',
      looksSlice: 'Satu keping kunci',
      looksSlices: '{{n}} keping kunci',
      kind: {
        w12: 'Frasa 12 kata',
        w24: 'Frasa 24 kata',
        key: 'Kunci pribadi',
        slices: 'Keping kunci'
      },
      example: {
        w12: 'Tampilkan contoh frasa 12 kata',
        w24: 'Tampilkan contoh frasa 24 kata',
        key: 'Tampilkan contoh kunci pribadi'
      },
      scanYourSlices: 'Pindai keping kunci Anda',
      tapToTry: '{{label}} · ketuk untuk coba',
      watermarkW12: 'Tempel 12 kata Anda…',
      watermarkW24: '…atau 24 kata Anda…',
      watermarkKey: '…atau kunci pribadi…',
      watermarkSlices: '…atau pindai dua keping kunci',
      watermarkSlicesEg: 'dua mana pun dari tiga kode QR Anda',
      placeholder: '{{what}}\n\nMis. {{typed}}',
      headHere: 'Masukkan koin Anda',
      head: 'Kembalikan dompet Anda',
      introHere:
        'Tempel frasa pemulihan atau kunci pribadi dari dompet BSV lain, atau pindai kode QR kunci pribadi. Koinnya dipindahkan ke dompet di ponsel ini. Tidak ada yang diganti di sini.',
      intro:
        'Tempel frasa pemulihan atau kunci pribadi Anda, atau pindai dua dari tiga keping kunci Anda atau kode QR kunci pribadi. Kata atau kunci dari dompet BSV lain juga bisa: koinnya dipindahkan masuk.',
      whatHave: 'Apa yang Anda miliki?',
      kindOfBackup: 'Jenis cadangan',
      fieldLabel: 'Frasa pemulihan atau kunci pribadi',
      hideKey: 'Sembunyikan kunci',
      showKey: 'Tampilkan kunci',
      keepGoingHex: 'Lanjutkan… kunci pribadi terdiri dari 64 karakter',
      keepGoingKey: 'Lanjutkan… ini tampak seperti kunci pribadi',
      restoreAnyway: 'Ini kata BSV Wallet saya: tetap pulihkan dompet itu',
      scanSlices: 'Pindai keping kunci',
      scanQr: 'Pindai kode QR',
      scanKeyHere: 'Pindai kode QR kunci pribadi dari dompet lain.',
      biometricRefused: 'Ponsel Anda tidak mengizinkan dompet disimpan. Coba lagi dan konfirmasi bahwa ini Anda.',
      importFailed: 'Dompet tidak dapat diimpor. Periksa yang Anda masukkan dan coba lagi.',
      openFailed: 'Dompet tidak dapat dibuka. Coba lagi.',
      needWallet:
        'Buat dompet dulu. Lalu impor kunci ini dari Dompet Anda › Impor dompet, dan koinnya dipindahkan masuk.',
      noNetwork: 'Kunci pribadi tidak dapat dimasukkan di jaringan ini.',
      wrongNetwork:
        'Kunci itu untuk {{key}}, dan dompet ini ada di {{wallet}}. Ubah jaringan di Pengaturan › Lanjutan terlebih dahulu.',
      keyOnlyUnmovable:
        'Kunci itu hanya berisi koin yang tidak dapat dipindahkan: token, atau jumlah yang lebih kecil dari biaya.',
      keyNoCoins: 'Kunci itu tidak memiliki koin untuk dimasukkan.',
      keyCheckFailed:
        'Kunci itu tidak dapat diperiksa saat ini. Tidak ada yang diubah. Periksa koneksi Anda dan coba lagi.',
      wordsCheckFailed:
        'Kata-kata itu tidak dapat diperiksa saat ini. Tidak ada yang diubah. Periksa koneksi Anda dan coba lagi.',
      recheckFailed: 'Itu tidak dapat diperiksa saat ini. Coba lagi dalam semenit.',
      notSlice: 'Itu bukan keping kunci.',
      sliceScanned: 'Keping {{n}} dari {{total}} dipindai. Pindai yang lain. {{hint}}',
      scanOne: 'Pindai keping kunci atau kode QR kunci pribadi. {{hint}}',
      nothingLeft: 'Tidak ada lagi yang perlu dimasukkan',
      noCoinsFound: 'Tidak ada koin ditemukan',
      wordsOnlyUnmovable:
        'Kata-kata ini hanya berisi token, atau jumlah yang lebih kecil dari biaya pemindahan. Tidak ada yang diubah.',
      wordsNoCoins: 'Tidak ada dompet lama yang menyimpan koin atas nama kata-kata ini. Tidak ada yang diubah.',
      nowhere: 'Tidak ada yang dicari',
      oldFromKey:
        'Dompet ini dibuat dari kunci pribadi, bukan dari kata, jadi tidak ada dompet lama yang menyimpan koin atas nama dompet ini.',
      oldNoNetwork: 'Koin lama tidak dapat dicari di jaringan ini.',
      nothingFound: 'Tidak ada yang ditemukan',
      oldOnlyUnmovable:
        'Hanya token, atau jumlah yang lebih kecil dari biaya pemindahan, yang ada di bawah kata-kata ini di dompet lama.',
      oldNoCoins: 'Tidak ada dompet lama yang menyimpan koin atas nama kata dompet ini.',
      didntFinish: 'Tidak selesai',
      lookFailed: 'Pencarian tidak dapat diselesaikan saat ini. Tidak ada yang diubah. Coba lagi dalam semenit.',
      looking: 'Mencari koin Anda',
      checkingOld: 'Memeriksa dompet lama yang dapat dibuka frasa Anda.',
      foundSoFar: 'Sejauh ini ditemukan {{amount}}',
      takesMinute:
        'Ini bisa memakan waktu semenit. Dompet lama menyimpan koin di banyak tempat, dan masing-masing diperiksa. Belum ada yang diubah.',
      found: 'Ditemukan {{amount}}',
      yourWallet: 'dompet Anda',
      previewRestore:
        'Kata-kata ini berasal dari dompet lain. Kata-kata ini menjadi dompet Anda di ponsel ini, dan koin yang dikandungnya dipindahkan ke dalamnya.',
      previewKey:
        'Kunci ini berasal dari dompet lain. Koinnya pindah ke {{name}}, dan kuncinya sendiri tidak disimpan.',
      previewOld: 'Dompet lama menyimpan koin ini di bawah kata-kata dompet ini. Koin pindah ke {{name}}.',
      previewWords:
        'Kata-kata ini berasal dari dompet lain. Koinnya pindah ke {{name}}. Tidak ada yang diganti di ponsel ini.',
      from: 'Dari {{name}}',
      coinsFound: 'Koin ditemukan',
      feeAbout: 'Biaya jaringan, sekitar',
      into: 'Ke dalam',
      yourPhoneWallet: 'Dompet Anda di ponsel ini',
      youGet: 'Anda mendapat sekitar',
      staysKey_other:
        '{{count}} output tetap di tempatnya: token, atau jumlah yang lebih kecil dari biaya. Simpan kunci lama untuk menjangkaunya.',
      staysWords_other:
        '{{count}} output tetap di tempatnya: token, atau jumlah yang lebih kecil dari biaya. Simpan kata lama untuk menjangkaunya.',
      spendsKey:
        'Ini membelanjakan setiap koin pada kunci ini. Jangan pakai kunci ini lagi setelahnya: pembayaran yang dikirim ke sana nanti tidak akan sampai ke dompet ini.',
      spendsWords:
        'Ini membelanjakan setiap koin pada kata-kata ini. Jangan pakai kata-kata ini, atau dompet asalnya, lagi setelahnya: pembayaran yang dikirim ke sana nanti tidak akan sampai ke dompet ini.',
      bringIn: 'Masukkan',
      oneDevice: 'Gunakan dompet ini di satu perangkat',
      stopPhrase:
        'Berhenti gunakan frasa pemulihan ini di semua perangkat lain sebelum melanjutkan. Setelah dipulihkan, gunakan hanya di ponsel ini.',
      stopWallet:
        'Berhenti gunakan dompet ini di semua perangkat lain sebelum melanjutkan. Setelah dipulihkan, gunakan hanya di ponsel ini, baik Anda memulihkannya dengan kata-kata, kunci privat, maupun keping kunci.',
      multiDevice:
        'Menggunakan dompet yang sama di beberapa perangkat dapat membuat pembayaran dan saldo tidak berfungsi dengan benar. Simpan cadangan pemulihan Anda di tempat aman.',
      promisePhrase: 'Saya tidak akan lagi menggunakan frasa pemulihan ini di perangkat lain mana pun.',
      promiseWallet: 'Saya tidak akan lagi menggunakan dompet ini di perangkat lain mana pun.',
      restore: 'Pulihkan dompet',
      moving: 'Memindahkan koin Anda',
      keepOpen: 'Biarkan BSV Wallet tetap terbuka sampai selesai.',
      movedSoFar: '{{amount}} dipindahkan sejauh ini',
      onItsWay: '{{amount}} dalam perjalanan masuk',
      sweptNote: 'Ke {{name}}. Biaya jaringan: {{fee}}. Muncul di Aktivitas, dan selesai seperti pembayaran lain.',
      lookAgain: 'Cari lagi',
      restoring: 'Memulihkan dompet Anda',
      stepSlices: 'Menggabungkan keping kunci Anda',
      stepWords: 'Memeriksa {{n}} kata Anda',
      stepKey: 'Memeriksa kunci pribadi Anda',
      stepFinding: 'Menemukan dompet Anda',
      stepHistory: 'Memulihkan saldo dan riwayat',
      stepReady: 'Dompet siap',
      historyOf: 'Riwayat {{n}} dari {{total}}',
      isBack: '{{name}} kembali',
      yourWalletCap: 'Dompet Anda',
      syncBackup: 'Cadangan Sync',
      syncBackupState: 'Cadangan Sync: {{state}}',
      notBackup: 'Bukan cadangan',
      checking: 'Memeriksa',
      nothing: 'Tidak ada',
      state: {
        notBackup: 'bukan cadangan',
        checking: 'memeriksa',
        waiting: 'menunggu'
      },
      rowState: '{{name}}, jalur {{path}}: {{value}}',
      foundCoins_other: 'Ditemukan {{count}} koin · {{amount}}',
      sweeping: 'Memindahkan semua',
      sent: 'Terkirim',
      failed: 'Gagal',
      nothingToMove: 'Tidak ada yang dipindahkan',
      transaction: 'Transaksi',
      transactionOf: 'Transaksi {{n}} dari {{total}}',
      coinCount_other: '{{count}} koin',
      lineLabel: '{{label}}: {{value}}'
    }
  },
  prefs: {
    paidToast: {
      named: '{{name}} membayar Anda',
      anon: 'Anda dibayar',
      justNow: 'Baru saja tiba',
      withNote: '“{{note}}” · Baru saja tiba',
      inActivity: 'Sekarang ada di aktivitas Anda'
    },
    notifyPrompt: {
      title: 'Pemberitahuan',
      heading: 'Dapatkan notifikasi saat Anda dibayar',
      body: 'Selanjutnya, ponsel Anda akan meminta izin notifikasi. Ini memungkinkan BSV Wallet memberi tahu Anda saat pembayaran tiba, bahkan saat aplikasi tertutup.'
    },
    about: {
      title: 'Mengapa BSV Wallet',
      heading: 'Uang yang bergerak seperti pesan.',
      sub: 'Lebih cepat dan murah daripada membayar dengan kartu kredit, dan hanya Anda yang memegangnya.',
      foundOdd: 'Menemukan yang aneh?',
      versus: {
        cost: {
          value: '<1¢',
          label: 'per pembayaran',
          rival: 'Kartu kredit:',
          rivalValue: '3% + 30¢'
        },
        speed: {
          value: 'Detik',
          label: 'untuk selesai',
          rival: 'Kartu kredit:',
          rivalValue: 'berhari-hari'
        },
        details: {
          value: '0',
          label: 'data pribadi',
          rival: 'Lainnya:',
          rivalValue: 'email, ID'
        }
      },
      reasons: {
        instant: {
          title: 'Instan, seperti tunai',
          body: 'Uang tiba dalam hitungan detik, kapan saja, di mana saja.'
        },
        cheap: {
          title: 'Simpan lebih banyak uang Anda',
          body: 'Kurang dari satu sen per pembayaran, bukan 3% + 30¢ kartu kredit.'
        },
        handle: {
          title: 'Tanpa keahlian kripto',
          body: 'Bayar handle seperti @john, bukan alamat panjang.'
        },
        yours: {
          title: 'Milik Anda, dan hanya Anda',
          body: 'Tanpa email, telepon, atau ID. Hanya Anda yang memegang kunci.'
        },
        locked: {
          title: 'Terkunci untuk Anda',
          body: 'Face ID atau kode sandi ponsel Anda menjaga kunci.'
        },
        alerts: {
          title: 'Selalu tahu',
          body: 'Peringatan untuk setiap pembayaran, begitu pembayaran masuk.'
        }
      }
    },
    help: {
      title: 'Bantuan & dukungan',
      description: 'Jawaban atas pertanyaan yang paling sering diajukan.',
      quickHeading: 'JAWABAN CEPAT',
      feedbackTitle: 'Kirim masukan',
      feedbackBody: 'Beri tahu tim apa yang berfungsi dan apa yang tidak',
      foundOdd: 'Menemukan yang aneh?',
      payments: {
        q: 'Berapa lama pembayaran berlangsung?',
        a: 'Pembayaran antar pengguna BSV Wallet tiba dalam hitungan detik, kapan saja. Aktivitas menampilkan status sebenarnya sampai pembayaran selesai.'
      },
      fees: {
        q: 'Berapa biayanya?',
        a: 'BSV Wallet tidak memungut biaya untuk mengirim atau menerima. Setiap pembayaran membawa biaya jaringan kecil, biasanya jauh di bawah satu sen.'
      },
      safe: {
        q: 'Apakah uang saya aman?',
        a: 'Hanya Anda yang memegang kunci dompet Anda. Kunci ada di ponsel ini, di balik Face ID atau kode sandinya, dan frasa pemulihan atau keping kunci Anda mengembalikannya di ponsel lain. BSV Wallet tidak dapat melihat atau memindahkan uang Anda.'
      },
      newPhone: {
        q: 'Bagaimana cara pindah ke ponsel baru?',
        a: 'Di ponsel baru, ketuk “Pernah memakai BSV Wallet? Masuk”, lalu masukkan frasa pemulihan Anda atau pindai dua keping kunci Anda. Sync mengembalikan pembayaran dan kontak Anda.'
      },
      wrongPerson: {
        q: 'Saya mengirim uang ke orang yang salah',
        a: 'Pembayaran tidak dapat dibalik setelah terkirim, jadi minta orangnya mengirimkannya kembali. Pembayaran yang masih menunggu dikirim dapat dibatalkan dari detailnya di Aktivitas.'
      },
      yubikey: {
        q: 'YubiKey mana yang cocok dengan brankas saya?',
        a: 'Gunakan YubiKey yang bekerja lewat NFC, yang diketukkan ke bagian belakang ponsel. iPhone hanya dapat membaca YubiKey lewat NFC. Kunci yang hanya dicolok ke USB-C berfungsi di Android tetapi tidak dapat membuka brankas Anda di iPhone. Jika Anda mungkin memakai iPhone, siapkan setidaknya satu kunci NFC.'
      }
    },
    forget: {
      title: 'Apakah Anda yakin?',
      questionAll: 'Lupakan semua {{total}} dompet di perangkat ini?',
      questionOne: 'Lupakan dompet ini di perangkat ini?',
      points: {
        safe: {
          title: 'Uang Anda tetap aman.',
          body: 'Uangnya ada di blockchain, bukan di ponsel ini.'
        },
        phrase: {
          title: 'Frasa pemulihan adalah satu-satunya jalan kembali.',
          body: '12 katanya (atau dua keping kuncinya) memulihkannya di ponsel mana pun, beserta setiap dompet yang dibuat darinya.'
        },
        startOver: {
          title: 'Anda akan mulai dari awal.',
          body: 'Aplikasi kembali ke layar selamat datang.'
        }
      },
      notBackedUp: 'Dompet ini belum dicadangkan.',
      notBackedUpBody: 'Tanpa frasa pemulihannya, uangnya hilang.',
      backUpNow: 'Cadangkan sekarang',
      confirmAll: 'Saya sudah mencadangkan frasa pemulihan yang dipakai bersama oleh dompet-dompet ini',
      confirmOne: 'Saya sudah mencadangkan frasa pemulihan dompet ini',
      buttonAll: 'Lupakan semua dompet',
      buttonOne: 'Lupakan dompet',
      toastAll: 'Semua dompet dilupakan di perangkat ini',
      toastAllBody: 'Kembalikan kapan saja dengan frasa pemulihan.',
      toastOne: 'Dompet dilupakan di perangkat ini',
      toastOneBody: 'Kembalikan kapan saja dengan frasa pemulihan.',
      failed: 'Dompet tidak dapat dihapus sepenuhnya dari ponsel ini. Coba lagi.'
    },
    remove: {
      titleBlocked: '{{name}} belum dapat dilupakan',
      titleAsk: 'Lupakan {{name}}?',
      body: '{{name}} akan dihapus dari ponsel ini, dan dompet Anda yang lain tetap ada. Dompet ini kosong, dan frasa pemulihan Anda dapat mengembalikannya.',
      handleNote:
        'Handle-nya {{handle}} akan dilepas. Tidak ada orang lain yang dapat mengklaimnya selama 30 hari; setelah itu siapa pun bisa.',
      button: 'Lupakan {{name}}',
      toast: '{{name}} dilupakan di perangkat ini',
      toastBody: 'Frasa pemulihan Anda dapat mengembalikannya.',
      problem: {
        funds: 'Dompet ini masih menyimpan uang atau stablecoin. Kirim dulu ke dompet lain.',
        pending:
          'Ada pembayaran yang masih diproses, atau menunggu dikirim atau dikreditkan. Coba lagi setelah semuanya selesai.',
        network:
          'Dompet ini juga menyimpan uang atau pembayaran yang belum selesai di jaringan lain. Beralih ke jaringan itu, kosongkan di sana, lalu coba lagi.',
        check: 'Dompet ini tidak dapat diperiksa, jadi tidak ada yang dihapus. Coba lagi.',
        offline: 'Hubungkan ke internet untuk melupakan dompet.',
        handle:
          'Handle-nya tidak dapat dilepas, atau perubahannya masih diselesaikan. Periksa koneksi Anda dan coba lagi. Tidak ada yang dihapus.',
        failed: 'Dompet ini tidak dapat dilupakan. Coba lagi.'
      }
    },
    currency: {
      titleAsking: 'Mata uang apa?',
      descriptionAsking:
        'Tanda terima dan laporan mengonversi bitcoin pada kurs hari itu. Pilih mata uang untuk pembukuan Anda. Pengaturan dapat mengubahnya nanti.',
      title: 'Mata uang tampilan',
      description: 'Total saldo dan konversi Anda ditampilkan dalam mata uang ini.',
      toast: 'Total kini ditampilkan dalam {{code}}',
      rowLabel: '{{name}}, {{code}}',
      thisPhone: 'Ponsel ini · {{code}}'
    },
    export: {
      title: 'Ekspor untuk pembukuan',
      description: 'Pembayaran dompet ini, sebagai berkas untuk dibagikan.',
      headingPeriod: 'PERIODE',
      headingPayments: 'PEMBAYARAN',
      headingAmounts: 'JUMLAH',
      headingFormat: 'FORMAT',
      headingRecent: 'TERBARU',
      periods: {
        last30: '30 hari terakhir',
        thisYear: 'Tahun ini',
        allTime: 'Sepanjang waktu',
        custom: 'Rentang kustom'
      },
      types: {
        all: 'Semua pembayaran',
        received: 'Diterima',
        sent: 'Terkirim'
      },
      formats: {
        csv: {
          label: 'Spreadsheet (CSV)',
          hint: 'Terbuka di Excel, Numbers, atau Google Sheets'
        },
        pdf: {
          label: 'Laporan (PDF)',
          hint: 'Untuk dibaca, dicetak, atau diteruskan'
        }
      },
      inCurrency: 'Dalam {{code}}',
      inMoney: 'Dalam uang',
      inBsv: 'Dalam BSV',
      preparing: 'Menyiapkan…',
      counting: 'Menghitung…',
      nothing: 'Tidak ada yang diekspor',
      exportCount_other: 'Ekspor {{count}} pembayaran',
      ready: 'Ekspor siap',
      saved_other: '{{count}} pembayaran disimpan sebagai {{format}}.',
      setsAgain: 'Mengatur ulang ini',
      showBitcoinOnly: 'Tampilkan bitcoin saja',
      range: '{{from}} – {{to}}',
      start: 'Mulai',
      today: 'hari ini',
      recentLine_other: '{{wallet}} · {{count}} pembayaran · {{when}}',
      none: 'Tidak ada pembayaran untuk diekspor',
      failed: 'Ekspor tidak dapat dibuat. Coba lagi.'
    },
    statement: {
      documentTitle: 'Laporan BSV Wallet',
      kind: 'Laporan akun',
      wallet: 'Dompet',
      period: 'Periode',
      network: 'Jaringan',
      networkMain: 'Bitcoin SV mainnet',
      networkTest: 'Bitcoin SV testnet',
      made: 'Dibuat {{date}}',
      received: 'Diterima',
      sent: 'Terkirim',
      net: 'Bersih',
      balanceToday: 'Saldo hari ini',
      running: 'Laporan akun · {{wallet}} · {{period}}',
      thisWallet: 'Dompet ini',
      columnDate: 'Tanggal',
      columnPayment: 'Pembayaran',
      columnCounterparty: 'Pihak lawan',
      columnStatus: 'Status',
      fee: 'biaya {{amount}}',
      netForPeriod: 'Bersih untuk periode ini',
      paymentCount_other: '{{count}} pembayaran',
      theStart: 'awal',
      today: 'hari ini',
      range: '{{from}} – {{to}}',
      paymentSent: 'Pembayaran terkirim',
      paymentReceived: 'Pembayaran diterima',
      footMade: 'Dibuat di ponsel ini oleh BSV Wallet pada {{date}} dari catatan dompet ini sendiri.',
      footPublic:
        'Setiap pembayaran di sini ada di blockchain publik: pengenal di bawah masing-masing adalah transaksinya, yang dapat dicari siapa pun.',
      footRateToday:
        'Angka dalam {{currency}} memakai kurs yang dicatat ponsel ini saat pembayaran dilakukan, dan kurs hari ini jika tidak ada yang tercatat.',
      footRateEach:
        'Angka dalam {{currency}} dikonversi pada kurs yang dicatat ponsel ini saat setiap pembayaran dilakukan.',
      footBitcoin: 'Angka bitcoin di samping setiap jumlah adalah angka persis yang dicatat blockchain.',
      footPending: 'Pembayaran yang masih dalam perjalanan disertakan dan ditandai.',
      csv: {
        date: 'Tanggal',
        direction: 'Arah',
        description: 'Deskripsi',
        counterparty: 'Pihak lawan',
        counterpartyId: 'ID pihak lawan',
        feeSatoshis: 'Biaya (satoshi)',
        status: 'Status',
        transactionId: 'ID transaksi',
        received: 'Diterima',
        sent: 'Terkirim'
      }
    },
    advanced: {
      title: 'Lanjutan',
      description: 'Jaringan, penyiaran, dan alat pengembang',
      network: 'Jaringan',
      switching: 'Beralih…',
      arc: 'Endpoint ARC',
      messageBox: 'Server kotak pesan',
      off: 'Nonaktif',
      configured: 'Terkonfigurasi',
      autoSpend: 'Batas belanja otomatis',
      trust: 'Jaringan Kepercayaan',
      check: 'Periksa dompet',
      storage: 'Penyimpanan',
      checking: 'Memeriksa…',
      importData: 'Impor data dompet',
      importing: 'Mengimpor…',
      fromExport: 'Dari ekspor',
      debugging: 'Debugging',
      debuggingValue: 'Log dan tugas',
      onNetwork: 'Sekarang di {{network}}',
      switchFailed: 'Jaringan tidak berubah. Coba lagi.',
      importFailed: 'Berkas itu tidak berhasil diimpor.',
      networkDescription: 'Koin testnet dan teratest tidak bernilai: untuk mencoba pembayaran.',
      arcDescription: 'Tempat transaksi {{network}} disiarkan.',
      needsToken: 'Memerlukan token',
      customUrl: 'URL Khusus',
      apiToken: 'Token API',
      optional: 'Opsional',
      apply: 'Terapkan',
      resetDefault: 'Atur ulang ke bawaan',
      tokenAgain: 'Masukkan lagi token API untuk endpoint baru',
      saveFailed: 'Tidak berhasil disimpan. Coba lagi.',
      resetFailed: 'Tidak berhasil diatur ulang. Coba lagi.',
      boxDescription: 'Diperlukan untuk mengirim dan menerima pembayaran ke handle.',
      serverUrl: 'URL server',
      useDefault: 'Gunakan bawaan',
      useNone: 'Jangan pakai server',
      spendDescription:
        'Situs terhubung dapat membelanjakan sebanyak ini sekali jalan tanpa bertanya kepada Anda. 0 mematikannya.',
      amount: 'Jumlah ({{unit}})',
      zeroAmount: '0 {{unit}}'
    },
    appIcons: {
      dragon: 'Naga'
    },
    feedback: {
      topics: {
        payments: 'Pembayaran',
        speed: 'Kecepatan',
        design: 'Desain',
        missing: 'Ada yang kurang',
        other: 'Lainnya'
      },
      thanks: 'Terima kasih!',
      ratingsLater: 'Penilaian dibuka setelah BSV Wallet ada di toko aplikasi.',
      enjoying: 'Suka BSV Wallet?',
      askBody: 'Ceritakan pendapat Anda. Masukan Anda membuat BSV Wallet lebih baik.',
      love: 'Saya suka',
      dislike: 'Saya tidak suka',
      thanksNote: 'Terima kasih atas masukan Anda',
      thanksNoteBody: 'Langsung dikirim ke tim kami.',
      saveFailed: 'Tidak dapat menyimpannya',
      saveFailedBody: 'Coba lagi sebentar lagi.',
      titleHelp: 'Kirim masukan',
      titlePrompt: 'Maaf mendengarnya',
      bodyHelp: 'Apa yang berfungsi, dan apa yang tidak? Langsung dikirim ke tim kami.',
      bodyPrompt: 'Apa yang tidak berfungsi bagi Anda? Langsung dikirim ke tim kami.',
      placeholder: 'Ceritakan lebih lanjut (opsional)',
      moreLabel: 'Ceritakan lebih lanjut',
      send: 'Kirim masukan'
    },
    signin: {
      notCode: 'Itu bukan kode masuk.',
      expired: 'Kode ini sudah kedaluwarsa. Minta kode baru dari situs web.',
      cantUseWhy: 'Kode ini tidak dapat digunakan: {{reason}}',
      cantUse: 'Kode ini tidak dapat digunakan.'
    },
    address: {
      title: 'Alamat BSV Anda',
      description: 'Untuk dompet atau layanan yang tidak dapat memakai tautan bayar Anda.',
      makeFailed: 'Alamat Anda tidak dapat dibuat. Coba lagi.',
      testnetWarn: 'Alamat testnet: jangan kirim koin mainnet ke sini',
      brought: '{{amount}} dimasukkan ke dompet Anda',
      nothingNew: 'Belum ada yang baru di alamat ini',
      checkFailed: 'Alamat tidak dapat diperiksa saat ini. Coba lagi sebentar lagi.',
      copiedTest: 'Alamat disalin. Hanya testnet, bukan koin mainnet',
      copied: 'Alamat disalin',
      qrLabel: 'Kode QR. Ketuk untuk menyalin alamat Anda, {{address}}',
      copyLabel: 'Salin alamat Anda, {{address}}',
      note: 'Hanya BSV. Pembayaran tiba sendiri. Alamat ini tidak berubah, jadi Anda bisa membagikannya sekali dan memakainya lagi. Alamat lama tetap berfungsi.',
      noteTest:
        'Alamat testnet. Hanya BSV. Pembayaran tiba sendiri. Alamat ini tidak berubah, jadi Anda bisa membagikannya sekali dan memakainya lagi. Alamat lama tetap berfungsi.',
      receivedHere: '{{amount}} diterima di sini',
      checking: 'Memeriksa…',
      checkNow: 'Periksa pembayaran sekarang'
    },
    setupClip: {
      ios: 'Rekaman alur dari Pengaturan ke Aplikasi ke Safari ke Ekstensi, setiap baris dilingkari saat diketuk',
      android:
        'Rekaman halaman di Chrome yang dibayar dari dompet ini: halaman meminta, dompet menampilkan apa yang diminta, Anda menyetujui, dan browser kembali'
    }
  },
  vaultPqc,
  vault: {
    title: 'Brankas',
    firstWalletOnly: 'Brankas hanya ada di dompet pertama di ponsel ini.',
    page: {
      setupInfo:
        'Brankas Anda menyimpan tabungan di balik YubiKey Anda. Tidak ada yang keluar tanpa salah satunya ditempelkan ke ponsel dan sentuhan pada kontaknya.',
      overviewInfo:
        'Tabungan yang dipisahkan dari pengeluaran sehari-hari. Memindahkan uang masuk atau keluar memerlukan salah satu YubiKey Anda.',
      backUpFirst: 'Cadangkan dompet ini dulu. Frasa pemulihannya yang mengembalikan brankas.',
      connectTitle: 'Hubungkan YubiKey Anda',
      connectBody:
        'Brankas Anda terbuka dengan YubiKey. Anda menyiapkan dua, satu untuk dipakai dan satu cadangan, jadi simpan di tempat aman.',
      whatsAYubiKey: 'Apa itu YubiKey?',
      aboutKeyDescription: 'Kunci perangkat keras kecil yang membuktikan ini benar-benar Anda.',
      seeYubikeys: 'Lihat YubiKey di yubico.com',
      setUp: 'Siapkan brankas Anda',
      restoreExisting: 'Pulihkan brankas yang sudah Anda miliki',
      inYourVault: 'DI BRANKAS ANDA',
      inYourVaultHidden: 'Di brankas Anda, disembunyikan',
      inYourVaultAmount: 'Di brankas Anda, {{amount}} BSV',
      protectedBy: 'Dilindungi YubiKey Anda',
      recentMoves: 'PEMINDAHAN TERBARU',
      keysAndRecovery: 'Kunci dan pemulihan',
      moveIn: 'Pindahkan uang masuk',
      takeOut: 'Ambil uang',
      movedToVault: 'Dipindahkan ke Brankas',
      movedToSpending: 'Dipindahkan ke saldo harian'
    },
    choose: {
      terms: 'Brankas mengunci uang dengan YubiKey milik Anda sendiri. Salah satu saja bisa membukanya.',
      title: 'Pilih perlindungan Anda',
      body: 'Pilihan ini dibuat satu kali untuk brankas ini.',
      how: 'Cara melindungi Anda',
      limit: 'Yang perlu diketahui',
      use: 'Cara memakainya',
      pick: 'Pilih ini jika',
      ecdsa: {
        name: 'ECDSA dengan YubiKey',
        line: 'Kunci tidak pernah keluar dari YubiKey Anda.',
        what: 'Apa itu ECDSA?',
        how: 'ECDSA adalah jenis tanda tangan yang melindungi sebagian besar uang digital saat ini. YubiKey Anda menyimpan kunci dan tidak pernah memberikannya. Ponsel Anda mengirim pembayaran, lalu YubiKey mengirim balik tanda tangan. Malware di ponsel Anda tidak punya kunci untuk dicuri.',
        limit:
          'Komputer kuantum yang cukup kuat, atau celah yang belum diungkap siapa pun, suatu hari bisa membobol ECDSA. Belum diketahui ada yang mampu melakukannya saat ini.',
        use: 'Anda memasukkan PIN kunci dan menyentuhnya setiap kali mengeluarkan uang. Anda dapat menambah atau mengganti kunci nanti.',
        pick: 'Yang terpenting bagi Anda adalah kunci tetap di luar ponsel.'
      },
      pqc: {
        name: 'Pascakuantum',
        line: 'Dibuat agar tetap aman dari komputer kuantum.',
        what: 'Apa itu kriptografi pascakuantum?',
        how: 'Ini adalah kriptografi yang dibuat untuk bertahan dari komputer kuantum. Brankas ini menambahkan tanda tangan kedua, berbasis hash, pada tanda tangan biasa. Uang hanya berpindah dengan keduanya, jadi membobol ECDSA saja tidak membuka brankas.',
        limit:
          'Ponsel Anda yang membuat tanda tangan ini, bukan YubiKey. Rahasia ada di memori ponsel sesaat, saat penyiapan dan setiap kali Anda mengeluarkan uang. Malware di ponsel Anda pada saat itu bisa menyalinnya.',
        use: 'Satu ketukan kunci mengeluarkan uang, tanpa PIN. Anda memilih kunci saat penyiapan dan tidak dapat menambah atau mengganti kunci nanti. Penyiapan juga menghapus isi slot sentuh setiap kunci.',
        pick: 'Anda lebih khawatir ECDSA dibobol daripada malware di ponsel Anda.'
      },
      restoreTitle: 'Brankas mana yang ingin Anda kembalikan?'
    },
    aboutKey: {
      money: {
        h: 'Kunci untuk uang Anda',
        p: 'YubiKey adalah perangkat kecil buatan Yubico, seukuran kunci rumah. Dicolok ke USB-C atau ditempelkan ke ponsel Anda (NFC). Di iPhone hanya cara ditempel yang berfungsi, jadi pilih kunci dengan NFC jika Anda mungkin memakai iPhone. Tidak ada baterai dan tidak perlu diisi daya.'
      },
      opens: {
        h: 'Cara membuka brankas Anda',
        p: 'Tempelkan ke bagian belakang ponsel atau colok, masukkan PIN-nya, lalu sentuh kontak emas saat berkedip. Sentuhan itu adalah persetujuannya: tanpa kunci di tangan Anda, brankas tetap tertutup.'
      },
      safer: {
        h: 'Mengapa lebih aman',
        p: 'Rahasia di dalamnya tidak dapat disalin, di-phishing, atau dibaca oleh aplikasi. Bahkan orang yang memegang ponsel dan kode sandi Anda tidak dapat membuka brankas tanpa kuncinya.'
      },
      which: {
        h: 'Mana yang dipilih',
        p: 'Pilih YubiKey 5 dengan NFC. Kunci yang hanya dicolok ke USB-C tidak berfungsi di iPhone. Anda menyiapkan dua, jadi kehilangan satu tidak pernah mengunci Anda: simpan cadangannya di tempat aman.'
      }
    },
    eligibility: {
      noMnemonic:
        'Brankas memerlukan dompet yang dibuat dari frasa pemulihan. Dompet ini dipulihkan dari sebuah kunci, jadi tidak bisa memilikinya.',
      unknown: 'Dompet ini tidak dapat diperiksa. Coba lagi.'
    },
    scan: {
      button: 'Pindai blockchain untuk mencari setoran',
      scanning: 'Memindai blockchain…',
      again: 'Pindai lagi',
      noneTitle: 'Brankas tidak ditemukan',
      noneBody: 'Blockchain tidak menampilkan setoran brankas untuk dompet ini.',
      apartTitle_other: '{{count}} brankas ditemukan tetapi tidak dipulihkan',
      apartBody: 'Dipisahkan di bawah. Tidak ada yang dipulihkan darinya.',
      unreachableTitle_other: 'Ditemukan {{count}} setoran yang tidak dapat dibuka oleh kunci Anda',
      unreachableBody: 'Itu milik penyiapan sebelumnya. Tidak ada yang dipulihkan darinya.',
      pendingTitle_other: '{{count}} setoran menunggu konfirmasi',
      pendingBody: 'Pindai lagi dalam beberapa menit, setelah terkonfirmasi.',
      foundTitle_other: 'Ditemukan {{count}} setoran',
      foundBody: 'Setoran kembali di brankas Anda. Periksa kunci Anda sebelum memindahkan uang masuk.',
      incompleteTitle_other: 'Tidak dapat memeriksa {{count}} tempat di blockchain',
      incompleteBody: 'Sebagian setoran mungkin belum tampil. Tidak ada yang diubah. Pindai lagi sebentar lagi.',
      groupsConflict: 'Brankas yang cocok dengan dompet ini',
      groupsApart: 'Dipisahkan. Ini tidak dipulihkan.',
      conflictTitle: 'Lebih dari satu brankas cocok dengan dompet ini',
      conflictBody:
        'Tidak ada yang dipulihkan. Pulihkan dengan salah satu kunci Anda, agar brankas yang dibuka kunci itu yang Anda dapatkan kembali.',
      needsKeyTitle: 'Brankas ditemukan',
      needsKeyBody: 'Ketuk salah satu kuncinya untuk memulihkannya.',
      groupsNeedKey: 'Ditemukan di blockchain. Belum ada yang dipulihkan.',
      unreachable_other:
        'Ditemukan {{count}} setoran yang tidak dapat dibuka oleh kunci Anda mana pun. Itu milik penyiapan sebelumnya.',
      ignoredSmall_other: '{{count}} pembayaran sangat kecil ke alamat brankas Anda diabaikan.',
      twoSentences: '{{first}}. {{second}}',
      threeSentences: '{{first}}. {{second}} {{third}}',
      date: '{{day}} {{month}} {{year}}',
      months: {
        jan: 'Jan',
        feb: 'Feb',
        mar: 'Mar',
        apr: 'Apr',
        may: 'Mei',
        jun: 'Jun',
        jul: 'Jul',
        aug: 'Agu',
        sep: 'Sep',
        oct: 'Okt',
        nov: 'Nov',
        dec: 'Des'
      },
      groupDeposits_other: '{{count}} setoran, dibuat {{created}}',
      groupKeys: 'Kunci: {{names}}'
    },
    progress: {
      checked_other: '{{count}} tempat diperiksa · {{percent}}%'
    },
    setupScan: {
      checking: 'Memeriksa blockchain untuk brankas Anda…',
      slow: 'Pemindaian dapat memakan waktu beberapa menit. Biarkan aplikasi tetap terbuka.',
      checkingSlow:
        'Memeriksa blockchain untuk brankas Anda… Pemindaian dapat memakan waktu beberapa menit. Biarkan aplikasi tetap terbuka.',
      scanningSlow:
        'Memindai blockchain… Pemindaian dapat memakan waktu beberapa menit. Biarkan aplikasi tetap terbuka.',
      lastScan: 'Pemindaian terakhir: {{when}}',
      restore: 'Pulihkan brankas Anda',
      setUpAnyway: 'Tetap siapkan brankas baru',
      anywayTitle: 'Siapkan tanpa pemeriksaan penuh?',
      anywayBody:
        'Kami tidak dapat memeriksa seluruh blockchain. Jika Anda sudah punya brankas, pulihkan dulu. Brankas kedua tidak memindahkan uang di brankas pertama.',
      anywayGo: 'Tetap siapkan',
      anywayBack: 'Pindai lagi',
      notScannedTitle: 'Siapkan tanpa pemindaian?',
      notScannedBody:
        'Blockchain belum diperiksa untuk brankas sebelumnya. Jika Anda sudah punya brankas, pulihkan dulu. Brankas kedua tidak memindahkan uang di brankas pertama.',
      notScannedBack: 'Pindai dulu',
      oldScanTitle: 'Siapkan tanpa pemindaian baru?',
      oldScanBody:
        'Blockchain terakhir diperiksa pada {{when}}. Jika Anda membuat brankas setelah itu, pulihkan dulu. Brankas kedua tidak memindahkan uang di brankas pertama.'
    },
    restore: {
      title: 'Pulihkan brankas Anda',
      intro: 'Frasa pemulihan Anda menemukan brankas Anda di blockchain. Salah satu YubiKey Anda memulihkannya.',
      withKey: 'Pulihkan dengan kunci',
      withKeyBody:
        'Tempelkan salah satu kunci Anda ke ponsel. Brankas yang dibuka kunci itu adalah yang Anda dapatkan kembali.',
      withKeyTxids: 'Pulihkan dari ID ini',
      withKeyTxidsBody: 'Tempelkan salah satu kunci Anda ke ponsel. Kunci memulihkan setoran dalam transaksi tersebut.',
      pinLabel: 'PIN kunci',
      useThisOne: 'Pakai yang ini',
      restored_other: '{{count}} setoran dipulihkan',
      keyChecked: 'Kunci diperiksa. Brankas Anda siap.',
      forgetTitle: 'Lupakan penyiapan ini di ponsel ini',
      forgetBody:
        'Ini menghapus brankas dari ponsel ini saja. Dana Anda tetap ada di blockchain dan pemindaian baru menemukannya.',
      forgetConfirm: 'Lupakan',
      forgetDone: 'Penyiapan dilupakan di ponsel ini',
      phaseScanning: 'Memindai blockchain…',
      phaseConnecting: 'Tempelkan kunci Anda ke ponsel.',
      phaseCheckingPin: 'Membaca kunci Anda…',
      phaseTouch: 'Sentuh kontak emas pada kunci Anda saat berkedip.'
    },
    txid: {
      title: 'Pulihkan dari ID transaksi',
      body: 'Jika pemindaian tidak dapat membaca alamat, cari di block explorer. Tempel ID setiap transaksi yang membayarnya.',
      label: 'ID transaksi',
      placeholder: 'Satu ID per baris',
      explorer: 'Cari alamat ini',
      button: 'Pulihkan dari ID ini',
      none: 'Tempel setidaknya satu ID transaksi.',
      invalid_other: '{{count}} dari itu bukan ID transaksi. ID terdiri dari 64 huruf dan angka.',
      tooMany: 'Gunakan paling banyak {{max}} ID sekaligus.'
    },
    key: {
      checked: 'Sudah diperiksa',
      notChecked: 'Belum diperiksa di ponsel ini',
      checkKey: 'Periksa kunci',
      checkOneFirst: 'Periksa salah satu kunci Anda dulu. Hanya kunci yang sudah diperiksa yang dapat menandatangani.',
      uncheckedNotice:
        'Kunci ini belum diperiksa di ponsel ini: {{names}}. Periksa masing-masing sebelum memindahkan uang masuk, atau hapus.',
      discardBody: 'Kunci tetap ada di YubiKey. Anda dapat menambahkannya lagi.',
      fullBody:
        'Brankas terkunci ke paling banyak lima kunci. Hapus kunci yang tidak lagi Anda pakai. Kunci baru diaktifkan bersamaan.',
      stagedStatus: 'Belum aktif',
      activateRelock: 'Aktifkan (perlu kunci ulang)',
      activateEmpty: 'Konfirmasi dengan salah satu kunci Anda',
      discardStaged: 'Hapus kunci ini',
      activatedToast: 'Kunci baru aktif.',
      activateBody: 'Kunci baru dapat membuka brankas ini hanya setelah langkah ini.',
      activateWait: 'Memeriksa isi brankas…',
      dropTitle: 'Abaikan kunci yang belum diperiksa?',
      dropBody:
        'Kunci ini belum diperiksa di ponsel ini: {{names}}. Uang yang tersisa di brankas tidak akan lagi terbuka dengannya.',
      dropCheckFirst: 'Periksa kunci dulu',
      blockedBody: 'Kunci baru memerlukan dua kunci yang sudah diperiksa. Tarik semuanya, atau tambah kunci baru.',
      depositBody: 'Periksa kunci ini sebelum memindahkan uang masuk: {{names}}.',
      continueWithout: 'Lanjutkan tanpa itu',
      checkAnother: 'Periksa kunci lain',
      addKey: 'Tambah kunci',
      withdrawAll: 'Tarik semuanya',
      removeBalanceUnknown: 'Saldo brankas belum diketahui. Coba lagi sebentar lagi.',
      removeNeedsChecked:
        'Menghapus kunci ini akan menyisakan kurang dari dua kunci yang diperiksa di ponsel ini. Periksa kunci lain dulu, lalu hapus yang ini.'
    },
    reset: {
      affirm: 'Dana apa pun di brankas yang memakai kunci ini hilang selamanya jika Anda menyetel ulangnya.',
      checking: 'Memeriksa blockchain untuk brankas yang dibuka kunci ini…',
      fundsTitle: 'Kunci ini membuka sebuah brankas',
      fundsBody_other:
        'Kunci ini dapat membuka {{count}} setoran ({{amount}}). Pulihkan brankas, jangan setel ulang kunci.',
      restore: 'Pulihkan brankas ini',
      unknownTitle: 'Tidak dapat memeriksa blockchain',
      unknownBody:
        'Kunci tidak diubah. Coba lagi. Jika Anda menyetel ulang tanpa memeriksa, brankas apa pun yang dibukanya hilang selamanya.',
      resetAnyway: 'Tetap setel ulang'
    },
    keys: {
      info: '*YubiKey* yang membuka brankas Anda. Simpan setidaknya *dua*, agar kehilangan satu tidak pernah mengunci Anda. Frasa pemulihan Anda mengembalikan brankas ke ponsel baru, tetapi hanya kunci-kunci ini yang membukanya.',
      addKey: 'Tambah kunci',
      tapToForget: 'Ketuk untuk melupakannya',
      tapToRelock: 'Ketuk untuk mengunci ulang',
      rowAdded: '{{status}} · ditambahkan {{date}}',
      rowTap: '{{status}} · ketuk untuk pilihan',
      exportData: 'Ekspor data dompet',
      disableTitle: 'Nonaktifkan brankas',
      disableSub: 'Setelah kosong. Melupakan kunci ini di ponsel ini.',
      renameTitle: 'Ganti nama kunci',
      keyName: 'Nama kunci',
      proveTitle: 'Buktikan kunci ini',
      recovery: 'Pemulihan',
      relockTitle: 'Kunci ulang brankas Anda',
      activateTitle: 'Aktifkan kunci baru',
      activateNow: 'Aktifkan sekarang',
      relockNow: 'Kunci ulang sekarang'
    },
    move: {
      title: 'Pindahkan uang',
      intoVault: 'Ke brankas',
      outOfVault: 'Keluar dari brankas',
      spending: 'SALDO HARIAN',
      vault: 'BRANKAS',
      amountLabel: 'Jumlah dalam BSV',
      spendingBalance: 'Saldo harian: {{amount}}',
      vaultBalance: 'Di brankas Anda: {{amount}}',
      all: 'Semua',
      limits: 'Minimal {{min}} BSV. Biaya jaringan sekitar {{fee}} BSV.',
      keyToTap: 'KUNCI YANG AKAN ANDA TEMPELKAN',
      keyBeingRemoved: 'Sebuah kunci sedang dihapus. Selesaikan dulu di Kunci dan pemulihan.',
      mainnetOnly: 'Uang masuk ke brankas hanya di mainnet.',
      waiting: 'Menunggu kunci Anda…',
      moveIn: 'Pindahkan {{amount}} BSV ke brankas',
      enterAmount: 'Masukkan jumlah',
      takeAllOut: 'Ambil semuanya',
      takeOut: 'Ambil {{amount}} BSV',
      movedIn: '{{amount}} BSV dipindahkan ke brankas Anda',
      movedOut: '{{amount}} BSV dipindahkan ke saldo harian'
    },
    browser: {
      title: 'Gunakan dompet ini di {{browser}}',
      blurbIos: 'Dua sakelar, sekali saja. Setelah itu halaman apa pun di Safari dapat meminta dompet ini membayar.',
      blurbAndroid:
        'Tidak perlu pengaturan. Halaman di Chrome dapat meminta dompet ini membayar, dan Anda menjawab di sini.',
      safariStep1: 'Ikuti klip ke <ui>Pengaturan › Apl › Safari › Ekstensi</ui>, lalu aktifkan <ui>BSV Wallet</ui>.',
      safariStep2:
        'Buka dan setel <ui>Izinkan Akses</ui> ke <ui>Selalu Izinkan</ui>. Sebelum itu, Safari menyembunyikan dompet dari setiap halaman.',
      chromeFlow:
        'Di situs yang menerima BSV, pilih bayar dengan dompet ini. Chrome menyerahkannya, Anda menyetujui permintaan di sini, lalu langsung kembali.',
      chromeNotify:
        'Pertama kali, Android akan bertanya apakah dompet ini boleh mengirim notifikasi. Begitulah dompet memberi tahu Anda bahwa ada halaman yang menunggu saat Anda di Chrome. Jika ditolak, permintaan hanya menunggu sampai Anda membuka dompet lagi.',
      chromeVersion:
        'Perlu Chrome 142 atau lebih baru. Android tidak dapat memastikan situs mana yang benar-benar Anda buka, jadi setiap permintaan tampil sebagai belum terverifikasi, seperti di klip. Baca sebelum menyetujui.',
      assure: 'Halaman hanya dapat meminta. Anda menyetujuinya di sini.'
    },
    requests: {
      callsThemselves: 'Menyebut dirinya “{{name}}”',
      notInContacts: '{{name}} · tidak ada di kontak Anda',
      failed: 'Tidak berhasil. Coba lagi sebentar lagi.',
      youRequested: 'Anda meminta dari {{who}}',
      requestsYou: '{{who}} meminta',
      rowLabel: '{{title}}, {{amount}}, {{subtitle}}',
      rowStatus: {
        pending: 'Menunggu',
        paid: 'Dibayar',
        declined: 'Ditolak',
        cancelled: 'Dibatalkan'
      },
      header: 'Permintaan',
      pill: {
        pending: 'Menunggu pembayaran',
        paid: 'Dibayar',
        declined: 'Ditolak',
        cancelled: 'Dibatalkan'
      },
      state: {
        pendingOut: 'Menunggu mereka membayar',
        pendingIn: 'Menunggu Anda membayar',
        paidOut: 'Dibayar',
        paidIn: 'Anda membayar ini',
        declinedOut: 'Mereka menolaknya',
        declinedIn: 'Anda menolaknya',
        cancelledOut: 'Anda membatalkannya',
        cancelledIn: 'Mereka membatalkannya'
      },
      amountStatus: '{{amount}}, {{status}}',
      claimedPaid: 'Mereka bilang sudah membayar: belum sampai',
      factStatus: 'Status',
      factAsked: 'Diminta',
      factPaid: 'Dibayar',
      factClosed: 'Ditutup',
      factNote: 'Catatan',
      pay: 'Bayar {{amount}}',
      decline: 'Tolak',
      remind: 'Ingatkan {{name}}',
      cancelRequest: 'Batalkan permintaan',
      declinedToast: '{{name}} akan melihat bahwa Anda menolak',
      remindedToast: '{{name}} mendapat pengingat',
      cancelledToast: 'Permintaan dibatalkan',
      sentPayLink: '{{who}} mengirim tautan bayarnya',
      tapToPay: 'Ketuk untuk membayar mereka',
      requestsAmount: '{{who}} meminta {{amount}}',
      tapToPayOrDecline: 'Ketuk untuk membayar atau menolaknya'
    },
    share: {
      titleRequest: 'Kirim permintaan',
      titleLink: 'Kirim tautan Anda',
      description: 'Mereka akan menerimanya di BSV Wallet mereka.',
      onePaymentOf: 'Satu pembayaran sebesar',
      anyAmount: 'Bayar saya berapa pun',
      searchPlaceholder: 'Nama atau @handle',
      searchLabel: 'Cari kontak',
      noMatch: 'Tidak ada yang cocok dengan “{{query}}”.',
      noContacts: 'Belum ada kontak. Tambahkan seseorang lewat @handle-nya di Kontak.',
      them: 'mereka',
      pickPeople: 'Pilih orang',
      sendToOne: 'Kirim ke {{name}}',
      sendToMany: 'Kirim ke {{count}} orang',
      sentRequest: 'Permintaan terkirim ke {{who}}',
      sentLink: 'Tautan terkirim ke {{who}}',
      andOthers_other: '{{first}} dan {{count}} lainnya',
      missed: '{{missed}} tidak berhasil. Coba lagi.',
      findInActivity: 'Anda akan menemukannya di aktivitas sampai dibayar.'
    }
  },
  home: {
    cards: {
      tour: {
        title: 'Ikuti tur',
        body: 'Sekilas tentang fungsi semua yang ada di layar ini. Hanya dua puluh detik.',
        cta: 'Kenalkan saya'
      },
      seed: {
        title: 'Simpan seed Anda',
        body: 'Jika ponsel Anda hilang, cadangan adalah satu-satunya cara mendapatkan uang Anda kembali. Hanya butuh semenit.',
        cta: 'Cadangkan sekarang'
      },
      sync: {
        title: 'Simpan riwayat Anda, di mana saja',
        body: 'BSV Wallet Sync menyimpan salinan terenkripsi semua dompet dan pembayaran Anda. Sync sedang mati, jadi pembayaran baru tidak tersimpan. Aktifkan kembali untuk menjaga riwayat Anda tetap aman.',
        cta: 'Aktifkan Sync'
      },
      browser: {
        title: 'Gunakan dompet ini di {{browser}}',
        bodyIos:
          'Aktifkan ekstensi Safari agar halaman dapat meminta dompet ini membayar. Tetap meminta persetujuan Anda dulu, setiap kali.',
        bodyAndroid:
          'Halaman di Chrome dapat meminta dompet ini membayar. Tidak ada yang perlu diaktifkan, dan tetap meminta persetujuan Anda dulu, setiap kali.',
        ctaIos: 'Tunjukkan caranya',
        ctaAndroid: 'Cara kerjanya'
      }
    },
    smallCards: {
      spoken: '{{title}}. {{body}}. {{action}}',
      hide: 'Sembunyikan {{title}}',
      tour: {
        title: 'Ikuti tur',
        body: 'Fungsi semua yang ada di sini',
        action: 'Mulai'
      },
      seed: {
        title: 'Simpan seed Anda',
        body: 'Satu-satunya jalan masuk kembali',
        action: 'Cadangkan'
      },
      sync: {
        title: 'Aktifkan Sync',
        body: 'Riwayat Anda di ponsel mana pun',
        action: 'Aktifkan'
      },
      browser: {
        title: 'Gunakan di {{browser}}',
        bodyIos: 'Aktifkan ekstensi',
        bodyAndroid: 'Bayar di web',
        actionIos: 'Atur',
        actionAndroid: 'Lihat caranya'
      }
    },
    stack: {
      showCard: 'Tampilkan kartu {{n}} dari {{total}}',
      previous: 'Kartu sebelumnya',
      next: 'Kartu berikutnya',
      position: 'Kartu {{n}} dari {{total}}'
    },
    backupNudge: {
      title: 'Cadangkan kunci Anda',
      body: 'Sekarang ada uang di dompet Anda. Tuliskan frasa pemulihan Anda, agar Anda dapat mengembalikannya jika ponsel ini hilang.',
      cta: 'Cadangkan sekarang'
    },
    checklist: {
      title: 'Mulai atur',
      progress: '{{done}} dari {{total}}',
      hide: 'Sembunyikan daftar periksa',
      again: 'Lagi'
    },
    keyLost: {
      title: 'Ponsel Anda menghapus kunci dompet',
      body: 'Face ID atau sidik jari Anda berubah, jadi ponsel ini membuang kunci yang melindungi dompet Anda. Uang Anda aman. Untuk membuka dompet lagi, pulihkan dengan frasa pemulihan atau dua keping kunci Anda. Tabungan brankas juga memerlukan salah satu YubiKey Anda.',
      button: 'Pulihkan dompet saya',
      confirmTitle: 'Pulihkan dompet ini?',
      confirmBody:
        'Ini menghapus dompet dari ponsel ini. Selanjutnya Anda memerlukan frasa pemulihan atau dua keping kunci Anda. Tanpa itu, dompet tidak dapat dikembalikan.',
      confirmGo: 'Hapus dan pulihkan',
      failed: 'Dompet tidak dapat dihapus dari ponsel ini. Coba lagi.'
    },
    coinRow: {
      loading: 'Memuat',
      loadingLabel: '{{name}}, memuat',
      hiddenLabel: '{{name}}, saldo disembunyikan',
      label: '{{name}}, {{own}}',
      labelWorth: '{{name}}, {{own}}, {{worth}}'
    },
    balance: {
      label: 'TOTAL SALDO',
      spokenHidden: 'Total saldo, disembunyikan',
      spoken: 'Total saldo, {{amount}}',
      hint: 'Menampilkannya dalam {{unit}}',
      show: 'Tampilkan saldo',
      hide: 'Sembunyikan saldo',
      usDollars: 'Dolar AS'
    },
    topBar: {
      wallets: 'Dompet Anda',
      scan: 'Pindai untuk masuk',
      searchLabel: 'Cari kontak, transaksi, dan lainnya',
      search: 'Cari apa saja',
      help: 'Bantuan & dukungan'
    },
    wallets: {
      subscriptionNotMade: 'Dompet baru tidak dapat dibuat, jadi langganan Anda tidak dikonfirmasi. Coba lagi.',
      numbered: 'Dompet {{n}}',
      switched: 'Beralih ke {{name}}',
      open: '{{name}}, buka',
      tapToOpen: 'Ketuk untuk membuka',
      edit: 'Ubah {{name}}',
      import: 'Impor dompet',
      create: 'Buat dompet baru',
      ready: 'Dompet baru Anda siap. @{{handle}} sedang diklaim.',
      notMade: 'Dompet baru tidak dapat dibuat. Coba lagi.'
    },
    handles: {
      notGranted: '@{{handle}} tidak diberikan, jadi langganan Anda tidak dikonfirmasi. {{why}}',
      notGrantedRetry: '@{{handle}} tidak diberikan, jadi langganan Anda tidak dikonfirmasi. Coba lagi.',
      lapseCard: {
        noHandle: {
          title: 'Langganan Anda tidak membayar handle apa pun',
          bodyOld:
            '@{{old}} dilepas, dan {{store}} sejak itu menerima pembayaran untuknya. Anda dapat mengklaimnya lagi selama masih ditahan.',
          bodyNone:
            'Langganan {{store}} Anda sudah dibayar, tetapi dompet ini tidak memiliki handle untuknya. Buka di {{store}} untuk mengakhiri atau mengubahnya.',
          claimAgain: 'Klaim @{{old}} lagi',
          manage: 'Kelola langganan'
        },
        problem: {
          title: '@{{handle}} memerlukan pembayaran',
          bodyDateFallback:
            'Perbarui detail pembayaran Anda di {{store}} paling lambat {{date}} untuk mempertahankannya. Setelah itu handle dilepas dan dompet ini menjadi @{{fallback}}.',
          bodyDate:
            'Perbarui detail pembayaran Anda di {{store}} paling lambat {{date}} untuk mempertahankannya. Setelah itu handle dilepas dan dompet ini menjadi handle gratis.',
          bodyFallback:
            'Perbarui detail pembayaran Anda di {{store}} untuk mempertahankannya. Setelah itu handle dilepas dan dompet ini menjadi @{{fallback}}.',
          body: 'Perbarui detail pembayaran Anda di {{store}} untuk mempertahankannya. Setelah itu handle dilepas dan dompet ini menjadi handle gratis.',
          action: 'Perbarui pembayaran'
        },
        ending: {
          titleDate: '@{{handle}} berakhir pada {{date}}',
          titleSoon: '@{{handle}} segera berakhir',
          bodyFallback:
            'Handle ini milik Anda sampai saat itu. Perpanjang di {{store}} untuk mempertahankannya; setelah itu dompet ini menjadi @{{fallback}}.',
          body: 'Handle ini milik Anda sampai saat itu. Perpanjang di {{store}} untuk mempertahankannya; setelah itu dompet ini menjadi handle gratis.',
          action: 'Perpanjang langganan'
        }
      },
      released: {
        title: '@{{handle}} dilepas',
        bodyNowUntil:
          'Langganannya berakhir. Dompet ini sekarang @{{now}}. Sampai {{until}} hanya Anda yang dapat membeli kembali @{{handle}}.',
        bodyNow:
          'Langganannya berakhir. Dompet ini sekarang @{{now}}. Untuk sementara hanya Anda yang dapat membeli kembali @{{handle}}.',
        bodyUntil: 'Langganannya berakhir. Sampai {{until}} hanya Anda yang dapat membeli kembali @{{handle}}.',
        body: 'Langganannya berakhir. Untuk sementara hanya Anda yang dapat membeli kembali @{{handle}}.',
        buyBack: 'Beli kembali @{{handle}}',
        gotIt: 'Mengerti'
      },
      lapse: {
        soon: 'segera',
        renew: '{{handle}} milik Anda sampai {{date}}. Perpanjang di {{store}} untuk mempertahankannya.',
        payment:
          '{{handle}} memerlukan pembayaran. Perbarui detail pembayaran Anda di {{store}} paling lambat {{date}} untuk mempertahankannya.',
        reminder: '{{handle}} dilepas pada {{date}}.',
        releasedFallback:
          '{{handle}} dilepas. Dompet ini sekarang @{{fallback}}. Anda dapat membeli kembali {{handle}} sampai {{date}}.',
        released: '{{handle}} dilepas. Anda dapat membeli kembali {{handle}} sampai {{date}}.'
      },
      pill: {
        free: 'Gratis',
        paidRenews: 'Berbayar, diperpanjang {{date}}',
        paid: 'Dibayar',
        endsOn: 'Berakhir {{date}}',
        ending: 'Berakhir',
        problem: 'Masalah pembayaran'
      },
      deal: {
        monthsFree: 'Gratis {{months}} bulan',
        save: 'Hemat {{percent}}%'
      },
      rules: {
        typeHandle: 'Ketik handle',
        atMost: 'Maksimal {{max}} karakter',
        characters: 'Hanya huruf, angka, . _ dan -',
        edges: 'Mulai dan akhiri dengan huruf atau angka',
        needsLetter: 'Perlu setidaknya satu huruf',
        notAllowed: 'Handle itu tidak diizinkan',
        reserved: 'Handle itu dicadangkan',
        looksFree: 'Itu tampak seperti handle gratis. Acak ulang untuk mendapatkannya, atau pilih nama lain.'
      },
      field: {
        label: 'HANDLE',
        input: 'Handle',
        taken: 'Sudah dipakai',
        tooSimilar: 'Terlalu mirip dengan handle yang sudah ada',
        cooldown: 'Baru dilepas; coba lagi nanti',
        notAvailable: 'Tidak tersedia',
        suggest: 'Coba @{{suggestion}}',
        current: 'Itu handle Anda sekarang',
        checking: 'Memeriksa…',
        freeOrOwn: 'Handle gratis · atau ketik sendiri',
        freeOrOwnNoRerolls: 'Handle gratis · atau ketik sendiri · tidak ada acak ulang lagi',
        noRerolls: 'Tidak ada acak ulang lagi',
        tapDice: 'Ketuk dadu untuk yang lain',
        paid: '<b>Handle berbayar</b> · bulanan atau tahunan lewat {{store}}, gratis 2 bulan jika tahunan',
        rerollFree: 'Handle gratis baru (sisa {{left}})',
        reroll: 'Handle baru (sisa {{left}})'
      },
      sheet: {
        changeTo: 'Ganti ke @{{handle}}?',
        change: 'Ganti handle',
        get: 'Dapatkan handle',
        nowChange: 'Kini Anda @{{was}}. Orang membayar Anda lewat handle Anda.',
        nowPaid: 'Dengan itulah orang membayar Anda. Yang gratis, atau milik Anda sendiri.',
        now: 'Dengan itulah orang membayar Anda.',
        letGo:
          '<b>@{{was}}</b> tidak lagi milik Anda, dan pembayaran ke sana tidak akan sampai kepada Anda. Selama {{days}} hari tidak ada orang lain yang bisa mengambilnya, jadi Anda bisa kembali; setelah itu siapa pun bisa.',
        renewing:
          'Langganan {{store}}-nya terus diperpanjang sampai Anda membatalkannya di <link>Kelola langganan</link>.',
        continueSubscribe: 'Lanjutkan untuk berlangganan',
        changeButton: 'Ganti ke @{{handle}}',
        getButton: 'Dapatkan @{{handle}}',
        claiming: 'Mengklaim…',
        changeInstead: 'Ganti ke @{{handle}} saja',
        getInstead: 'Dapatkan @{{handle}} saja',
        nowYours: 'Anda sekarang @{{name}}',
        yours: '@{{name}} milik Anda',
        beingClaimed: '@{{name}} sedang diklaim',
        letGoToast: 'Handle dompet ini dilepas. Pilih yang baru.'
      },
      claimAgain: {
        checking: 'Memeriksa langganan Anda di {{store}}',
        yoursAgain: '@{{handle}} milik Anda lagi',
        storeUnreachable: '{{store}} tidak dapat dijangkau. Coba lagi.',
        notClaimed: '@{{handle}} tidak dapat diklaim'
      },
      claim: {
        keptNamed: '@{{lost}} lebih dulu diambil orang lain, jadi Anda tetap @{{current}}.',
        keptUnnamed: 'Handle baru lebih dulu diambil orang lain, jadi Anda tetap @{{current}}.',
        pending: 'Registri belum menjawab. Akan dicoba lagi saat Anda membuka aplikasi.',
        notRestored:
          '@{{lost}} tidak dipulihkan. Handle itu dilepas untuk perubahan, dan registri tidak mau menerimanya kembali, jadi dompet ini sekarang tanpa handle. Tidak ada yang Anda bayar hilang: coba lagi.',
        unavailable: 'Handle belum tersedia di build ini.',
        clockAhead: 'Jam ponsel ini lebih maju. Periksa tanggal dan waktu, lalu coba lagi.',
        sameHandle: 'Itu sudah handle Anda.',
        invalidHandle: 'Handle itu tidak diizinkan.',
        failed: 'Handle tidak dapat diklaim. Periksa koneksi Anda dan coba lagi.',
        idle: 'Tidak ada yang terkirim. Coba lagi.'
      },
      refused: {
        taken: 'Orang lain memiliki handle itu.',
        tooSimilar: 'Terlalu mirip dengan handle yang sudah dimiliki orang lain.',
        cooldown: 'Handle itu baru saja dilepas, dan ditahan selama {{days}} hari.',
        reserved: 'Handle itu dicadangkan.',
        keyHasHandle: 'Dompet ini sudah memiliki handle.',
        purchaseRequired: 'Handle itu memerlukan langganan.',
        purchaseInactive: 'Langganan itu tidak aktif: sudah berakhir, ditangguhkan, atau masih dikonfirmasi.',
        purchaseInvalid: 'Toko aplikasi tidak dapat mengonfirmasi langganan itu.',
        tierMismatch: 'Langganan itu untuk handle dengan panjang berbeda.',
        purchaseUsed: 'Langganan itu sudah membayar handle lain.',
        fallbackUnavailable: 'Handle gratis sebagai cadangan tidak dapat disisihkan. Coba lagi.',
        storeUnavailable: 'Toko aplikasi tidak dapat dijangkau untuk mengonfirmasi langganan. Coba lagi sebentar lagi.',
        said: 'Registri menolak: {{description}}',
        other: 'Registri menolak handle itu.'
      }
    },
    ui: {
      offline: {
        title: 'Tidak ada koneksi',
        note: 'Pembayaran yang Anda buat sekarang akan dikirim saat Anda kembali daring'
      },
      undo: 'Urungkan',
      about: 'Tentang {{about}}',
      calendar: {
        from: 'Dari',
        to: 'Kepada',
        pickDay: 'Pilih hari',
        thenLast: 'Lalu yang terakhir',
        previousMonth: 'Bulan sebelumnya',
        nextMonth: 'Bulan depan',
        weekdays: {
          mon: 'S',
          tue: 'S',
          wed: 'R',
          thu: 'S',
          fri: 'J',
          sat: 'M',
          sun: 'M'
        }
      }
    }
  },
  activity: {
    getPaid: 'Terima bayaran',
    contactsList: {
      title: 'Kontak',
      info: 'Orang-orang Anda, di satu tempat. Ketuk seseorang untuk membayarnya atau melihat riwayat Anda bersama. *Beri bintang* favorit Anda agar tetap dekat.',
      add: 'Tambah kontak',
      select: 'Pilih kontak',
      searchPlaceholder: 'Cari kontak atau @handle',
      search: 'Cari kontak',
      tabFavourites: 'Favorit',
      tabAll: 'Semua kontak',
      deleted: '{{name}} dihapus',
      deletedMany: '{{count}} kontak dihapus',
      starredBatch_other: '{{count}} kontak ditambahkan ke favorit',
      unstarredBatch_other: '{{count}} kontak dihapus dari favorit',
      tapToSelect: 'Ketuk kontak untuk memilihnya',
      selected: '{{count}} dipilih',
      selectNone: 'Batal pilih',
      selectAll: 'Pilih semua',
      unstar: 'Hapus bintang',
      favourite: 'Favorit',
      deleteCount: 'Hapus {{count}}?',
      identityKey: 'Pengenal · {{key}}',
      addedToFavourites: '{{name}} ditambahkan ke favorit',
      removedFromFavourites: '{{name}} dihapus dari favorit',
      keep: 'Pertahankan kontak',
      pay: 'Bayar {{name}}',
      rename: 'Ganti nama {{name}}',
      addToFavourites: 'Tambahkan {{name}} ke favorit',
      removeFromFavourites: 'Hapus {{name}} dari favorit',
      deleteNamed: 'Hapus {{name}}',
      renamed: 'Nama kontak diganti',
      renamedNow: 'Sekarang ditampilkan sebagai {{name}}.',
      nameReset: 'Nama diatur ulang ke {{name}}',
      renameTitle: 'Ganti nama kontak',
      renameHint: 'Hanya Anda yang melihat nama ini.',
      nameLabel: 'Nama',
      reset: 'Atur ulang ke {{name}}'
    },
    contactPage: {
      title: 'Kontak',
      newKey: '{{handle}} memiliki kunci baru',
      newKeyBodyOwner:
        '{{name}} kini dikenal sebagai {{owner}}. Konfirmasi perubahan dengan {{first}} sebelum membayar. Kirim akan menanyakan apa yang harus dilakukan.',
      newKeyBody:
        'Konfirmasikan perubahan dengan {{first}} sebelum membayar. Kirim akan menanyakan apa yang harus dilakukan.',
      send: 'Kirim',
      request: 'Permintaan',
      youSent: 'Anda mengirim',
      youReceived: 'Anda menerima',
      shareRequest: 'Tolong bayar saya {{amount}} BSV dengan BSV Wallet: {{link}}',
      requestFailed: 'Permintaan tidak dapat dikirim. Coba lagi sebentar lagi.',
      sentTitle: 'Permintaan terkirim',
      sentBody: '{{name}} baru saja mendapat notifikasi. Permintaan akan ada di aktivitas Anda sampai dibayar.',
      requestFrom: 'Permintaan dari {{name}}',
      getsItInWallet: '{{name}} menerimanya di BSV Wallet-nya.',
      getsALink: 'Mereka akan menerima tautan untuk membayar Anda sejumlah ini.',
      amountLabel: 'Jumlah permintaan dalam BSV',
      notePlaceholder: 'Untuk apa? (opsional)',
      noteLabel: 'Catatan',
      sending: 'Mengirim…',
      requestAmount: 'Minta {{amount}} BSV',
      enterAmount: 'Masukkan jumlah'
    },
    addPage: {
      title: 'Tambah kontak',
      submit: 'Tambah kontak',
      addHandle: 'Tambah {{handle}}',
      noHandle: 'Tidak ada yang memiliki handle itu.',
      noHandles: 'Handle belum tersedia di build ini.',
      directoryDown: 'Direktori handle tidak dapat dijangkau. Periksa koneksi Anda.',
      keyNotAccepted: 'Kunci baru tidak dapat diterima. Coba lagi sebentar lagi.',
      added: '{{name}} ditambahkan ke kontak',
      addFailed: 'Tidak dapat ditambahkan. Coba lagi sebentar lagi.',
      namePlaceholder: 'Nama',
      labelPlaceholder: 'Label (opsional)',
      newKeyNotice: 'Handle ini memiliki kunci baru. Konfirmasikan dengan orangnya sebelum menambahkan.',
      adding: 'Menambahkan…',
      addWithNewKey: 'Tambahkan dengan kunci baru',
      handlePlaceholder: '@handle',
      searchLabel: 'Cari handle',
      inContacts: '{{handle}} · ada di kontak Anda'
    },
    contactsEmpty: {
      addFailed: 'Kontak itu tidak dapat ditambahkan',
      starFailed: 'Kontak itu tidak dapat diberi bintang',
      noMatch: 'Tidak ada kontak yang cocok dengan “{{query}}”',
      noFavourites: 'Belum ada favorit. Beri bintang pada kontak untuk menyematkannya di sini.',
      noneWithLast: 'Belum ada kontak. Tambahkan yang terakhir membayar Anda, atau cari seseorang lewat @handle.',
      none: 'Belum ada kontak. Tambahkan seseorang lewat @handle-nya.',
      star: 'Beri bintang {{name}}',
      starRecent: 'Beri bintang {{name}}, yang baru membayar Anda',
      seeAll: 'Lihat semua kontak',
      addLast: 'Tambah {{name}}, pengirim pembayaran terakhir Anda',
      addAContact: 'Tambah kontak'
    },
    keyChanged: {
      title: '{{name}} memiliki kunci baru',
      goesBy: '{{name}} kini dikenal sebagai {{owner}}',
      bodySaved:
        '{{handle}} kini milik kunci yang berbeda dari yang Anda simpan. Bisa jadi dompet baru, atau orang lain yang mengambil handle itu. Konfirmasikan perubahan dengan {{name}} sebelum membayar.',
      bodySeen:
        '{{handle}} kini milik kunci yang berbeda dari yang terakhir terlihat ponsel ini. Bisa jadi dompet baru, atau orang lain yang mengambil handle itu. Konfirmasikan perubahan dengan {{name}} sebelum membayar.',
      cancel: 'Batalkan pembayaran',
      payOwner: 'Bayar {{name}} di {{owner}}',
      useAndUpdate: 'Gunakan kunci baru dan perbarui kontak',
      use: 'Gunakan kunci baru'
    },
    coin: {
      switchLabel: '{{name}}. Ganti mata uang',
      balanceHidden: '{{name}}, saldo disembunyikan',
      balance: '{{name}}, {{amount}}',
      dockedSwitch: '{{name}}, {{amount}}. Ganti mata uang',
      switchTitle: 'Ganti mata uang',
      about: 'Tentang {{ticker}}',
      issuedBy: 'Diterbitkan oleh',
      ticker: 'Simbol',
      idCopied: 'ID aset disalin',
      copyId: 'Salin ID aset',
      assetId: 'ID aset',
      seeOnChain: 'Lihat di WhatsOnChain',
      pausedBy: '{{ticker}} diterbitkan dan dapat dijeda oleh {{issuer}}. BSV Anda tidak pernah terpengaruh.',
      pausedByIssuer: '{{ticker}} diterbitkan dan dapat dijeda oleh penerbitnya. BSV Anda tidak pernah terpengaruh.',
      emptyTitle: 'Belum ada aktivitas {{ticker}}',
      emptyBody: 'Terima pembayaran dalam {{coin}}. Setiap perpindahan muncul di sini.'
    },
    list: {
      title: 'Aktivitas',
      info: 'Setiap pembayaran masuk dan keluar, dalam satu linimasa yang rapi. *Cari* apa saja yang samar Anda ingat: nama, catatan, bahkan “kopi”. Ketuk pembayaran mana pun untuk melihat selengkapnya.',
      menu: 'Pengaturan aktivitas',
      searchPlaceholder: 'Cari pembayaran, orang, pengaturan',
      search: 'Cari pembayaran',
      filters: 'Filter',
      filtersOn: 'Filter, {{count}} aktif',
      all: 'Semua',
      received: 'Diterima',
      sent: 'Terkirim',
      pending: 'Menunggu',
      requested: 'Diminta',
      openRequests: 'Permintaan terbuka',
      noMatch: 'Tidak ada pembayaran yang cocok dengan “{{query}}”.',
      theseFilters: 'filter ini',
      errorTitle: 'Aktivitas Anda tidak dapat dibaca',
      errorBody: 'Periksa koneksi Anda dan coba lagi sebentar lagi.',
      noneTitle: 'Belum ada aktivitas',
      noneBody: 'Pembayaran akan muncul di sini, yang terbaru di atas.',
      searchTitle: 'Tidak ada hasil untuk “{{query}}”',
      searchBody: 'Coba nama, catatan, jumlah, atau sebagian alamat.',
      filterTitle: 'Belum ada di {{filter}}',
      filterBody: 'Coba filter lain, atau lihat semuanya.',
      clearSearch: 'Hapus pencarian',
      showAll: 'Tampilkan semua',
      loading: 'Memuat aktivitas'
    },
    payment: {
      gone: 'Pembayaran ini tidak ada lagi di aktivitas Anda.',
      more: 'Lainnya',
      menuTitle: 'Pembayaran',
      txid: 'ID transaksi',
      txidCopied: 'ID transaksi disalin',
      copyTxid: 'Salin ID transaksi',
      viewExplorer: 'Lihat di WhatsOnChain',
      viewExplorerLabel: 'Lihat transaksi ini di WhatsOnChain',
      share: 'Bagikan pembayaran ini',
      makingPicture: 'Membuat gambar…',
      downloadReceipt: 'Unduh tanda terima (PDF)',
      receiptFailed: 'Tanda terima tidak dapat dibuat. Coba lagi.',
      checkStatus: 'Periksa status pembayaran',
      checking: 'Memeriksa…',
      confirmed: 'Terkonfirmasi di jaringan.',
      networkPending: 'Jaringan sudah menerimanya, belum terkonfirmasi.',
      networkMissing: 'Jaringan tidak memiliki pembayaran ini. Kirim ulang ke mereka, atau batalkan.',
      checkFailed: 'Statusnya tidak dapat diperiksa. Coba lagi saat Anda daring.',
      showCodeAgain: 'Tampilkan kode pembayaran lagi',
      codeTitle: 'Tampilkan kode pembayaran',
      codeHint:
        'Mereka memindainya pada permintaan yang mereka tunjukkan kepada Anda, jika masih terbuka di ponsel mereka.',
      codeClosed:
        'Jika mereka sudah menutup permintaan itu, kode tidak dapat dibaca lagi. Kirim ulang saja ke mereka: kode dikirim ke dompet mereka lewat internet.',
      sendAgain: 'Kirim ulang ke mereka',
      sending: 'Mengirim…',
      sentAgain: 'Sudah dikirim ulang ke mereka',
      sentAgainNote: 'Jika mereka sudah memilikinya, tidak ada yang berubah.',
      sendAgainFailed: 'Tidak dapat dikirim ulang. Coba lagi sebentar lagi.',
      removeFromContacts: 'Hapus dari kontak',
      removedFromContacts: '{{name}} dihapus dari kontak',
      addToContacts: 'Tambahkan ke kontak',
      labelHint: 'Tambahkan label jika mau, agar Anda mengenali mereka lain kali.',
      labelPlaceholder: 'Label (opsional)',
      identifier: 'Pengenal · {{key}}',
      cancelPayment: 'Batalkan pembayaran',
      cancelling: 'Membatalkan…',
      keepIt: 'Pertahankan',
      working: 'Memproses…',
      retrySending: 'Coba kirim lagi',
      cancelUncheckedTitle: 'Batalkan tanpa memeriksa?',
      cancelUncheckedBody:
        'Anda sedang luring, sehingga tidak dapat diperiksa apakah pihak lain sudah mengirim pembayaran ini. Jika sudah, pembatalan tidak akan menghentikannya.',
      cancelled: 'Pembayaran dibatalkan. Uangnya kembali ke dompet Anda.',
      alreadySent: 'Pembayaran sudah terkirim, jadi tidak dapat dibatalkan.',
      notFound: 'Pembayaran ini tidak ditemukan untuk dibatalkan.',
      keptOffline: 'Dipertahankan. Coba lagi saat Anda daring.',
      cancelFailed: 'Pembayaran tidak dapat dibatalkan. Coba lagi sebentar lagi.',
      cancelThisTitle: 'Batalkan pembayaran ini?',
      cancelThisBody:
        'Dompet memeriksa jaringan terlebih dahulu. Jika pembayaran sudah berhasil, pembayaran tidak dapat dibatalkan.',
      category: 'Kategori',
      received: 'Pembayaran diterima',
      sent: 'Pembayaran terkirim',
      receivedSeeAll: 'Pembayaran diterima. Lihat semuanya',
      sentSeeAll: 'Pembayaran terkirim. Lihat semuanya',
      from: 'Dari',
      to: 'Kepada',
      fromIdentifier: 'Dari pengenal',
      toIdentifier: 'Ke pengenal',
      fromAddress: 'Dari alamat',
      toAddress: 'Ke alamat',
      senderSays: 'Kata pengirim',
      paidWith: 'Dibayar dengan',
      note: 'Catatan',
      openTheirPage: '{{name}}, buka halamannya',
      addHandleToContacts: 'Tambahkan {{handle}} ke kontak',
      bitcoinOnly: 'Tampilkan bitcoin saja',
      identifierCopied: 'Pengenal disalin',
      addressCopied: 'Alamat disalin',
      addIdentifier: 'Tambahkan pengenal ini ke kontak',
      addAddress: 'Tambahkan alamat ini ke kontak',
      copyIdentifier: 'Salin pengenal',
      copyAddress: 'Salin alamat'
    },
    filters: {
      noMatch: 'Tidak ada pembayaran yang cocok',
      show_other: 'Tampilkan {{count}} pembayaran',
      reset: 'Atur ulang filter',
      when: 'Kapan',
      timeRange: 'Rentang waktu',
      rangeAll: 'Sepanjang waktu',
      rangeToday: 'Hari ini',
      range7d: '7 hari terakhir',
      range30d: '30 hari terakhir',
      rangeYear: 'Tahun ini',
      rangeCustom: 'Rentang kustom',
      currency: 'Mata uang',
      showHeading: 'Tampilkan',
      stateCompleted: 'Selesai',
      stateCompletedHint: 'Pembayaran yang sudah diselesaikan',
      statePending: 'Menunggu',
      statePendingHint: 'Belum diselesaikan',
      stateUnpaid: 'Permintaan belum dibayar',
      stateUnpaidHint: 'Uang yang Anda minta tetapi belum masuk',
      statePaid: 'Permintaan terbayar',
      statePaidHint: 'Permintaan yang sudah dibayar',
      people: 'Orang',
      yourWallets: 'Dompet Anda',
      payments: 'Pembayaran',
      thisWallet: 'dompet ini'
    },
    menu: {
      export: 'Ekspor untuk pembukuan',
      help: 'Bantuan & dukungan'
    },
    card: {
      from: 'dari',
      to: 'ke',
      note: '“{{note}}”',
      failed: 'Gambar tidak dapat dibuat. Coba lagi.'
    },
    receipt: {
      title: 'Tanda terima',
      pageTitle: 'Tanda terima {{number}}',
      address: 'Alamat',
      identityKey: 'Pengenal',
      fromKey: 'Dari pengenal',
      toKey: 'Ke pengenal',
      rateToday: '1 BSV = {{rate}} pada kurs hari ini',
      rateOn: '1 BSV = {{rate}} pada {{date}}',
      date: 'Tanggal',
      reference: 'Referensi',
      network: 'Jaringan',
      networkFee: 'Biaya jaringan',
      status: 'Status',
      receivedFrom: 'Diterima dari',
      paidFrom: 'Dibayar dari',
      receivedInto: 'Diterima ke',
      paidTo: 'Dibayar ke',
      verifyTitle: 'Verifikasi pembayaran ini di blockchain',
      verifyBody: 'Siapa pun dapat memeriksanya pada catatan publik. Tanpa akun.',
      madeOn: 'Dibuat di ponsel ini oleh BSV Wallet pada {{date}}, dari catatan pembayaran dompet ini sendiri.',
      balanceFee:
        'Jumlahnya adalah perubahan saldo dompet ini; biaya jaringan di sampingnya adalah yang dikenakan jaringan untuk membawa pembayaran.',
      balance: 'Jumlahnya adalah perubahan saldo dompet ini.',
      rateMoneyLeads:
        'Angka dalam uang adalah konversi pada kurs yang disebut di atas; jumlah bitcoin di sampingnya adalah angka persis yang dicatat blockchain.',
      rateCoinLeads: 'Angka bitcoin itu persis; angka dalam uang adalah konversi pada kurs yang disebut di atas.',
      proof:
        'Tidak perlu tanda tangan: transaksi yang disebut di atas adalah buktinya, dan siapa pun dapat memeriksanya.'
    },
    days: {
      today: 'Hari ini',
      yesterday: 'Kemarin',
      earlier: 'Sebelumnya',
      when: '{{date}} pukul {{time}}'
    },
    items: {
      saysFrom: 'Tertulis dari {{address}}'
    }
  },
  pay: {
    amount: {
      switchTo: 'Ganti jumlah ke {{unit}}',
      currency: 'Mata uang: {{unit}}'
    },
    send: {
      title: 'Bayar',
      about:
        'Pilih seseorang, ketik jumlah, dan kirim. Uang mendarat dalam *hitungan detik* dan biayanya *kurang dari satu sen*.',
      scanHint: 'Membuka kamera untuk memindai kode mereka',
      searchPlaceholder: 'Nama, @handle, atau alamat',
      whoToPay: 'Siapa yang dibayar',
      pasteLabel: 'Tempel yang Anda salin',
      paste: 'Tempel',
      payThisAddress: 'Bayar alamat ini',
      contacts: 'KONTAK',
      yourPeople: 'ORANG-ORANG ANDA',
      onWallet: 'DI BSV WALLET',
      onNetwork: 'DI JARINGAN',
      checking: 'Memeriksa alamat ini…',
      noOne: 'Tidak ada orang dengan nama atau handle itu.',
      hint: 'Ketik @handle seseorang, atau tempel tautan bayar atau alamatnya.',
      identityKey: 'Pengenal · {{key}}',
      addressDetail: 'Alamat · {{address}}',
      badgeKey: '{{badge}} · {{key}}',
      otherNetwork: 'Alamat {{theirs}}. Dompet ini ada di {{ours}}.',
      badAddress: 'Alamat itu tidak valid. Periksa dan coba lagi.',
      badLink: 'Itu bukan tautan yang dapat dibayar BSV Wallet.',
      keyUnverified: 'Kunci tersimpan orang ini tidak dapat diperiksa. Coba lagi.',
      notSaved: 'Tidak dapat disimpan. Coba lagi.',
      payName: 'Bayar {{name}}',
      amountIn: 'Jumlah dalam {{unit}}',
      payAmount: 'Bayar {{amount}}',
      available: 'Tersedia: {{available}}',
      sendAllLabel: 'Tersedia: {{available}}. Kirim semuanya',
      chooseCurrency: 'Pilih mata uang',
      wrongCoin: 'Bukan koin yang mereka minta',
      tokenNotHeld:
        'Permintaan ini untuk token yang tidak dimiliki dompet ini. Anda masih bisa membayar mereka dengan BSV.',
      from: 'Dari: <b>{{name}}</b>',
      fromLabel: 'Dari {{name}}. Ganti dompet',
      enterAmount: 'Masukkan jumlah',
      notEnough: 'Saldo tidak cukup',
      review: 'Tinjau pembayaran',
      payFrom: 'Bayar dari',
      payFromLead: 'Dompet tempat pembayaran ini diambil.',
      payingFrom: 'Membayar dari {{name}}',
      confirmTitle: 'Kirim Pembayaran',
      send: 'Kirim Pembayaran',
      you: 'Anda',
      everything: 'Semuanya',
      aboutLessFee: 'Sekitar {{amount}}, dikurangi biaya jaringan',
      paidFrom: 'Dibayar dari saldo {{ticker}} Anda',
      descriptionPlaceholder: 'Deskripsi:',
      description: 'Deskripsi',
      fee: 'Biaya dompet',
      feeValue: '< 1 sen',
      total: 'Total',
      wholeBalance: 'Seluruh saldo Anda',
      arrives: 'Tiba',
      arrivesLive: 'Langsung, jika mereka di Terima',
      arrivesSeconds: 'Dalam hitungan detik',
      arrivesAccepted: 'Segera setelah dompet mereka menerimanya',
      arrivesNetwork: 'Setelah jaringan menerimanya',
      deliveredTo: 'Dikirim ke',
      differentNetwork: 'Jaringan berbeda',
      mayBeSent: 'Mungkin sudah terkirim',
      notSent: 'Tidak terkirim',
      notSentYet: 'Belum terkirim',
      payment: 'Pembayaran',
      sentTo: 'Terkirim ke {{name}}',
      sentToLine: 'Terkirim ke {{name}}.',
      payAgain: 'Bayar lagi',
      downloadReceipt: 'Unduh tanda terima',
      receiptFailed: 'Tanda terima tidak dapat dibuat. Coba lagi.',
      pendingRow:
        'Pembayaran ke alamat ini mungkin sudah dalam perjalanan. Buka di Aktivitas untuk mencoba lagi atau membatalkan. Jangan bayar lagi.',
      noTokensToAddress: 'Token tidak dapat dikirim ke alamat ini. Kirim BSV saja.',
      earlierPaymentsCheck: 'Pembayaran Anda sebelumnya tidak dapat diperiksa. Tidak ada yang terkirim. Coba lagi.',
      sentToWallet: 'Terkirim ke dompet mereka. Dalam hitungan detik sudah menjadi milik mereka.',
      sentWaitsNamed: 'Terkirim. {{name}} akan menerimanya saat membuka dompetnya lagi.',
      sentWaits: 'Terkirim. Mereka akan menerimanya saat membuka dompetnya lagi.'
    },
    paymail: {
      unreachableAddress: 'Tidak dapat menjangkau alamat ini. Periksa koneksi Anda.',
      unsecured: 'Alamat ini tidak berada di domain yang aman, sehingga dompet tidak dapat membayarnya.',
      noCapabilities: 'Alamat ini tidak dapat menerima dari dompet ini.',
      notSentFallback: 'Tidak terkirim. Coba lagi.',
      maybeSentGeneric: 'Pembayaran ini mungkin sudah terkirim. Buka di Aktivitas untuk memeriksa. Jangan bayar lagi.',
      maybeSentUnclear:
        'Dompet mereka tidak menjawab dengan jelas, jadi mungkin sudah terkirim. Dompet terus mencoba. Buka di Aktivitas untuk mencoba lagi atau membatalkan. Jangan bayar lagi.',
      notSent: {
        sendAllUnsupported: 'Pilih jumlah. Alamat ini tidak dapat menerima “kirim semua”.',
        invalidPaymail: 'Alamat itu tidak valid. Periksa dan coba lagi.',
        unreachable: 'Tidak dapat menjangkau dompet mereka. Tidak ada yang terkirim.',
        refused: 'Dompet mereka menolak pembayaran. Tidak ada yang terkirim.',
        invalidDestination: 'Dompet mereka memberi detail pembayaran yang salah. Tidak ada yang terkirim.',
        mintFailed: 'Pembayaran tidak dapat dilakukan. Tidak ada yang terkirim.',
        invalidAmount: 'Masukkan jumlah yang valid.',
        recipientRefused: 'Dompet mereka menolak pembayaran. Uang Anda sudah terbuka kuncinya.'
      },
      maybeSent: {
        alreadyDelivered:
          'Dompet mereka sudah memiliki pembayaran ini, jadi tidak dapat dibatalkan. Dompet sedang menyelesaikannya.',
        abortFailed:
          'Dompet mereka menolak pembayaran, tetapi uang Anda belum terbuka kuncinya. Dompet terus mencoba. Buka di Aktivitas untuk mencoba lagi atau membatalkan.'
      },
      sentNote: 'Terkirim ke dompet mereka. Sekarang sudah milik mereka.',
      broadcastPendingNote: 'Dompet mereka sudah menerimanya. Dompet masih memberi tahu jaringan.'
    },
    paymailRow: {
      cancelled: 'Pembayaran dibatalkan. Uangnya kembali ke dompet Anda.',
      alreadySent: 'Pembayaran sudah terkirim, jadi tidak dapat dibatalkan.',
      statusUnavailable: 'Tidak dapat memeriksa jaringan, jadi pembayaran dipertahankan. Coba lagi sebentar lagi.',
      abortFailed: 'Pembatalan belum berhasil, jadi pembayaran dipertahankan. Dompet terus mencoba.',
      cancelGeneric: 'Pembayaran tidak dapat dibatalkan. Coba lagi sebentar lagi.',
      retried: 'Sudah dicoba lagi. Status akan diperbarui sebentar lagi.',
      refused:
        'Dompet mereka menolak pembayaran ini, jadi mencoba lagi tidak akan membantu. Batalkan untuk mendapatkan uangnya kembali.',
      rowGone: 'Pembayaran ini sudah berubah. Periksa statusnya di Aktivitas.',
      retryGeneric: 'Pembayaran tidak dapat dicoba lagi. Coba lagi sebentar lagi.'
    },
    scan: {
      title: 'Pindai & bayar',
      hint: 'Arahkan ke kode di layar mereka atau di kasir',
      cantPay: 'Kode itu bukan yang dapat dibayar oleh BSV Wallet.',
      badRequest: 'Permintaan pembayaran merchant tidak valid atau kedaluwarsa.'
    },
    explainer: {
      titlePay: 'Bayar dengan mendekatkan ponsel',
      titleReceive: 'Terima pembayaran dengan mendekatkan ponsel',
      lead: 'Ponsel Anda akan meminta dua jenis akses berikutnya. Berikut kegunaan masing-masing.',
      bluetooth: {
        name: 'Konektivitas Bluetooth',
        why: 'Membawa pembayaran ke ponsel di sebelah Anda.'
      },
      wifi: {
        name: 'Konektivitas Wi-Fi',
        why: 'Membawanya lewat jaringan lokal, bukan internet.'
      },
      notePay: 'Hanya dipakai saat Pindai & bayar terbuka. Tidak ada yang dibayar tanpa konfirmasi Anda.',
      noteReceive: 'Hanya dipakai saat Terdekat terbuka, dan hanya untuk menjangkau ponsel di depan Anda.'
    },
    nearby: {
      title: 'Bayar terdekat',
      amountIn: 'Jumlah dalam {{unit}}',
      sendAllLabel: 'Tersedia: {{available}}. Kirim semuanya',
      paidFromAll: 'Dibayar dari saldo BSV Anda · <u>{{available}} tersedia</u>',
      paidFrom: 'Dibayar dari saldo {{ticker}} Anda · {{available}} tersedia',
      descriptionPlaceholder: 'Deskripsi:',
      description: 'Deskripsi',
      fee: 'Biaya dompet',
      feeValue: '< 1 sen',
      total: 'Total',
      arrives: 'Tiba',
      arrivesValue: 'Dalam hitungan detik, dari ponsel ke ponsel',
      send: 'Kirim Pembayaran',
      sending: 'Mengirim',
      sendingToPhone: 'Mengirim ke ponsel mereka…',
      showCode: 'Tampilkan kode ini',
      letThemScan: 'Biarkan {{name}} memindainya untuk mengambil <b>{{amount}}</b>',
      holdSteady: 'Tahan dengan stabil: kode diputar melalui beberapa bingkai.',
      theyScanned: 'Selesai, sudah dipindai',
      payment: 'Pembayaran',
      toName: 'ke {{name}}',
      toThem: 'ke mereka',
      figureTo: '{{figure}} ke {{name}}',
      trySaving: 'Coba simpan lagi',
      showCodeInstead: 'Tampilkan kode saja',
      checkWallet: 'Periksa dompet Anda',
      received: 'Pembayaran diterima',
      fromName: 'dari {{name}}',
      notCredited: 'Belum ada di dompet Anda. Periksa Aktivitas sebelum menyerahkan apa pun.',
      creditedOffline: 'Ada di dompet Anda. Diterima secara luring, jadi akan dikirim ke jaringan setelah Anda daring.',
      credited: 'Ada di dompet Anda.',
      crediting: 'Menambahkannya ke dompet Anda…'
    },
    flipCard: {
      hint: 'Balik kartunya'
    },
    receive: {
      title: 'Terima',
      nearby: 'Terdekat',
      nearbyHint: 'Ponsel ke ponsel, tidak perlu internet',
      remoteTitle: 'Minta lewat kode atau tautan',
      remote: 'Bagikan kode atau tautan pembayaran',
      remoteHint: 'Siapa pun dapat membayarnya, kapan saja',
      remoteOffline: 'Memerlukan koneksi internet',
      about:
        'Tetapkan jumlah jika perlu, lalu pilih caranya: *terdekat* untuk orang di samping Anda, *tautan* untuk siapa pun di mana pun, atau *alamat BSV* biasa untuk dompet lain.',
      more: 'Lainnya',
      amountOptional: 'Jumlah diminta dalam {{unit}} (opsional)',
      amountIn: 'Jumlah diminta dalam {{unit}}',
      chooseCurrency: 'Pilih mata uang',
      notePlaceholder: 'Tambah catatan (opsional)',
      note: 'Catatan (opsional)',
      atZero: 'Jika 0, mereka yang memilih jumlahnya',
      cantReceive: '{{ticker}} belum dapat diterima di sini. {{why}}',
      details: 'DETAIL ANDA',
      detailName: 'Nama',
      detailHandle: 'Handle',
      notClaimed: 'Belum diklaim',
      detailCurrency: 'Mata uang',
      copyHandle: 'Salin handle Anda, {{handle}}',
      doneAmount: 'Selesai mengubah jumlah',
      changeAmount: '{{summary}}. Ubah jumlah',
      tellAmount: 'Beri tahu mereka jumlahnya: {{amount}}. Alamat tidak dapat membawanya.',
      requesting: 'Meminta {{amount}}',
      anyAmount: 'Jumlah bebas',
      handleCopied: '{{handle}} disalin',
      payLinkCopied: 'Tautan bayar disalin',
      linkCopied: 'Tautan disalin',
      qrCopyHandle: 'Kode QR. Ketuk untuk menyalin {{handle}}',
      qrCopyLink: 'Kode QR. Ketuk untuk menyalin tautan bayar Anda',
      linkOne: 'Tautan untuk satu pembayaran',
      linkAny: 'Tautan untuk membayar Anda berapa pun',
      copyLink: 'Salin tautan bayar Anda',
      copyLinkHint: 'Tekan lama untuk membagikannya',
      sendRequest: 'Kirim permintaan ini ke orang lain',
      sendLink: 'Kirim tautan Anda ke orang lain',
      send: 'Kirim',
      shareOther: 'Bagikan tautan dengan cara lain',
      foot: 'Pembayaran tiba dalam hitungan detik dan biayanya bagi pengirim kurang dari satu sen.',
      menuTitle: 'Terima bayaran',
      sticker: 'Cetak stiker Diterima di sini',
      stickerHint: 'Untuk kasir toko, di printer label'
    },
    avatar: {
      notImage: 'Berkas itu bukan gambar',
      upload: 'Unggah gambar',
      choose: 'Pilih {{name}}',
      background: 'LATAR BELAKANG'
    },
    newWallet: {
      title: 'Dompet baru',
      image: 'GAMBAR',
      creating: 'Membuat…',
      create: 'Buat dompet',
      continueToSubscribe: 'Lanjutkan untuk berlangganan'
    },
    checkout: {
      title: 'Dapatkan @{{handle}}',
      length_other: '{{count}} karakter · milik Anda selama Anda mempertahankannya',
      handleTerms: 'Ketentuan handle',
      shortVersion: 'Versi singkatnya.',
      terms: {
        store: 'Dibayar lewat {{store}}, bulanan atau tahunan. Setahun biayanya sekitar sepuluh bulan.',
        renews:
          'Diperpanjang otomatis sampai Anda membatalkannya, paling lambat 24 jam sebelum periode berakhir, di pengaturan {{account}} Anda. Handle tetap milik Anda sampai periode berbayar berakhir.',
        lapse:
          'Jika pembayaran gagal atau Anda membatalkan, Anda punya 14 hari untuk memperpanjang. Setelah itu @{{handle}} dilepas dan dompet ini menjadi @{{fallback}}.',
        buyBack: 'Selama 14 hari lagi hanya Anda yang dapat membeli kembali @{{handle}}. Setelah itu siapa pun bisa.',
        released: 'Pembayaran ke handle yang dilepas tidak lagi sampai kepada Anda.',
        move: 'Pindahkan handle antar dompet Anda, atau lepaskan, di Pengaturan → Handle.',
        withdrawn:
          'Handle yang menyamar sebagai orang lain atau melanggar hukum dapat ditarik. Pengembalian dana adalah wewenang {{store}}.'
      },
      owned:
        '{{account}} Anda sudah membayar <b>@{{handle}}</b>, jadi tidak ada biaya lagi. Gunakan langganan itu untuk dompet ini.',
      useMine: 'Gunakan langganan @{{handle}} saya',
      useFree: 'Pakai @{{fallback}} gratis',
      allInUse:
        '{{account}} Anda sudah membayar handle sebanyak yang dapat sekaligus, jadi tidak ada yang dikenakan. Batalkan satu di Kelola langganan setelah berakhir, atau mulai dengan handle gratis Anda, <b>@{{fallback}}</b>, dan dapatkan @{{handle}} nanti.',
      notSelling:
        '{{store}} belum menjual handle di sini, jadi tidak ada yang dikenakan. Anda dapat mulai dengan handle gratis, <b>@{{fallback}}</b>, dan dapatkan @{{handle}} nanti.',
      createAs: 'Buat dompet sebagai @{{fallback}}',
      billing: 'Penagihan',
      monthly: 'Bulanan',
      yearly: 'Tahunan',
      priceMonth: '{{price}} per bulan',
      priceYear: '{{price}} per tahun',
      perMonthBilledYearly: '{{price}} per bulan, ditagih tahunan',
      perMo: 'bln',
      perYr: 'thn',
      maybeOwned:
        '{{account}} Anda punya langganan handle yang lebih lama. Jika untuk @{{handle}}, ketuk Pulihkan pembelian alih-alih berlangganan lagi.',
      waiting: 'Menunggu {{store}}…',
      settingUp: 'Menyiapkan @{{handle}}…',
      checking: 'Memeriksa {{store}}…',
      granting: 'Menyiapkan @{{handle}} sekarang. Biarkan ini terbuka, hanya beberapa detik.',
      grantingBought: 'Langganan diterima. Menyiapkan @{{handle}} sekarang. Biarkan ini terbuka, hanya beberapa detik.',
      subscribe: 'Berlangganan',
      subscribeMonth: 'Berlangganan seharga {{price}} per bulan',
      subscribeYear: 'Berlangganan seharga {{price}} per tahun',
      renews:
        'Diperpanjang otomatis sampai Anda membatalkan. Batalkan minimal 24 jam sebelum perpanjangan, di <a>Kelola langganan</a>.',
      renewsMonth:
        'Diperpanjang otomatis: {{price}} setiap bulan, dibebankan ke {{account}} Anda, sampai Anda membatalkan. Batalkan minimal 24 jam sebelum perpanjangan, di <a>Kelola langganan</a>.',
      renewsYear:
        'Diperpanjang otomatis: {{price}} setiap tahun, dibebankan ke {{account}} Anda, sampai Anda membatalkan. Batalkan minimal 24 jam sebelum perpanjangan, di <a>Kelola langganan</a>.',
      termsOfUse: 'Ketentuan Penggunaan',
      privacyPolicy: 'Kebijakan Privasi',
      restore: 'Pulihkan pembelian',
      purchaseFailed: 'Pembelian tidak berhasil. Anda belum ditagih.',
      setupFailed: 'Handle tidak dapat disiapkan. Anda tidak dikenai biaya lagi.',
      storeUnreachable: '{{store}} tidak dapat dijangkau. Coba lagi.',
      noSubscription: 'Tidak ada langganan untuk @{{handle}} di {{store}}'
    },
    firstWallet: {
      isYours: '@{{handle}} milik Anda',
      notClaimed: '@{{handle}} tidak dapat diklaim: {{reason}}',
      stillConfirming: 'masih dikonfirmasi',
      noHandlesYet: 'handle belum tersedia di build ini'
    },
    assets: {
      pegMarket: 'Harga mengikuti pasar',
      pegDollar: '1 {{ticker}} = $1,00',
      pegIssuedBy: 'Diterbitkan oleh {{issuer}}',
      pegIssuedByAnon: 'Diterbitkan oleh penerbitnya'
    },
    backup: {
      showPhrase: 'Tampilkan frasa pemulihan Anda',
      printSlices: 'Cetak keping kunci Anda',
      deleteCopy: 'Hapus salinan sinkron Anda'
    }
  }
} as const
