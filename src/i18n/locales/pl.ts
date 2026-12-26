// pl: the app's own words. Same keys as src/i18n/en.ts, with this
// language's own plural forms. __tests__/i18nCatalog.test.ts checks it.
import { vaultPqc } from './vaultPqc/pl'

export const pl = {
  common: {
    continue: 'Dalej',
    notNow: 'Nie teraz',
    cancel: 'Anuluj',
    done: 'Gotowe',
    close: 'Zamknij',
    save: 'Zapisz',
    back: 'Wstecz',
    next: 'Dalej',
    ok: 'OK',
    tryAgain: 'Spróbuj ponownie',
    copy: 'Kopiuj',
    copied: 'Skopiowano',
    share: 'Udostępnij',
    edit: 'Edytuj',
    remove: 'Usuń',
    delete: 'Usuń',
    retry: 'Ponów',
    learnMore: 'Dowiedz się więcej',
    settings: 'Ustawienia',
    openSettings: 'Otwórz Ustawienia',
    yes: 'Tak',
    no: 'Nie'
  },
  failure: {
    funds: {
      title: 'Za mało {{asset}}',
      shortfall:
        'Potrzebujesz jeszcze {{amount}} {{asset}}, wraz z opłatą sieciową. Nic nie opuściło Twojego portfela.',
      balance: 'Saldo {{asset}} nie pokrywa tej płatności i opłaty. Nic nie opuściło Twojego portfela.'
    },
    networkPermission: {
      title: 'Sieć lokalna jest wyłączona',
      body: 'BSV Wallet potrzebuje jej, by połączyć się z ich telefonem. Nic nie opuściło Twojego portfela.'
    },
    wrongNetwork: {
      title: 'Inna sieć'
    },
    declined: {
      title: 'Nie przyjęli tego'
    },
    unsaved: {
      title: 'Jeszcze nie zapisano',
      body: 'Płatność dotarła na ten telefon, ale nie ma jej w portfelu. Zapisz ją, zanim cokolwiek wydasz.'
    },
    unverified: {
      title: 'Nie mogli tego zweryfikować',
      body: 'Ich telefon potrzebuje internetu, by to sprawdzić. Gdy będą online, zeskanuj ich kod ponownie. Nic nie opuściło Twojego portfela.'
    },
    tooLarge: {
      title: 'Za duże na kod'
    },
    unknown: {
      title: 'Płatność nie powiodła się',
      body: 'Nie udało się. Sprawdź Aktywność, zanim spróbujesz ponownie.'
    }
  },
  resend: {
    noRecord: 'Tej płatności nie można wysłać ponownie: ten portfel nie ma zapisu, jak powstała.',
    noRecipient: 'Tej płatności nie można wysłać ponownie: nie wskazuje, dla kogo była.',
    noTransaction: 'Nie znaleziono transakcji do ponownego wysłania. Spróbuj, gdy będziesz online.',
    noMessageBox: 'Ponowne wysłanie wymaga dokończenia konfiguracji w Ustawienia › Zaawansowane.',
    notReady: 'Twój portfel nie jest jeszcze gotowy. Spróbuj ponownie za chwilę.'
  },
  stuck: {
    what: {
      undelivered: 'Nigdy nie przekazano',
      refused: 'Sieć jej nie przyjęła',
      inFlight: 'Wciąż w drodze do sieci',
      held: 'Wstrzymano do Twojego sprawdzenia'
    },
    fix: {
      resend: 'Wyślij ponownie',
      check: 'Sprawdź'
    },
    title: {
      one: 'Płatność wymaga Ciebie',
      many_one: '{{count}} płatność wymaga Ciebie',
      many_few: '{{count}} płatności wymagają Ciebie',
      many_many: '{{count}} płatności wymaga Ciebie',
      many_other: '{{count}} płatności wymaga Ciebie'
    },
    body: {
      mixed: 'Nie zostały dokończone. Otwórz je, by zobaczyć, czego każda potrzebuje.',
      undeliveredOne: 'Nie dotarła do nich. Nic nie zostało wydane.',
      undeliveredMany: 'Nie dotarły do nikogo. Nic nie zostało wydane.',
      refusedOne: 'Sieć jej nie przyjęła.',
      refusedMany: 'Sieć ich nie przyjęła.',
      inFlightOne: 'Jeszcze nie dotarła do sieci.',
      inFlightMany: 'Jeszcze nie dotarły do sieci.',
      heldOne: 'Czeka, aż ją sprawdzisz.',
      heldMany: 'Czekają, aż je sprawdzisz.'
    },
    sheet: {
      title: 'Wymaga Ciebie',
      lead: 'Każda otwiera miejsce, gdzie możesz to naprawić.'
    }
  },
  settings: {
    searchAtBottom: {
      label: 'Wyszukiwanie na dole',
      description: 'Przenieś pasek Ekranu głównego w zasięg kciuka'
    },
    panes: {
      profile: 'Twój profil',
      handles: 'Pseudonimy',
      signIns: 'Logowania',
      connectedSites: 'Połączone strony',
      appIcon: 'Ikona aplikacji'
    },
    quick: {
      heading: 'Szybkie ustawienia',
      backUp: {
        title: 'Zrób kopię tego portfela',
        body: 'Dwanaście słów, które przywrócą wszystko.'
      },
      backedUp: {
        title: 'Twoja kopia zapasowa',
        body: 'Sprawdź słowa lub zrób nową kopię.'
      },
      currency: {
        title: 'Waluta wyświetlania',
        body: 'Waluta, w której liczone jest saldo.'
      },
      theme: {
        title: 'Tryb ciemny',
        body: 'Jak telefon albo jasny lub ciemny.'
      },
      export: {
        title: 'Eksport do księgowości',
        body: 'Twoje płatności jako CSV lub PDF.'
      }
    }
  },
  receive: {
    nearbyHint: 'Skanują ten kod i płacą z telefonu na telefon, przez Wi-Fi lub Bluetooth. Bez internetu.',
    legacy: {
      label: 'Adres tradycyjny',
      helpLabel: 'O adresach tradycyjnych',
      lead: 'Zwykły adres BSV, taki, jaki każdy portfel rozumie od początku.',
      offLabel: 'Niedostępne teraz. {{why}}',
      offToken: 'Adres przyjmuje tylko BSV, nie {{ticker}}.',
      offNetwork: 'Ta sieć nie ma adresów, więc nic nie dałoby się z nich przenieść.',
      reasonsLabel: 'DLACZEGO NIE JEST PIERWSZYM WYBOREM',
      reasons: {
        chain:
          'Adres to skrypt w łańcuchu. Wszystko, co na niego wpłynęło, można odczytać razem, a link za każdym razem kończy gdzie indziej.',
        amount: 'Nie niesie kwoty, więc kwotę musisz podać sam.',
        sweep:
          'To, co na niego wpłynie, trafia do salda przez przeniesienie, nie od razu, więc pojawia się nieco później.'
      },
      kept: 'Jest tu nadal, bo starszy portfel lub giełda mogą nie rozumieć nic innego. Gdy płacą Ci stamtąd, to jest ta droga.'
    }
  },
  radio: {
    helpLabel: 'Dlaczego to jest niedostępne',
    title: '{{radio}} nie jest używane',
    wifi: 'Wi-Fi',
    bluetooth: 'Bluetooth',
    lead: 'To bezpośrednie połączenie między dwoma telefonami, nie Twój internet. Płatność w pobliżu nigdy go nie potrzebuje.',
    outcome:
      'Nic nie jest stracone. Kod na ekranie niesie całą płatność sam. Płacący skanuje go aparatem, co trwa kilka sekund dłużej.',
    reasonsLabel: 'ZWYKLE JEDNO Z TYCH',
    wifiReasons: {
      off: 'Wi-Fi jest wyłączone lub telefon jest w trybie samolotowym.',
      denied: 'Ten telefon nie dostał zgody na dostęp do urządzeń wokół.',
      range: 'Oba telefony nie widzą się przez Wi-Fi tam, gdzie stoisz.'
    },
    bluetoothReasons: {
      off: 'Bluetooth jest wyłączony.',
      denied: 'Ten telefon nie dostał zgody na jego użycie.',
      busy: 'Bluetooth telefonu jest teraz zajęty lub niedostępny.'
    }
  },
  firstWallet: {
    creating: 'Tworzenie portfela',
    offlineTitle: 'Połącz się z internetem',
    why: 'Portfel musi połączyć się raz, by sprawdzić, czy płatności są prawdziwe.',
    blocked: 'Portfel utworzysz, gdy tylko będziesz online.',
    homeBlocked: 'Połącz się z internetem, by dokończyć konfigurację. Zapłać i Przyjmij płatność zadziałają od razu.'
  },
  addContact: {
    scan: 'Zeskanuj jego kod',
    show: 'Pokaż mój kod',
    scanHint: 'Skieruj na ich kod kontaktu',
    mine: {
      title: 'Twój kod kontaktu',
      lead: 'Skanują go, by Cię dodać. Płaci też Tobie, więc ten sam kod działa przy ladzie.',
      noHandle: 'Nie masz jeszcze pseudonimu, więc sami nadadzą Ci nazwę.',
      copy: 'Kopiuj link',
      copied: 'Link do Twojego kontaktu jest w schowku'
    },
    wrongTill: 'To prośba o płatność, nie osoba.',
    wrongNearby: 'To kod płatności w pobliżu, nie osoba.',
    wrongSignIn: 'To kod logowania do strony, nie osoba.',
    wrongAddress: 'To adres Bitcoin. Adres to miejsce, na które wysyła się monety, nie ktoś.',
    wrongUnknown: 'Tego kodu ten portfel nie odczyta.',
    already: '{{name}} jest już w Twoich kontaktach',
    open: 'Otwórz',
    searching: 'Wyszukiwanie…'
  },
  contact: {
    gone: 'Tego kontaktu nie ma już w Twoich kontaktach.',
    noPayments: 'Brak płatności między Wami.'
  },
  screens: {
    settings: {
      title: 'Ustawienia',
      info: 'Na górze są Twój *pseudonim* i *kopie zapasowe*, potem wygląd, dźwięki i alerty aplikacji. Niżej: eksport CSV lub PDF dla księgowego, pomoc i na końcu *Zaawansowane*: sieć, w której jesteś, oraz narzędzia dla deweloperów.',
      yourWallet: 'Twój portfel',
      testnetNoPrice: 'Monety testnet nie mają ceny, więc sumy pozostają w BSV',
      saveFailed: 'Nie udało się zapisać. Spróbuj ponownie.',
      sections: {
        account: 'Konto',
        backups: 'Kopie zapasowe',
        appearance: 'Wygląd',
        notifications: 'Powiadomienia i dźwięki',
        data: 'Dane',
        support: 'Wsparcie',
        advanced: 'Zaawansowane'
      },
      rows: {
        handlesValue: 'W użyciu: {{count}}',
        connectedSitesValue: 'Strony korzystające z Twojego portfela',
        backups: 'Kopie zapasowe',
        backupsSummary: '{{sync}} · {{backup}}',
        syncOff: 'Sync wył.',
        syncOn: 'Sync wł.',
        syncNoSeed: 'Sync niedostępny',
        backedUp: 'Zrobiono kopię',
        notBackedUp: 'Bez kopii zapasowej',
        sweep: 'Przenieś pieniądze ze starego portfela',
        darkMode: 'Tryb ciemny',
        displayCurrency: 'Waluta wyświetlania',
        testnetValue: 'BSV (testnet)',
        denomination: 'Jednostka',
        hideBalances: 'Ukryj salda',
        hideBalancesHint: 'Pokazuj •••• zamiast kwot',
        vaultButton: 'Przycisk Sejfu',
        vaultButtonHint: 'Pokaż Sejf w szybkich akcjach',
        paymentAlerts: 'Alerty o płatnościach',
        paymentAlertsHint: 'Gdy pieniądze wpływają lub wypływają',
        sounds: 'Dźwięki',
        soundsHint: 'Odtwarzaj dźwięk, gdy pieniądze wpływają lub wypływają',
        phoneNotifications: 'Powiadomienia telefonu',
        notifyOn: 'Wł.',
        notifyOff: 'Wył.',
        notifyNotSet: 'Nie ustawiono',
        livePayments: 'Płatności na żywo',
        livePaymentsHint: 'Odbieraj płatności bezpośrednio, gdy Odbierz jest otwarte',
        export: 'Eksport do księgowości',
        exportValue: 'CSV lub PDF',
        help: 'Pomoc i wsparcie',
        why: 'Dlaczego BSV Wallet',
        tour: 'Zobacz przewodnik'
      },
      theme: {
        system: 'Automatyczny',
        light: 'Jasny',
        dark: 'Ciemny'
      },
      toast: {
        balancesHidden: 'Salda ukryte',
        balancesHiddenBody: 'Kwoty pokazują się jako ••••, dopóki nie spojrzysz ponownie.',
        balancesVisible: 'Salda widoczne',
        balancesVisibleBody: 'Kwoty są pokazywane w całej aplikacji.',
        alertsOn: 'Alerty o płatnościach włączone',
        alertsOnBody: 'Dowiesz się w chwili, gdy pieniądze dotrą.',
        alertsOff: 'Alerty o płatnościach wyłączone',
        alertsOffBody: 'Nie dostaniesz informacji o nadejściu płatności.',
        liveOn: 'Płatności na żywo włączone',
        liveOnBody: 'Ludzie mogą płacić Ci bezpośrednio, gdy Odbierz jest otwarte.',
        liveOff: 'Płatności na żywo wyłączone',
        liveOffBody: 'Płatności nadal do Ciebie dochodzą. Pojawią się po następnym otwarciu aplikacji.',
        amountsIn: 'Kwoty pokazane teraz w {{unit}}'
      },
      denomination: {
        description:
          'Czy kwoty bitcoina są zapisywane w BSV, czy w satoshi. Jeden BSV to 100 milionów satoshi, więc zmieniają się tylko liczby, nigdy pieniądze.'
      },
      signIns: {
        count_one: '{{count}} strona',
        count_few: '{{count}} strony',
        count_many: '{{count}} stron',
        count_other: '{{count}} strony',
        none: 'Brak'
      }
    },
    welcome: {
      skip: 'Pomiń',
      screenDot: 'Ekran {{n}}',
      settingUp: 'Konfigurowanie portfela',
      gotIt: 'Rozumiem',
      signInPrompt: 'Używasz już BSV Wallet? <b>Zaloguj się</b>',
      why: {
        easy: {
          title: 'Bez umiejętności krypto',
          body: 'Działa jak każda aplikacja płatnicza. Dotknij, zapłać, gotowe.'
        },
        fees: {
          title: 'Więcej za swoje pieniądze',
          body: 'Bitcoin SV kosztuje poniżej centa, bez względu na kwotę. Karty biorą około 3% + 30¢.'
        },
        data: {
          title: 'Nie chcemy Twoich danych',
          body: 'Bez e-maila, numeru telefonu i dowodu. Nic do wycieku ani sprzedaży, a Twój portfel otworzysz tylko Ty.'
        }
      },
      fees: {
        heading: 'OPŁATY OD PUDEŁKA JAJ ZA 6 USD',
        card: 'Karta',
        bsv: 'Bitcoin SV',
        cardFee: '47¢',
        bsvFee: 'poniżej 1¢'
      },
      error: {
        refused: 'Ten telefon nie zapisał klucza portfela. Spróbuj ponownie.',
        failed: 'Nie udało się utworzyć portfela. Spróbuj ponownie.',
        notPurchased: 'Nie udało się utworzyć portfela, więc subskrypcja nie została potwierdzona. Spróbuj ponownie.'
      },
      claim: {
        pending:
          'Twój portfel jest gotowy. @{{handle}} nie jest jeszcze potwierdzony ({{reason}}); spróbujemy ponownie.',
        refused: 'Twój portfel jest gotowy, ale nie udało się zająć @{{handle}}: {{reason}}.'
      }
    },
    home: {
      pay: 'Zapłać',
      getPaid: 'Przyjmij płatność',
      vault: 'Sejf',
      backUp: 'Zrób kopię tego portfela',
      tour: 'Zobacz przewodnik',
      recentActivity: 'Ostatnia aktywność',
      contacts: 'Kontakty',
      seeAll: 'Zobacz całą aktywność',
      openFailed: {
        title: 'Nie udało się otworzyć portfela',
        body: 'Nadal jest na tym telefonie. Odblokuj go, aby kontynuować.',
        historyPending: 'Twoja historia nie wróciła jeszcze z Sync.',
        withoutHistory: 'Kontynuuj bez historii'
      }
    },
    profile: {
      info: 'To jesteś Ty, tak jak widzą Cię znajomi. Twoje *zdjęcie* i *@pseudonim*. Zadbaj o to.',
      editPicture: 'Edytuj zdjęcie',
      copied: 'Skopiowano {{handle}}',
      copyHandle: 'Kopiuj {{handle}}',
      pending: 'Wciąż potwierdzane. Spróbujemy ponownie po otwarciu aplikacji.',
      changeHandle: 'Zmień pseudonim',
      getHandle: 'Weź pseudonim',
      handleValue: 'Darmowy albo własny',
      payCode: 'Twój kod płatności',
      payCodeValue: 'Przyjmij płatność',
      security: 'Bezpieczeństwo',
      backupPhrase: 'Fraza zapasowa',
      backedUp: 'Zrobiono kopię',
      notBackedUp: 'Bez kopii zapasowej',
      vault: 'Sejf',
      yourData: 'Twoje dane',
      export: 'Eksportuj transakcje',
      exportValue: 'CSV lub PDF',
      forgetThis: 'Zapomnij ten portfel',
      forget: 'Zapomnij portfel',
      photoTitle: 'Zdjęcie profilowe',
      imageUpdated: 'Obraz zaktualizowany',
      avatarUpdated: 'Awatar zaktualizowany',
      walletN: 'Portfel {{n}}'
    },
    signIn: {
      title: 'Zaloguj się',
      scanTitle: 'Zeskanuj, aby się zalogować',
      scanInfo:
        'Logujesz się na stronie? Zeskanuj pokazany kod QR, a Twój portfel potwierdzi, że to Ty. *Bez hasła* i *bez dostępu do Twoich pieniędzy*.',
      scanHeading: 'Zeskanuj kod logowania ze strony',
      scanBody: 'Strony współpracujące z portfelami BSV pokazują kod do zalogowania. Hasło niepotrzebne.',
      whatIs: 'Czym jest logowanie przez Web3?',
      openCamera: 'Otwórz aparat',
      cameraHint: 'Skieruj na kod logowania na stronie',
      signedIn: 'Zalogowano do {{domain}}',
      youAre: 'Jesteś zalogowany jako <b>{{name}}</b>.\nMożesz teraz wrócić do strony.',
      you: 'Ty',
      scanAnother: 'Zeskanuj inny kod',
      notSignedIn: 'Niezalogowano',
      scanAgain: 'Skanuj ponownie',
      wantsIn: '{{domain}} prosi o zalogowanie',
      signingInAs: 'LOGUJESZ SIĘ JAKO',
      thisWallet: 'Ten portfel',
      willGet: '{{domain}} DOSTANIE',
      getsIdentity: 'Twoja publiczna tożsamość i tylko to, czym zechcesz się podzielić',
      getsProof: 'Dowód, że to naprawdę Ty, podpisany przez Twój portfel',
      getsSpend: 'Może wydać do {{amount}} BSV naraz ({{daily}} dziennie) bez pytania; więcej zawsze pyta Ciebie',
      getsNothing: 'Żadnych płatności bez pytania Cię o zgodę',
      signing: 'Podpisywanie…',
      noAnswer: 'Strona nie odpowiedziała. Spróbuj z nowym kodem.',
      didntWork: 'Logowanie nie powiodło się.',
      aboutTitle: 'Zaloguj się przez Web3',
      aboutLead: 'Jak „Zaloguj się przez Google”, tylko że klucz należy do Ciebie.',
      about: {
        noPassword: {
          h: 'Bez hasła, tylko Twój portfel',
          p: 'Zamiast zakładać kolejne konto z hasłem, potwierdzasz, kim jesteś, swoim portfelem. To ten sam pomysł co „Zaloguj się przez Google”, ale bez wielkiej firmy pośrodku. Klucz należy do Ciebie.'
        },
        how: {
          h: 'Jak to działa',
          p: 'Strona pokazuje kod QR z jednorazową zagadką. Twój portfel rozwiązuje ją, podpisując Twoim identyfikatorem, sekretem, który nigdy nie opuszcza telefonu. Strona sprawdza podpis względem Twojego klucza publicznego. Jeśli się zgadza, wie, że to Ty.'
        },
        brc: {
          h: 'Czym jest BRC-100?',
          p: 'To otwarty zbiór zasad, dzięki któremu każda aplikacja BSV rozmawia z każdym portfelem BSV w ten sam sposób: pyta, kim jesteś, prosi o podpis i dostaje tylko to, na co się zgodzisz. Pomyśl o tym jak o USB-C, ale dla portfeli i aplikacji.'
        },
        gets: {
          h: 'Co strona dostaje, a czego nie',
          p: 'Dostaje Twoją publiczną tożsamość i to, czym zechcesz się podzielić. Nigdy nie dostaje Twojej frazy odzyskiwania i może wydać tylko to, na co pozwolisz: ekran logowania mówi, ile, jeśli w ogóle, może bez pytania.'
        },
        safer: {
          h: 'Dlaczego to bezpieczniejsze',
          p: 'Nie ma hasła, które mogłoby wyciec, zostać odgadnięte czy użyte ponownie. Fałszywe strony nie mają czego ukraść, a za każdym razem widzisz dokładnie, kto prosi. Do tego jedna tożsamość działa we wszystkich aplikacjach, które ją obsługują.'
        }
      }
    },
    signIns: {
      signedOut: 'Wylogowano z {{site}}',
      signedOutBody: 'Nie widzą już Twojego portfela.',
      signedOutAll_one: 'Wylogowano z {{count}} strony',
      signedOutAll_few: 'Wylogowano z {{count}} stron',
      signedOutAll_many: 'Wylogowano z {{count}} stron',
      signedOutAll_other: 'Wylogowano z {{count}} strony',
      signedOutAllBody_one: 'Nie widzi już Twojego portfela.',
      signedOutAllBody_few: 'Nie widzą już Twojego portfela.',
      signedOutAllBody_many: 'Nie widzą już Twojego portfela.',
      signedOutAllBody_other: 'Nie widzą już Twojego portfela.',
      emptyTitle: 'Brak logowań',
      emptyBody: 'Strony, na które logujesz się portfelem, pojawiają się tutaj, aby można było się z nich wylogować.',
      connectedNow: 'Połączone teraz',
      signedInWhen: 'Zalogowano {{when}}',
      signOutOf: 'Wyloguj z {{site}}',
      signOut: 'Wyloguj',
      signOutAll: 'Wyloguj ze wszystkich stron',
      signInToSite: 'Zaloguj się na stronie'
    },
    connectedSites: {
      emptyTitle: 'Brak połączonych stron',
      emptyBody:
        'Tutaj pojawiają się strony, którym pozwalasz korzystać z portfela lub wydawać z niego pieniądze. Możesz w każdej chwili odebrać im dostęp.',
      error: 'Nie udało się wczytać połączonych stron.',
      notVerified: 'Niezweryfikowana',
      monthly: 'Do {{amount}} BSV miesięcznie, aż je usuniesz',
      spent: 'Wydano w tym miesiącu: {{amount}} BSV',
      noSpending: 'Może korzystać z Twojego portfela. Bez limitu wydatków.',
      count_one: '{{count}} uprawnienie',
      count_few: '{{count}} uprawnienia',
      count_many: '{{count}} uprawnień',
      count_other: '{{count}} uprawnienia',
      removeLabel: 'Usuń {{site}}',
      confirmTitle: 'Usunąć {{site}}?',
      confirmBody: 'Traci cały dostęp do Twojego portfela, w tym miesięczny limit wydatków. Może poprosić ponownie.',
      removed: 'Usunięto {{site}}',
      partial: 'Część dostępu {{site}} nadal istnieje. Spróbuj ponownie.',
      failed: 'Nie udało się usunąć {{site}}. Spróbuj ponownie.'
    },
    handles: {
      infoPaid: 'Każdy portfel ma darmowy *pseudonim*: po nim ludzie Ci płacą. Dotknij jednego, aby go skopiować.',
      info: 'Każdy portfel ma *pseudonim*: po nim ludzie Ci płacą. Dotknij jednego, aby go skopiować.',
      inUse: 'UŻYWANY',
      copied: 'Skopiowano {{handle}}',
      thisWallet: 'ten portfel',
      copyThisWallet: '{{handle}}, ten portfel. Kopiuj',
      copyHandle: '{{handle}}. Kopiuj',
      noHandleLabel: 'Portfel {{n}}, jeszcze bez pseudonimu',
      noHandle: 'Brak pseudonimu',
      free: 'Darmowy',
      paid: 'Zapłacono',
      owned: 'POSIADANY',
      oneEach: 'Jeden pseudonim na portfel',
      ownedBody:
        'Każdy kupiony pseudonim ma własną subskrypcję. Przeniesienie kupionego pseudonimu do innego portfela nie jest jeszcze dostępne.'
    },
    appIcon: {
      refused: 'Ten telefon nie pozwolił zmienić ikony',
      unsupported: 'Ta wersja aplikacji nie może zmienić ikony na ekranie głównym.',
      devKeeps: 'Ekran główny zachowuje obecną ikonę: wersja deweloperska potrzebuje jej do uruchomienia aplikacji.',
      shown: 'Widać ją też na ekranie głównym.'
    }
  },
  print: {
    recoveryPhrase: 'Fraza odzyskiwania',
    sliceTitle: 'Fragment klucza {{n}} z {{total}}',
    printId: 'ID wydruku {{id}}',
    defaultWalletName: 'Portfel {{n}}',
    designs: {
      minimal: {
        name: 'Minimalistyczny',
        blurb: 'Biały i czysty, oszczędny w tuszu'
      },
      satoshi: {
        name: 'Satoshi',
        blurb: 'Oryginalna złota moneta na tle promieni słońca'
      },
      classic: {
        name: 'Klasyczny',
        blurb: 'Trójdzielny papierowy portfel, w ciepłej żółci'
      },
      banknote: {
        name: 'Banknot',
        blurb: 'Tkane pasy i rozeta, jak na banknocie'
      },
      dragon: {
        name: 'Smok',
        blurb: 'Wielki grawerowany smok w tle'
      },
      certificate: {
        name: 'Certyfikat',
        blurb: 'Oprawiony certyfikat z medalionem'
      },
      plain: {
        name: 'Pełna strona',
        blurb: 'Po całej stronie na każdy, z największą ilością do przeczytania'
      }
    },
    note: {
      walletId: 'ID PORTFELA',
      payInCheck: 'Wpłać i sprawdź',
      sliceSafe: 'Można bezpiecznie pokazać. Zeskanowanie go płaci ten\nportfel; nie można z niego wydawać.',
      seedSafe: 'Można bezpiecznie pokazać. Nie może wydawać.',
      derivation: 'WYPROWADZENIE · BIP39, BEZ HASŁA DODATKOWEGO',
      wallet: 'Portfel',
      keys: 'Klucze',
      privileged: 'Uprzywilejowany',
      moreWallets: "+{{rest}} więcej: m/0'/n' i m/1'/n', n = 0–{{last}}",
      phraseEyebrow: 'FRAZA ODZYSKIWANIA · {{n}} SŁÓW',
      scanOrType: 'Zeskanuj,\naby przywrócić, albo\nwpisz\n{{n}} słów.',
      keepFolded: 'Trzymaj\nzłożone.',
      neverPhotograph: 'Nie\nfotografuj.',
      sliceEyebrow: 'FRAGMENT KLUCZA {{n}} Z {{total}}',
      scanThisAndOne: 'Zeskanuj ten i jeden inny fragment, aby przywrócić.',
      sliceWord: 'Fragment klucza',
      ofTotal: 'z {{total}}',
      sliceSub: 'Dowolne dwa z trzech przywracają Twój portfel',
      seedSub: 'Każdy portfel na Twoim telefonie, złożony w środku',
      label: 'ETYKIETA',
      toRestore: 'Aby przywrócić',
      restoreSlice: 'Otwórz BSV Wallet, dotknij Zaloguj się, a potem\nSkanuj fragmenty klucza i zeskanuj dowolne dwa.',
      restoreSeed: 'Otwórz BSV Wallet, dotknij Zaloguj się, a potem\nwpisz lub zeskanuj swoje {{n}} słów.',
      private: 'PRYWATNE',
      footSlice: 'Fragment {{n}} z {{total}}',
      footSeed: 'Kopia frazy seed'
    },
    page: {
      foldCover: 'Okładka',
      foldPublic: 'Publiczne',
      foldPrivate: 'Prywatne',
      foldPrivateSmall: 'prywatne',
      foldInside: 'w środku',
      foldLabelIt: 'Podpisz',
      foldAndKeep: 'i przechowuj',
      foldItSafe: 'w bezpiecznym miejscu',
      cutHeading: 'Wytnij, złóż, podpisz',
      cut1: 'Tnij wzdłuż ciągłych linii, aż do krawędzi papieru.',
      cut2: 'Złóż <b>prawą</b> trzecią część do środka, na środkową, wzdłuż przerywanych linii: prywatna część jest teraz w środku.',
      cut3: 'Złóż <b>lewą</b> trzecią część do tyłu, za środkową, tak aby okładka była na zewnątrz.',
      cut4Slice: 'Napisz na okładce etykietę prostymi słowami i trzymaj ją osobno od pozostałych fragmentów.',
      cut4Seed: 'Napisz na okładce etykietę prostymi słowami i trzymaj ją w miejscu, do którego dostęp masz tylko Ty.',
      keepSlice:
        'Ta strona zawiera Twój fragment klucza {{n}} z {{total}}. Każdy, kto ma dwa fragmenty, może zabrać Twoje pieniądze: trzymaj go jak gotówkę i nigdy go nie fotografuj ani nie wysyłaj. Wyrzuć ścinki.',
      keepSeed:
        'Ta strona zawiera Twoją frazę odzyskiwania. Każdy, kto ją ma, może zabrać Twoje pieniądze: trzymaj ją jak gotówkę i nigdy jej nie fotografuj ani nie wysyłaj. Wyrzuć ścinki.',
      printed: 'Wydrukowano {{date}}',
      kindSlice: 'Kopia: fragmenty klucza · bsvwallet.app',
      kindSeed: 'Kopia: fraza odzyskiwania · bsvwallet.app',
      ledeSlice: 'Dowolne {{needed}} z Twoich {{total}} fragmentów przywracają portfel. Jeden sam nie może.',
      ledePrintId: '<b>ID wydruku {{id}}</b>. Razem działają tylko fragmenty z tym samym ID wydruku.',
      scanToRestore: 'Zeskanuj, aby przywrócić',
      scanThisCode: 'Zeskanuj ten kod i jeden inny fragment w BSV Wallet.',
      sliceCode: 'Kod fragmentu',
      walletIdTitle: 'ID portfela',
      walletNoteSlice:
        'Jest taki sam na każdym wydruku tego portfela. Nie może wydawać: zeskanowanie go płaci ten portfel. Aby dopasować fragmenty, użyj ID wydruku.',
      walletNoteSeed: 'Można bezpiecznie pokazać: zeskanowanie go płaci ten portfel. Nie może wydawać.',
      bringSlice: 'Przywróć swój portfel',
      bringSeed: 'Przywróć swoje portfele',
      getApp: 'Pobierz BSV Wallet na dowolny telefon i otwórz go.',
      stepSignInSlice: 'Dotknij <b>Zaloguj się</b>, a potem <b>Skanuj fragmenty klucza</b>.',
      stepScanSlices: 'Zeskanuj dowolne {{needed}} z Twoich {{total}} fragmentów.',
      comesBackLegacy:
        'Twoje codzienne saldo wraca. To starsze fragmenty. Z dwoma z nich, jednym z kluczy YubiKey Twojego sejfu i jego PIN-em można otworzyć także sejf, więc trzymaj je bezpiecznie.',
      comesBack: 'Twój portfel wraca wraz z saldem i historią.',
      stepSignInSeed: 'Dotknij <b>Zaloguj się</b>, potem wpisz {{n}} słów lub zeskanuj kod.',
      walletsComeBack: 'Twoje portfele wracają wraz z saldami i historią.',
      keepSafe: 'Trzymaj to bezpiecznie',
      keepSlice1: 'Trzymaj każdy fragment w innym miejscu.',
      keepSlice2: 'Dwa fragmenty razem mogą wydać Twoje pieniądze: trzymaj tę stronę równie bezpiecznie jak gotówkę.',
      keepSlice3: 'Nigdy jej nie fotografuj, nie skanuj ani nie wysyłaj.',
      keepSlice4: 'Daj jeden komuś zaufanemu i powiedz, do czego służy.',
      keepSlice5: 'Raz w roku sprawdź, czy nadal możesz znaleźć dwa.',
      ledeSeed:
        'Te {{n}} słów to wszystkie portfele na Twoim telefonie. Każdy, kto je ma, może zabrać Twoje pieniądze.',
      codeTitle: 'Te same słowa, jako kod',
      codeNote: 'Zeskanuj go w BSV Wallet zamiast wpisywać słowa. Jest tak samo prywatny jak same słowa.',
      derivationTitle: 'Wyprowadzenie · fraza BIP39, bez hasła dodatkowego · utwardzone ścieżki BIP32',
      colWallet: 'Portfel',
      colKeys: 'Klucze',
      colPrivileged: 'Klucz uprzywilejowany',
      keepSeed1: 'Trzymaj tę stronę w miejscu, do którego dostęp masz tylko Ty, na przykład w sejfie.',
      keepSeed2: 'Nigdy jej nie fotografuj, nie skanuj ani nie wysyłaj i nie wpisuj tych słów na stronie internetowej.',
      keepSeed3: 'Nikt z BSV Wallet nigdy o nie nie poprosi.',
      keepSeed4: 'Raz w roku sprawdź, czy nadal możesz ją znaleźć.',
      footSeed: 'Fraza odzyskiwania · {{n}} słów',
      labelName: 'Etykieta',
      labelHint:
        'Gdzie jest lub kto go ma, prostymi słowami: „Szuflada biurka”, „Sam”. Nic, co mówi o krypto lub portfelu.',
      numberWords: {
        zero: 'zero',
        one: 'jeden',
        two: 'dwa',
        three: 'trzy'
      }
    },
    labels: {
      neverPhotograph: 'Nie fotografuj',
      wordsRange: 'Słowa {{from}}–{{to}}',
      theWords: '{{n}} słów',
      phraseQrTitle: 'Fraza jako kod QR',
      phraseQrSub: 'Zeskanuj, by przywrócić wszystkie {{n}} słów',
      acceptedTitle: 'BitcoinSV przyjmowane tutaj',
      walletsTitle: 'Portfele z tej frazy',
      goesWith: 'Fraza odzyskiwania · {{part}}',
      sliceBig: 'Fragment\n{{n}} z {{total}}',
      sliceSub: 'Dowolne dwa przywracają Twój portfel',
      wordsHead: 'SŁOWA {{from}}–{{to}} Z {{total}}',
      phraseHead: 'FRAZA ODZYSKIWANIA',
      set: 'ZESTAW {{set}}',
      setPart: 'ZESTAW {{set}} · {{part}}',
      orPay: 'lub zapłać <b>{{handle}}</b>',
      walletsNote: 'Fraza ({{goesWith}}) przywraca każdy z nich · Można bezpiecznie udostępniać: nie ma tu kluczy',
      colWallet: 'PORTFEL',
      colKeys: 'KLUCZE',
      colPrivileged: 'UPRZYWILEJOWANY',
      moreWallets: "+{{rest}} więcej: m/0'/n' i m/1'/n'",
      seedNote: 'Fraza BIP39, bez hasła dodatkowego',
      seedNoteTag: 'Fraza BIP39, bez hasła dodatkowego · „{{tag}}”',
      size62: 'rolka 62 mm'
    },
    sheet: {
      chooseDesign: 'Wybierz wzór',
      labelPrinter: 'Drukuj na drukarce etykiet',
      descLabelsSlice: 'Czarno-biała etykieta 50 × 30 mm dla każdego fragmentu.',
      descLabelsSeed: 'Dwie czarno-białe etykiety 50 × 30 mm na Twoją frazę oraz wszelkie dodane naklejki.',
      descDesignsSlice:
        'Każdy fragment drukuje się na osobnej stronie, do wycięcia i złożenia. Każdy wzór dobrze wygląda tylko w czarnym tuszu.',
      descDesignsSeed:
        'Twoja fraza drukuje się na jednej stronie, do wycięcia i złożenia. Każdy wzór dobrze wygląda tylko w czarnym tuszu.',
      advanced: 'Opcje zaawansowane',
      advancedInfo:
        'Dodaj etykiety: nazwę dla każdej strony, drukowaną tam, gdzie wpisałbyś ją ręcznie. Drukuj na drukarce etykiet: czarno-białe obrazy 50 × 30 mm dla drukarek termicznych, takich jak Niimbot.',
      addCustomLabel: 'Dodaj własną etykietę',
      addLabels: 'Dodaj etykiety',
      customBlurb: 'Twój własny tekst, na przykład „skarbonka”',
      labelsBlurbSlice: 'Drukowana na każdym fragmencie, tam gdzie wpisałbyś ją ręcznie',
      labelsBlurbSeed: 'Drukowana na stronie, tam gdzie wpisałbyś ją ręcznie',
      labelsHint: 'Proste słowa, jak „Szuflada biurka” lub „Sam”: nic, co mówi o krypto lub portfelu.',
      labelPrinterBlurb: 'Czarno-białe etykiety 50 × 30 mm dla drukarek termicznych, takich jak Niimbot',
      acceptedSticker: 'Naklejka „Płatności przyjmowane tutaj”',
      acceptedBlurb: 'Kod QR, który każdy może zeskanować, aby Ci zapłacić. Można go bezpiecznie udostępniać.',
      shopName: 'Nazwa sklepu (opcjonalnie)',
      walletsSticker: 'Naklejka „Portfele”',
      walletsBlurb: 'Każdy portfel, który przywraca ta fraza, ze swoimi ścieżkami. Można bezpiecznie udostępniać.',
      introSlice:
        'Etykieta dla każdego fragmentu, jako obraz do wydruku na <site>labelprint.bsvb.net</site> lub w aplikacji Twojej drukarki etykiet.',
      introSeed:
        'Słowa, a potem kod QR, jako obrazy do wydruku na <site>labelprint.bsvb.net</site> lub w aplikacji Twojej drukarki etykiet.',
      printSlices: 'Drukuj moje 3 fragmenty',
      printPhrase: 'Drukuj moją frazę',
      labelFor: 'Etykieta',
      labelForSlice: 'Etykieta dla fragmentu {{n}}',
      yourLabels: 'Twoje etykiety',
      makeLabels: 'Utwórz etykiety',
      labelsFailed: 'Nie udało się utworzyć etykiet. Spróbuj ponownie.',
      printThem: 'Wydrukuj je na <site>labelprint.bsvb.net</site> lub w aplikacji Twojej drukarki etykiet.',
      printIt: 'Wydrukuj ją na <site>labelprint.bsvb.net</site> lub w aplikacji Twojej drukarki etykiet.',
      labelsSecret:
        'Każda etykieta ma to samo ID wydruku. Razem działają tylko etykiety z tym samym ID wydruku. Obrazy są usuwane z tego telefonu po zamknięciu.',
      sizeHeading: 'ROZMIAR',
      moreSizes: 'Więcej rozmiarów',
      yourSticker: 'Twoja naklejka',
      makeSticker: 'Utwórz naklejkę',
      stickerIntro: 'Wydrukuj ją na <site>labelprint.bsvb.net</site>'
    },
    slice: {
      printAgainTitle: 'Drukować nowy zestaw?',
      printAgainBody:
        'Nowy wydruk tworzy nowy zestaw z nowym ID wydruku. Strony ze starego wydruku nie będą działać z nowymi. Zniszcz stare strony, gdy nowe będą już bezpieczne.',
      printAgainGo: 'Drukuj nowy zestaw',
      scanHint: 'Użyj fragmentów z tym samym ID wydruku.',
      walletHere:
        'To fragment klucza, a ten telefon ma już portfel. Fragment nigdy go nie zastępuje. Aby przywrócić z fragmentów, zrób kopię tego portfela, a potem usuń go w Ustawienia › Zapomnij portfel.',
      mixedSet:
        'Te fragmenty razem nie tworzą portfela. Prawdopodobnie pochodzą z różnych wydruków. Sprawdź, czy każdy fragment ma to samo ID wydruku.',
      duplicate: 'Ten fragment został już zeskanowany. Zeskanuj inny.',
      printMismatch:
        'Te fragmenty pochodzą z różnych wydruków i nie łączą się ze sobą. Użyj fragmentów z tym samym ID wydruku.',
      differentWallet: 'Ten fragment pochodzi z innego portfela.'
    },
    art: {
      backedUp: 'Zrobiono kopię',
      email: 'E-mail',
      ads: 'Reklamy',
      phoneNumber: 'Numer telefonu',
      tracking: 'Śledzenie',
      idScan: 'Skan dowodu',
      onlyYouHold: 'Klucz ma\ntylko Ty',
      yourMoney: 'Twoje pieniądze',
      yourData: 'Twoje dane',
      nothingShared: 'Nic nie udostępniono',
      tapAndPay: 'Dotknij i zapłać',
      underOneCent: 'Opłaty poniżej 1 centa',
      safeForSavings: 'Bezpieczne oszczędności',
      paid: 'Zapłacono',
      savings: 'Oszczędności',
      storedSafely: 'Bezpiecznie przechowywane',
      onlyYouCanOpen: 'Otworzysz go tylko Ty',
      unlocked: 'Odblokowane',
      unlocking: 'Odblokowywanie…',
      getPaid: 'Przyjmij płatność',
      paidByCard: 'Zapłacono kartą',
      paidWithBsv: 'Zapłacono w Bitcoin SV',
      connectWallet: 'Połącz portfel',
      tapHere: 'Dotknij tutaj',
      slicesJoined: 'Fragmenty klucza złączone w Twój klucz',
      slicesScanned: 'Zeskanowano fragmenty klucza: {{n}} z {{total}}',
      keyWhole: 'Twój klucz znów jest cały'
    },
    tour: {
      yourWallets: 'Twoje portfele',
      signIn: 'Zaloguj się',
      findAnything: 'Znajdź wszystko',
      getHelp: 'Uzyskaj pomoc',
      payAndGetPaid: 'Płać i odbieraj płatności',
      searchFilter: 'Szukaj i filtruj\npłatności',
      yourPeople: 'Twoi ludzie',
      addWallet: 'Dodaj portfel',
      homeTour: 'Przewodnik po ekranie głównym',
      skip: 'Pomiń',
      stepOf: 'Krok {{n}} z {{total}}',
      video: 'Film z przewodnika',
      loadingVideo: 'Ładowanie filmu',
      expandVideo: 'Rozwiń film z przewodnika',
      closeVideo: 'Zamknij film z przewodnika',
      hideSubtitles: 'Ukryj napisy',
      showSubtitles: 'Pokaż napisy',
      minimise: 'Zminimalizuj do obrazu w obrazie',
      reviewsLater: 'Opinie będą dostępne, gdy BSV Wallet pojawi się w sklepie',
      enjoying: 'Podoba Ci się BSV Wallet?',
      rate: 'Oceń BSV Wallet',
      reviewBody: 'Opinia pomaga innym ludziom znaleźć aplikację i mówi nam, co poprawić.',
      fiveStars: 'Pięć gwiazdek',
      leaveReview: 'Zostaw opinię',
      watchAgain: 'Obejrzyj ponownie'
    }
  },
  backup: {
    explainer: {
      title: 'Fraza czy fragmenty?',
      description: 'Dwa sposoby na przechowanie klucza. Każdy otwiera portfel; zachowanie obu jest bezpieczniejsze.',
      good: 'Dobre',
      watchOut: 'Uwaga',
      pickIf: 'Wybierz, jeśli ',
      seed: {
        tab: 'Fraza',
        what: '12 słów w ustalonej kolejności. Wpisz je w BSV Wallet na nowym telefonie, a otworzą Twój portfel; wraz z nimi wróci Twoje dane portfela.',
        pro1: 'Jedna rzecz do przechowania, nic do rozdawania',
        pro2: 'Szybko wpisać na nowym telefonie',
        pro3: 'Standard: rozumieją go też inne portfele',
        con1: 'Kto znajdzie kartkę, może zabrać wszystko',
        con2: 'Zgub ją razem z telefonem, a pieniądze przepadną',
        best: 'masz jedno bezpieczne miejsce na kartkę, np. sejf w domu.'
      },
      slices: {
        tab: 'Fragmenty',
        what: 'Twój klucz pocięty na trzy fragmenty. Dowolne dwa otwierają portfel; jeden sam jest bezużyteczny.',
        pro1: 'Żadne jedno miejsce nie ma wszystkiego',
        pro2: 'Zgubienie jednego fragmentu nie szkodzi',
        pro3: 'Złodziej, który znajdzie jeden fragment, nie dostaje nic',
        con1: 'Trzy rzeczy do przechowania, w trzech miejscach',
        con2: 'Przywrócenie wymaga dwóch z nich pod ręką',
        best: 'wolisz nie ufać jednemu miejscu lub chcesz, by zaufana osoba pomogła Ci odzyskać portfel.'
      }
    },
    briefing: {
      understand: 'Rozumiem',
      availableSoon: '{{label}} (dostępne za chwilę)',
      progress: '{{n}} z {{total}}',
      revealPhrase: 'Pokaż swoją frazę odzyskiwania',
      revealSlices: 'Pokaż swoje fragmenty klucza',
      hold: 'Naciśnij i przytrzymaj, aby odsłonić',
      private: {
        title: 'Czy Twój ekran jest prywatny?',
        body: 'Bądź w prywatnym miejscu, na własnym telefonie. Bez kamer, bez udostępniania ekranu i bez nikogo, kto Ci pomaga.',
        button: 'Mój ekran jest prywatny',
        promise: 'Zadbaj o prywatność ekranu'
      },
      what: {
        titlePhrase: 'Czym jest fraza odzyskiwania?',
        titleSlices: 'Czym są fragmenty klucza?',
        bodyPhrase:
          '12 słów, które są Twoim portfelem. Kto je ma, może otworzyć portfel i wszystko w nim. Chroń je jak pieniądze.',
        bodySlices:
          'Klucz Twojego portfela, podzielony na trzy. Każde dwa z nich otwierają portfel i wszystko w nim. Chroń je jak pieniądze.',
        promisePhrase: 'Chroń swoją frazę',
        promiseSlices: 'Chroń swoje fragmenty'
      },
      take: {
        title: 'Każdy, kto to ma, może zabrać Twoje pieniądze',
        bodyPhrase:
          'Jeśli ktoś pozna Twoją frazę odzyskiwania, może wyprowadzić wszystko z Twojego portfela. Nikt tego nie zatrzyma ani nie cofnie.',
        bodySlices:
          'Jeśli ktoś pozna Twoje fragmenty klucza, może wyprowadzić wszystko z Twojego portfela. Nikt tego nie zatrzyma ani nie cofnie.'
      },
      share: {
        title: 'Nigdy tego nie udostępniaj',
        bodyPhrase:
          'Nie ze znajomymi, rodziną ani nikim, kto podaje się za wsparcie. BSV Wallet nigdy nie poprosi o Twoją frazę odzyskiwania.',
        bodySlices:
          'Nie ze znajomymi, rodziną ani nikim, kto podaje się za wsparcie. BSV Wallet nigdy nie poprosi o Twoje fragmenty klucza.',
        promise: 'Nigdy tego nie udostępniaj'
      },
      write: {
        title: 'Zapisz ją',
        bodyPhrase: 'Na papierze. Nie rób zrzutu ekranu i nie zapisuj jej w telefonie ani na komputerze.',
        bodySlices:
          'Każdy fragment na osobnej kartce, przechowywany w innym miejscu. Nie rób zrzutów ekranu i nie zapisuj ich cyfrowo.',
        promise: 'Zapisz ją, nie cyfrowo'
      },
      lose: {
        title: 'Nie zgub tego',
        bodyPhrase:
          'Twoja fraza odzyskiwania to droga powrotna, gdy zgubisz ten telefon. Jeśli stracisz oba, pieniądze przepadną na zawsze: nikt ich nie odzyska. Zmiana Face ID lub odcisku palca usuwa też klucz portfela z tego telefonu. Wtedy portfel przywróci już tylko Twoja fraza odzyskiwania.',
        bodySlices:
          'Twoje fragmenty klucza to droga powrotna, gdy zgubisz ten telefon. Jeśli stracisz oba, pieniądze przepadną na zawsze: nikt ich nie odzyska. Zmiana Face ID lub odcisku palca usuwa też klucz portfela z tego telefonu. Wtedy portfel przywrócą już tylko Twoje fragmenty klucza.',
        promise: 'Nie zgub tego'
      },
      ready: {
        title: 'Gotowe?',
        bodyPhrase: 'Wiesz, czym jest Twoja fraza odzyskiwania, jakie niesie ryzyka i jak ją chronić.',
        bodySlices: 'Wiesz, czym są Twoje fragmenty klucza, jakie niosą ryzyka i jak je chronić.',
        button: 'Zaczynamy'
      }
    },
    art: {
      recoveryPhrase: 'Fraza odzyskiwania',
      cameras: 'Aparaty',
      screenSharing: 'Udostępnianie ekranu',
      someoneHelping: 'Ktoś, kto pomaga',
      totalBalance: 'Całkowite saldo',
      sentToSomeone: 'Wysłane komuś innemu',
      someoneElse: 'Ktoś inny',
      support: '„Wsparcie”',
      scamMessage: 'Cześć! Aby sprawdzić Twój portfel, wyślij mi swoje 12 słów.',
      scam: 'OSZUSTWO',
      friends: 'Znajomi',
      family: 'Rodzina',
      screenshot: 'Zrzut ekranu',
      notesApp: 'Aplikacja notatek',
      cloud: 'Chmura',
      wallet: 'Portfel',
      walletBack: 'Portfel odzyskany',
      private: 'Prywatne',
      writtenDown: 'Zapisane',
      neverShared: 'Nigdy nie udostępniane'
    },
    phraseParts: {
      say: 'Powiedz „{{word}}”',
      writingLabel: 'Tryb pisania, słowa {{from}} do {{to}}',
      writingWords: 'Słowa {{from}}–{{to}} z 12',
      closeWriting: 'Zamknij tryb pisania',
      wroteAll: 'Gotowe, zapisano wszystkie 12',
      nextFour: 'Następne 4 słowa',
      largeLabel: 'Fraza odzyskiwania, powiększona',
      yourPhrase: 'Twoja fraza odzyskiwania',
      prevTip: 'Poprzednia wskazówka',
      nextTip: 'Następna wskazówka',
      tipOf: 'Wskazówka {{n}} z {{total}}'
    },
    encrypt: {
      title: 'Szyfrowanie i synchronizacja',
      pm: 'Menedżer haseł',
      cloud: 'Chmura',
      protect: 'Zabezpiecz kopię',
      connect: 'Połącz',
      connectTo: 'Połącz z {{name}}',
      connecting: 'Łączenie…',
      connectingTo: 'Łączenie z {{name}}…',
      intro:
        'Zablokujemy kopię hasłem, a potem zapiszemy ją w aplikacji, której już używasz. Nie mogą jej odczytać. Tylko Ty możesz.',
      savedPm: 'Zapisano jako bezpieczna notatka, obok Twoich haseł.',
      savedCloud: 'Zapisano jako mały zaszyfrowany plik na Twoim dysku.',
      pickPassword:
        'Wybierz hasło chroniące kopię, aby {{name}} jej nie czytał. Nie zgub go: nie możemy go zresetować.',
      pickPasswordAnon:
        'Wybierz hasło, które zablokuje Twoją kopię, aby nie mogli jej odczytać. Nie zgub go: nie możemy go zresetować.',
      password: 'Hasło',
      repeatPassword: 'Powtórz hasło',
      hidePassword: 'Ukryj hasło',
      showPassword: 'Pokaż hasło',
      passwordHint: 'Co najmniej 8 znaków. Im dłuższe, tym mocniejsze.',
      strength1: 'Za krótkie',
      strength2: 'W porządku',
      strength3: 'Dobre',
      strength4: 'Mocne',
      mismatch: 'Hasła się nie zgadzają.',
      unavailable: 'Jeszcze niedostępne',
      unavailableBody:
        'Zapis w {{name}} pojawi się w późniejszej aktualizacji. Nic nie zapisano. Fraza lub fragmenty klucza zabezpieczają ten portfel już dziś.',
      approve: 'Zatwierdzisz dostęp w {{name}}. Otworzy się za chwilę.',
      pointScope: 'BSV Wallet może tylko dodawać i czytać własną kopię w {{name}}, nic więcej.',
      pointPassword: 'Hasło kopii zapasowej nigdy nie opuszcza tego telefonu.',
      syncNotice: 'BSV Wallet Sync już przechowuje dla Ciebie zaszyfrowaną kopię Twoich płatności i kontaktów.',
      otherWay: 'Zrób kopię inaczej',
      info: {
        pm: {
          title: 'Czym jest menedżer haseł?',
          description: 'Sejf na wszystkie Twoje hasła.',
          h1: 'Jedna aplikacja, wszystkie hasła',
          p1: 'Pamięta za Ciebie każde hasło i je wpisuje, więc musisz pamiętać tylko jedno: hasło, które ją otwiera.',
          h2: 'Mocno zamknięte',
          p2: 'Wszystko w środku jest zablokowane, zanim opuści Twój telefon. Nawet firma, która ją tworzy, nie może zajrzeć do środka.',
          h3: 'Dlaczego to dobre dla kopii zapasowej',
          p3: 'Kopia leży obok Twoich haseł, na każdym urządzeniu, którego używasz. Kup nowy telefon, zaloguj się, a będzie tam.'
        },
        cloud: {
          title: 'Czym jest chmura?',
          description: 'Twoje pliki, przechowywane online.',
          h1: 'Pliki, które idą za Tobą',
          p1: 'Przechowuje Twoje pliki w internecie, a nie tylko w telefonie, więc są nadal dostępne, gdy telefon się zgubi lub zepsuje.',
          h2: 'Pewnie już to masz',
          p2: "iPhone'y mają iCloud Drive, a telefony z Androidem Dysk Google. Dropbox działa na obu.",
          h3: 'Dlaczego to dobre dla kopii zapasowej',
          p3: 'Najpierw blokujemy kopię Twoim hasłem, więc plik na Twoim dysku jest bezużyteczny dla innych. Otworzysz go tylko Ty.'
        }
      }
    },
    sync: {
      title: 'BSV Wallet Sync',
      justNow: 'przed chwilą',
      minAgo: '{{n}} min temu',
      hourAgo: '{{n}} godz. temu',
      dayAgo: '{{n}} d. temu',
      line: {
        unavailable: 'Niedostępne w tej wersji',
        noSeed: 'Niedostępne: ten portfel nie ma frazy odzyskiwania',
        off: 'Wyłączone. Nowe płatności nie są zapisywane.',
        syncing: 'Synchronizowanie…',
        offline: 'Czekamy na połączenie',
        failed: 'Nie udało się zsynchronizować. Wkrótce spróbujemy ponownie.',
        syncedAt: 'Aktualne, {{ago}}',
        synced: 'Aktualne',
        waiting: 'Uruchamianie…'
      },
      on: 'Sync jest włączony',
      off: 'Sync jest wyłączony',
      offDetail: 'Nowe płatności nie są teraz zapisywane. Zsynchronizowana kopia zostaje, dopóki jej nie usuniesz.',
      turnOffTitle: 'Wyłączyć Sync?',
      turnOffBody:
        'Twoja fraza odzyskiwania przywraca Twoje pieniądze, ale nie wszystko: bez Sync część historii tego portfela i szczegółów potrzebnych do wydawania reszty nie da się przywrócić na nowym telefonie.',
      turnOff: 'Wyłącz',
      keysUnreadable: 'Nie udało się odczytać kluczy Twojego portfela. Odblokuj portfel i spróbuj ponownie.',
      deleted: 'Zsynchronizowana kopia została usunięta.',
      nothingToDelete: 'Nie było nic do usunięcia.',
      deleteFailed: 'Nie udało się usunąć zsynchronizowanej kopii. Sprawdź połączenie i spróbuj ponownie.',
      deleteTitle: 'Usunąć zsynchronizowaną kopię?',
      deleteBody:
        'To usuwa wszystko, co Sync zapisał dla tego portfela, i wyłącza Sync. Twoje pieniądze zostają w portfelu.',
      heroTitle: 'Nigdy nie trać historii',
      heroBody:
        'Sync przechowuje zaszyfrowaną kopię płatności, notatek i kontaktów tego portfela. Kup nowy telefon lub zainstaluj ponownie, przywróć za pomocą frazy odzyskiwania lub fragmentów, a wszystko wróci.',
      pointEncrypted:
        'Szyfrowana end-to-end własnym kluczem Twojego portfela. Otworzy ją tylko Twoja fraza lub fragmenty.',
      pointFree: 'Darmowy i włączony, dopóki go nie wyłączysz',
      pointDelete: 'Wyłącz i usuń w dowolnej chwili',
      thisWallet: 'Synchronizuj ten portfel',
      now: 'Synchronizuj teraz',
      planLabel: 'Plan: Darmowy.',
      plan: 'Plan',
      free: 'Darmowy',
      deleting: 'Usuwanie…',
      deleteCopy: 'Usuń zsynchronizowaną kopię'
    },
    sweep: {
      failed:
        'Krok nie powiódł się w połowie. Najpierw sprawdź Aktywność, potem sprawdź ponownie: wszystko, co zostało na starym kluczu, zostanie znalezione ponownie.',
      none: 'Nic nie przeniesiono. Monety nadal są na starym kluczu, więc możesz spróbować ponownie.',
      partial:
        'Przeniesiono tylko część. Reszta nadal jest na starym kluczu: sprawdź ponownie, aby przenieść to, co zostało.',
      busy: 'Sieć była zajęta. Poczekaj minutę, zanim sprawdzisz ponownie.',
      tokens_one:
        '{{count}} wyjście o wartości jednego satoshi wygląda na token i zostało tam, gdzie było. Zachowaj stary klucz, aby je osiągnąć.',
      tokens_few:
        '{{count}} wyjścia o wartości jednego satoshi wyglądają na tokeny i zostały tam, gdzie były. Zachowaj stary klucz, aby je osiągnąć.',
      tokens_many:
        '{{count}} wyjść o wartości jednego satoshi wygląda na tokeny i zostało tam, gdzie były. Zachowaj stary klucz, aby je osiągnąć.',
      tokens_other:
        '{{count}} wyjścia o wartości jednego satoshi wygląda na tokeny i zostało tam, gdzie było. Zachowaj stary klucz, aby je osiągnąć.',
      dust_one: '{{count}} moneta była warta mniej niż opłata za jej przeniesienie i została.',
      dust_few: '{{count}} monety były warte mniej niż opłata za ich przeniesienie i zostały.',
      dust_many: '{{count}} monet było wartych mniej niż opłata za ich przeniesienie i zostało.',
      dust_other: '{{count}} monety było wartych mniej niż opłata za jej przeniesienie i zostało.',
      other_one: '{{count}} wyjście nie jest zwykłą płatnością i zostało. Zachowaj stary klucz.',
      other_few: '{{count}} wyjścia nie są zwykłą płatnością i zostały. Zachowaj stary klucz.',
      other_many: '{{count}} wyjść nie jest zwykłą płatnością i zostało. Zachowaj stary klucz.',
      other_other: '{{count}} wyjścia nie jest zwykłą płatnością i zostało. Zachowaj stary klucz.'
    },
    history: {
      failedTitle: 'Historia nie została przywrócona',
      failedBody:
        'Sync nie mógł przywrócić płatności i salda Twojego portfela. Spróbuj ponownie albo otwórz portfel bez nich. Bez nich portfel może tu wyglądać na pusty, ale Twoje pieniądze nadal są w blockchainie.',
      skip: 'Kontynuuj bez historii',
      stillFailed: 'Sync nadal nie odpowiada. Spróbuj ponownie za minutę.',
      skipped:
        'Twój portfel jest otwarty, bez historii. Saldo i dawne płatności mogą tu nie być widoczne. Twoje pieniądze nadal są w blockchainie.',
      restored: 'Twoje płatności i kontakty wróciły z Sync.',
      restoredUnchecked:
        'Twoja historia wróciła z Sync, choć jej najnowszej części nie dało się sprawdzić. Dogoni resztę.',
      noBackup: 'Ten portfel nie miał historii w Sync, więc zaczyna od zera.',
      noSeed: 'Ten portfel nie ma frazy odzyskiwania, więc nie ma historii w Sync. Zaczyna od zera.',
      pending: 'Jego historia może być jeszcze w drodze. Sprawdź saldo i płatności za chwilę.'
    },
    sheet: {
      titleAck: 'Zrób kopię',
      titleSlices: 'Fragmenty klucza',
      titlePhrase: 'Fraza odzyskiwania',
      titleVerify: 'Sprawdź kopię zapasową',
      titleYourSlices: 'Twoje fragmenty klucza',
      titleCheckSlices: 'Sprawdź swoje fragmenty',
      titleDone: 'Kopia zapasowa',
      cantConfirm: 'Nie udało się potwierdzić, że to Ty. Spróbuj ponownie, gdy będziesz gotowy.',
      notRecorded: 'Nie udało się zapisać Twojej kopii zapasowej. Sprawdź połączenie i spróbuj ponownie.',
      printCancelled: 'Drukowanie anulowano. Nic nie zapisano.',
      cantSplit: '24-słowowej frazy tego portfela nie można podzielić na fragmenty. Zrób kopię za pomocą frazy.',
      twoThings: 'Zrób kopię dwóch rzeczy',
      needsBoth: 'Nowy telefon potrzebuje obu.',
      partKey: '1 · TWÓJ KLUCZ',
      keyLine: 'Otwiera Twój portfel. Zachowaj jedno albo oba dla większego bezpieczeństwa. Tylko Ty możesz.',
      showPhrase: 'Pokaż moją frazę',
      showSlices: 'Pokaż moje fragmenty',
      partData: '2 · DANE TWOJEGO PORTFELA',
      dataLine: 'Twoje płatności i kontakty, których sam klucz nie odzyska.',
      onByDefault: 'Domyślnie włączona',
      syncOff: 'Wyłączona: włącz ją albo zachowaj własną kopię poniżej',
      exporting: 'Eksportowanie…',
      export: 'Wyeksportuj kopię',
      exportNote:
        'Niezaszyfrowana, więc trzymaj ją w prywatnym miejscu. Ustawienia › Zaawansowane przywracają ją z powrotem.',
      confirming: 'Potwierdzanie, że to Ty…',
      hexIntro:
        'Ten portfel został przywrócony z klucza, więc zapisujesz właśnie jego klucz. Przepisuj go uważnie, po cztery znaki naraz.',
      wordsIntro: 'Zapisuj je po cztery naraz. Dotknij słów, aby zobaczyć je w powiększeniu.',
      showLarge: 'Pokaż wszystkie słowa w powiększeniu',
      hideAgain: 'Ukryj ponownie',
      copyPhrase: 'Kopiuj frazę odzyskiwania',
      printPhrase: 'Drukuj frazę odzyskiwania',
      print: 'Drukuj',
      keepingSafe: 'Bezpieczne przechowywanie',
      writtenIt: 'Zapisano',
      writeFour: 'Zapisuj je po 4 naraz',
      pickWords: 'Wybierz właściwe słowa, aby potwierdzić, że bezpiecznie zapisano frazę.',
      wordNum: 'Słowo nr {{n}}',
      notWord: 'To nie jest słowo nr {{n}}. Sprawdź kartkę.',
      saving: 'Zapisywanie…',
      confirm: 'Potwierdź kopię zapasową',
      slicesIntro:
        'Twój klucz, podzielony na trzy. Dowolne dwa przywracają ten portfel.\nKażdy fragment drukuje się jako kod QR na osobnej stronie.',
      sliceOf: 'Fragment {{n}} z 3',
      keepingThemSafe: 'Bezpieczne przechowywanie',
      printSlices: 'Drukuj moje 3 fragmenty',
      checkPages:
        'Sprawdź kartki, zanim przejdziesz dalej: trzy fragmenty, każdy z własnym kodem QR. Zeskanowanie dowolnych dwóch przywraca ten portfel.',
      allPrinted: 'Wydrukowano wszystkie 3 fragmenty. Będę je trzymać w różnych miejscach.',
      printAgain: 'Drukuj ponownie',
      backedUp: 'Portfel ma kopię zapasową',
      doneSlices: 'Trzymaj każdy fragment w innym miejscu. Dowolne dwa przywrócą portfel.',
      donePhrase: 'Trzymaj kartkę w bezpiecznym miejscu. Słowa możesz tu zobaczyć ponownie w każdej chwili.',
      thisWallet: 'Ten portfel',
      whereToKeep: 'Gdzie to trzymać',
      keepSafe1: 'Sprawdź, czy nikt nie widzi Twojego ekranu, nawet zza ramienia ani w kamerze za Tobą.',
      keepSafe2: 'Nigdy nie wpisuj ich na stronie ani w aplikacji i nie udostępniaj.',
      keepSafe3: 'Nikt z BSV Wallet nigdy o nie nie poprosi.',
      keepSafe4: 'Nie rób zrzutu ekranu. Zdjęcia można przypadkiem udostępnić.',
      keepSafe5:
        'Skopiowane słowa zostają w schowku, skąd mogą je odczytać inne aplikacje. Papier jest bezpieczniejszy.',
      slicePlace1: 'Zachowaj ten: kartka w domu',
      slicePlace2: 'Zachowaj ten: menedżer haseł',
      slicePlace3: 'Zachowaj ten: zaufana osoba',
      sliceHint1: 'Daj jeden komuś zaufanemu i powiedz, do czego służy.',
      sliceHint2: 'Nie trzymaj fragmentu razem z telefonem, w portfelu ani w torbie.',
      sliceHint3: 'Tylko zwykłe etykiety: nic, co mówi „krypto” lub „portfel”.',
      sliceHint4: 'Raz w roku sprawdź, czy nadal możesz znaleźć co najmniej dwa.',
      storeHint1:
        'Trzymaj kartkę w miejscu, do którego dostęp masz tylko Ty, na przykład w zamkniętej szufladzie lub w sejfie.',
      storeHint2: 'Nie trzymaj jej razem z telefonem, w portfelu ani w torbie.',
      storeHint3: 'Zapisz drugą kopię i trzymaj ją gdzie indziej, na wypadek pożaru lub powodzi.',
      storeHint4: 'Nie opisuj jej jako „krypto” ani „portfel”. Zwykła kartka przyciąga mniej uwagi.',
      storeHint5: 'Nigdy nie wpisuj jej w telefonie ani na komputerze, nawet w notatkach.',
      storeHint6: 'Powiedz komuś zaufanemu, gdzie jest, ale nie co na niej jest.'
    },
    import: {
      title: 'Importuj portfel',
      titleDone: 'Portfel zaimportowany',
      titleOld: 'Pieniądze ze starego portfela',
      ownBackup:
        'To kopia zapasowa BSV Wallet, a ten telefon ma już portfel. Import nigdy nie zastępuje portfela. Aby przywrócić tę kopię, zrób kopię tego portfela, a potem zapomnij go w Ustawienia › Zapomnij portfel.',
      electrumSeed:
        'Te słowa są w formacie własnym ElectrumSV, którego BSV Wallet nie potrafi odczytać. W tamtym portfelu wyślij monety na adres swojego BSV Wallet albo wyeksportuj klucz prywatny i zaimportuj go tutaj.',
      unrecognised:
        'To nie jest fraza odzyskiwania ani klucz prywatny, które BSV Wallet rozpoznaje. Sprawdź słowa i ich kolejność.',
      looksKey: 'Klucz prywatny',
      looksPhrase: 'Fraza z {{n}} słów',
      looksSlice: 'Fragment klucza',
      looksSlices: 'Fragmenty klucza: {{n}}',
      kind: {
        w12: 'Fraza 12-słowowa',
        w24: 'Fraza 24-słowowa',
        key: 'Klucz prywatny',
        slices: 'Fragmenty klucza'
      },
      example: {
        w12: 'Pokaż przykładową frazę 12-słowową',
        w24: 'Pokaż przykładową frazę 24-słowową',
        key: 'Pokaż przykładowy klucz prywatny'
      },
      scanYourSlices: 'Zeskanuj swoje fragmenty klucza',
      tapToTry: '{{label}} · dotknij, by spróbować',
      watermarkW12: 'Wklej swoje 12 słów…',
      watermarkW24: '…lub swoje 24 słowa…',
      watermarkKey: '…lub klucz prywatny…',
      watermarkSlices: '…lub zeskanuj dwa fragmenty klucza',
      watermarkSlicesEg: 'dowolne dwa z Twoich trzech kodów QR',
      placeholder: '{{what}}\n\nNp. {{typed}}',
      headHere: 'Przenieś swoje monety',
      head: 'Przywróć swój portfel',
      introHere:
        'Wklej frazę odzyskiwania lub klucz prywatny innego portfela BSV albo zeskanuj kod QR klucza prywatnego. Jego monety trafią do portfela na tym telefonie. Nic tu nie jest zastępowane.',
      intro:
        'Wklej swoją frazę odzyskiwania lub klucz prywatny albo zeskanuj dwa z trzech fragmentów klucza lub kod QR klucza prywatnego. Słowa lub klucz z innego portfela BSV też działają: ich monety zostaną przeniesione.',
      whatHave: 'Co masz?',
      kindOfBackup: 'Rodzaj kopii zapasowej',
      fieldLabel: 'Fraza odzyskiwania lub klucz prywatny',
      hideKey: 'Ukryj klucz',
      showKey: 'Pokaż klucz',
      keepGoingHex: 'Dalej… klucz prywatny ma 64 znaki',
      keepGoingKey: 'Dalej… to wygląda na klucz prywatny',
      restoreAnyway: 'To są moje słowa z BSV Wallet: i tak przywróć ten portfel',
      scanSlices: 'Skanuj fragmenty klucza',
      scanQr: 'Zeskanuj kod QR',
      scanKeyHere: 'Zeskanuj kod QR klucza prywatnego z innego portfela.',
      biometricRefused: 'Telefon nie zezwolił na zapis portfela. Spróbuj ponownie i potwierdź, że to Ty.',
      importFailed: 'Nie udało się zaimportować portfela. Sprawdź, co wpisano, i spróbuj ponownie.',
      openFailed: 'Nie udało się otworzyć portfela. Spróbuj ponownie.',
      needWallet:
        'Najpierw utwórz portfel. Potem zaimportuj ten klucz z Twoje portfele › Importuj portfel, a jego monety zostaną przeniesione.',
      noNetwork: 'Klucza prywatnego nie można przenieść w tej sieci.',
      wrongNetwork:
        'Ten klucz jest dla {{key}}, a portfel działa w sieci {{wallet}}. Najpierw zmień sieć w Ustawienia › Zaawansowane.',
      keyOnlyUnmovable:
        'Ten klucz ma tylko monety, których nie da się przenieść: tokeny lub kwoty mniejsze niż opłata.',
      keyNoCoins: 'Ten klucz nie ma monet do przeniesienia.',
      keyCheckFailed:
        'Nie udało się teraz sprawdzić tego klucza. Nic nie zmieniono. Sprawdź połączenie i spróbuj ponownie.',
      wordsCheckFailed:
        'Nie udało się teraz sprawdzić tych słów. Nic nie zmieniono. Sprawdź połączenie i spróbuj ponownie.',
      recheckFailed: 'Nie udało się teraz tego sprawdzić. Spróbuj ponownie za minutę.',
      notSlice: 'To nie jest fragment klucza.',
      sliceScanned: 'Zeskanowano fragment {{n}} z {{total}}. Zeskanuj kolejny. {{hint}}',
      scanOne: 'Zeskanuj fragment klucza albo kod QR klucza prywatnego. {{hint}}',
      nothingLeft: 'Nie zostało nic do przeniesienia',
      noCoinsFound: 'Nie znaleziono monet',
      wordsOnlyUnmovable:
        'Te słowa mają tylko tokeny lub kwoty mniejsze niż opłata za ich przeniesienie. Nic nie zmieniono.',
      wordsNoCoins: 'Żaden starszy portfel nie trzyma monet pod tymi słowami. Nic nie zmieniono.',
      nowhere: 'Nie ma gdzie szukać',
      oldFromKey:
        'Ten portfel powstał z klucza prywatnego, a nie ze słów, więc żaden starszy portfel nie trzymał pod nim monet.',
      oldNoNetwork: 'W tej sieci nie można szukać starych monet.',
      nothingFound: 'Nic nie znaleziono',
      oldOnlyUnmovable:
        'Pod tymi słowami w starszym portfelu są tylko tokeny lub kwoty mniejsze niż opłata za ich przeniesienie.',
      oldNoCoins: 'Żaden starszy portfel nie trzyma monet pod słowami tego portfela.',
      didntFinish: 'To się nie zakończyło',
      lookFailed: 'Nie udało się teraz dokończyć sprawdzania. Nic nie zmieniono. Spróbuj ponownie za minutę.',
      looking: 'Szukanie Twoich monet',
      checkingOld: 'Sprawdzanie starszych portfeli, które Twoja fraza może otworzyć.',
      foundSoFar: 'Dotąd znaleziono {{amount}}',
      takesMinute:
        'To może potrwać minutę. Starsze portfele trzymają monety w wielu miejscach i każde jest sprawdzane. Nic jeszcze nie zmieniono.',
      found: 'Znaleziono {{amount}}',
      yourWallet: 'Twój portfel',
      previewRestore:
        'Te słowa pochodzą z innego portfela. Staną się Twoim portfelem na tym telefonie, a trzymane przez nie monety zostaną do niego przeniesione.',
      previewKey:
        'Ten klucz pochodzi z innego portfela. Jego monety trafią do {{name}}, a sam klucz nie jest zachowywany.',
      previewOld: 'Starszy portfel trzymał te monety pod słowami tego portfela. Trafią do {{name}}.',
      previewWords:
        'Te słowa pochodzą z innego portfela. Jego monety trafią do {{name}}. Nic na tym telefonie nie zostanie zastąpione.',
      from: 'Od {{name}}',
      coinsFound: 'Znaleziono monety',
      feeAbout: 'Opłata sieciowa, około',
      into: 'Do',
      yourPhoneWallet: 'Twój portfel na tym telefonie',
      youGet: 'Dostaniesz około',
      staysKey_one:
        '{{count}} wyjście zostaje tam, gdzie jest: tokeny lub kwoty mniejsze niż opłata. Zachowaj stary klucz, aby je osiągnąć.',
      staysKey_few:
        '{{count}} wyjścia zostają tam, gdzie są: tokeny lub kwoty mniejsze niż opłata. Zachowaj stary klucz, aby je osiągnąć.',
      staysKey_many:
        '{{count}} wyjść zostaje tam, gdzie są: tokeny lub kwoty mniejsze niż opłata. Zachowaj stary klucz, aby je osiągnąć.',
      staysKey_other:
        '{{count}} wyjścia zostaje tam, gdzie jest: tokeny lub kwoty mniejsze niż opłata. Zachowaj stary klucz, aby je osiągnąć.',
      staysWords_one:
        '{{count}} wyjście zostaje tam, gdzie jest: tokeny lub kwoty mniejsze niż opłata. Zachowaj stare słowa, aby je osiągnąć.',
      staysWords_few:
        '{{count}} wyjścia zostają tam, gdzie są: tokeny lub kwoty mniejsze niż opłata. Zachowaj stare słowa, aby je osiągnąć.',
      staysWords_many:
        '{{count}} wyjść zostaje tam, gdzie są: tokeny lub kwoty mniejsze niż opłata. Zachowaj stare słowa, aby je osiągnąć.',
      staysWords_other:
        '{{count}} wyjścia zostaje tam, gdzie jest: tokeny lub kwoty mniejsze niż opłata. Zachowaj stare słowa, aby je osiągnąć.',
      spendsKey:
        'To wydaje każdą monetę na tym kluczu. Nie używaj tego klucza ponownie: płatność wysłana na niego później nie trafi do tego portfela.',
      spendsWords:
        'To wydaje każdą monetę na tych słowach. Nie używaj tych słów ani portfela, z którego pochodzą: płatność wysłana tam później nie trafi do tego portfela.',
      bringIn: 'Przenieś',
      oneDevice: 'Używaj tego portfela na jednym urządzeniu',
      stopPhrase:
        'Zanim przejdziesz dalej, przestań używać tej frazy odzyskiwania na wszystkich innych urządzeniach. Po przywróceniu używaj jej tylko na tym telefonie.',
      stopWallet:
        'Zanim przejdziesz dalej, przestań używać tego portfela na wszystkich innych urządzeniach. Po przywróceniu używaj go tylko na tym telefonie — niezależnie od tego, czy przywracasz go słowami, kluczem prywatnym, czy fragmentami klucza.',
      multiDevice:
        'Używanie tego samego portfela na kilku urządzeniach może sprawić, że płatności i salda przestaną działać poprawnie. Przechowuj kopię zapasową do odzyskiwania w bezpiecznym miejscu.',
      promisePhrase: 'Nie będę dalej używać tej frazy odzyskiwania na żadnym innym urządzeniu.',
      promiseWallet: 'Nie będę dalej używać tego portfela na żadnym innym urządzeniu.',
      restore: 'Przywróć portfel',
      moving: 'Przenoszenie Twoich monet',
      keepOpen: 'Nie zamykaj BSV Wallet, dopóki to się nie skończy.',
      movedSoFar: 'Dotąd przeniesiono {{amount}}',
      onItsWay: '{{amount}} jest w drodze',
      sweptNote: 'Do {{name}}. Opłata sieciowa: {{fee}}. Widać to w Aktywności i rozlicza się jak każda płatność.',
      lookAgain: 'Sprawdź ponownie',
      restoring: 'Przywracanie Twojego portfela',
      stepSlices: 'Łączenie Twoich fragmentów klucza',
      stepWords: 'Sprawdzanie {{n}} słów',
      stepKey: 'Sprawdzanie klucza prywatnego',
      stepFinding: 'Szukanie Twojego portfela',
      stepHistory: 'Przywracanie salda i historii',
      stepReady: 'Portfel gotowy',
      historyOf: 'Historia {{n}} z {{total}}',
      isBack: '{{name}} jest z powrotem',
      yourWalletCap: 'Twój portfel',
      syncBackup: 'Kopia Sync',
      syncBackupState: 'Kopia Sync: {{state}}',
      notBackup: 'To nie jest kopia zapasowa',
      checking: 'Sprawdzanie',
      nothing: 'Nic',
      state: {
        notBackup: 'to nie kopia',
        checking: 'sprawdzanie',
        waiting: 'oczekiwanie'
      },
      rowState: '{{name}}, ścieżka {{path}}: {{value}}',
      foundCoins_one: 'Znaleziono {{count}} monetę · {{amount}}',
      foundCoins_few: 'Znaleziono {{count}} monety · {{amount}}',
      foundCoins_many: 'Znaleziono {{count}} monet · {{amount}}',
      foundCoins_other: 'Znaleziono {{count}} monety · {{amount}}',
      sweeping: 'Przenoszenie',
      sent: 'Wysłano',
      failed: 'Nieudana',
      nothingToMove: 'Nie ma czego przenosić',
      transaction: 'Transakcja',
      transactionOf: 'Transakcja {{n}} z {{total}}',
      coinCount_one: '{{count}} moneta',
      coinCount_few: '{{count}} monety',
      coinCount_many: '{{count}} monet',
      coinCount_other: '{{count}} monety',
      lineLabel: '{{label}}: {{value}}'
    }
  },
  prefs: {
    paidToast: {
      named: '{{name}} zapłacił(a) Ci',
      anon: 'Otrzymano płatność',
      justNow: 'Dotarło przed chwilą',
      withNote: '„{{note}}” · Dotarło przed chwilą',
      inActivity: 'Jest już w Twojej aktywności'
    },
    notifyPrompt: {
      title: 'Powiadomienia',
      heading: 'Otrzymuj powiadomienia o płatnościach',
      body: 'Teraz telefon poprosi o zgodę na powiadomienia. Dzięki niej BSV Wallet powie Ci w chwili, gdy dotrze płatność, nawet gdy aplikacja jest zamknięta.'
    },
    about: {
      title: 'Dlaczego BSV Wallet',
      heading: 'Pieniądze, które przesyłają się jak wiadomość.',
      sub: 'Szybciej i taniej niż karta kredytowa, a klucze masz tylko Ty.',
      foundOdd: 'Coś wygląda dziwnie?',
      versus: {
        cost: {
          value: '<1¢',
          label: 'za płatność',
          rival: 'Karty kredytowe:',
          rivalValue: '3% + 30¢'
        },
        speed: {
          value: 'Sekundy',
          label: 'do rozliczenia',
          rival: 'Karty kredytowe:',
          rivalValue: 'dni'
        },
        details: {
          value: '0',
          label: 'dane osobowe',
          rival: 'Inni:',
          rivalValue: 'e-mail, dowód'
        }
      },
      reasons: {
        instant: {
          title: 'Natychmiast, jak gotówka',
          body: 'Pieniądze docierają w kilka sekund, o każdej porze, wszędzie.'
        },
        cheap: {
          title: 'Zatrzymaj więcej swoich pieniędzy',
          body: 'Poniżej centa za płatność, a nie 3% + 30¢ jak w karcie kredytowej.'
        },
        handle: {
          title: 'Bez umiejętności krypto',
          body: 'Płać pseudonimem, jak @john, a nie długim adresem.'
        },
        yours: {
          title: 'Twoje i tylko Twoje',
          body: 'Bez e-maila, telefonu i dowodu. Klucze masz tylko Ty.'
        },
        locked: {
          title: 'Zamknięte dla Ciebie',
          body: 'Klucze chroni Face ID lub kod dostępu Twojego telefonu.'
        },
        alerts: {
          title: 'Zawsze na bieżąco',
          body: 'Alert o każdej płatności, w chwili gdy dotrze.'
        }
      }
    },
    help: {
      title: 'Pomoc i wsparcie',
      description: 'Odpowiedzi na to, o co ludzie pytają najczęściej.',
      quickHeading: 'SZYBKIE ODPOWIEDZI',
      feedbackTitle: 'Wyślij opinię',
      feedbackBody: 'Powiedz zespołowi, co działa, a co nie',
      foundOdd: 'Coś wygląda dziwnie?',
      payments: {
        q: 'Jak długo trwają płatności?',
        a: 'Płatności między użytkownikami BSV Wallet docierają w kilka sekund, o każdej porze dnia. Aktywność pokazuje prawdziwy status każdej, dopóki nie zostanie rozliczona.'
      },
      fees: {
        q: 'Jakie są opłaty?',
        a: 'BSV Wallet nie pobiera opłat za wysyłanie ani odbieranie. Każda płatność niesie niewielką opłatę sieciową, zwykle znacznie poniżej centa.'
      },
      safe: {
        q: 'Czy moje pieniądze są bezpieczne?',
        a: 'Klucze do Twojego portfela masz tylko Ty. Są na tym telefonie, za Face ID lub kodem dostępu, a fraza odzyskiwania lub fragmenty klucza przywracają je na innym. BSV Wallet nie widzi ani nie przenosi Twoich pieniędzy.'
      },
      newPhone: {
        q: 'Jak przenieść się na nowy telefon?',
        a: 'Na nowym telefonie dotknij „Używasz już BSV Wallet? Zaloguj się”, a potem wpisz frazę odzyskiwania lub zeskanuj dwa fragmenty klucza. Sync przywróci Twoje płatności i kontakty.'
      },
      wrongPerson: {
        q: 'Pieniądze trafiły do niewłaściwej osoby',
        a: 'Wysłanych płatności nie można cofnąć, więc poproś odbiorcę o odesłanie. Płatność, która wciąż czeka na wysłanie, można anulować w jej szczegółach w Aktywności.'
      },
      yubikey: {
        q: 'Jakie klucze YubiKey działają z moim sejfem?',
        a: "Używaj kluczy YubiKey działających przez NFC, które przykładasz do tyłu telefonu. iPhone odczyta YubiKey tylko przez NFC. Klucz wpinany wyłącznie do USB-C działa na Androidzie, ale nie otworzy Twojego sejfu na iPhonie. Jeśli kiedykolwiek możesz użyć iPhone'a, skonfiguruj co najmniej jeden klucz NFC."
      }
    },
    forget: {
      title: 'Na pewno?',
      questionAll: 'Zapomnieć wszystkie portfele ({{total}}) na tym urządzeniu?',
      questionOne: 'Zapomnieć ten portfel na tym urządzeniu?',
      points: {
        safe: {
          title: 'Twoje pieniądze pozostają bezpieczne.',
          body: 'Jest w blockchainie, a nie na tym telefonie.'
        },
        phrase: {
          title: 'Fraza odzyskiwania to jedyna droga powrotna.',
          body: 'Jego 12 słów (lub dwa fragmenty klucza) przywracają go na dowolnym telefonie, razem z każdym portfelem z niego utworzonym.'
        },
        startOver: {
          title: 'Zaczniesz od nowa.',
          body: 'Aplikacja wraca do ekranu powitalnego.'
        }
      },
      notBackedUp: 'Ten portfel nie ma kopii zapasowej.',
      notBackedUpBody: 'Bez frazy odzyskiwania pieniądze przepadną.',
      backUpNow: 'Zrób kopię teraz',
      confirmAll: 'Mam kopię frazy odzyskiwania, którą dzielą te portfele',
      confirmOne: 'Mam kopię frazy odzyskiwania tego portfela',
      buttonAll: 'Zapomnij wszystkie portfele',
      buttonOne: 'Zapomnij portfel',
      toastAll: 'Wszystkie portfele zapomniane na tym urządzeniu',
      toastAllBody: 'Przywrócisz je w każdej chwili za pomocą frazy odzyskiwania.',
      toastOne: 'Portfel zapomniany na tym urządzeniu',
      toastOneBody: 'Przywrócisz go w każdej chwili za pomocą frazy odzyskiwania.',
      failed: 'Nie udało się w pełni usunąć portfela z tego telefonu. Spróbuj ponownie.'
    },
    remove: {
      titleBlocked: 'Nie można jeszcze zapomnieć {{name}}',
      titleAsk: 'Zapomnieć {{name}}?',
      body: '{{name}} zostanie usunięty z tego telefonu, a Twoje pozostałe portfele zostaną. Nic w nim nie ma, a Twoja fraza odzyskiwania może go przywrócić.',
      handleNote:
        'Jego pseudonim {{handle}} zostanie zwolniony. Przez 30 dni nikt inny nie może go zająć; potem może każdy.',
      button: 'Zapomnij {{name}}',
      toast: '{{name}} zapomniany na tym urządzeniu',
      toastBody: 'Twoja fraza odzyskiwania może go przywrócić.',
      problem: {
        funds: 'Wciąż ma pieniądze lub stablecoiny. Najpierw wyślij je do innego portfela.',
        pending:
          'Płatność jest jeszcze w toku albo czeka na wysłanie lub zaksięgowanie. Spróbuj ponownie, gdy wszystko się zakończy.',
        network:
          'Ma też pieniądze lub niedokończone płatności w innej sieci. Przełącz go na tę sieć, opróżnij go tam i spróbuj ponownie.',
        check: 'Nie udało się sprawdzić tego portfela, więc nic nie usunięto. Spróbuj ponownie.',
        offline: 'Połącz się z internetem, aby zapomnieć portfel.',
        handle:
          'Nie udało się zwolnić jego pseudonimu albo zmiana wciąż się kończy. Sprawdź połączenie i spróbuj ponownie. Nic nie usunięto.',
        failed: 'Nie udało się zapomnieć tego portfela. Spróbuj ponownie.'
      }
    },
    currency: {
      titleAsking: 'Jaka waluta?',
      descriptionAsking:
        'Potwierdzenia i zestawienia przeliczają bitcoin po kursie z danego dnia. Wybierz walutę, w której prowadzisz księgi. Możesz to później zmienić w Ustawieniach.',
      title: 'Waluta wyświetlania',
      description: 'Twoje całkowite saldo i przeliczenia są pokazywane w tej walucie.',
      toast: 'Sumy są teraz pokazywane w {{code}}',
      rowLabel: '{{name}}, {{code}}',
      thisPhone: 'Ten telefon · {{code}}'
    },
    export: {
      title: 'Eksport do księgowości',
      description: 'Płatności tego portfela, jako plik do udostępnienia.',
      headingPeriod: 'OKRES',
      headingPayments: 'PŁATNOŚCI',
      headingAmounts: 'KWOTY',
      headingFormat: 'FORMAT',
      headingRecent: 'OSTATNIE',
      periods: {
        last30: 'Ostatnie 30 dni',
        thisYear: 'Ten rok',
        allTime: 'Cały czas',
        custom: 'Własny zakres'
      },
      types: {
        all: 'Wszystkie płatności',
        received: 'Otrzymano',
        sent: 'Wysłano'
      },
      formats: {
        csv: {
          label: 'Arkusz kalkulacyjny (CSV)',
          hint: 'Otwiera się w Excelu, Numbers lub Arkuszach Google'
        },
        pdf: {
          label: 'Zestawienie (PDF)',
          hint: 'Do czytania, drukowania lub przesłania dalej'
        }
      },
      inCurrency: 'W {{code}}',
      inMoney: 'W walucie',
      inBsv: 'W BSV',
      preparing: 'Przygotowywanie…',
      counting: 'Liczenie…',
      nothing: 'Nie ma nic do wyeksportowania',
      exportCount_one: 'Eksportuj {{count}} płatność',
      exportCount_few: 'Eksportuj {{count}} płatności',
      exportCount_many: 'Eksportuj {{count}} płatności',
      exportCount_other: 'Eksportuj {{count}} płatności',
      ready: 'Eksport gotowy',
      saved_one: 'Zapisano {{count}} płatność jako {{format}}.',
      saved_few: 'Zapisano {{count}} płatności jako {{format}}.',
      saved_many: 'Zapisano {{count}} płatności jako {{format}}.',
      saved_other: 'Zapisano {{count}} płatności jako {{format}}.',
      setsAgain: 'Ustawia je ponownie',
      showBitcoinOnly: 'Pokaż tylko bitcoin',
      range: '{{from}} – {{to}}',
      start: 'Od',
      today: 'dziś',
      recentLine_one: '{{wallet}} · {{count}} płatność · {{when}}',
      recentLine_few: '{{wallet}} · {{count}} płatności · {{when}}',
      recentLine_many: '{{wallet}} · {{count}} płatności · {{when}}',
      recentLine_other: '{{wallet}} · {{count}} płatności · {{when}}',
      none: 'Brak płatności do wyeksportowania',
      failed: 'Nie udało się utworzyć eksportu. Spróbuj ponownie.'
    },
    statement: {
      documentTitle: 'Zestawienie BSV Wallet',
      kind: 'Zestawienie konta',
      wallet: 'Portfel',
      period: 'Okres',
      network: 'Sieć',
      networkMain: 'Bitcoin SV mainnet',
      networkTest: 'Bitcoin SV testnet',
      made: 'Utworzono {{date}}',
      received: 'Otrzymano',
      sent: 'Wysłano',
      net: 'Netto',
      balanceToday: 'Saldo dziś',
      running: 'Zestawienie konta · {{wallet}} · {{period}}',
      thisWallet: 'Ten portfel',
      columnDate: 'Data',
      columnPayment: 'Płatność',
      columnCounterparty: 'Kontrahent',
      columnStatus: 'Status',
      fee: 'opłata {{amount}}',
      netForPeriod: 'Netto za okres',
      paymentCount_one: '{{count}} płatność',
      paymentCount_few: '{{count}} płatności',
      paymentCount_many: '{{count}} płatności',
      paymentCount_other: '{{count}} płatności',
      theStart: 'początek',
      today: 'dziś',
      range: '{{from}} – {{to}}',
      paymentSent: 'Płatność wysłana',
      paymentReceived: 'Płatność odebrana',
      footMade: 'Utworzone na tym telefonie przez BSV Wallet dnia {{date}} na podstawie własnego zapisu tego portfela.',
      footPublic:
        'Każda płatność tutaj jest w publicznym blockchainie: identyfikator pod każdą to jej transakcja, którą każdy może wyszukać.',
      footRateToday:
        'Kwoty w {{currency}} używają kursu zapisanego przez ten telefon w chwili płatności, a tam, gdzie go nie ma, dzisiejszego.',
      footRateEach: 'Kwoty w {{currency}} przeliczono po kursie zapisanym przez ten telefon w chwili każdej płatności.',
      footBitcoin: 'Kwota w bitcoinach obok każdej sumy to dokładna wartość zapisana w blockchainie.',
      footPending: 'Płatności jeszcze w drodze są uwzględnione i oznaczone.',
      csv: {
        date: 'Data',
        direction: 'Kierunek',
        description: 'Opis',
        counterparty: 'Kontrahent',
        counterpartyId: 'ID kontrahenta',
        feeSatoshis: 'Opłata (satoshi)',
        status: 'Status',
        transactionId: 'ID transakcji',
        received: 'Otrzymano',
        sent: 'Wysłano'
      }
    },
    advanced: {
      title: 'Zaawansowane',
      description: 'Sieć, rozgłaszanie i narzędzia deweloperskie',
      network: 'Sieć',
      switching: 'Przełączanie…',
      arc: 'Punkt końcowy ARC',
      messageBox: 'Serwer skrzynki wiadomości',
      off: 'Wył.',
      configured: 'Skonfigurowano',
      autoSpend: 'Limit automatycznych wydatków',
      trust: 'Sieć zaufania',
      check: 'Sprawdź portfel',
      storage: 'Pamięć',
      checking: 'Sprawdzanie…',
      importData: 'Importuj dane portfela',
      importing: 'Importowanie…',
      fromExport: 'Z eksportu',
      debugging: 'Debugowanie',
      debuggingValue: 'Dzienniki i zadania',
      onNetwork: 'Teraz w sieci {{network}}',
      switchFailed: 'Sieć się nie zmieniła. Spróbuj ponownie.',
      importFailed: 'Ten plik nie został zaimportowany.',
      networkDescription: 'Monety testnet i teratest nie mają wartości: służą do wypróbowania płatności.',
      arcDescription: 'Gdzie rozgłaszane są transakcje {{network}}.',
      needsToken: 'Wymaga tokenu',
      customUrl: 'Własny adres URL',
      apiToken: 'Token API',
      optional: 'Opcjonalnie',
      apply: 'Zastosuj',
      resetDefault: 'Przywróć domyślne',
      tokenAgain: 'Wpisz ponownie token API dla nowego punktu końcowego',
      saveFailed: 'Nie udało się zapisać. Spróbuj ponownie.',
      resetFailed: 'Nie udało się zresetować. Spróbuj ponownie.',
      boxDescription: 'Wymagany do wysyłania i odbierania płatności na pseudonim.',
      serverUrl: 'Adres URL serwera',
      useDefault: 'Użyj domyślnego',
      useNone: 'Nie używaj serwera',
      spendDescription: 'Połączona strona może wydać tyle naraz bez pytania Cię o zgodę. 0 to wyłącza.',
      amount: 'Kwota ({{unit}})',
      zeroAmount: '0 {{unit}}'
    },
    appIcons: {
      dragon: 'Smok'
    },
    feedback: {
      topics: {
        payments: 'Płatności',
        speed: 'Szybkość',
        design: 'Wygląd',
        missing: 'Czegoś brakuje',
        other: 'Inne'
      },
      thanks: 'Dziękujemy!',
      ratingsLater: 'Oceny będą dostępne, gdy BSV Wallet pojawi się w sklepie.',
      enjoying: 'Podoba Ci się BSV Wallet?',
      askBody: 'Powiedz nam, co myślisz. Twoja opinia ulepsza BSV Wallet.',
      love: 'Uwielbiam to',
      dislike: 'Nie podoba mi się',
      thanksNote: 'Dziękujemy za opinię',
      thanksNoteBody: 'Trafia prosto do naszego zespołu.',
      saveFailed: 'Nie udało się tego zapisać',
      saveFailedBody: 'Spróbuj ponownie za chwilę.',
      titleHelp: 'Wyślij opinię',
      titlePrompt: 'Przykro nam to słyszeć',
      bodyHelp: 'Co działa, a co nie? Trafia prosto do naszego zespołu.',
      bodyPrompt: 'Co u Ciebie nie działa? Trafia prosto do naszego zespołu.',
      placeholder: 'Powiedz nam więcej (opcjonalnie)',
      moreLabel: 'Powiedz nam więcej',
      send: 'Wyślij opinię'
    },
    signin: {
      notCode: 'To nie jest kod logowania.',
      expired: 'Ten kod wygasł. Poproś stronę o nowy.',
      cantUseWhy: 'Tego kodu nie można użyć: {{reason}}',
      cantUse: 'Tego kodu nie można użyć.'
    },
    address: {
      title: 'Twój adres BSV',
      description: 'Dla portfela lub usługi, która nie obsługuje Twojego linku do płatności.',
      makeFailed: 'Nie udało się utworzyć adresu. Spróbuj ponownie.',
      testnetWarn: 'Adres testnet: nie wysyłaj tu monet mainnet',
      brought: '{{amount}} przeniesiono do Twojego portfela',
      nothingNew: 'Na tym adresie nie ma jeszcze nic nowego',
      checkFailed: 'Nie udało się teraz sprawdzić adresu. Spróbuj ponownie za chwilę.',
      copiedTest: 'Adres skopiowany. Tylko testnet, bez monet mainnet',
      copied: 'Adres skopiowany',
      qrLabel: 'Kod QR. Dotknij, by skopiować adres, {{address}}',
      copyLabel: 'Kopiuj swój adres, {{address}}',
      note: 'Tylko BSV. Płatności docierają same. Ten adres się nie zmienia, więc możesz udostępnić go raz i używać ponownie. Starsze adresy nadal działają.',
      noteTest:
        'Adres testnet. Tylko BSV. Płatności docierają same. Ten adres się nie zmienia, więc możesz udostępnić go raz i używać ponownie. Starsze adresy nadal działają.',
      receivedHere: 'Otrzymano tu {{amount}}',
      checking: 'Sprawdzanie…',
      checkNow: 'Sprawdź teraz, czy są płatności'
    },
    setupClip: {
      ios: 'Nagranie przejścia przez Ustawienia do Aplikacje, Safari, Rozszerzenia, z zaznaczaniem każdego dotkniętego wiersza',
      android:
        'Nagranie strony w Chrome opłacanej z tego portfela: strona prosi, portfel pokazuje, o co chodzi, Ty zatwierdzasz i wracasz do przeglądarki'
    }
  },
  vaultPqc,
  vault: {
    title: 'Sejf',
    firstWalletOnly: 'Sejf jest tylko w pierwszym portfelu na tym telefonie.',
    page: {
      setupInfo:
        'Twój sejf trzyma oszczędności za Twoimi kluczami YubiKey. Nic nie wychodzi bez jednego z nich przyłożonego do telefonu i dotknięcia jego styku.',
      overviewInfo:
        'Oszczędności trzymane osobno od codziennych wydatków. Przeniesienie pieniędzy do sejfu lub z niego wymaga jednego z Twoich kluczy YubiKey.',
      backUpFirst: 'Najpierw zrób kopię tego portfela. To jego fraza odzyskiwania przywraca sejf.',
      connectTitle: 'Połącz swoje klucze YubiKey',
      connectBody:
        'Twój sejf otwiera się kluczem YubiKey. Konfigurujesz dwa, jeden do użycia i zapasowy, więc trzymaj je w bezpiecznym miejscu.',
      whatsAYubiKey: 'Czym jest YubiKey?',
      aboutKeyDescription: 'Mały sprzętowy klucz, który potwierdza, że to naprawdę Ty.',
      seeYubikeys: 'Zobacz YubiKey na yubico.com',
      setUp: 'Skonfiguruj swój sejf',
      restoreExisting: 'Przywróć sejf, który już masz',
      inYourVault: 'W TWOIM SEJFIE',
      inYourVaultHidden: 'W Twoim sejfie, ukryte',
      inYourVaultAmount: 'W Twoim sejfie: {{amount}} BSV',
      protectedBy: 'Chronione Twoimi kluczami YubiKey',
      recentMoves: 'OSTATNIE PRZENIESIENIA',
      keysAndRecovery: 'Klucze i odzyskiwanie',
      moveIn: 'Przenieś pieniądze',
      takeOut: 'Wypłać pieniądze',
      movedToVault: 'Przeniesiono do Sejfu',
      movedToSpending: 'Przeniesiono na wydatki'
    },
    choose: {
      terms: 'Sejf blokuje pieniądze Twoimi własnymi kluczami YubiKey. Otwiera go dowolny z nich.',
      title: 'Wybierz ochronę',
      body: 'Dla tego sejfu wybierasz tylko raz.',
      how: 'Jak Cię chroni',
      limit: 'Co warto wiedzieć',
      use: 'Jak się go używa',
      pick: 'Wybierz, jeśli',
      ecdsa: {
        name: 'ECDSA z kluczem YubiKey',
        line: 'Klucz nigdy nie opuszcza Twojego YubiKey.',
        what: 'Czym jest ECDSA?',
        how: 'ECDSA to rodzaj podpisu, który dziś chroni większość cyfrowych pieniędzy. Twój YubiKey przechowuje klucz i nigdy go nie wydaje. Telefon wysyła mu płatność, a YubiKey odsyła podpis. Złośliwe oprogramowanie w telefonie nie ma klucza do kradzieży.',
        limit:
          'Wystarczająco silny komputer kwantowy albo luka, której nikt nie ujawnił, mogą kiedyś złamać ECDSA. Nie wiadomo o nikim, kto potrafi to dziś.',
        use: 'Przy każdej wypłacie wpisujesz PIN klucza i go dotykasz. Klucze możesz później dodawać lub wymieniać.',
        pick: 'Najważniejsze jest dla Ciebie to, by klucz był poza telefonem.'
      },
      pqc: {
        name: 'Postkwantowy',
        line: 'Stworzony, by oprzeć się komputerom kwantowym.',
        what: 'Czym jest kryptografia postkwantowa?',
        how: 'To kryptografia stworzona, by oprzeć się komputerom kwantowym. Ten sejf dodaje do zwykłego podpisu drugi, oparty na funkcjach skrótu. Pieniądze ruszają się tylko z oboma, więc samo złamanie ECDSA nie otwiera sejfu.',
        limit:
          'Ten podpis tworzy telefon, a nie YubiKey. Sekrety są przez chwilę w pamięci telefonu, podczas konfiguracji i przy każdej wypłacie. Złośliwe oprogramowanie w telefonie mogłoby je wtedy skopiować.',
        use: 'Jedno przyłożenie klucza wypłaca pieniądze, bez kodu PIN. Klucze wybierasz podczas konfiguracji i później nie można żadnego dodać ani wymienić. Konfiguracja usuwa też zawartość slotów dotykowych każdego klucza.',
        pick: 'Bardziej obawiasz się złamania ECDSA niż złośliwego oprogramowania w telefonie.'
      },
      restoreTitle: 'Który sejf chcesz odzyskać?'
    },
    aboutKey: {
      money: {
        h: 'Klucz do Twoich pieniędzy',
        p: 'YubiKey to małe urządzenie firmy Yubico, wielkości klucza do domu. Wpina się do USB-C albo przykłada do telefonu (NFC). Na iPhonie działa tylko przyłożenie, więc wybieraj klucze z NFC, jeśli możesz kiedyś go używać. Nie ma baterii i nic nie trzeba ładować.'
      },
      opens: {
        h: 'Jak otwiera Twój sejf',
        p: 'Przyłóż go do tyłu telefonu lub podłącz, wpisz jego PIN, a potem dotknij złotego styku, gdy zamiga. To dotknięcie jest zatwierdzeniem: bez klucza w ręku sejf pozostaje zamknięty.'
      },
      safer: {
        h: 'Dlaczego to bezpieczniejsze',
        p: 'Sekretu w środku nie da się skopiować, wyłudzić ani odczytać przez aplikację. Nawet ktoś z Twoim telefonem i kodem dostępu nie otworzy sejfu bez klucza.'
      },
      which: {
        h: 'Który wybrać',
        p: 'Wybierz YubiKey 5 z NFC. Klucz wpinany wyłącznie do USB-C nie działa na iPhonie. Konfigurujesz dwa, więc utrata jednego nigdy Cię nie zablokuje: zapasowy trzymaj w bezpiecznym miejscu.'
      }
    },
    eligibility: {
      noMnemonic:
        'Sejf wymaga portfela utworzonego z frazy odzyskiwania. Ten portfel został przywrócony z klucza, więc nie może go mieć.',
      unknown: 'Nie udało się sprawdzić tego portfela. Spróbuj ponownie.'
    },
    scan: {
      button: 'Skanuj blockchain w poszukiwaniu depozytów',
      scanning: 'Skanowanie blockchaina…',
      again: 'Skanuj ponownie',
      noneTitle: 'Nie znaleziono sejfu',
      noneBody: 'Blockchain nie pokazuje depozytów sejfu dla tego portfela.',
      apartTitle_one: 'Znaleziono 1 sejf, ale nie przywrócono go',
      apartTitle_few: 'Znaleziono sejfy ({{count}}), ale nie przywrócono ich',
      apartTitle_many: 'Znaleziono sejfów: {{count}}, ale nie przywrócono ich',
      apartTitle_other: 'Znaleziono sejfów: {{count}}, ale nie przywrócono ich',
      apartBody: 'Są odłożone poniżej. Nic z nich nie przywrócono.',
      unreachableTitle_one: 'Znaleziono 1 depozyt, którego Twoje klucze nie otworzą',
      unreachableTitle_few: 'Znaleziono {{count}} depozyty, których Twoje klucze nie otworzą',
      unreachableTitle_many: 'Znaleziono {{count}} depozytów, których Twoje klucze nie otworzą',
      unreachableTitle_other: 'Znaleziono {{count}} depozytu, których Twoje klucze nie otworzą',
      unreachableBody: 'Należą do wcześniejszej konfiguracji. Nic z nich nie przywrócono.',
      pendingTitle_one: '1 depozyt czeka na potwierdzenie',
      pendingTitle_few: '{{count}} depozyty czekają na potwierdzenie',
      pendingTitle_many: '{{count}} depozytów czeka na potwierdzenie',
      pendingTitle_other: '{{count}} depozytu czeka na potwierdzenie',
      pendingBody: 'Skanuj ponownie za kilka minut, gdy zostanie potwierdzony.',
      foundTitle_one: 'Znaleziono 1 depozyt',
      foundTitle_few: 'Znaleziono {{count}} depozyty',
      foundTitle_many: 'Znaleziono {{count}} depozytów',
      foundTitle_other: 'Znaleziono {{count}} depozytu',
      foundBody: 'Są z powrotem w Twoim sejfie. Sprawdź klucze, zanim przeniesiesz pieniądze.',
      incompleteTitle_one: 'Nie udało się sprawdzić 1 miejsca w blockchainie',
      incompleteTitle_few: 'Nie udało się sprawdzić {{count}} miejsc w blockchainie',
      incompleteTitle_many: 'Nie udało się sprawdzić {{count}} miejsc w blockchainie',
      incompleteTitle_other: 'Nie udało się sprawdzić {{count}} miejsca w blockchainie',
      incompleteBody: 'Niektóre depozyty mogą jeszcze nie być widoczne. Nic nie zmieniono. Skanuj ponownie za chwilę.',
      groupsConflict: 'Sejfy pasujące do tego portfela',
      groupsApart: 'Odłożone. Nie zostały przywrócone.',
      conflictTitle: 'Do tego portfela pasuje więcej niż jeden sejf',
      conflictBody:
        'Nic nie przywrócono. Przywróć za pomocą jednego ze swoich kluczy, aby odzyskać sejf, który ten klucz otwiera.',
      needsKeyTitle: 'Znaleziono sejf',
      needsKeyBody: 'Dotknij jednego z jego kluczy, aby go przywrócić.',
      groupsNeedKey: 'Znaleziono w blockchainie. Nic jeszcze nie przywrócono.',
      unreachable_one:
        'Znaleziono 1 depozyt, którego nie otworzy żaden z Twoich kluczy. Należy do wcześniejszej konfiguracji.',
      unreachable_few:
        'Znaleziono {{count}} depozyty, których nie otworzy żaden z Twoich kluczy. Należą do wcześniejszej konfiguracji.',
      unreachable_many:
        'Znaleziono {{count}} depozytów, których nie otworzy żaden z Twoich kluczy. Należą do wcześniejszej konfiguracji.',
      unreachable_other:
        'Znaleziono {{count}} depozytu, których nie otworzy żaden z Twoich kluczy. Należą do wcześniejszej konfiguracji.',
      ignoredSmall_one: 'Pominięto 1 bardzo małą płatność na adres Twojego sejfu.',
      ignoredSmall_few: 'Pominięto {{count}} bardzo małe płatności na adres Twojego sejfu.',
      ignoredSmall_many: 'Pominięto {{count}} bardzo małych płatności na adres Twojego sejfu.',
      ignoredSmall_other: 'Pominięto {{count}} bardzo małej płatności na adres Twojego sejfu.',
      twoSentences: '{{first}}. {{second}}',
      threeSentences: '{{first}}. {{second}} {{third}}',
      date: '{{day}} {{month}} {{year}}',
      months: {
        jan: 'sty',
        feb: 'lut',
        mar: 'mar',
        apr: 'kwi',
        may: 'maj',
        jun: 'cze',
        jul: 'lip',
        aug: 'sie',
        sep: 'wrz',
        oct: 'paź',
        nov: 'lis',
        dec: 'gru'
      },
      groupDeposits_one: '1 depozyt, utworzony {{created}}',
      groupDeposits_few: '{{count}} depozyty, utworzone {{created}}',
      groupDeposits_many: '{{count}} depozytów, utworzone {{created}}',
      groupDeposits_other: '{{count}} depozytu, utworzone {{created}}',
      groupKeys: 'Klucze: {{names}}'
    },
    progress: {
      checked_one: 'Sprawdzono 1 miejsce · {{percent}}%',
      checked_few: 'Sprawdzono {{count}} miejsca · {{percent}}%',
      checked_many: 'Sprawdzono {{count}} miejsc · {{percent}}%',
      checked_other: 'Sprawdzono {{count}} miejsca · {{percent}}%'
    },
    setupScan: {
      checking: 'Sprawdzanie w blockchainie Twojego sejfu…',
      slow: 'Skan może potrwać kilka minut. Nie zamykaj aplikacji, póki trwa.',
      checkingSlow:
        'Sprawdzanie blockchaina pod kątem Twojego sejfu… Skan może potrwać kilka minut. Nie zamykaj aplikacji, póki trwa.',
      scanningSlow: 'Skanowanie blockchaina… Skan może potrwać kilka minut. Nie zamykaj aplikacji, póki trwa.',
      lastScan: 'Ostatni skan: {{when}}',
      restore: 'Przywróć swój sejf',
      setUpAnyway: 'Skonfiguruj mimo to nowy sejf',
      anywayTitle: 'Skonfigurować bez pełnego sprawdzenia?',
      anywayBody:
        'Nie udało się sprawdzić całego blockchaina. Jeśli masz już sejf, najpierw go przywróć. Drugi sejf nie przenosi pieniędzy z pierwszego.',
      anywayGo: 'Skonfiguruj mimo to',
      anywayBack: 'Skanuj ponownie',
      notScannedTitle: 'Skonfigurować bez skanu?',
      notScannedBody:
        'Nie sprawdzono blockchaina pod kątem wcześniejszego sejfu. Jeśli już masz sejf, najpierw go przywróć. Drugi sejf nie przenosi pieniędzy z pierwszego.',
      notScannedBack: 'Najpierw skanuj',
      oldScanTitle: 'Skonfigurować bez nowego skanu?',
      oldScanBody:
        'Blockchain sprawdzono ostatnio {{when}}. Jeśli sejf powstał później, najpierw go przywróć. Drugi sejf nie przenosi pieniędzy z pierwszego.'
    },
    restore: {
      title: 'Przywróć swój sejf',
      intro: 'Fraza odzyskiwania znajduje Twój sejf w blockchainie. Przywraca go jeden z Twoich kluczy YubiKey.',
      withKey: 'Przywróć za pomocą klucza',
      withKeyBody: 'Przyłóż jeden ze swoich kluczy do telefonu. Odzyskasz sejf, który ten klucz otwiera.',
      withKeyTxids: 'Przywróć z tych ID',
      withKeyTxidsBody: 'Przyłóż jeden ze swoich kluczy do telefonu. Przywróci depozyty z tych transakcji.',
      pinLabel: 'PIN klucza',
      useThisOne: 'Użyj tego',
      restored_one: 'Przywrócono 1 depozyt',
      restored_few: 'Przywrócono {{count}} depozyty',
      restored_many: 'Przywrócono {{count}} depozytów',
      restored_other: 'Przywrócono {{count}} depozytu',
      keyChecked: 'Klucz sprawdzony. Twój sejf jest gotowy.',
      forgetTitle: 'Zapomnij tę konfigurację na tym telefonie',
      forgetBody: 'To usuwa sejf tylko z tego telefonu. Środki zostają w blockchainie, a nowe skanowanie je znajdzie.',
      forgetConfirm: 'Zapomnij',
      forgetDone: 'Konfiguracja zapomniana na tym telefonie',
      phaseScanning: 'Skanowanie blockchaina…',
      phaseConnecting: 'Przyłóż klucz do telefonu.',
      phaseCheckingPin: 'Odczytywanie klucza…',
      phaseTouch: 'Dotknij złotego styku na kluczu, gdy zamiga.'
    },
    txid: {
      title: 'Przywróć z ID transakcji',
      body: 'Jeśli skanowanie nie może odczytać adresu, wyszukaj go w eksploratorze bloków. Wklej ID każdej transakcji, która na niego zapłaciła.',
      label: 'ID transakcji',
      placeholder: 'Jedno ID w wierszu',
      explorer: 'Wyszukaj ten adres',
      button: 'Przywróć z tych ID',
      none: 'Wklej co najmniej jedno ID transakcji.',
      invalid_one: '1 z nich nie jest ID transakcji. ID ma 64 litery i cyfry.',
      invalid_few: '{{count}} z nich nie są ID transakcji. ID ma 64 litery i cyfry.',
      invalid_many: '{{count}} z nich nie jest ID transakcji. ID ma 64 litery i cyfry.',
      invalid_other: '{{count}} z nich nie jest ID transakcji. ID ma 64 litery i cyfry.',
      tooMany: 'Użyj najwyżej {{max}} ID naraz.'
    },
    key: {
      checked: 'Sprawdzony',
      notChecked: 'Niesprawdzony na tym telefonie',
      checkKey: 'Sprawdź klucz',
      checkOneFirst: 'Najpierw sprawdź jeden ze swoich kluczy. Podpisać może tylko sprawdzony klucz.',
      uncheckedNotice:
        'Te klucze nie zostały sprawdzone na tym telefonie: {{names}}. Sprawdź każdy z nich, zanim przeniesiesz pieniądze, albo go usuń.',
      discardBody: 'Klucz zostaje na YubiKey. Możesz dodać go ponownie.',
      fullBody:
        'Sejf blokuje się najwyżej pięcioma kluczami. Usuń klucz, którego już nie używasz. Nowy klucz zostanie aktywowany jednocześnie.',
      stagedStatus: 'Jeszcze nieaktywny',
      activateRelock: 'Aktywuj (wymaga ponownego zablokowania)',
      activateEmpty: 'Potwierdź jednym ze swoich kluczy',
      discardStaged: 'Usuń ten klucz',
      activatedToast: 'Nowy klucz jest aktywny.',
      activateBody: 'Nowy klucz może otworzyć ten sejf dopiero po tym kroku.',
      activateWait: 'Sprawdzanie, co jest w sejfie…',
      dropTitle: 'Pominąć niesprawdzone klucze?',
      dropBody:
        'Te klucze nie zostały sprawdzone na tym telefonie: {{names}}. Pieniądze pozostałe w sejfie nie będą się już nimi otwierać.',
      dropCheckFirst: 'Najpierw sprawdź klucze',
      blockedBody: 'Nowa blokada wymaga dwóch sprawdzonych kluczy. Wypłać wszystko albo dodaj nowy klucz.',
      depositBody: 'Sprawdź te klucze, zanim przeniesiesz pieniądze: {{names}}.',
      continueWithout: 'Kontynuuj bez nich',
      checkAnother: 'Sprawdź kolejny klucz',
      addKey: 'Dodaj klucz',
      withdrawAll: 'Wypłać wszystko',
      removeBalanceUnknown: 'Saldo sejfu nie jest jeszcze znane. Spróbuj ponownie za chwilę.',
      removeNeedsChecked:
        'Usunięcie tego klucza zostawiłoby mniej niż dwa klucze sprawdzone na tym telefonie. Najpierw sprawdź inny klucz, potem usuń ten.'
    },
    reset: {
      affirm: 'Jeśli zresetujesz ten klucz, wszystkie środki w sejfie używającym tego klucza przepadną na zawsze.',
      checking: 'Sprawdzanie w blockchainie, czy ten klucz otwiera jakiś sejf…',
      fundsTitle: 'Ten klucz otwiera sejf',
      fundsBody_one: 'Tym kluczem można otworzyć 1 depozyt ({{amount}}). Przywróć sejf zamiast resetować klucz.',
      fundsBody_few:
        'Tym kluczem można otworzyć {{count}} depozyty ({{amount}}). Przywróć sejf zamiast resetować klucz.',
      fundsBody_many:
        'Tym kluczem można otworzyć {{count}} depozytów ({{amount}}). Przywróć sejf zamiast resetować klucz.',
      fundsBody_other:
        'Tym kluczem można otworzyć {{count}} depozytu ({{amount}}). Przywróć sejf zamiast resetować klucz.',
      restore: 'Przywróć ten sejf',
      unknownTitle: 'Nie udało się sprawdzić blockchaina',
      unknownBody:
        'Klucz nie został zmieniony. Spróbuj ponownie. Jeśli zresetujesz go bez sprawdzenia, każdy sejf, który otwiera, przepadnie na zawsze.',
      resetAnyway: 'Zresetuj mimo to'
    },
    keys: {
      info: 'Klucze *YubiKey*, które otwierają Twój sejf. Zachowaj co najmniej *dwa*, aby utrata jednego nigdy Cię nie zablokowała. Fraza odzyskiwania przywraca sejf na nowym telefonie, ale otwierają go tylko te klucze.',
      addKey: 'Dodaj klucz',
      tapToForget: 'Dotknij, aby je zapomnieć',
      tapToRelock: 'Dotknij, aby zablokować ponownie',
      rowAdded: '{{status}} · dodano {{date}}',
      rowTap: '{{status}} · dotknij, aby zobaczyć opcje',
      exportData: 'Eksportuj dane portfela',
      disableTitle: 'Wyłącz sejf',
      disableSub: 'Gdy będzie pusty. Zapomina te klucze na tym telefonie.',
      renameTitle: 'Zmień nazwę klucza',
      keyName: 'Nazwa klucza',
      proveTitle: 'Zweryfikuj ten klucz',
      recovery: 'Odzyskiwanie',
      relockTitle: 'Zablokuj sejf ponownie',
      activateTitle: 'Aktywuj nowy klucz',
      activateNow: 'Aktywuj teraz',
      relockNow: 'Zablokuj ponownie teraz'
    },
    move: {
      title: 'Przenieś pieniądze',
      intoVault: 'Do sejfu',
      outOfVault: 'Z sejfu',
      spending: 'WYDATKI',
      vault: 'SEJF',
      amountLabel: 'Kwota w BSV',
      spendingBalance: 'Wydatki: {{amount}}',
      vaultBalance: 'W Twoim sejfie: {{amount}}',
      all: 'Wszystko',
      limits: 'Co najmniej {{min}} BSV. Opłata sieciowa to około {{fee}} BSV.',
      keyToTap: 'KLUCZ, KTÓRY PRZYŁOŻYSZ',
      keyBeingRemoved: 'Klucz jest właśnie usuwany. Najpierw dokończ to w Klucze i odzyskiwanie.',
      mainnetOnly: 'Pieniądze trafiają do sejfu tylko w sieci mainnet.',
      waiting: 'Czekamy na Twój klucz…',
      moveIn: 'Przenieś {{amount}} BSV do sejfu',
      enterAmount: 'Wpisz kwotę',
      takeAllOut: 'Wypłać wszystko',
      takeOut: 'Wypłać {{amount}} BSV',
      movedIn: 'Przeniesiono {{amount}} BSV do Twojego sejfu',
      movedOut: 'Przeniesiono {{amount}} BSV na wydatki'
    },
    browser: {
      title: 'Używaj tego portfela w {{browser}}',
      blurbIos: 'Dwa przełączniki, jednorazowo. Potem każda strona w Safari może poprosić ten portfel o zapłatę.',
      blurbAndroid:
        'Nie trzeba nic ustawiać. Strona w Chrome może poprosić ten portfel o zapłatę, a Ty odpowiadasz tutaj.',
      safariStep1:
        'Przejdź za nagraniem do <ui>Ustawienia › Aplikacje › Safari › Rozszerzenia</ui> i włącz <ui>BSV Wallet</ui>.',
      safariStep2:
        'Otwórz je i ustaw <ui>Zezwól na dostęp</ui> na <ui>Zawsze zezwalaj</ui>. Dopóki tego nie zrobisz, Safari ukrywa portfel przed każdą stroną.',
      chromeFlow:
        'Na stronie, która przyjmuje BSV, wybierz płatność tym portfelem. Chrome przekaże ją dalej, zatwierdzisz żądanie tutaj i od razu wrócisz.',
      chromeNotify:
        'Za pierwszym razem Android zapyta, czy ten portfel może wysyłać powiadomienia. Tak daje Ci znać, że strona czeka, gdy jesteś w Chrome. Jeśli odmówisz, prośba po prostu poczeka do następnego otwarcia portfela.',
      chromeVersion:
        'Wymaga Chrome 142 lub nowszego. Android nie może poręczyć, na jakiej stronie naprawdę jesteś, więc każda prośba pokazuje się jako niezweryfikowana, tak jak na nagraniu. Przeczytaj ją, zanim zatwierdzisz.',
      assure: 'Strona może tylko poprosić. Zatwierdzasz tutaj.'
    },
    requests: {
      callsThemselves: 'Nazywa się „{{name}}”',
      notInContacts: '{{name}} · nie ma w Twoich kontaktach',
      failed: 'To się nie udało. Spróbuj ponownie za chwilę.',
      youRequested: 'Poprosiłeś {{who}}',
      requestsYou: '{{who}} prosi',
      rowLabel: '{{title}}, {{amount}}, {{subtitle}}',
      rowStatus: {
        pending: 'Oczekuje',
        paid: 'Zapłacono',
        declined: 'Odrzucone',
        cancelled: 'Anulowane'
      },
      header: 'Żądanie',
      pill: {
        pending: 'Czeka na płatność',
        paid: 'Zapłacono',
        declined: 'Odrzucone',
        cancelled: 'Anulowane'
      },
      state: {
        pendingOut: 'Czeka na ich płatność',
        pendingIn: 'Czeka na Twoją płatność',
        paidOut: 'Zapłacono',
        paidIn: 'Zapłacono',
        declinedOut: 'Odrzucili to',
        declinedIn: 'Odrzucono',
        cancelledOut: 'Anulowano',
        cancelledIn: 'Anulowali to'
      },
      amountStatus: '{{amount}}, {{status}}',
      claimedPaid: 'Twierdzą, że zapłacili: jeszcze nie dotarło',
      factStatus: 'Status',
      factAsked: 'Poproszono',
      factPaid: 'Zapłacono',
      factClosed: 'Zamknięte',
      factNote: 'Notatka',
      pay: 'Zapłać {{amount}}',
      decline: 'Odrzuć',
      remind: 'Przypomnij: {{name}}',
      cancelRequest: 'Anuluj żądanie',
      declinedToast: '{{name}} zobaczy, że odrzucono',
      remindedToast: '{{name}} dostał(a) przypomnienie',
      cancelledToast: 'Żądanie anulowane',
      sentPayLink: '{{who}} wysłał(a) swój link do płatności',
      tapToPay: 'Dotknij, aby im zapłacić',
      requestsAmount: '{{who}} prosi o {{amount}}',
      tapToPayOrDecline: 'Dotknij, aby zapłacić lub odrzucić'
    },
    share: {
      titleRequest: 'Wyślij żądanie',
      titleLink: 'Wyślij swój link',
      description: 'Dostaną to w swoim BSV Wallet.',
      onePaymentOf: 'Jedna płatność w wysokości',
      anyAmount: 'Zapłać mi dowolną kwotę',
      searchPlaceholder: 'Nazwa lub @pseudonim',
      searchLabel: 'Szukaj kontaktów',
      noMatch: 'Nikt nie pasuje do „{{query}}”.',
      noContacts: 'Brak kontaktów. Dodaj kogoś po @pseudonimie w Kontaktach.',
      them: 'ich',
      pickPeople: 'Wybierz osoby',
      sendToOne: 'Wyślij do: {{name}}',
      sendToMany: 'Wyślij do osób: {{count}}',
      sentRequest: 'Żądanie wysłano do: {{who}}',
      sentLink: 'Link wysłano do: {{who}}',
      andOthers_one: '{{first}} i {{count}} inny',
      andOthers_few: '{{first}} i {{count}} inne',
      andOthers_many: '{{first}} i {{count}} innych',
      andOthers_other: '{{first}} i {{count}} innego',
      missed: 'Nie udało się: {{missed}}. Spróbuj ponownie.',
      findInActivity: 'Znajdziesz je w aktywności, dopóki nie zostanie opłacone.'
    }
  },
  home: {
    cards: {
      tour: {
        title: 'Zobacz przewodnik',
        body: 'Krótki przegląd tego, co robi wszystko na tym ekranie. Zajmuje dwadzieścia sekund.',
        cta: 'Pokaż mi, co jest co'
      },
      seed: {
        title: 'Zapisz swoją frazę',
        body: 'Jeśli zgubisz telefon, kopia zapasowa to jedyny sposób na odzyskanie pieniędzy. Zajmuje minutę.',
        cta: 'Zrób kopię teraz'
      },
      sync: {
        title: 'Zachowaj historię, gdziekolwiek jesteś',
        body: 'BSV Wallet Sync przechowuje zaszyfrowaną kopię wszystkich Twoich portfeli i płatności. Sync jest wyłączony, więc nowe płatności nie są zapisywane. Włącz go ponownie, aby zachować historię.',
        cta: 'Włącz Sync'
      },
      browser: {
        title: 'Używaj tego portfela w {{browser}}',
        bodyIos:
          'Włącz rozszerzenie Safari, a strona będzie mogła poprosić ten portfel o zapłatę. Portfel i tak za każdym razem pyta Cię najpierw.',
        bodyAndroid:
          'Strona w Chrome może poprosić ten portfel o zapłatę. Nie trzeba nic włączać, a portfel i tak za każdym razem pyta Cię najpierw.',
        ctaIos: 'Pokaż, jak',
        ctaAndroid: 'Jak to działa'
      }
    },
    smallCards: {
      spoken: '{{title}}. {{body}}. {{action}}',
      hide: 'Ukryj: {{title}}',
      tour: {
        title: 'Zobacz przewodnik',
        body: 'Co tu wszystko robi',
        action: 'Od'
      },
      seed: {
        title: 'Zapisz swoją frazę',
        body: 'Twoja jedyna droga powrotna',
        action: 'Zrób kopię'
      },
      sync: {
        title: 'Włącz Sync',
        body: 'Twoja historia na każdym telefonie',
        action: 'Włącz'
      },
      browser: {
        title: 'Użyj w {{browser}}',
        bodyIos: 'Włącz rozszerzenie',
        bodyAndroid: 'Płać w sieci',
        actionIos: 'Skonfiguruj',
        actionAndroid: 'Zobacz, jak'
      }
    },
    stack: {
      showCard: 'Pokaż kartę {{n}} z {{total}}',
      previous: 'Poprzednia karta',
      next: 'Następna karta',
      position: 'Karta {{n}} z {{total}}'
    },
    backupNudge: {
      title: 'Zrób kopię swoich kluczy',
      body: 'W Twoim portfelu są już pieniądze. Zapisz frazę odzyskiwania, aby je odzyskać, jeśli zgubisz ten telefon.',
      cta: 'Zrób kopię teraz'
    },
    checklist: {
      title: 'Skonfiguruj',
      progress: '{{done}} z {{total}}',
      hide: 'Ukryj listę kontrolną',
      again: 'Jeszcze raz'
    },
    keyLost: {
      title: 'Telefon usunął klucz portfela',
      body: 'Zmienił się Twój Face ID lub odcisk palca, więc ten telefon usunął klucz chroniący Twój portfel. Twoje pieniądze są bezpieczne. Aby znów otworzyć portfel, przywróć go za pomocą frazy odzyskiwania lub dwóch fragmentów klucza. Oszczędności w sejfie wymagają też jednego z Twoich kluczy YubiKey.',
      button: 'Przywróć mój portfel',
      confirmTitle: 'Przywrócić ten portfel?',
      confirmBody:
        'To usunie portfel z tego telefonu. Potem potrzebujesz frazy odzyskiwania lub dwóch fragmentów klucza. Bez nich portfela nie da się odzyskać.',
      confirmGo: 'Wyczyść i przywróć',
      failed: 'Nie udało się usunąć portfela z tego telefonu. Spróbuj ponownie.'
    },
    coinRow: {
      loading: 'Ładowanie',
      loadingLabel: '{{name}}, ładowanie',
      hiddenLabel: '{{name}}, saldo ukryte',
      label: '{{name}}, {{own}}',
      labelWorth: '{{name}}, {{own}}, {{worth}}'
    },
    balance: {
      label: 'CAŁKOWITE SALDO',
      spokenHidden: 'Saldo łączne, ukryte',
      spoken: 'Saldo łączne, {{amount}}',
      hint: 'Pokazuje w {{unit}}',
      show: 'Pokaż salda',
      hide: 'Ukryj salda',
      usDollars: 'Dolary amerykańskie'
    },
    topBar: {
      wallets: 'Twoje portfele',
      scan: 'Zeskanuj, aby się zalogować',
      searchLabel: 'Szukaj kontaktów, transakcji i więcej',
      search: 'Szukaj czegokolwiek',
      help: 'Pomoc i wsparcie'
    },
    wallets: {
      subscriptionNotMade:
        'Nie udało się utworzyć nowego portfela, więc subskrypcja nie została potwierdzona. Spróbuj ponownie.',
      numbered: 'Portfel {{n}}',
      switched: 'Przełączono na {{name}}',
      open: '{{name}}, otwórz',
      tapToOpen: 'Dotknij, aby otworzyć',
      edit: 'Edytuj {{name}}',
      import: 'Importuj portfel',
      create: 'Utwórz nowy portfel',
      ready: 'Twój nowy portfel jest gotowy. @{{handle}} jest zajmowany.',
      notMade: 'Nie udało się utworzyć nowego portfela. Spróbuj ponownie.'
    },
    handles: {
      notGranted: 'Nie przyznano @{{handle}}, więc subskrypcja nie została potwierdzona. {{why}}',
      notGrantedRetry: 'Nie przyznano @{{handle}}, więc subskrypcja nie została potwierdzona. Spróbuj ponownie.',
      lapseCard: {
        noHandle: {
          title: 'Twoja subskrypcja nie opłaca żadnego pseudonimu',
          bodyOld:
            '@{{old}} został zwolniony, a {{store}} przyjął za niego płatność. Możesz go odzyskać, dopóki jest zablokowany.',
          bodyNone:
            'Twoja subskrypcja {{store}} jest opłacona, ale ten portfel nie ma na nią pseudonimu. Otwórz ją w {{store}}, aby ją zakończyć lub zmienić.',
          claimAgain: 'Odzyskaj @{{old}}',
          manage: 'Zarządzaj subskrypcją'
        },
        problem: {
          title: '@{{handle}} wymaga płatności',
          bodyDateFallback:
            'Zaktualizuj dane płatnicze w {{store}} do {{date}}, aby go zachować. Potem zostanie zwolniony, a ten portfel dostanie @{{fallback}}.',
          bodyDate:
            'Zaktualizuj dane płatnicze w {{store}} do {{date}}, aby go zachować. Potem zostanie zwolniony, a ten portfel dostanie darmowy pseudonim.',
          bodyFallback:
            'Zaktualizuj dane płatnicze w {{store}}, aby go zachować. Potem zostanie zwolniony, a ten portfel dostanie @{{fallback}}.',
          body: 'Zaktualizuj dane płatnicze w {{store}}, aby go zachować. Potem zostanie zwolniony, a ten portfel dostanie darmowy pseudonim.',
          action: 'Zaktualizuj płatność'
        },
        ending: {
          titleDate: '@{{handle}} wygasa {{date}}',
          titleSoon: '@{{handle}} wkrótce wygasa',
          bodyFallback:
            'Jest Twój do tego czasu. Odnów w {{store}}, aby go zachować; potem ten portfel dostanie @{{fallback}}.',
          body: 'Jest Twój do tego czasu. Odnów w {{store}}, aby go zachować; potem ten portfel dostanie darmowy pseudonim.',
          action: 'Odnów subskrypcję'
        }
      },
      released: {
        title: '@{{handle}} został zwolniony',
        bodyNowUntil:
          'Jej subskrypcja się skończyła. Ten portfel ma teraz @{{now}}. Do {{until}} tylko Ty możesz odkupić @{{handle}}.',
        bodyNow:
          'Jej subskrypcja się skończyła. Ten portfel ma teraz @{{now}}. Na razie tylko Ty możesz odkupić @{{handle}}.',
        bodyUntil: 'Jej subskrypcja się skończyła. Do {{until}} tylko Ty możesz odkupić @{{handle}}.',
        body: 'Jej subskrypcja się skończyła. Na razie tylko Ty możesz odkupić @{{handle}}.',
        buyBack: 'Odkup @{{handle}}',
        gotIt: 'Rozumiem'
      },
      lapse: {
        soon: 'wkrótce',
        renew: '{{handle}} jest Twój do {{date}}. Odnów w {{store}}, aby go zachować.',
        payment: '{{handle}} wymaga płatności. Zaktualizuj dane płatnicze w {{store}} do {{date}}, aby go zachować.',
        reminder: '{{handle}} zostanie zwolniony {{date}}.',
        releasedFallback:
          '{{handle}} został zwolniony. Ten portfel ma teraz @{{fallback}}. Możesz odkupić {{handle}} do {{date}}.',
        released: '{{handle}} został zwolniony. Możesz odkupić {{handle}} do {{date}}.'
      },
      pill: {
        free: 'Darmowy',
        paidRenews: 'Płatny, odnowienie {{date}}',
        paid: 'Zapłacono',
        endsOn: 'Wygasa {{date}}',
        ending: 'Wygasa',
        problem: 'Problem z płatnością'
      },
      deal: {
        monthsFree: '{{months}} mies. gratis',
        save: 'Oszczędź {{percent}}%'
      },
      rules: {
        typeHandle: 'Wpisz pseudonim',
        atMost: 'Najwyżej {{max}} znaków',
        characters: 'Tylko litery, cyfry, . _ i -',
        edges: 'Zacznij i zakończ literą lub cyfrą',
        needsLetter: 'Wymaga co najmniej jednej litery',
        notAllowed: 'Ten pseudonim jest niedozwolony',
        reserved: 'Ten pseudonim jest zarezerwowany',
        looksFree: 'To wygląda na darmowy pseudonim. Wylosuj nowy albo wybierz inną nazwę.'
      },
      field: {
        label: 'PSEUDONIM',
        input: 'Pseudonim',
        taken: 'Już zajęty',
        tooSimilar: 'Zbyt podobny do pseudonimu, który ktoś ma',
        cooldown: 'Niedawno zwolniony; spróbuj później',
        notAvailable: 'Niedostępny',
        suggest: 'Spróbuj @{{suggestion}}',
        current: 'Teraz to Twój pseudonim',
        checking: 'Sprawdzanie…',
        freeOrOwn: 'Darmowy pseudonim · albo wpisz własny',
        freeOrOwnNoRerolls: 'Darmowy pseudonim · albo wpisz własny · koniec losowań',
        noRerolls: 'Koniec losowań',
        tapDice: 'Dotknij kostki, aby wylosować inny',
        paid: '<b>Płatny pseudonim</b> · miesięcznie lub rocznie przez {{store}}, 2 mies. gratis rocznie',
        rerollFree: 'Nowy darmowy pseudonim (zostało: {{left}})',
        reroll: 'Nowy pseudonim (zostało: {{left}})'
      },
      sheet: {
        changeTo: 'Zmienić na @{{handle}}?',
        change: 'Zmień pseudonim',
        get: 'Weź pseudonim',
        nowChange: 'Jesteś teraz @{{was}}. Ludzie płacą Ci przez pseudonim.',
        nowPaid: 'Po tym ludzie Ci płacą. Darmowy albo własny.',
        now: 'Po tym ludzie Ci płacą.',
        letGo:
          '<b>@{{was}}</b> przestaje być Twój, a płatności na niego do Ciebie nie dotrą. Przez {{days}} dni nikt inny go nie zajmie, więc możesz wrócić; potem może go zająć każdy.',
        renewing:
          'Jej subskrypcja {{store}} odnawia się, dopóki jej nie anulujesz w <link>Zarządzaj subskrypcjami</link>.',
        continueSubscribe: 'Przejdź do subskrypcji',
        changeButton: 'Zmień na @{{handle}}',
        getButton: 'Weź @{{handle}}',
        claiming: 'Zajmowanie…',
        changeInstead: 'Zmień zamiast tego na @{{handle}}',
        getInstead: 'Weź zamiast tego @{{handle}}',
        nowYours: 'Jesteś teraz @{{name}}',
        yours: '@{{name}} jest Twój',
        beingClaimed: '@{{name}} jest zajmowany',
        letGoToast: 'Pseudonim tego portfela został oddany. Wybierz nowy.'
      },
      claimAgain: {
        checking: 'Sprawdzanie subskrypcji w {{store}}',
        yoursAgain: '@{{handle}} znów jest Twój',
        storeUnreachable: 'Nie udało się połączyć z {{store}}. Spróbuj ponownie.',
        notClaimed: 'Nie udało się zająć @{{handle}}'
      },
      claim: {
        keptNamed: '@{{lost}} trafił najpierw do kogoś innego, więc nadal jesteś @{{current}}.',
        keptUnnamed: 'Nowy pseudonim trafił najpierw do kogoś innego, więc nadal jesteś @{{current}}.',
        pending: 'Rejestr jeszcze nie odpowiedział. Spróbujemy ponownie po otwarciu aplikacji.',
        notRestored:
          '@{{lost}} nie został przywrócony. Oddano go przy zmianie, a rejestr nie chciał go przyjąć z powrotem, więc ten portfel nie ma teraz pseudonimu. Nic z tego, za co zapłacono, nie przepadło: spróbuj ponownie.',
        unavailable: 'Pseudonimy nie są jeszcze dostępne w tej wersji.',
        clockAhead: 'Zegar tego telefonu się spieszy. Sprawdź datę i godzinę, a potem spróbuj ponownie.',
        sameHandle: 'To już Twój pseudonim.',
        invalidHandle: 'Ten pseudonim jest niedozwolony.',
        failed: 'Nie udało się zająć pseudonimu. Sprawdź połączenie i spróbuj ponownie.',
        idle: 'Nic nie wysłano. Spróbuj ponownie.'
      },
      refused: {
        taken: 'Ktoś inny ma ten pseudonim.',
        tooSimilar: 'To zbyt podobne do pseudonimu, który ktoś już ma.',
        cooldown: 'Ten pseudonim niedawno zwolniono i jest zablokowany na {{days}} dni.',
        reserved: 'Ten pseudonim jest zarezerwowany.',
        keyHasHandle: 'Ten portfel ma już pseudonim.',
        purchaseRequired: 'Ten pseudonim wymaga subskrypcji.',
        purchaseInactive:
          'Ta subskrypcja nie jest aktywna: zakończyła się, jest wstrzymana albo wciąż jest potwierdzana.',
        purchaseInvalid: 'Sklep nie mógł potwierdzić tej subskrypcji.',
        tierMismatch: 'Ta subskrypcja dotyczy pseudonimu o innej długości.',
        purchaseUsed: 'Ta subskrypcja opłaca już inny pseudonim.',
        fallbackUnavailable: 'Nie udało się odłożyć darmowego pseudonimu na zapas. Spróbuj ponownie.',
        storeUnavailable: 'Nie udało się połączyć ze sklepem, aby potwierdzić subskrypcję. Spróbuj ponownie za chwilę.',
        said: 'Rejestr odmówił: {{description}}',
        other: 'Rejestr odrzucił ten pseudonim.'
      }
    },
    ui: {
      offline: {
        title: 'Brak połączenia',
        note: 'Płatności, które wykonasz teraz, zostaną wysłane, gdy wrócisz online'
      },
      undo: 'Cofnij',
      about: 'O: {{about}}',
      calendar: {
        from: 'Od',
        to: 'Do',
        pickDay: 'Wybierz dzień',
        thenLast: 'Potem ostatni',
        previousMonth: 'Poprzedni miesiąc',
        nextMonth: 'Następny miesiąc',
        weekdays: {
          mon: 'P',
          tue: 'W',
          wed: 'Ś',
          thu: 'W',
          fri: 'P',
          sat: 'N',
          sun: 'N'
        }
      }
    }
  },
  activity: {
    getPaid: 'Przyjmij płatność',
    contactsList: {
      title: 'Kontakty',
      info: 'Twoi ludzie, w jednym miejscu. Dotknij kogoś, aby mu zapłacić lub zobaczyć waszą wspólną historię. *Oznacz gwiazdką* ulubionych, by mieć ich pod ręką.',
      add: 'Dodaj kontakt',
      select: 'Wybierz kontakty',
      searchPlaceholder: 'Szukaj kontaktów lub @pseudonimów',
      search: 'Szukaj kontaktów',
      tabFavourites: 'Ulubione',
      tabAll: 'Wszystkie kontakty',
      deleted: 'Usunięto {{name}}',
      deletedMany: 'Usunięto kontakty: {{count}}',
      starredBatch_one: '{{count}} kontakt dodano do ulubionych',
      starredBatch_few: '{{count}} kontakty dodano do ulubionych',
      starredBatch_many: '{{count}} kontaktów dodano do ulubionych',
      starredBatch_other: '{{count}} kontaktu dodano do ulubionych',
      unstarredBatch_one: '{{count}} kontakt usunięto z ulubionych',
      unstarredBatch_few: '{{count}} kontakty usunięto z ulubionych',
      unstarredBatch_many: '{{count}} kontaktów usunięto z ulubionych',
      unstarredBatch_other: '{{count}} kontaktu usunięto z ulubionych',
      tapToSelect: 'Dotknij kontaktów, aby je wybrać',
      selected: 'Wybrano: {{count}}',
      selectNone: 'Odznacz wszystko',
      selectAll: 'Zaznacz wszystko',
      unstar: 'Usuń gwiazdkę',
      favourite: 'Ulubiony',
      deleteCount: 'Usunąć: {{count}}?',
      identityKey: 'Identyfikator · {{key}}',
      addedToFavourites: '{{name}} dodano do ulubionych',
      removedFromFavourites: '{{name}} usunięto z ulubionych',
      keep: 'Zachowaj kontakt',
      pay: 'Zapłać {{name}}',
      rename: 'Zmień nazwę {{name}}',
      addToFavourites: 'Dodaj {{name}} do ulubionych',
      removeFromFavourites: 'Usuń {{name}} z ulubionych',
      deleteNamed: 'Usuń {{name}}',
      renamed: 'Nazwa kontaktu zmieniona',
      renamedNow: 'Teraz wyświetlany jako {{name}}.',
      nameReset: 'Nazwa przywrócona do {{name}}',
      renameTitle: 'Zmień nazwę kontaktu',
      renameHint: 'Tę nazwę widzisz tylko Ty.',
      nameLabel: 'Nazwa',
      reset: 'Przywróć {{name}}'
    },
    contactPage: {
      title: 'Kontakt',
      newKey: '{{handle}} ma nowy klucz',
      newKeyBodyOwner:
        '{{name}} występuje teraz jako {{owner}}. Potwierdź zmianę z {{first}}, zanim zapłacisz. Wyślij zapyta, co zrobić.',
      newKeyBody: 'Potwierdź zmianę z {{first}}, zanim zapłacisz. Wysyłanie zapyta, co zrobić.',
      send: 'Wyślij',
      request: 'Żądanie',
      youSent: 'Wysłano',
      youReceived: 'Otrzymano',
      shareRequest: 'Proszę, zapłać mi {{amount}} BSV w BSV Wallet: {{link}}',
      requestFailed: 'Nie udało się wysłać żądania. Spróbuj ponownie za chwilę.',
      sentTitle: 'Żądanie wysłane',
      sentBody:
        '{{name}} właśnie dostał(a) powiadomienie. Żądanie znajdziesz w aktywności, dopóki nie zostanie opłacone.',
      requestFrom: 'Żądanie od {{name}}',
      getsItInWallet: '{{name}} dostaje to w swoim BSV Wallet.',
      getsALink: 'Dostaną link, który zapłaci Ci tę kwotę.',
      amountLabel: 'Kwota żądania w BSV',
      notePlaceholder: 'Do czego to? (opcjonalnie)',
      noteLabel: 'Notatka',
      sending: 'Wysyłanie…',
      requestAmount: 'Poproś o {{amount}} BSV',
      enterAmount: 'Wpisz kwotę'
    },
    addPage: {
      title: 'Dodaj kontakt',
      submit: 'Dodaj kontakt',
      addHandle: 'Dodaj {{handle}}',
      noHandle: 'Nikt nie ma takiego pseudonimu.',
      noHandles: 'Pseudonimy nie są jeszcze dostępne w tej wersji.',
      directoryDown: 'Nie udało się połączyć z katalogiem pseudonimów. Sprawdź połączenie.',
      keyNotAccepted: 'Nie udało się przyjąć nowego klucza. Spróbuj ponownie za chwilę.',
      added: '{{name}} dodano do kontaktów',
      addFailed: 'Nie udało się ich dodać. Spróbuj ponownie za chwilę.',
      namePlaceholder: 'Nazwa',
      labelPlaceholder: 'Etykieta (opcjonalnie)',
      newKeyNotice: 'Ten pseudonim ma nowy klucz. Potwierdź to z tą osobą, zanim ją dodasz.',
      adding: 'Dodawanie…',
      addWithNewKey: 'Dodaj z nowym kluczem',
      handlePlaceholder: '@pseudonim',
      searchLabel: 'Szukaj pseudonimów',
      inContacts: '{{handle}} · w Twoich kontaktach'
    },
    contactsEmpty: {
      addFailed: 'Nie udało się dodać kontaktu',
      starFailed: 'Nie udało się oznaczyć kontaktu gwiazdką',
      noMatch: 'Brak kontaktów pasujących do „{{query}}”',
      noFavourites: 'Brak ulubionych. Oznacz kontakt gwiazdką, aby przypiąć go tutaj.',
      noneWithLast: 'Brak kontaktów. Dodaj osobę, która zapłaciła Ci ostatnio, lub znajdź kogoś po @pseudonimie.',
      none: 'Brak kontaktów. Dodaj kogoś po jego @pseudonimie.',
      star: 'Oznacz {{name}} gwiazdką',
      starRecent: 'Oznacz gwiazdką {{name}}, która niedawno Ci zapłaciła',
      seeAll: 'Zobacz wszystkie kontakty',
      addLast: 'Dodaj {{name}}, od kogo przyszła Twoja ostatnia płatność',
      addAContact: 'Dodaj kontakt'
    },
    keyChanged: {
      title: '{{name}} ma nowy klucz',
      goesBy: '{{name}} występuje teraz jako {{owner}}',
      bodySaved:
        '{{handle}} należy teraz do innego klucza niż ten, który zapisano. Może to nowy portfel albo ktoś inny, kto przejął pseudonim. Potwierdź zmianę z {{name}}, zanim zapłacisz.',
      bodySeen:
        '{{handle}} należy teraz do innego klucza niż ten, który ten telefon widział ostatnio. Może to nowy portfel albo ktoś inny, kto przejął pseudonim. Potwierdź zmianę z {{name}}, zanim zapłacisz.',
      cancel: 'Anuluj płatność',
      payOwner: 'Zapłać {{name}} na {{owner}}',
      useAndUpdate: 'Użyj nowego klucza i zaktualizuj kontakt',
      use: 'Użyj nowego klucza'
    },
    coin: {
      switchLabel: '{{name}}. Zmień walutę',
      balanceHidden: '{{name}}, saldo ukryte',
      balance: '{{name}}, {{amount}}',
      dockedSwitch: '{{name}}, {{amount}}. Zmień walutę',
      switchTitle: 'Zmień walutę',
      about: 'O {{ticker}}',
      issuedBy: 'Emitent',
      ticker: 'Symbol',
      idCopied: 'ID zasobu skopiowane',
      copyId: 'Kopiuj ID zasobu',
      assetId: 'ID zasobu',
      seeOnChain: 'Zobacz w WhatsOnChain',
      pausedBy:
        '{{ticker}} jest emitowany i może być wstrzymany przez {{issuer}}. Twoje BSV nigdy nie jest tym dotknięte.',
      pausedByIssuer:
        '{{ticker}} jest emitowany i może być wstrzymany przez emitenta. Twoje BSV nigdy nie jest tym dotknięte.',
      emptyTitle: 'Brak aktywności {{ticker}}',
      emptyBody: 'Odbieraj płatności w {{coin}}. Każdy ruch pojawia się tutaj.'
    },
    list: {
      title: 'Aktywność',
      info: 'Każda płatność przychodząca i wychodząca, w jednej przejrzystej osi czasu. *Szukaj* czegokolwiek, co pamiętasz jak przez mgłę: nazwy, notatki, nawet „kawa”. Dotknij dowolnej płatności, by poznać całą historię.',
      menu: 'Ustawienia aktywności',
      searchPlaceholder: 'Szukaj płatności, osób, ustawień',
      search: 'Szukaj płatności',
      filters: 'Filtry',
      filtersOn: 'Filtry, włączone: {{count}}',
      all: 'Wszystko',
      received: 'Otrzymano',
      sent: 'Wysłano',
      pending: 'Oczekująca',
      requested: 'Poproszone',
      openRequests: 'Otwarte żądania',
      noMatch: 'Brak płatności pasujących do „{{query}}”.',
      theseFilters: 'te filtry',
      errorTitle: 'Nie udało się odczytać Twojej aktywności',
      errorBody: 'Sprawdź połączenie i spróbuj ponownie za chwilę.',
      noneTitle: 'Brak aktywności',
      noneBody: 'Płatności pojawią się tutaj, najnowsze na górze.',
      searchTitle: 'Brak wyników dla „{{query}}”',
      searchBody: 'Spróbuj nazwy, notatki, kwoty lub fragmentu adresu.',
      filterTitle: 'Jeszcze nic w: {{filter}}',
      filterBody: 'Spróbuj innego filtra albo zobacz wszystko.',
      clearSearch: 'Wyczyść wyszukiwanie',
      showAll: 'Pokaż wszystko',
      loading: 'Ładowanie aktywności'
    },
    payment: {
      gone: 'Ta płatność nie znajduje się już w Twojej aktywności.',
      more: 'Więcej',
      menuTitle: 'Płatność',
      txid: 'ID transakcji',
      txidCopied: 'ID transakcji skopiowane',
      copyTxid: 'Kopiuj ID transakcji',
      viewExplorer: 'Zobacz w WhatsOnChain',
      viewExplorerLabel: 'Zobacz tę transakcję w WhatsOnChain',
      share: 'Udostępnij tę płatność',
      makingPicture: 'Tworzenie obrazka…',
      downloadReceipt: 'Pobierz potwierdzenie (PDF)',
      receiptFailed: 'Nie udało się utworzyć potwierdzenia. Spróbuj ponownie.',
      checkStatus: 'Sprawdź status płatności',
      checking: 'Sprawdzanie…',
      confirmed: 'Potwierdzona w sieci.',
      networkPending: 'Sieć ją ma, ale jeszcze nie jest potwierdzona.',
      networkMissing: 'Sieć nie ma tej płatności. Wyślij ją im ponownie albo anuluj.',
      checkFailed: 'Nie udało się sprawdzić statusu. Spróbuj ponownie, gdy będziesz online.',
      showCodeAgain: 'Pokaż kod płatności ponownie',
      codeTitle: 'Pokaż kod płatności',
      codeHint: 'Skanują go w żądaniu, które Ci pokazali, jeśli jest jeszcze otwarte na ich telefonie.',
      codeClosed:
        'Jeśli zamknęli to żądanie, kodu nie da się już odczytać. Wyślij im go ponownie: trafi do ich portfela przez internet.',
      sendAgain: 'Wyślij im ponownie',
      sending: 'Wysyłanie…',
      sentAgain: 'Wysłano im ponownie',
      sentAgainNote: 'Jeśli już to mieli, nic się nie zmieni.',
      sendAgainFailed: 'Nie udało się wysłać ponownie. Spróbuj ponownie za chwilę.',
      removeFromContacts: 'Usuń z kontaktów',
      removedFromContacts: '{{name}} usunięto z kontaktów',
      addToContacts: 'Dodaj do kontaktów',
      labelHint: 'Dodaj etykietę, jeśli chcesz, by rozpoznać ich następnym razem.',
      labelPlaceholder: 'Etykieta (opcjonalnie)',
      identifier: 'Identyfikator · {{key}}',
      cancelPayment: 'Anuluj płatność',
      cancelling: 'Anulowanie…',
      keepIt: 'Zachowaj',
      working: 'Przetwarzanie…',
      retrySending: 'Ponów wysyłanie',
      cancelUncheckedTitle: 'Anulować bez sprawdzenia?',
      cancelUncheckedBody:
        'Jesteś offline, więc nie można sprawdzić, czy druga osoba już wysłała tę płatność. Jeśli tak, anulowanie jej nie zatrzyma.',
      cancelled: 'Płatność anulowana. Pieniądze wróciły do Twojego portfela.',
      alreadySent: 'Została już wysłana, więc nie można jej anulować.',
      notFound: 'Nie znaleziono tej płatności do anulowania.',
      keptOffline: 'Zachowano. Spróbuj ponownie, gdy będziesz online.',
      cancelFailed: 'Nie udało się anulować płatności. Spróbuj ponownie za chwilę.',
      cancelThisTitle: 'Anulować tę płatność?',
      cancelThisBody: 'Portfel najpierw sprawdza sieć. Jeśli płatność już przeszła, nie można jej anulować.',
      category: 'Kategoria',
      received: 'Płatność odebrana',
      sent: 'Płatność wysłana',
      receivedSeeAll: 'Płatność otrzymana. Zobacz wszystkie',
      sentSeeAll: 'Płatność wysłana. Zobacz wszystkie',
      from: 'Od',
      to: 'Do',
      fromIdentifier: 'Z identyfikatora',
      toIdentifier: 'Do identyfikatora',
      fromAddress: 'Z adresu',
      toAddress: 'Na adres',
      senderSays: 'Nadawca pisze',
      paidWith: 'Zapłacono w',
      note: 'Notatka',
      openTheirPage: '{{name}}, otwórz stronę kontaktu',
      addHandleToContacts: 'Dodaj {{handle}} do kontaktów',
      bitcoinOnly: 'Pokaż tylko bitcoin',
      identifierCopied: 'Identyfikator skopiowany',
      addressCopied: 'Adres skopiowany',
      addIdentifier: 'Dodaj ten identyfikator do kontaktów',
      addAddress: 'Dodaj ten adres do kontaktów',
      copyIdentifier: 'Kopiuj identyfikator',
      copyAddress: 'Kopiuj adres'
    },
    filters: {
      noMatch: 'Brak pasujących płatności',
      show_one: 'Pokaż {{count}} płatność',
      show_few: 'Pokaż {{count}} płatności',
      show_many: 'Pokaż {{count}} płatności',
      show_other: 'Pokaż {{count}} płatności',
      reset: 'Resetuj filtry',
      when: 'Kiedy',
      timeRange: 'Zakres czasu',
      rangeAll: 'Cały czas',
      rangeToday: 'Dziś',
      range7d: 'Ostatnie 7 dni',
      range30d: 'Ostatnie 30 dni',
      rangeYear: 'Ten rok',
      rangeCustom: 'Własny zakres',
      currency: 'Waluta',
      showHeading: 'Pokaż',
      stateCompleted: 'Zakończone',
      stateCompletedHint: 'Płatności, które zostały rozliczone',
      statePending: 'Oczekująca',
      statePendingHint: 'Jeszcze nierozliczone',
      stateUnpaid: 'Pieniądze, o które prosisz, a które nie wpłynęły',
      stateUnpaidHint: 'Pieniądze, o które poprosiłeś, a które nie wpłynęły',
      statePaid: 'Opłacone żądania',
      statePaidHint: 'Żądania, które zostały opłacone',
      people: 'Osoby',
      yourWallets: 'Twoje portfele',
      payments: 'Płatności',
      thisWallet: 'ten portfel'
    },
    menu: {
      export: 'Eksport do księgowości',
      help: 'Pomoc i wsparcie'
    },
    card: {
      from: 'od',
      to: 'do',
      note: '„{{note}}”',
      failed: 'Nie udało się utworzyć obrazka. Spróbuj ponownie.'
    },
    receipt: {
      title: 'Potwierdzenie',
      pageTitle: 'Potwierdzenie {{number}}',
      address: 'Adres',
      identityKey: 'Klucz tożsamości',
      fromKey: 'Z identyfikatora',
      toKey: 'Na identyfikator',
      rateToday: '1 BSV = {{rate}} po dzisiejszym kursie',
      rateOn: '1 BSV = {{rate}} dnia {{date}}',
      date: 'Data',
      reference: 'Odniesienie',
      network: 'Sieć',
      networkFee: 'Opłata sieciowa',
      status: 'Status',
      receivedFrom: 'Otrzymano od',
      paidFrom: 'Zapłacono z',
      receivedInto: 'Otrzymano do',
      paidTo: 'Zapłacono dla',
      verifyTitle: 'Zweryfikuj tę płatność w blockchainie',
      verifyBody: 'Każdy może to sprawdzić w publicznym zapisie. Konto nie jest potrzebne.',
      madeOn:
        'Utworzone na tym telefonie przez BSV Wallet dnia {{date}} na podstawie własnego zapisu tej płatności w portfelu.',
      balanceFee:
        'Kwota to zmiana salda tego portfela; opłata sieciowa obok to to, co sieć pobrała za przeniesienie płatności.',
      balance: 'Kwota to zmiana salda tego portfela.',
      rateMoneyLeads:
        'Kwota w walucie to przeliczenie po wskazanym wyżej kursie; kwota w bitcoinach obok to dokładna wartość zapisana w blockchainie.',
      rateCoinLeads: 'Kwoty w bitcoinach są dokładne; kwota w walucie to przeliczenie po wskazanym wyżej kursie.',
      proof: 'Podpis nie jest potrzebny: wskazana wyżej transakcja jest dowodem i każdy może ją sprawdzić.'
    },
    days: {
      today: 'Dziś',
      yesterday: 'Wczoraj',
      earlier: 'Wcześniej',
      when: '{{date}} o {{time}}'
    },
    items: {
      saysFrom: 'Podaje, że pochodzi z {{address}}'
    }
  },
  pay: {
    amount: {
      switchTo: 'Przełącz kwotę na {{unit}}',
      currency: 'Waluta: {{unit}}'
    },
    send: {
      title: 'Zapłać',
      about: 'Wybierz kogoś, wpisz kwotę i gotowe. Pieniądze docierają w *kilka sekund*, a opłata to *mniej niż cent*.',
      scanHint: 'Otwiera aparat, aby zeskanować ich kod',
      searchPlaceholder: 'Nazwa, @pseudonim lub adres',
      whoToPay: 'Komu zapłacić',
      pasteLabel: 'Wklej skopiowane',
      paste: 'Wklej',
      payThisAddress: 'Zapłać na ten adres',
      contacts: 'KONTAKTY',
      yourPeople: 'TWOI LUDZIE',
      onWallet: 'W BSV WALLET',
      onNetwork: 'W SIECI',
      checking: 'Sprawdzanie tego adresu…',
      noOne: 'Nikt o takiej nazwie ani pseudonimie.',
      hint: 'Wpisz czyjś @pseudonim albo wklej jego link do płatności lub adres.',
      identityKey: 'Identyfikator · {{key}}',
      addressDetail: 'Adres · {{address}}',
      badgeKey: '{{badge}} · {{key}}',
      otherNetwork: 'Adres {{theirs}}. Ten portfel działa w sieci {{ours}}.',
      badAddress: 'Ten adres jest nieprawidłowy. Sprawdź go i spróbuj ponownie.',
      badLink: 'To nie jest link, który BSV Wallet może zapłacić.',
      keyUnverified: 'Nie udało się sprawdzić zapisanego klucza tej osoby. Spróbuj ponownie.',
      notSaved: 'Nie udało się tego zapisać. Spróbuj ponownie.',
      payName: 'Zapłać {{name}}',
      amountIn: 'Kwota w {{unit}}',
      payAmount: 'Zapłać {{amount}}',
      available: 'Dostępne: {{available}}',
      sendAllLabel: 'Dostępne: {{available}}. Wyślij wszystko',
      chooseCurrency: 'Wybierz walutę',
      wrongCoin: 'To nie ta moneta, o którą poproszono',
      tokenNotHeld: 'To żądanie dotyczy tokena, którego ten portfel nie posiada. Nadal możesz zapłacić im w BSV.',
      from: 'Z: <b>{{name}}</b>',
      fromLabel: 'Od {{name}}. Zmień portfel',
      enterAmount: 'Wpisz kwotę',
      notEnough: 'Za małe saldo',
      review: 'Sprawdź płatność',
      payFrom: 'Zapłać z',
      payFromLead: 'Portfel, z którego pochodzi ta płatność.',
      payingFrom: 'Płatność z: {{name}}',
      confirmTitle: 'Wyślij płatność',
      send: 'Wyślij płatność',
      you: 'Ty',
      everything: 'Wszystko',
      aboutLessFee: 'Około {{amount}}, minus opłata sieciowa',
      paidFrom: 'Płatne z Twojego salda {{ticker}}',
      descriptionPlaceholder: 'Opis:',
      description: 'Opis',
      fee: 'Opłata portfela',
      feeValue: '< 1 cent',
      total: 'Razem',
      wholeBalance: 'Całe Twoje saldo',
      arrives: 'Dociera',
      arrivesLive: 'Na żywo, jeśli mają otwarte Odbierz',
      arrivesSeconds: 'W kilka sekund',
      arrivesAccepted: 'Gdy tylko ich portfel ją przyjmie',
      arrivesNetwork: 'Gdy sieć ją przyjmie',
      deliveredTo: 'Dostarczono do',
      differentNetwork: 'Inna sieć',
      mayBeSent: 'Mogło zostać wysłane',
      notSent: 'Nie wysłano',
      notSentYet: 'Jeszcze nie wysłano',
      payment: 'Płatność',
      sentTo: 'Wysłano do {{name}}',
      sentToLine: 'Wysłano do {{name}}.',
      payAgain: 'Zapłać ponownie',
      downloadReceipt: 'Pobierz potwierdzenie',
      receiptFailed: 'Nie udało się utworzyć potwierdzenia. Spróbuj ponownie.',
      pendingRow:
        'Płatność na ten adres może już być w drodze. Otwórz ją w Aktywności, aby ponowić lub anulować. Nie płać ponownie.',
      noTokensToAddress: 'Tokenów nie można wysłać na ten adres. Wyślij zamiast tego BSV.',
      earlierPaymentsCheck:
        'Nie udało się sprawdzić Twoich wcześniejszych płatności. Nic nie wysłano. Spróbuj ponownie.',
      sentToWallet: 'Wysłano do ich portfela. Za kilka sekund jest ich.',
      sentWaitsNamed: 'Wysłano. {{name}} dostanie to po następnym otwarciu portfela.',
      sentWaits: 'Wysłano. Dostaną to po następnym otwarciu portfela.'
    },
    paymail: {
      unreachableAddress: 'Nie udało się połączyć z tym adresem. Sprawdź połączenie.',
      unsecured: 'Ten adres nie jest w zabezpieczonej domenie, więc portfel nie może na niego zapłacić.',
      noCapabilities: 'Ten adres nie może odbierać z tego portfela.',
      notSentFallback: 'Nie wysłano. Spróbuj ponownie.',
      maybeSentGeneric: 'Ta płatność mogła zostać wysłana. Otwórz ją w Aktywności, aby sprawdzić. Nie płać ponownie.',
      maybeSentUnclear:
        'Ich portfel nie odpowiedział wyraźnie, więc płatność mogła zostać wysłana. Portfel próbuje dalej. Otwórz ją w Aktywności, aby ponowić lub anulować. Nie płać ponownie.',
      notSent: {
        sendAllUnsupported: 'Wybierz kwotę. Ten adres nie przyjmuje „wyślij wszystko”.',
        invalidPaymail: 'Ten adres jest nieprawidłowy. Sprawdź go i spróbuj ponownie.',
        unreachable: 'Nie udało się połączyć z ich portfelem. Nic nie wysłano.',
        refused: 'Ich portfel odrzucił płatność. Nic nie wysłano.',
        invalidDestination: 'Ich portfel podał błędne dane płatności. Nic nie wysłano.',
        mintFailed: 'Nie udało się wykonać płatności. Nic nie wysłano.',
        invalidAmount: 'Wpisz prawidłową kwotę.',
        recipientRefused: 'Ich portfel odrzucił płatność. Twoje pieniądze są odblokowane.'
      },
      maybeSent: {
        alreadyDelivered: 'Ich portfel ma już tę płatność, więc nie można jej anulować. Portfel ją kończy.',
        abortFailed:
          'Ich portfel odrzucił płatność, ale Twoje pieniądze nie są jeszcze odblokowane. Portfel próbuje dalej. Otwórz ją w Aktywności, aby ponowić lub anulować.'
      },
      sentNote: 'Wysłano do ich portfela. Już go mają.',
      broadcastPendingNote: 'Ich portfel ją ma. Portfel wciąż informuje sieć.'
    },
    paymailRow: {
      cancelled: 'Płatność anulowana. Pieniądze wróciły do Twojego portfela.',
      alreadySent: 'Została już wysłana, więc nie można jej anulować.',
      statusUnavailable: 'Nie udało się sprawdzić sieci, więc płatność zachowano. Spróbuj ponownie za chwilę.',
      abortFailed: 'Anulowanie jeszcze nie zadziałało, więc płatność zachowano. Portfel próbuje dalej.',
      cancelGeneric: 'Nie udało się anulować płatności. Spróbuj ponownie za chwilę.',
      retried: 'Ponowiono. Status zaktualizuje się za chwilę.',
      refused: 'Ich portfel odrzucił tę płatność, więc ponawianie nic nie da. Anuluj ją, aby odzyskać pieniądze.',
      rowGone: 'Ta płatność już się zmieniła. Sprawdź jej status w Aktywności.',
      retryGeneric: 'Nie udało się ponowić płatności. Spróbuj ponownie za chwilę.'
    },
    scan: {
      title: 'Skanuj i płać',
      hint: 'Skieruj na kod na ich ekranie lub w kasie',
      cantPay: 'Tego kodu BSV Wallet nie może zapłacić.',
      badRequest: 'Nieprawidłowe lub wygasłe żądanie płatności sprzedawcy.'
    },
    explainer: {
      titlePay: 'Płać, trzymając telefon blisko',
      titleReceive: 'Odbieraj płatności, trzymając telefon blisko',
      lead: 'Telefon poprosi teraz o dwa rodzaje dostępu. Oto, do czego służy każdy z nich.',
      bluetooth: {
        name: 'Łączność Bluetooth',
        why: 'Przenosi płatność do telefonu obok Ciebie.'
      },
      wifi: {
        name: 'Łączność Wi-Fi',
        why: 'Przenosi ją przez sieć lokalną, nie przez internet.'
      },
      notePay: 'Używane tylko, gdy Skanuj i płać jest otwarte. Nic nie jest płacone bez Twojego potwierdzenia.',
      noteReceive: 'Używane tylko, gdy otwarte jest W pobliżu, i wyłącznie do połączenia z telefonem przed Tobą.'
    },
    nearby: {
      title: 'Zapłać w pobliżu',
      amountIn: 'Kwota w {{unit}}',
      sendAllLabel: 'Dostępne: {{available}}. Wyślij wszystko',
      paidFromAll: 'Płatność z Twojego salda BSV · <u>dostępne {{available}}</u>',
      paidFrom: 'Płatne z Twojego salda {{ticker}} · dostępne: {{available}}',
      descriptionPlaceholder: 'Opis:',
      description: 'Opis',
      fee: 'Opłata portfela',
      feeValue: '< 1 cent',
      total: 'Razem',
      arrives: 'Dociera',
      arrivesValue: 'W kilka sekund, z telefonu na telefon',
      send: 'Wyślij płatność',
      sending: 'Wysyłanie',
      sendingToPhone: 'Wysyłanie na ich telefon…',
      showCode: 'Pokaż ten kod',
      letThemScan: 'Pozwól {{name}} to zeskanować, aby pobrać <b>{{amount}}</b>',
      holdSteady: 'Trzymaj nieruchomo: kod odtwarza się w kilku klatkach.',
      theyScanned: 'Gotowe, zeskanowano',
      payment: 'Płatność',
      toName: 'do {{name}}',
      toThem: 'do nich',
      figureTo: '{{figure}} dla {{name}}',
      trySaving: 'Spróbuj zapisać ponownie',
      showCodeInstead: 'Pokaż kod zamiast tego',
      checkWallet: 'Sprawdź portfel',
      received: 'Płatność odebrana',
      fromName: 'od {{name}}',
      notCredited: 'Jeszcze nie ma go w Twoim portfelu. Sprawdź Aktywność, zanim cokolwiek przekażesz.',
      creditedOffline: 'W Twoim portfelu. Odebrano offline, więc trafi do sieci, gdy będziesz online.',
      credited: 'W Twoim portfelu.',
      crediting: 'Dodawanie do portfela…'
    },
    flipCard: {
      hint: 'Odwróć kartę'
    },
    receive: {
      title: 'Odbierz',
      nearby: 'W pobliżu',
      nearbyHint: 'Z telefonu na telefon, bez internetu',
      remoteTitle: 'Poproś kodem lub linkiem',
      remote: 'Udostępnij kod płatności lub link',
      remoteHint: 'Każdy może zapłacić, w każdej chwili',
      remoteOffline: 'Wymaga połączenia z internetem',
      about:
        'Ustaw kwotę, jeśli chcesz, a potem wybierz sposób: *w pobliżu* dla kogoś obok, *link* dla każdego gdziekolwiek albo zwykły *adres BSV* dla innego portfela.',
      more: 'Więcej',
      amountOptional: 'Żądana kwota w {{unit}} (opcjonalnie)',
      amountIn: 'Żądana kwota w {{unit}}',
      chooseCurrency: 'Wybierz walutę',
      notePlaceholder: 'Dodaj notatkę (opcjonalnie)',
      note: 'Notatka (opcjonalnie)',
      atZero: 'Przy 0 płacący sam wybiera kwotę',
      cantReceive: '{{ticker}} nie można tu jeszcze odbierać. {{why}}',
      details: 'TWOJE DANE',
      detailName: 'Nazwa',
      detailHandle: 'Pseudonim',
      notClaimed: 'Jeszcze nie zajęty',
      detailCurrency: 'Waluta',
      copyHandle: 'Kopiuj swój pseudonim, {{handle}}',
      doneAmount: 'Zakończ zmianę kwoty',
      changeAmount: '{{summary}}. Zmień kwotę',
      tellAmount: 'Powiedz im kwotę: {{amount}}. Adres jej nie przenosi.',
      requesting: 'Prosisz o {{amount}}',
      anyAmount: 'Dowolna kwota',
      handleCopied: 'Skopiowano {{handle}}',
      payLinkCopied: 'Link do płatności skopiowany',
      linkCopied: 'Link skopiowany',
      qrCopyHandle: 'Kod QR. Dotknij, aby skopiować {{handle}}',
      qrCopyLink: 'Kod QR. Dotknij, aby skopiować link do płatności',
      linkOne: 'Link do jednej płatności',
      linkAny: 'Link do płatności dowolnej kwoty',
      copyLink: 'Kopiuj swój link do płatności',
      copyLinkHint: 'Przytrzymaj, aby udostępnić',
      sendRequest: 'Wyślij to żądanie ludziom',
      sendLink: 'Wyślij swój link ludziom',
      send: 'Wyślij',
      shareOther: 'Udostępnij link w inny sposób',
      foot: 'Płatności docierają w kilka sekund i kosztują nadawcę mniej niż cent.',
      menuTitle: 'Przyjmij płatność',
      sticker: 'Wydrukuj naklejkę „Płatności przyjmowane tutaj”',
      stickerHint: 'Do lady sklepowej, na drukarce etykiet'
    },
    avatar: {
      notImage: 'Ten plik nie jest obrazem',
      upload: 'Prześlij obraz',
      choose: 'Wybierz {{name}}',
      background: 'W TLE'
    },
    newWallet: {
      title: 'Nowy portfel',
      image: 'OBRAZ',
      creating: 'Tworzenie…',
      create: 'Utwórz portfel',
      continueToSubscribe: 'Przejdź do subskrypcji'
    },
    checkout: {
      title: 'Weź @{{handle}}',
      length_one: '{{count}} znak · Twój tak długo, jak go trzymasz',
      length_few: '{{count}} znaki · Twój tak długo, jak go trzymasz',
      length_many: '{{count}} znaków · Twój tak długo, jak go trzymasz',
      length_other: '{{count}} znaku · Twój tak długo, jak go trzymasz',
      handleTerms: 'Warunki pseudonimów',
      shortVersion: 'Wersja skrócona.',
      terms: {
        store: 'Płatne przez {{store}}, miesięcznie lub rocznie. Rok kosztuje około dziesięciu miesięcy.',
        renews:
          'Odnawia się automatycznie, dopóki jej nie anulujesz, co najmniej 24 godziny przed końcem okresu, w ustawieniach {{account}}. Pseudonim pozostaje Twój do końca opłaconego okresu.',
        lapse:
          'Jeśli płatność się nie powiedzie lub anulujesz, masz 14 dni na odnowienie. Potem @{{handle}} zostanie zwolniony, a ten portfel dostanie @{{fallback}}.',
        buyBack: 'Przez kolejne 14 dni tylko Ty możesz odkupić @{{handle}}. Potem może każdy.',
        released: 'Płatności na zwolniony pseudonim już do Ciebie nie docierają.',
        move: 'Przenieś pseudonim między portfelami lub zwolnij go w Ustawienia → Pseudonimy.',
        withdrawn:
          'Pseudonimy podszywające się pod kogoś lub łamiące prawo mogą zostać wycofane. Zwroty leżą po stronie {{store}}.'
      },
      owned:
        'Twoje konto {{account}} już opłaca <b>@{{handle}}</b>, więc nic więcej nie zostanie pobrane. Użyj tej subskrypcji dla tego portfela.',
      useMine: 'Użyj mojej subskrypcji @{{handle}}',
      useFree: 'Używaj @{{fallback}} za darmo',
      allInUse:
        'Twoje konto {{account}} opłaca już tyle pseudonimów, ile może naraz, więc nic nie pobrano. Anuluj jedną w Zarządzaj subskrypcjami po jej zakończeniu albo zacznij od darmowego pseudonimu <b>@{{fallback}}</b> i weź @{{handle}} później.',
      notSelling:
        '{{store}} nie sprzedaje tu jeszcze pseudonimów, więc nic nie pobrano. Możesz zacząć od darmowego pseudonimu <b>@{{fallback}}</b> i wziąć @{{handle}} później.',
      createAs: 'Utwórz portfel jako @{{fallback}}',
      billing: 'Rozliczenia',
      monthly: 'Miesięcznie',
      yearly: 'Rocznie',
      priceMonth: '{{price}} miesięcznie',
      priceYear: '{{price}} rocznie',
      perMonthBilledYearly: '{{price}} miesięcznie, rozliczane rocznie',
      perMo: 'mies.',
      perYr: 'rok',
      maybeOwned:
        'Twoje konto {{account}} ma starszą subskrypcję pseudonimu. Jeśli dotyczy @{{handle}}, dotknij Przywróć zakupy zamiast subskrybować ponownie.',
      waiting: 'Czekamy na {{store}}…',
      settingUp: 'Konfigurowanie @{{handle}}…',
      checking: 'Sprawdzanie {{store}}…',
      granting: 'Konfigurowanie @{{handle}}. Nie zamykaj tego, potrwa kilka sekund.',
      grantingBought: 'Subskrypcja otrzymana. Konfigurowanie @{{handle}}. Nie zamykaj tego, potrwa kilka sekund.',
      subscribe: 'Subskrybuj',
      subscribeMonth: 'Subskrybuj za {{price}} miesięcznie',
      subscribeYear: 'Subskrybuj za {{price}} rocznie',
      renews:
        'Odnawia się automatycznie, dopóki nie anulujesz. Anuluj co najmniej 24 godziny przed odnowieniem w <a>Zarządzaj subskrypcjami</a>.',
      renewsMonth:
        'Odnawia się automatycznie: {{price}} co miesiąc, z Twojego konta {{account}}, dopóki nie anulujesz. Anuluj co najmniej 24 godziny przed odnowieniem w <a>Zarządzaj subskrypcjami</a>.',
      renewsYear:
        'Odnawia się automatycznie: {{price}} co rok, z Twojego konta {{account}}, dopóki nie anulujesz. Anuluj co najmniej 24 godziny przed odnowieniem w <a>Zarządzaj subskrypcjami</a>.',
      termsOfUse: 'Warunki korzystania',
      privacyPolicy: 'Polityka prywatności',
      restore: 'Przywróć zakupy',
      purchaseFailed: 'Zakup się nie powiódł. Nie pobrano opłaty.',
      setupFailed: 'Nie udało się skonfigurować pseudonimu. Nie pobrano ponownie opłaty.',
      storeUnreachable: 'Nie udało się połączyć z {{store}}. Spróbuj ponownie.',
      noSubscription: 'Brak subskrypcji @{{handle}} w {{store}}'
    },
    firstWallet: {
      isYours: '@{{handle}} jest Twój',
      notClaimed: 'Nie udało się zająć @{{handle}}: {{reason}}',
      stillConfirming: 'wciąż potwierdzanie',
      noHandlesYet: 'pseudonimy nie są jeszcze dostępne w tej wersji'
    },
    assets: {
      pegMarket: 'Cena zmienia się wraz z rynkiem',
      pegDollar: '1 {{ticker}} = 1,00 USD',
      pegIssuedBy: 'Wyemitował {{issuer}}',
      pegIssuedByAnon: 'Wyemitowane przez emitenta'
    },
    backup: {
      showPhrase: 'Pokaż swoją frazę odzyskiwania',
      printSlices: 'Drukuj swoje fragmenty klucza',
      deleteCopy: 'Usuń zsynchronizowaną kopię'
    }
  }
} as const
