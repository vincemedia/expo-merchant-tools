// Polish copy for the Post-quantum Vault screens. Same keys as en/vaultPqc.ts.
export const vaultPqc = {
  title: 'Sejf postkwantowy',

  card: {
    holds: '{{amount}} BSV w środku',
    hidden: 'Kwota ukryta',
    problem: 'Wymaga Twojej uwagi'
  },

  page: {
    info: 'Oszczędności oddzielone od codziennych wydatków. Pieniądze wychodzą tylko z tym telefonem i jednym z kluczy YubiKey sejfu.',
    protectedBy: 'Chroniony Twoimi kluczami YubiKey, postkwantowy',
    keys: 'KLUCZE YUBIKEY',
    oneKeyOnly:
      'Ten telefon zna tylko klucz, którym ten sejf przywrócono. Aby użyć innego klucza, zapomnij ten sejf tutaj, a potem przywróć go tym kluczem.',
    fixedKeys:
      'Te klucze wybrano podczas konfiguracji. W tym rodzaju sejfu nie można później dodać ani wymienić klucza.',
    forget: 'Zapomnij na tym telefonie',
    forgetTitle: 'Zapomnieć ten sejf na tym telefonie?',
    forgetBody:
      'Pieniądze zostają w blockchainie. Aby je tu odzyskać, potrzebujesz frazy odzyskiwania i jednego z kluczy tego sejfu.',
    forgetDone: 'Sejf zapomniany na tym telefonie',
    switchedOff: 'Ta wersja nie może tu dodawać pieniędzy. Możesz wypłacić wszystko.',
    damagedTitle: 'Nie można odczytać zapisu tego sejfu',
    damagedBody:
      'Zapomnij go na tym telefonie, a potem przywróć jednym z jego kluczy. Pieniądze zostają w blockchainie.'
  },

  setup: {
    title: 'Konfiguracja',
    beforeTitle: 'Zanim zaczniesz',
    replaces:
      'Konfiguracja zastępuje zawartość obu slotów dotyku na każdym kluczu. Klucz przestaje wtedy wpisywać kody Yubico dla innych usług.',
    lostKeys:
      'Sekret jest tylko na tych kluczach. Jeśli stracisz je wszystkie, pieniądze w tym sejfie przepadną bezpowrotnie. Klucza nie dodasz później.',
    accept: 'Rozumiem',
    start: 'Wybierz klucze',
    keysTitle: 'Dodaj od dwóch do pięciu kluczy',
    keysBody: 'Przyłóż każdy klucz do telefonu raz, aby aplikacja mogła go odczytać. Nic jeszcze nie jest zapisywane.',
    readFirst: 'Odczytaj klucz',
    readNext: 'Odczytaj kolejny klucz',
    keyName: 'Klucz {{number}}',
    alreadyListed: 'Ten klucz jest już na liście.',
    inUse: 'Ten klucz należy już do sejfu postkwantowego. Użyj innego klucza.',
    slotTitle: 'Zastąpić zawartość tego klucza?',
    slotBody:
      'Drugi slot dotyku tego klucza jest używany, na przykład na hasło lub logowanie do komputera. Konfiguracja usunie go bezpowrotnie. Jeśli ten klucz otwiera sejf postkwantowy w innym portfelu lub na innym telefonie, już nigdy go nie otworzy.',
    slotReplace: 'Zastąp',
    checkNote: 'Przed zapisem aplikacja szuka wcześniejszego sejfu w blockchainie. To może potrwać kilka minut.',
    writeTitle: 'Klucz {{number}} z {{total}}',
    writeBody: 'Przyłóż do telefonu jeden z tych kluczy: {{names}}. Trzymaj go nieruchomo, aż skończy.',
    writeButton: 'Zacznij zapis',
    saving: 'Kończenie tworzenia sejfu. Nie zamykaj aplikacji…',
    done: 'Twój sejf postkwantowy jest gotowy',
    leaveTitle: 'Przerwać konfigurację?',
    leaveBody: 'Sejf nie powstanie. Klucze, na których już zapisano dane, zachowują nową zawartość.',
    leaveStop: 'Przerwij',
    riskTitle: 'Wcześniejszy sejf może zawierać pieniądze',
    riskBody:
      'Blockchain pokazuje wcześniejszy sejf postkwantowy tego portfela albo sprawdzanie się nie zakończyło. Nowa konfiguracja może usunąć jedyny sposób na jego otwarcie.',
    riskRestore: 'Przywróć go',
    riskAnyway: 'Skonfiguruj mimo to',
    riskSureTitle: 'Porzucić wcześniejszy sejf?',
    riskSureBody: 'Pieniądze w nim mogą przepaść bezpowrotnie. Tego nie da się cofnąć.',
    riskSureGo: 'Porzuć'
  },

  tap: {
    hold: 'Przyłóż klucz do telefonu lub podłącz go…',
    reasonWithdraw: 'Przyłóż klucz, aby wypłacić pieniądze',
    reasonRefill: 'Przyłóż klucz, aby przygotować sejf na depozyty',
    reasonRestore: 'Przyłóż klucz, aby przywrócić sejf'
  },

  move: {
    balance: 'W tym sejfie: {{amount}}',
    signing: 'Trwa przetwarzanie. Trzymaj klucz przy telefonie, aż skończy…',
    sending: 'Przenoszenie Twoich pieniędzy…',
    refillBody: 'Przed kolejnym depozytem ten sejf wymaga jednego dotknięcia klucza.',
    refill: 'Dotknij kluczem i kontynuuj',
    finishBody: 'Poprzednie przeniesienie się nie zakończyło. Najpierw je dokończ.',
    finish: 'Dokończ',
    finished: 'Poprzednie przeniesienie zostało dokończone',
    restTitle: 'Wypłacić wszystko?',
    restBody: 'Zostałoby tylko {{amount}} BSV. To za mało, aby zablokować ponownie, więc też zostaną wypłacone.',
    firstTitle: 'Pierwszy depozyt',
    firstBody:
      'Ten sejf otwierają tylko te klucze: {{names}}. Jeśli stracisz je wszystkie, pieniądze przepadną bezpowrotnie.',
    moreLeft_one: 'W sejfie został {{count}} depozyt. Wypłać pieniądze ponownie, aby go przenieść.',
    moreLeft_few: 'W sejfie zostały {{count}} depozyty. Wypłać pieniądze ponownie, aby je przenieść.',
    moreLeft_many: 'W sejfie zostało {{count}} depozytów. Wypłać pieniądze ponownie, aby je przenieść.',
    moreLeft_other: 'W sejfie zostało {{count}} depozytu. Wypłać pieniądze ponownie, aby je przenieść.',
    apart: '{{amount}} BSV nie udało się otworzyć kluczami tego sejfu. Zostaje tam, gdzie jest.'
  },

  restore: {
    title: 'Przywracanie',
    intro: 'Fraza odzyskiwania znajduje sejf w blockchainie. Przywraca go jeden z jego kluczy YubiKey.',
    look: 'Znajdź mój sejf',
    looking: 'Sprawdzanie blockchaina. To może potrwać kilka minut. Nie zamykaj aplikacji…',
    none: 'Nie znaleziono sejfu postkwantowego z pieniędzmi dla tego portfela.',
    found_one: 'Znaleziono {{count}} depozyt, {{amount}} BSV. Klucz jeszcze go nie potwierdził.',
    found_few: 'Znaleziono {{count}} depozyty, {{amount}} BSV. Klucz jeszcze ich nie potwierdził.',
    found_many: 'Znaleziono {{count}} depozytów, {{amount}} BSV. Klucz jeszcze ich nie potwierdził.',
    found_other: 'Znaleziono {{count}} depozytu, {{amount}} BSV. Klucz jeszcze ich nie potwierdził.',
    unclear_one: 'Nie udało się sprawdzić {{count}} miejsca. Wyszukaj ponownie, aby mieć pewność.',
    unclear_few: 'Nie udało się sprawdzić {{count}} miejsc. Wyszukaj ponownie, aby mieć pewność.',
    unclear_many: 'Nie udało się sprawdzić {{count}} miejsc. Wyszukaj ponownie, aby mieć pewność.',
    unclear_other: 'Nie udało się sprawdzić {{count}} miejsca. Wyszukaj ponownie, aby mieć pewność.',
    withKey: 'Przywróć kluczem',
    working: 'Ponowne sprawdzanie blockchaina. Potem przyłóż klucz do telefonu…',
    done_one: 'Przywrócono {{count}} depozyt',
    done_few: 'Przywrócono {{count}} depozyty',
    done_many: 'Przywrócono {{count}} depozytów',
    done_other: 'Przywrócono {{count}} depozytu',
    excluded_one: '{{count}} depozyt nie należy do sejfu tego klucza. Został pominięty.',
    excluded_few: '{{count}} depozyty nie należą do sejfu tego klucza. Zostały pominięte.',
    excluded_many: '{{count}} depozytów nie należy do sejfu tego klucza. Zostały pominięte.',
    excluded_other: '{{count}} depozytu nie należy do sejfu tego klucza. Zostały pominięte.'
  }
} as const
