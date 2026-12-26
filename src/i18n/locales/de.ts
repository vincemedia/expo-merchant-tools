// de: the app's own words. Same keys as src/i18n/en.ts, with this
// language's own plural forms. __tests__/i18nCatalog.test.ts checks it.
import { vaultPqc } from './vaultPqc/de'

export const de = {
  common: {
    continue: 'Weiter',
    notNow: 'Nicht jetzt',
    cancel: 'Abbrechen',
    done: 'Fertig',
    close: 'Schließen',
    save: 'Speichern',
    back: 'Zurück',
    next: 'Weiter',
    ok: 'OK',
    tryAgain: 'Erneut versuchen',
    copy: 'Kopieren',
    copied: 'Kopiert',
    share: 'Teilen',
    edit: 'Bearbeiten',
    remove: 'Entfernen',
    delete: 'Löschen',
    retry: 'Erneut versuchen',
    learnMore: 'Mehr erfahren',
    settings: 'Einstellungen',
    openSettings: 'Einstellungen öffnen',
    yes: 'Ja',
    no: 'Nein'
  },
  failure: {
    funds: {
      title: 'Nicht genug {{asset}}',
      shortfall: 'Dir fehlen {{amount}} {{asset}}, Netzwerkgebühr inklusive. Nichts hat dein Wallet verlassen.',
      balance: 'Dein {{asset}}-Guthaben reicht für diese Zahlung samt Gebühr nicht. Nichts hat dein Wallet verlassen.'
    },
    networkPermission: {
      title: 'Lokales Netzwerk ist aus',
      body: 'BSV Wallet braucht es, um dessen Handy zu erreichen. Nichts hat dein Wallet verlassen.'
    },
    wrongNetwork: {
      title: 'Anderes Netzwerk'
    },
    declined: {
      title: 'Wurde nicht angenommen'
    },
    unsaved: {
      title: 'Noch nicht gespeichert',
      body: 'Die Zahlung ist auf diesem Handy angekommen, aber nicht im Wallet. Speichere sie, bevor du etwas übergibst.'
    },
    unverified: {
      title: 'Konnte nicht geprüft werden',
      body: 'Dessen Handy braucht Internet für die Prüfung. Sobald es online ist, scanne den Code erneut. Nichts hat dein Wallet verlassen.'
    },
    tooLarge: {
      title: 'Zu groß für einen Code'
    },
    unknown: {
      title: 'Zahlung fehlgeschlagen',
      body: 'Es ist nicht durchgegangen. Sieh unter Aktivität nach, bevor du es erneut versuchst.'
    }
  },
  resend: {
    noRecord:
      'Diese Zahlung lässt sich nicht erneut senden: Dieses Wallet hat keinen Eintrag dazu, wie sie erstellt wurde.',
    noRecipient: 'Diese Zahlung lässt sich nicht erneut senden: Sie nennt keinen Empfänger.',
    noTransaction: 'Die Transaktion für das erneute Senden wurde nicht gefunden. Versuch es, sobald du online bist.',
    noMessageBox: 'Zum erneuten Senden muss die Einrichtung unter Einstellungen › Erweitert abgeschlossen sein.',
    notReady: 'Dein Wallet ist noch nicht bereit. Versuch es gleich noch einmal.'
  },
  stuck: {
    what: {
      undelivered: 'Nie übergeben',
      refused: 'Das Netzwerk hat sie nicht angenommen',
      inFlight: 'Noch unterwegs zum Netzwerk',
      held: 'Zurückgehalten, bis du sie prüfst'
    },
    fix: {
      resend: 'Erneut senden',
      check: 'Prüfen'
    },
    title: {
      one: 'Eine Zahlung braucht dich',
      many_one: '{{count}} Zahlung braucht dich',
      many_other: '{{count}} Zahlungen brauchen dich'
    },
    body: {
      mixed: 'Sie wurden nicht abgeschlossen. Öffne sie, um zu sehen, was jede braucht.',
      undeliveredOne: 'Sie hat niemanden erreicht. Es wurde nichts ausgegeben.',
      undeliveredMany: 'Sie haben niemanden erreicht. Es wurde nichts ausgegeben.',
      refusedOne: 'Das Netzwerk hat sie nicht angenommen.',
      refusedMany: 'Das Netzwerk hat sie nicht angenommen.',
      inFlightOne: 'Sie hat das Netzwerk noch nicht erreicht.',
      inFlightMany: 'Sie haben das Netzwerk noch nicht erreicht.',
      heldOne: 'Sie wartet darauf, dass du sie prüfst.',
      heldMany: 'Sie warten darauf, dass du sie prüfst.'
    },
    sheet: {
      title: 'Braucht dich',
      lead: 'Jede öffnet sich dort, wo du sie in Ordnung bringen kannst.'
    }
  },
  settings: {
    searchAtBottom: {
      label: 'Suche unten',
      description: 'Die Leiste der Startseite in Daumenreichweite rücken'
    },
    panes: {
      profile: 'Dein Profil',
      handles: 'Aliasse',
      signIns: 'Anmeldungen',
      connectedSites: 'Verbundene Websites',
      appIcon: 'App-Symbol'
    },
    quick: {
      heading: 'Schnelleinstellungen',
      backUp: {
        title: 'Dieses Wallet sichern',
        body: 'Zwölf Wörter, die alles zurückholen können.'
      },
      backedUp: {
        title: 'Deine Sicherung',
        body: 'Prüfe die Wörter oder erstelle eine neue Sicherung.'
      },
      currency: {
        title: 'Anzeigewährung',
        body: 'Die Währung, in der dein Guthaben gezählt wird.'
      },
      theme: {
        title: 'Dunkelmodus',
        body: 'Dem Handy folgen oder Hell bzw. Dunkel wählen.'
      },
      export: {
        title: 'Export für die Buchhaltung',
        body: 'Deine Zahlungen als CSV oder PDF.'
      }
    }
  },
  receive: {
    nearbyHint:
      'Die Person scannt diesen Code und zahlt von Handy zu Handy, per Wi-Fi oder Bluetooth. Kein Internet nötig.',
    legacy: {
      label: 'Alte Adresse',
      helpLabel: 'Zu alten Adressen',
      lead: 'Eine schlichte BSV-Adresse, wie sie jedes Wallet seit Anbeginn versteht.',
      offLabel: 'Gerade nicht verfügbar. {{why}}',
      offToken: 'Eine Adresse nimmt nur BSV an, nicht {{ticker}}.',
      offNetwork: 'Dieses Netzwerk hat keinen Adresskanal, daher ließe sich von dort nichts einsammeln.',
      reasonsLabel: 'WARUM SIE NICHT DIE ERSTE WAHL IST',
      reasons: {
        chain:
          'Eine Adresse ist ein Skript auf der Chain. Alles, was an sie gezahlt wird, lässt sich zusammen einsehen, ein Link dagegen landet jedes Mal woanders.',
        amount: 'Sie kann keinen Betrag tragen, den Betrag musst du also selbst nennen.',
        sweep: 'Was dort eingeht, kommt per Einsammeln statt direkt in dein Guthaben und erscheint daher etwas später.'
      },
      kept: 'Es gibt sie noch, weil ein älteres Wallet oder eine Börse womöglich nichts anderes versteht. Wenn du von dort bezahlt wirst, ist das der Weg.'
    }
  },
  radio: {
    helpLabel: 'Warum das nicht verfügbar ist',
    title: '{{radio}} wird nicht genutzt',
    wifi: 'Wi-Fi',
    bluetooth: 'Bluetooth',
    lead: 'Das ist die direkte Verbindung zwischen den beiden Handys, nicht dein Internet. Eine Zahlung in der Nähe braucht kein Internet.',
    outcome:
      'Nichts ist verloren. Der Code auf dem Bildschirm trägt die ganze Zahlung. Der Zahlende scannt ihn mit der Kamera, das dauert ein paar Sekunden länger.',
    reasonsLabel: 'MEISTENS EINES DAVON',
    wifiReasons: {
      off: 'Wi-Fi ist aus oder das Handy ist im Flugmodus.',
      denied: 'Dieses Handy durfte keine Geräte in der Umgebung erreichen.',
      range: 'Die beiden Handys sehen sich dort, wo du stehst, per Wi-Fi nicht.'
    },
    bluetoothReasons: {
      off: 'Bluetooth ist aus.',
      denied: 'Dieses Handy durfte es nicht nutzen.',
      busy: 'Das Bluetooth des Handys ist gerade belegt oder nicht verfügbar.'
    }
  },
  firstWallet: {
    creating: 'Wallet wird angelegt',
    offlineTitle: 'Mit dem Internet verbinden',
    why: 'Dein Wallet muss sich einmal verbinden, um zu prüfen, ob Zahlungen echt sind.',
    blocked: 'Du kannst dein Wallet anlegen, sobald du online bist.',
    homeBlocked:
      'Verbinde dich mit dem Internet, um die Einrichtung abzuschließen. Zahlen und Bezahlt werden funktionieren dann sofort.'
  },
  addContact: {
    scan: 'Dessen Code scannen',
    show: 'Meinen Code zeigen',
    scanHint: 'Auf dessen Kontaktcode zielen',
    mine: {
      title: 'Dein Kontaktcode',
      lead: 'Die Person scannt ihn, um dich hinzuzufügen. Er bezahlt dich auch, derselbe Code funktioniert also an der Kasse.',
      noHandle: 'Du hast noch keinen Alias beansprucht, die Person benennt dich also selbst.',
      copy: 'Link kopieren',
      copied: 'Dein Kontaktlink ist in der Zwischenablage'
    },
    wrongTill: 'Das ist eine Zahlungsanfrage, keine Person.',
    wrongNearby: 'Das ist ein Code für eine Zahlung in der Nähe, keine Person.',
    wrongSignIn: 'Das ist ein Anmeldecode für eine Website, keine Person.',
    wrongAddress: 'Das ist eine Bitcoin-Adresse. Eine Adresse ist ein Ort zum Senden von Münzen, keine Person.',
    wrongUnknown: 'Diesen Code kann dieses Wallet nicht lesen.',
    already: '{{name}} ist schon in deinen Kontakten',
    open: 'Öffnen',
    searching: 'Wird gesucht…'
  },
  contact: {
    gone: 'Dieser Kontakt ist nicht mehr in deinen Kontakten.',
    noPayments: 'Noch keine Zahlungen zwischen euch.'
  },
  screens: {
    settings: {
      title: 'Einstellungen',
      info: 'Oben stehen dein *Alias* und die *Sicherungen*, dann Aussehen, Töne und Hinweise der App. Weiter unten: ein CSV- oder PDF-Export für deine Buchhaltung, Hilfe und zuletzt *Erweitert*: welches Netzwerk du nutzt und die Werkzeuge für Entwickler.',
      yourWallet: 'Dein Wallet',
      testnetNoPrice: 'Testnet-Münzen haben keinen Preis, Summen bleiben daher in BSV',
      saveFailed: 'Das wurde nicht gespeichert. Versuch es erneut.',
      sections: {
        account: 'Konto',
        backups: 'Sicherungen',
        appearance: 'Darstellung',
        notifications: 'Hinweise & Töne',
        data: 'Daten',
        support: 'Support',
        advanced: 'Erweitert'
      },
      rows: {
        handlesValue: '{{count}} in Nutzung',
        connectedSitesValue: 'Websites mit deinem Wallet',
        backups: 'Sicherungen',
        backupsSummary: '{{sync}} · {{backup}}',
        syncOff: 'Sync aus',
        syncOn: 'Sync an',
        syncNoSeed: 'Sync nicht verfügbar',
        backedUp: 'Gesichert',
        notBackedUp: 'Nicht gesichert',
        sweep: 'Geld aus einem alten Wallet einsammeln',
        darkMode: 'Dunkelmodus',
        displayCurrency: 'Anzeigewährung',
        testnetValue: 'BSV (Testnet)',
        denomination: 'Einheit',
        hideBalances: 'Guthaben ausblenden',
        hideBalancesHint: '•••• statt Beträge zeigen',
        vaultButton: 'Tresor-Taste',
        vaultButtonHint: 'Tresor in deinen Schnellaktionen zeigen',
        paymentAlerts: 'Zahlungshinweise',
        paymentAlertsHint: 'Wenn Geld ein- oder ausgeht',
        sounds: 'Töne',
        soundsHint: 'Ton abspielen, wenn Geld ein- oder ausgeht',
        phoneNotifications: 'Handy-Benachrichtigungen',
        notifyOn: 'Ein',
        notifyOff: 'Aus',
        notifyNotSet: 'Nicht festgelegt',
        livePayments: 'Live-Zahlungen',
        livePaymentsHint: 'Direkt bezahlt werden, solange Empfangen offen ist',
        export: 'Export für die Buchhaltung',
        exportValue: 'CSV oder PDF',
        help: 'Hilfe & Support',
        why: 'Warum BSV Wallet',
        tour: 'Zur Tour'
      },
      theme: {
        system: 'Automatisch',
        light: 'Hell',
        dark: 'Dunkel'
      },
      toast: {
        balancesHidden: 'Guthaben ausgeblendet',
        balancesHiddenBody: 'Beträge erscheinen als ••••, bis du wieder hinsiehst.',
        balancesVisible: 'Guthaben sichtbar',
        balancesVisibleBody: 'Beträge werden in der ganzen App angezeigt.',
        alertsOn: 'Zahlungshinweise an',
        alertsOnBody: 'Du erfährst es sofort, wenn Geld eingeht.',
        alertsOff: 'Zahlungshinweise aus',
        alertsOffBody: 'Du erfährst nicht, wenn Zahlungen eingehen.',
        liveOn: 'Live-Zahlungen an',
        liveOnBody: 'Man kann dich direkt bezahlen, solange Empfangen offen ist.',
        liveOff: 'Live-Zahlungen aus',
        liveOffBody: 'Zahlungen erreichen dich trotzdem. Sie kommen an, wenn du die App das nächste Mal öffnest.',
        amountsIn: 'Beträge jetzt in {{unit}}'
      },
      denomination: {
        description:
          'Ob Bitcoin-Beträge in BSV oder in Satoshis stehen. Ein BSV sind 100 Millionen davon, es ändern sich also nur die Zahlen, nie das Geld.'
      },
      signIns: {
        count_one: '{{count}} Website',
        count_other: '{{count}} Websites',
        none: 'Keine'
      }
    },
    welcome: {
      skip: 'Überspringen',
      screenDot: 'Bildschirm {{n}}',
      settingUp: 'Dein Wallet wird eingerichtet',
      gotIt: 'Verstanden',
      signInPrompt: 'Schon BSV Wallet genutzt? <b>Anmelden</b>',
      why: {
        easy: {
          title: 'Keine Krypto-Kenntnisse nötig',
          body: 'Es funktioniert wie jede Zahlungs-App. Tippen, zahlen, fertig.'
        },
        fees: {
          title: 'Mehr fürs Geld',
          body: 'Bitcoin SV kostet unter einen Cent, egal wie viel du sendest. Karten nehmen etwa 3 % + 30 ¢.'
        },
        data: {
          title: 'Wir wollen deine Daten nicht',
          body: 'Keine E-Mail, Telefonnummer oder ID. Nichts, was ausgelesen oder verkauft werden kann, und nur du kannst dein Wallet öffnen.'
        }
      },
      fees: {
        heading: 'GEBÜHREN AUF EINE 6-$-EIERPACKUNG',
        card: 'Karte',
        bsv: 'Bitcoin SV',
        cardFee: '47 ¢',
        bsvFee: 'unter 1 ¢'
      },
      error: {
        refused: 'Dieses Handy hat den Schlüssel des Wallets nicht gespeichert. Versuch es erneut.',
        failed: 'Das Wallet konnte nicht angelegt werden. Versuch es erneut.',
        notPurchased:
          'Dein Wallet konnte nicht angelegt werden, daher wurde dein Abo nicht bestätigt. Versuch es erneut.'
      },
      claim: {
        pending: 'Dein Wallet ist bereit. @{{handle}} ist noch nicht bestätigt ({{reason}}), es wird erneut versucht.',
        refused: 'Dein Wallet ist bereit, aber @{{handle}} konnte nicht beansprucht werden: {{reason}}.'
      }
    },
    home: {
      pay: 'Zahlen',
      getPaid: 'Bezahlt werden',
      vault: 'Tresor',
      backUp: 'Dieses Wallet sichern',
      tour: 'Zur Tour',
      recentActivity: 'Letzte Aktivität',
      contacts: 'Kontakte',
      seeAll: 'Alle Aktivität ansehen',
      openFailed: {
        title: 'Dein Wallet ließ sich nicht öffnen',
        body: 'Es ist noch auf diesem Handy. Entsperre es, um weiterzumachen.',
        historyPending: 'Dein Verlauf ist noch nicht aus Sync zurückgekommen.',
        withoutHistory: 'Ohne Verlauf fortfahren'
      }
    },
    profile: {
      info: 'So sehen dich deine Freunde. Dein *Foto* und dein *@Alias*. Mach es schön.',
      editPicture: 'Bild bearbeiten',
      copied: '{{handle}} kopiert',
      copyHandle: '{{handle}} kopieren',
      pending: 'Wird noch bestätigt. Es wird erneut versucht, wenn du die App öffnest.',
      changeHandle: 'Alias ändern',
      getHandle: 'Alias holen',
      handleValue: 'Gratis oder dein eigener',
      payCode: 'Dein Zahlungscode',
      payCodeValue: 'Bezahlt werden',
      security: 'Sicherheit',
      backupPhrase: 'Sicherungsphrase',
      backedUp: 'Gesichert',
      notBackedUp: 'Nicht gesichert',
      vault: 'Tresor',
      yourData: 'Deine Daten',
      export: 'Transaktionen exportieren',
      exportValue: 'CSV oder PDF',
      forgetThis: 'Dieses Wallet vergessen',
      forget: 'Wallet vergessen',
      photoTitle: 'Profilfoto',
      imageUpdated: 'Bild aktualisiert',
      avatarUpdated: 'Avatar aktualisiert',
      walletN: 'Wallet {{n}}'
    },
    signIn: {
      title: 'Anmelden',
      scanTitle: 'Zum Anmelden scannen',
      scanInfo:
        'Anmeldung bei einer Website? Scanne den QR-Code, den sie zeigt, und dein Wallet beweist, dass du es bist. *Kein Passwort* und *kein Zugriff auf dein Geld*.',
      scanHeading: 'Anmeldecode einer Website scannen',
      scanBody: 'Websites, die mit BSV-Wallets arbeiten, zeigen einen Code zur Anmeldung. Kein Passwort nötig.',
      whatIs: 'Was ist Sign in with Web3?',
      openCamera: 'Kamera öffnen',
      cameraHint: 'Auf den Anmeldecode der Website zielen',
      signedIn: 'Bei {{domain}} angemeldet',
      youAre: 'Du bist als <b>{{name}}</b> drin.\nDu kannst jetzt zur Website zurückgehen.',
      you: 'du',
      scanAnother: 'Weiteren Code scannen',
      notSignedIn: 'Nicht angemeldet',
      scanAgain: 'Erneut scannen',
      wantsIn: '{{domain}} möchte, dass du dich anmeldest',
      signingInAs: 'ANMELDUNG ALS',
      thisWallet: 'Dieses Wallet',
      willGet: '{{domain}} ERHÄLT',
      getsIdentity: 'Deine öffentliche Identität und nur, was du teilen willst',
      getsProof: 'Nachweis, dass du es wirklich bist, signiert von deinem Wallet',
      getsSpend:
        'Sie darf bis zu {{amount}} BSV pro Zahlung ({{daily}} pro Tag) ohne Rückfrage ausgeben, mehr fragt immer dich',
      getsNothing: 'Keine Zahlungen ohne vorherige Rückfrage',
      signing: 'Wird signiert…',
      noAnswer: 'Die Website hat nicht geantwortet. Versuch einen neuen Code.',
      didntWork: 'Die Anmeldung hat nicht geklappt.',
      aboutTitle: 'Sign in with Web3',
      aboutLead: 'Wie „Mit Google anmelden“, nur dass der Schlüssel dir gehört.',
      about: {
        noPassword: {
          h: 'Kein Passwort, nur dein Wallet',
          p: 'Statt noch ein Konto mit Passwort anzulegen, beweist du mit deinem Wallet, wer du bist. Es ist dieselbe Idee wie „Mit Google anmelden“, nur dass kein Großkonzern dazwischensteht. Der Schlüssel gehört dir.'
        },
        how: {
          h: 'So funktioniert es',
          p: 'Die Website zeigt einen QR-Code mit einem einmaligen Rätsel. Dein Wallet löst es, indem es mit deinem Identitätsschlüssel signiert, einem Geheimnis, das dein Handy nie verlässt. Die Website prüft die Signatur mit deinem öffentlichen Schlüssel. Passt sie, weiß sie, dass du es bist.'
        },
        brc: {
          h: 'Und was ist BRC-100?',
          p: 'Das offene Regelwerk, mit dem jede BSV-App auf dieselbe Weise mit jedem BSV-Wallet spricht: fragen, wer du bist, um eine Signatur bitten und nur bekommen, was du erlaubst. Wie USB-C, nur für Wallets und Apps.'
        },
        gets: {
          h: 'Was die Website bekommt und was nicht',
          p: 'Sie bekommt deine öffentliche Identität und alles, was du teilen willst. Sie bekommt nie deine Wiederherstellungsphrase und kann nur ausgeben, was du erlaubst: Der Anmeldebildschirm sagt, wie viel sie, wenn überhaupt, ohne Rückfrage darf.'
        },
        safer: {
          h: 'Warum es sicherer ist',
          p: 'Es gibt kein Passwort, das geleakt, erraten oder wiederverwendet werden kann. Gefälschte Websites finden nichts zu stehlen, und du siehst jedes Mal genau, wer fragt. Dazu funktioniert eine Identität in jeder App, die es unterstützt.'
        }
      }
    },
    signIns: {
      signedOut: 'Von {{site}} abgemeldet',
      signedOutBody: 'Sie können dein Wallet nicht mehr sehen.',
      signedOutAll_one: 'Von {{count}} Website abgemeldet',
      signedOutAll_other: 'Von {{count}} Websites abgemeldet',
      signedOutAllBody_one: 'Sie kann dein Wallet nicht mehr sehen.',
      signedOutAllBody_other: 'Sie können dein Wallet nicht mehr sehen.',
      emptyTitle: 'Noch keine Anmeldungen',
      emptyBody:
        'Websites, bei denen du dich mit deinem Wallet anmeldest, erscheinen hier, damit du dich abmelden kannst.',
      connectedNow: 'Jetzt verbunden',
      signedInWhen: 'Angemeldet {{when}}',
      signOutOf: 'Von {{site}} abmelden',
      signOut: 'Abmelden',
      signOutAll: 'Von allen Websites abmelden',
      signInToSite: 'Bei einer Website anmelden'
    },
    connectedSites: {
      emptyTitle: 'Keine verbundenen Websites',
      emptyBody:
        'Websites, die dein Wallet nutzen oder daraus ausgeben dürfen, erscheinen hier. Du kannst ihnen den Zugriff jederzeit entziehen.',
      error: 'Verbundene Websites konnten nicht geladen werden.',
      notVerified: 'Nicht geprüft',
      monthly: 'Bis zu {{amount}} BSV pro Monat, bis du es entfernst',
      spent: '{{amount}} BSV diesen Monat ausgegeben',
      noSpending: 'Darf dein Wallet nutzen. Kein Ausgabelimit.',
      count_one: '{{count}} Berechtigung',
      count_other: '{{count}} Berechtigungen',
      removeLabel: '{{site}} entfernen',
      confirmTitle: '{{site}} entfernen?',
      confirmBody:
        'Sie verliert jeden Zugriff auf dein Wallet, auch die monatlichen Ausgaben. Sie kann erneut anfragen.',
      removed: '{{site}} entfernt',
      partial: 'Ein Teil des Zugriffs von {{site}} besteht noch. Versuch es erneut.',
      failed: '{{site}} konnte nicht entfernt werden. Versuch es erneut.'
    },
    handles: {
      infoPaid:
        'Jedes Wallet hat einen kostenlosen *Alias*: Damit bezahlen dich andere. Tippe einen an, um ihn zu kopieren.',
      info: 'Jedes Wallet hat einen *Alias*: Damit bezahlen dich andere. Tippe einen an, um ihn zu kopieren.',
      inUse: 'IN NUTZUNG',
      copied: '{{handle}} kopiert',
      thisWallet: 'dieses Wallet',
      copyThisWallet: '{{handle}}, dieses Wallet. Kopieren',
      copyHandle: '{{handle}}. Kopieren',
      noHandleLabel: 'Wallet {{n}}, noch kein Alias',
      noHandle: 'Noch kein Alias',
      free: 'Gratis',
      paid: 'Bezahlt',
      owned: 'GEKAUFT',
      oneEach: 'Ein Alias pro Wallet',
      ownedBody:
        'Jeder gekaufte Alias hat ein eigenes Abo. Einen gekauften Alias in ein anderes Wallet zu verschieben, geht noch nicht.'
    },
    appIcon: {
      refused: 'Dieses Handy hat das Symbol nicht wechseln lassen',
      unsupported: 'Diese Version der App kann ihr Symbol auf dem Home-Bildschirm nicht ändern.',
      devKeeps: 'Dein Home-Bildschirm behält sein Symbol: Ein Entwicklungs-Build braucht es, um die App zu starten.',
      shown: 'Dein Home-Bildschirm zeigt es auch.'
    }
  },
  print: {
    recoveryPhrase: 'Wiederherstellungsphrase',
    sliceTitle: 'Schlüsselteil {{n}} von {{total}}',
    printId: 'Druck-ID {{id}}',
    defaultWalletName: 'Wallet {{n}}',
    designs: {
      minimal: {
        name: 'Minimal',
        blurb: 'Weiß und klar, schont die Tinte'
      },
      satoshi: {
        name: 'Satoshi',
        blurb: 'Die ursprüngliche Goldmünze vor Strahlenkranz'
      },
      classic: {
        name: 'Klassisch',
        blurb: 'Die dreifach gefaltete Papier-Wallet in warmem Gelb'
      },
      banknote: {
        name: 'Banknote',
        blurb: 'Geflochtene Bänder und eine Rosette wie auf einem Schein'
      },
      dragon: {
        name: 'Drache',
        blurb: 'Ein großer gravierter Drache im Hintergrund'
      },
      certificate: {
        name: 'Urkunde',
        blurb: 'Eine gerahmte Urkunde mit Medaillon'
      },
      plain: {
        name: 'Ganze Seite',
        blurb: 'Je eine ganze Seite, mit dem meisten Text'
      }
    },
    note: {
      walletId: 'WALLET-ID',
      payInCheck: 'Einzahlen & prüfen',
      sliceSafe: 'Darf gezeigt werden. Wer ihn scannt, zahlt\nan dieses Wallet; ausgeben lässt sich damit nichts.',
      seedSafe: 'Darf gezeigt werden. Er kann nichts ausgeben.',
      derivation: 'ABLEITUNG · BIP39, KEINE PASSPHRASE',
      wallet: 'Wallet',
      keys: 'Schlüssel',
      privileged: 'Privilegiert',
      moreWallets: "+{{rest}} weitere: m/0'/n' und m/1'/n', n = 0–{{last}}",
      phraseEyebrow: 'WIEDERHERSTELLUNGSPHRASE · {{n}} WÖRTER',
      scanOrType: 'Scannen,\num wiederherzustellen,\noder die\n{{n}} Wörter\ntippen.',
      keepFolded: 'Gefaltet\naufbewahren.',
      neverPhotograph: 'Nie\nfotografieren.',
      sliceEyebrow: 'SCHLÜSSELTEIL {{n}} VON {{total}}',
      scanThisAndOne: 'Scanne ihn und ein weiteres Teil, um wiederherzustellen.',
      sliceWord: 'Schlüsselteil',
      ofTotal: 'von {{total}}',
      sliceSub: 'Zwei von drei holen dein Wallet zurück',
      seedSub: 'Jedes Wallet auf deinem Handy, innen gefaltet',
      label: 'BESCHRIFTUNG',
      toRestore: 'Zum Wiederherstellen',
      restoreSlice: 'Öffne BSV Wallet, tippe auf Anmelden, dann\nauf Schlüsselteile scannen, und scanne zwei.',
      restoreSeed: 'Öffne BSV Wallet, tippe auf Anmelden, dann\ntippe oder scanne deine {{n}} Wörter.',
      private: 'PRIVAT',
      footSlice: 'Teil {{n}} von {{total}}',
      footSeed: 'Sicherung der Seed-Phrase'
    },
    page: {
      foldCover: 'Deckblatt',
      foldPublic: 'Öffentlich',
      foldPrivate: 'Privat',
      foldPrivateSmall: 'privat',
      foldInside: 'innen',
      foldLabelIt: 'Beschrifte es',
      foldAndKeep: 'und bewahre es',
      foldItSafe: 'sicher auf',
      cutHeading: 'Ausschneiden, falten, beschriften',
      cut1: 'Schneide entlang der durchgezogenen Linien bis an den Papierrand.',
      cut2: 'Falte das <b>rechte</b> Drittel über die Mitte nach innen, an den gestrichelten Markierungen: Der private Teil liegt nun innen.',
      cut3: 'Falte das <b>linke</b> Drittel hinter die Mitte zurück, sodass das Deckblatt nach außen zeigt.',
      cut4Slice:
        'Schreibe in einfachen Worten eine Beschriftung auf das Deckblatt und bewahre es getrennt von deinen anderen Teilen auf.',
      cut4Seed:
        'Schreibe in einfachen Worten eine Beschriftung auf das Deckblatt und bewahre es dort auf, wo nur du hinkommst.',
      keepSlice:
        'Diese Seite enthält dein Schlüsselteil {{n}} von {{total}}. Wer zwei Teile hat, kann dein Geld nehmen: Bewahre sie wie Bargeld auf und fotografiere oder lade sie nie hoch. Wirf die Reste weg.',
      keepSeed:
        'Diese Seite enthält deine Wiederherstellungsphrase. Wer sie hat, kann dein Geld nehmen: Bewahre sie wie Bargeld auf und fotografiere oder lade sie nie hoch. Wirf die Reste weg.',
      printed: 'Gedruckt am {{date}}',
      kindSlice: 'Schlüsselteil-Sicherung · bsvwallet.app',
      kindSeed: 'Sicherung der Wiederherstellungsphrase · bsvwallet.app',
      ledeSlice: 'Beliebige {{needed}} deiner {{total}} Teile holen dein Wallet zurück. Eines allein kann das nicht.',
      ledePrintId: '<b>Druck-ID {{id}}</b>. Nur Teile mit derselben Druck-ID passen zusammen.',
      scanToRestore: 'Zum Wiederherstellen scannen',
      scanThisCode: 'Scanne diesen Code und ein weiteres Teil in BSV Wallet.',
      sliceCode: 'Teilcode',
      walletIdTitle: 'Wallet-ID',
      walletNoteSlice:
        'Auf jedem Druck dieses Wallets gleich. Sie kann nichts ausgeben: Wer sie scannt, zahlt an dieses Wallet. Zum Abgleich der Teile nimm die Druck-ID.',
      walletNoteSeed: 'Darf gezeigt werden: Wer ihn scannt, zahlt an dieses Wallet. Er kann nichts ausgeben.',
      bringSlice: 'Hol dein Wallet zurück',
      bringSeed: 'Hol deine Wallets zurück',
      getApp: 'Lade BSV Wallet auf ein beliebiges Handy und öffne es.',
      stepSignInSlice: 'Tippe auf <b>Anmelden</b>, dann auf <b>Schlüsselteile scannen</b>.',
      stepScanSlices: 'Scanne beliebige {{needed}} deiner {{total}} Teile.',
      comesBackLegacy:
        'Dein Alltagsguthaben kommt zurück. Das sind ältere Teile. Mit zwei davon, einem YubiKey deines Tresors und dessen PIN lässt sich auch dein Tresor öffnen, bewahre sie also sicher auf.',
      comesBack: 'Dein Wallet kommt zurück, mit Guthaben und Verlauf.',
      stepSignInSeed: 'Tippe auf <b>Anmelden</b>, dann tippe die {{n}} Wörter oder scanne den Code.',
      walletsComeBack: 'Deine Wallets kommen zurück, mit Guthaben und Verlauf.',
      keepSafe: 'Sicher aufbewahren',
      keepSlice1: 'Bewahre jedes Teil an einem anderen Ort auf.',
      keepSlice2: 'Zwei Teile zusammen können dein Geld ausgeben: Bewahre diese Seite so sicher wie Bargeld auf.',
      keepSlice3: 'Nie fotografieren, scannen oder hochladen.',
      keepSlice4: 'Gib eines einer Person, der du vertraust, und sag ihr, wofür es ist.',
      keepSlice5: 'Prüfe einmal im Jahr, ob du noch zwei findest.',
      ledeSeed: 'Diese {{n}} Wörter sind jedes Wallet auf deinem Handy. Wer sie hat, kann dein Geld nehmen.',
      codeTitle: 'Dieselben Wörter als Code',
      codeNote: 'Scanne ihn in BSV Wallet, statt die Wörter zu tippen. Er ist so privat wie die Wörter selbst.',
      derivationTitle: 'Ableitung · BIP39-Seed, keine Passphrase · BIP32-gehärtete Pfade',
      colWallet: 'Wallet',
      colKeys: 'Schlüssel',
      colPrivileged: 'Privilegierter Schlüssel',
      keepSeed1: 'Bewahre diese Seite dort auf, wo nur du hinkommst, etwa in einem Safe.',
      keepSeed2: 'Nie fotografieren, scannen oder hochladen und die Wörter nie in eine Website tippen.',
      keepSeed3: 'Niemand von BSV Wallet wird je danach fragen.',
      keepSeed4: 'Prüfe einmal im Jahr, ob du sie noch findest.',
      footSeed: 'Wiederherstellungsphrase · {{n}} Wörter',
      labelName: 'Beschriftung',
      labelHint:
        'Wo es liegt oder wer es hat, in einfachen Worten: „Schreibtischschublade“, „Sam“. Nichts, was nach Krypto oder Wallet klingt.',
      numberWords: {
        zero: 'null',
        one: 'eins',
        two: 'zwei',
        three: 'drei'
      }
    },
    labels: {
      neverPhotograph: 'Nie fotografieren',
      wordsRange: 'Wörter {{from}}–{{to}}',
      theWords: 'Die {{n}} Wörter',
      phraseQrTitle: 'Die Phrase als QR-Code',
      phraseQrSub: 'Scannen, um alle {{n}} Wörter wiederherzustellen',
      acceptedTitle: 'BitcoinSV hier akzeptiert',
      walletsTitle: 'Wallets in dieser Phrase',
      goesWith: 'Wiederherstellungsphrase · {{part}}',
      sliceBig: 'Teil\n{{n}} von {{total}}',
      sliceSub: 'Zwei holen dein Wallet zurück',
      wordsHead: 'WÖRTER {{from}}–{{to}} VON {{total}}',
      phraseHead: 'WIEDERHERSTELLUNGSPHRASE',
      set: 'SATZ {{set}}',
      setPart: 'SATZ {{set}} · {{part}}',
      orPay: 'oder <b>{{handle}}</b> bezahlen',
      walletsNote:
        'Die Phrase ({{goesWith}}) stellt jedes davon wieder her · Darf geteilt werden: keine Schlüssel hier',
      colWallet: 'WALLET',
      colKeys: 'SCHLÜSSEL',
      colPrivileged: 'PRIVILEGIERT',
      moreWallets: "+{{rest}} weitere: m/0'/n' und m/1'/n'",
      seedNote: 'BIP39-Seed, keine Passphrase',
      seedNoteTag: 'BIP39-Seed, keine Passphrase · „{{tag}}“',
      size62: '62-mm-Rolle'
    },
    sheet: {
      chooseDesign: 'Design wählen',
      labelPrinter: 'Auf Etikettendrucker drucken',
      descLabelsSlice: 'Ein 50 × 30 mm großes Etikett pro Teil, schwarz-weiß.',
      descLabelsSeed:
        'Zwei Etiketten (50 × 30 mm) für deine Phrase, schwarz-weiß, und alle Aufkleber, die du hinzufügst.',
      descDesignsSlice:
        'Jedes Teil wird auf eine eigene Seite gedruckt, zum Ausschneiden und Falten. Jedes Design druckt auch nur mit schwarzer Tinte gut.',
      descDesignsSeed:
        'Deine Phrase wird auf eine Seite gedruckt, zum Ausschneiden und Falten. Jedes Design druckt auch nur mit schwarzer Tinte gut.',
      advanced: 'Erweiterte Optionen',
      advancedInfo:
        'Etiketten hinzufügen: ein Name pro Seite, gedruckt dort, wo du ihn von Hand schreiben würdest. Auf Etikettendrucker drucken: schwarz-weiße Bilder (50 × 30 mm) für Thermodrucker wie Niimbot.',
      addCustomLabel: 'Eigenes Etikett hinzufügen',
      addLabels: 'Etiketten hinzufügen',
      customBlurb: 'Dein eigener Text, etwa „Sparschwein“',
      labelsBlurbSlice: 'Auf jedes Teil gedruckt, dort, wo du es von Hand schreiben würdest',
      labelsBlurbSeed: 'Auf die Seite gedruckt, dort, wo du es von Hand schreiben würdest',
      labelsHint: 'Einfache Worte wie „Schreibtischschublade“ oder „Sam“: nichts, was nach Krypto oder Wallet klingt.',
      labelPrinterBlurb: 'Etiketten 50 × 30 mm in Schwarz-Weiß, für Thermodrucker wie Niimbot',
      acceptedSticker: 'Aufkleber „Hier akzeptiert“',
      acceptedBlurb: 'Ein QR-Code, den jeder scannen kann, um dich zu bezahlen. Darf geteilt werden.',
      shopName: 'Name des Ladens (optional)',
      walletsSticker: 'Aufkleber „Wallets“',
      walletsBlurb: 'Jedes Wallet, das diese Phrase wiederherstellt, samt Pfaden. Darf geteilt werden.',
      introSlice:
        'Ein Etikett pro Teil, als Bild zum Drucken unter <site>labelprint.bsvb.net</site> oder in der App deines Etikettendruckers.',
      introSeed:
        'Die Wörter, dann der QR-Code, als Bilder zum Drucken unter <site>labelprint.bsvb.net</site> oder in der App deines Etikettendruckers.',
      printSlices: 'Meine 3 Teile drucken',
      printPhrase: 'Meine Phrase drucken',
      labelFor: 'Beschriftung',
      labelForSlice: 'Etikett für Teil {{n}}',
      yourLabels: 'Deine Etiketten',
      makeLabels: 'Etiketten erstellen',
      labelsFailed: 'Die Etiketten konnten nicht erstellt werden. Versuch es erneut.',
      printThem: 'Druck sie unter <site>labelprint.bsvb.net</site> oder in der App deines Etikettendruckers.',
      printIt: 'Druck es unter <site>labelprint.bsvb.net</site> oder in der App deines Etikettendruckers.',
      labelsSecret:
        'Jedes Etikett zeigt dieselbe Druck-ID. Nur Etiketten mit derselben Druck-ID passen zusammen. Die Bilder werden von diesem Handy gelöscht, wenn du das schließt.',
      sizeHeading: 'GRÖSSE',
      moreSizes: 'Weitere Größen',
      yourSticker: 'Dein Aufkleber',
      makeSticker: 'Aufkleber erstellen',
      stickerIntro: 'Druck ihn unter <site>labelprint.bsvb.net</site>'
    },
    slice: {
      printAgainTitle: 'Neuen Satz drucken?',
      printAgainBody:
        'Ein neuer Druck erzeugt einen neuen Satz mit neuer Druck-ID. Seiten des alten Drucks passen nicht zu den neuen. Vernichte die alten Seiten, sobald die neuen sicher sind.',
      printAgainGo: 'Neuen Satz drucken',
      scanHint: 'Nutze Teile mit derselben Druck-ID.',
      walletHere:
        'Das ist ein Schlüsselteil, und dieses Handy hat schon ein Wallet. Ein Teil ersetzt es nie. Um aus deinen Teilen wiederherzustellen, sichere dieses Wallet und vergiss es dann unter Einstellungen › Wallet vergessen.',
      mixedSet:
        'Diese Teile ergeben zusammen kein Wallet. Sie stammen wohl aus verschiedenen Drucken. Prüfe, ob jedes Teil dieselbe Druck-ID zeigt.',
      duplicate: 'Dieses Teil hast du schon gescannt. Scanne ein anderes.',
      printMismatch:
        'Diese Teile stammen aus verschiedenen Drucken und lassen sich nicht kombinieren. Nutze Teile mit derselben Druck-ID.',
      differentWallet: 'Dieses Teil gehört zu einem anderen Wallet.'
    },
    art: {
      backedUp: 'Gesichert',
      email: 'E-Mail',
      ads: 'Werbung',
      phoneNumber: 'Telefonnummer',
      tracking: 'Tracking',
      idScan: 'ID-Scan',
      onlyYouHold: 'Nur du\nhältst den Schlüssel',
      yourMoney: 'Dein Geld',
      yourData: 'Deine Daten',
      nothingShared: 'Nichts wird geteilt',
      tapAndPay: 'Tippen und zahlen',
      underOneCent: 'Gebühren unter 1 ¢',
      safeForSavings: 'Sicher fürs Sparen',
      paid: 'Bezahlt',
      savings: 'Ersparnisse',
      storedSafely: 'Sicher gespeichert',
      onlyYouCanOpen: 'Nur du kannst es öffnen',
      unlocked: 'Entsperrt',
      unlocking: 'Wird entsperrt…',
      getPaid: 'Bezahlt werden',
      paidByCard: 'Mit Karte bezahlt',
      paidWithBsv: 'Mit Bitcoin SV bezahlt',
      connectWallet: 'Wallet verbinden',
      tapHere: 'Hier tippen',
      slicesJoined: 'Schlüsselteile zu deinem Schlüssel zusammengefügt',
      slicesScanned: '{{n}} von {{total}} Schlüsselteilen gescannt',
      keyWhole: 'Dein Schlüssel ist wieder ganz'
    },
    tour: {
      yourWallets: 'Deine Wallets',
      signIn: 'Anmelden',
      findAnything: 'Alles finden',
      getHelp: 'Hilfe holen',
      payAndGetPaid: 'Zahlen & bezahlt werden',
      searchFilter: 'Zahlungen\nsuchen & filtern',
      yourPeople: 'Deine Leute',
      addWallet: 'Wallet hinzufügen',
      homeTour: 'Tour durch den Startbildschirm',
      skip: 'Überspringen',
      stepOf: 'Schritt {{n}} von {{total}}',
      video: 'Tour-Video',
      loadingVideo: 'Video wird geladen',
      expandVideo: 'Tour-Video vergrößern',
      closeVideo: 'Tour-Video schließen',
      hideSubtitles: 'Untertitel ausblenden',
      showSubtitles: 'Untertitel einblenden',
      minimise: 'Auf Bild-in-Bild verkleinern',
      reviewsLater: 'Bewertungen öffnen, sobald BSV Wallet im Store ist',
      enjoying: 'Gefällt dir BSV Wallet?',
      rate: 'BSV Wallet bewerten',
      reviewBody: 'Eine Bewertung hilft anderen, die App zu finden, und sagt uns, was wir verbessern sollen.',
      fiveStars: 'Fünf Sterne',
      leaveReview: 'Bewertung schreiben',
      watchAgain: 'Noch einmal ansehen'
    }
  },
  backup: {
    explainer: {
      title: 'Phrase oder Teile?',
      description: 'Zwei Wege, deinen Schlüssel aufzubewahren. Jeder öffnet dein Wallet; beide zu haben ist sicherer.',
      good: 'Gut',
      watchOut: 'Achtung',
      pickIf: 'Wähle das, wenn ',
      seed: {
        tab: 'Phrase',
        what: '12 Wörter in fester Reihenfolge. Tippe sie auf einem neuen Handy in BSV Wallet ein, und sie öffnen dein Wallet; deine Wallet-Daten kommen mit zurück.',
        pro1: 'Eine Sache sicher aufbewahren, nichts verteilen',
        pro2: 'Auf einem neuen Handy schnell eingetippt',
        pro3: 'Der Standard: Auch andere Wallets verstehen sie',
        con1: 'Wer das Papier findet, kann alles nehmen',
        con2: 'Verlierst du sie zusammen mit dem Handy, ist das Geld weg',
        best: 'du einen sicheren Ort für ein Blatt Papier hast, etwa einen Safe zu Hause.'
      },
      slices: {
        tab: 'Teile',
        what: 'Dein Schlüssel in drei Teile geschnitten. Je zwei öffnen dein Wallet; eines allein ist nutzlos.',
        pro1: 'Kein einzelner Ort hält alles',
        pro2: 'Ein verlorenes Teil ist kein Problem',
        pro3: 'Wer ein Teil findet, bekommt nichts',
        con1: 'Drei Dinge, an drei Orten',
        con2: 'Zum Wiederherstellen müssen zwei zur Hand sein',
        best: 'du lieber nicht einem Ort vertrauen willst oder jemand Vertrautes bei der Wiederherstellung helfen soll.'
      }
    },
    briefing: {
      understand: 'Ich verstehe',
      availableSoon: '{{label}} (gleich verfügbar)',
      progress: '{{n}} von {{total}}',
      revealPhrase: 'Wiederherstellungsphrase anzeigen',
      revealSlices: 'Schlüsselteile anzeigen',
      hold: 'Gedrückt halten zum Anzeigen',
      private: {
        title: 'Ist dein Bildschirm privat?',
        body: 'Sei an einem privaten Ort, mit deinem eigenen Handy. Keine Kameras, kein Bildschirmteilen und niemand, der dir hilft.',
        button: 'Mein Bildschirm ist privat',
        promise: 'Halte deinen Bildschirm privat'
      },
      what: {
        titlePhrase: 'Was ist eine Wiederherstellungsphrase?',
        titleSlices: 'Was sind Schlüsselteile?',
        bodyPhrase:
          '12 Wörter, die dein Wallet sind. Wer sie hat, kann es und alles darin öffnen. Schütze sie wie Geld.',
        bodySlices:
          'Der Schlüssel deines Wallets, in drei Teile geteilt. Je zwei öffnen dein Wallet und alles darin. Schütze sie wie Geld.',
        promisePhrase: 'Schütze deine Phrase',
        promiseSlices: 'Schütze deine Teile'
      },
      take: {
        title: 'Wer sie hat, kann dein Geld nehmen',
        bodyPhrase:
          'Wer deine Wiederherstellungsphrase bekommt, kann alles aus deinem Wallet abziehen. Niemand kann das aufhalten oder rückgängig machen.',
        bodySlices:
          'Wer deine Schlüsselteile bekommt, kann alles aus deinem Wallet abziehen. Niemand kann das aufhalten oder rückgängig machen.'
      },
      share: {
        title: 'Gib sie nie weiter',
        bodyPhrase:
          'Nicht an Freunde, Familie oder jeden, der sich als Support ausgibt. BSV Wallet fragt nie nach deiner Wiederherstellungsphrase.',
        bodySlices:
          'Nicht an Freunde, Familie oder jeden, der sich als Support ausgibt. BSV Wallet fragt nie nach deinen Schlüsselteilen.',
        promise: 'Gib sie nie weiter'
      },
      write: {
        title: 'Schreib sie auf',
        bodyPhrase: 'Auf Papier. Mach keinen Screenshot und speichere sie nicht auf Handy oder Computer.',
        bodySlices:
          'Jedes Teil auf ein eigenes Papier, an verschiedenen Orten aufbewahrt. Mach keine Screenshots und speichere sie nicht digital.',
        promise: 'Aufschreiben, nicht digital'
      },
      lose: {
        title: 'Verlier sie nicht',
        bodyPhrase:
          'Deine Wiederherstellungsphrase ist der Weg zurück, wenn du dieses Handy verlierst. Verlierst du beides, ist dein Geld für immer weg: Niemand kann es wiederherstellen. Wenn du Face ID oder Fingerabdruck änderst, wird außerdem der Wallet-Schlüssel von diesem Handy entfernt. Dann holt nur deine Wiederherstellungsphrase das Wallet zurück.',
        bodySlices:
          'Deine Schlüsselteile sind der Weg zurück, wenn du dieses Handy verlierst. Verlierst du beides, ist dein Geld für immer weg: Niemand kann es wiederherstellen. Wenn du Face ID oder Fingerabdruck änderst, wird außerdem der Wallet-Schlüssel von diesem Handy entfernt. Dann holen nur deine Schlüsselteile das Wallet zurück.',
        promise: 'Verlier sie nicht'
      },
      ready: {
        title: 'Bereit?',
        bodyPhrase:
          'Du weißt, was deine Wiederherstellungsphrase ist, welche Risiken es gibt und wie du sie sicher aufbewahrst.',
        bodySlices:
          'Du weißt, was deine Schlüsselteile sind, welche Risiken es gibt und wie du sie sicher aufbewahrst.',
        button: 'Los geht’s'
      }
    },
    art: {
      recoveryPhrase: 'Wiederherstellungsphrase',
      cameras: 'Kameras',
      screenSharing: 'Bildschirmteilen',
      someoneHelping: 'Jemand hilft',
      totalBalance: 'Gesamtguthaben',
      sentToSomeone: 'An jemand anderen gesendet',
      someoneElse: 'Jemand anderes',
      support: '„Support“',
      scamMessage: 'Hallo! Um dein Wallet zu prüfen, schick mir bitte deine 12 Wörter.',
      scam: 'BETRUG',
      friends: 'Freunde',
      family: 'Familie',
      screenshot: 'Screenshot',
      notesApp: 'Notizen-App',
      cloud: 'Cloud',
      wallet: 'Wallet',
      walletBack: 'Wallet zurück',
      private: 'Privat',
      writtenDown: 'Aufgeschrieben',
      neverShared: 'Nie weitergegeben'
    },
    phraseParts: {
      say: 'Sag „{{word}}“',
      writingLabel: 'Schreibmodus, Wörter {{from}} bis {{to}}',
      writingWords: 'Wörter {{from}}–{{to}} von 12',
      closeWriting: 'Schreibmodus schließen',
      wroteAll: 'Fertig, alle 12 aufgeschrieben',
      nextFour: 'Nächste 4 Wörter',
      largeLabel: 'Wiederherstellungsphrase, groß',
      yourPhrase: 'Deine Wiederherstellungsphrase',
      prevTip: 'Vorheriger Tipp',
      nextTip: 'Nächster Tipp',
      tipOf: 'Tipp {{n}} von {{total}}'
    },
    encrypt: {
      title: 'Verschlüsseln & syncen',
      pm: 'Passwortmanager',
      cloud: 'Cloud-Speicher',
      protect: 'Sicherung schützen',
      connect: 'Verbinden',
      connectTo: '{{name}} verbinden',
      connecting: 'Verbindung wird hergestellt…',
      connectingTo: 'Verbindung zu {{name}} wird hergestellt…',
      intro:
        'Wir sperren deine Sicherung mit einem Passwort und speichern sie in einer App, die du schon nutzt. Sie kann sie nicht lesen. Nur du kannst es.',
      savedPm: 'Als sichere Notiz gespeichert, neben deinen Passwörtern.',
      savedCloud: 'Als kleine verschlüsselte Datei in deinem Laufwerk gespeichert.',
      pickPassword:
        'Wähle ein Passwort, um deine Sicherung zu sperren, damit {{name}} sie nicht lesen kann. Verlier es nicht: Wir können es nicht zurücksetzen.',
      pickPasswordAnon:
        'Wähle ein Passwort, um deine Sicherung zu sperren, damit sie niemand lesen kann. Verlier es nicht: Wir können es nicht zurücksetzen.',
      password: 'Passwort',
      repeatPassword: 'Passwort wiederholen',
      hidePassword: 'Passwort verbergen',
      showPassword: 'Passwort anzeigen',
      passwordHint: 'Mindestens 8 Zeichen. Länger ist stärker.',
      strength1: 'Zu kurz',
      strength2: 'Okay',
      strength3: 'Gut',
      strength4: 'Stark',
      mismatch: 'Die Passwörter stimmen nicht überein.',
      unavailable: 'Noch nicht verfügbar',
      unavailableBody:
        'Das Speichern in {{name}} kommt mit einem späteren Update. Es wurde nichts gespeichert. Deine Phrase oder Schlüsselteile sichern dieses Wallet schon heute.',
      approve: 'Du genehmigst den Zugriff in {{name}}. Es öffnet sich gleich.',
      pointScope: 'BSV Wallet kann in {{name}} nur seine eigene Sicherung hinzufügen und lesen, sonst nichts.',
      pointPassword: 'Dein Sicherungspasswort verlässt dieses Handy nie.',
      syncNotice: 'BSV Wallet Sync bewahrt schon eine verschlüsselte Kopie deiner Zahlungen und Kontakte für dich auf.',
      otherWay: 'Anders sichern',
      info: {
        pm: {
          title: 'Was ist ein Passwortmanager?',
          description: 'Ein Tresor für alle deine Passwörter.',
          h1: 'Eine App, alle Passwörter',
          p1: 'Er merkt sich jedes Passwort für dich und füllt es ein, sodass du dir nur eines merken musst: das, das ihn öffnet.',
          h2: 'Fest verschlossen',
          p2: 'Alles darin wird gesperrt, bevor es dein Handy verlässt. Nicht einmal die Firma dahinter kann hineinsehen.',
          h3: 'Warum das für deine Sicherung gut ist',
          p3: 'Deine Sicherung liegt neben deinen Passwörtern, auf jedem Gerät, das du nutzt. Neues Handy, anmelden, und sie ist da.'
        },
        cloud: {
          title: 'Was ist Cloud-Speicher?',
          description: 'Deine Dateien, online gehalten.',
          h1: 'Dateien, die dir folgen',
          p1: 'Er hält deine Dateien im Internet statt nur auf deinem Handy, damit sie noch da sind, wenn es verloren geht oder kaputt ist.',
          h2: 'Du hast ihn wahrscheinlich schon',
          p2: 'iPhones haben iCloud Drive, Android-Handys Google Drive. Dropbox läuft auf beiden.',
          h3: 'Warum das für deine Sicherung gut ist',
          p3: 'Wir sperren deine Sicherung zuerst mit deinem Passwort, sodass die Datei in deinem Laufwerk für alle anderen nutzlos ist. Nur du kannst sie öffnen.'
        }
      }
    },
    sync: {
      title: 'BSV Wallet Sync',
      justNow: 'gerade eben',
      minAgo: 'vor {{n}} Min.',
      hourAgo: 'vor {{n}} Std.',
      dayAgo: 'vor {{n}} T.',
      line: {
        unavailable: 'In dieser Version nicht verfügbar',
        noSeed: 'Nicht verfügbar: Dieses Wallet hat keine Wiederherstellungsphrase',
        off: 'Aus. Neue Zahlungen werden nicht gespeichert.',
        syncing: 'Wird synchronisiert…',
        offline: 'Wartet auf eine Verbindung',
        failed: 'Sync war nicht möglich. Gleich wird es erneut versucht.',
        syncedAt: 'Aktuell, {{ago}}',
        synced: 'Aktuell',
        waiting: 'Wird gestartet…'
      },
      on: 'Sync ist an',
      off: 'Sync ist aus',
      offDetail:
        'Neue Zahlungen werden jetzt nicht gespeichert. Deine synchronisierte Kopie bleibt, bis du sie löschst.',
      turnOffTitle: 'Sync ausschalten?',
      turnOffBody:
        'Deine Wiederherstellungsphrase holt dein Geld zurück, aber nicht alles: Ohne Sync lassen sich Teile des Verlaufs dieses Wallets und die Angaben, die zum Ausgeben von Wechselgeld nötig sind, auf einem neuen Handy nicht wiederherstellen.',
      turnOff: 'Ausschalten',
      keysUnreadable:
        'Die Schlüssel deines Wallets konnten nicht gelesen werden. Entsperre dein Wallet und versuch es erneut.',
      deleted: 'Deine synchronisierte Kopie wurde gelöscht.',
      nothingToDelete: 'Es gab nichts zu löschen.',
      deleteFailed:
        'Deine synchronisierte Kopie konnte nicht gelöscht werden. Prüfe deine Verbindung und versuch es erneut.',
      deleteTitle: 'Synchronisierte Kopie löschen?',
      deleteBody:
        'Das löscht alles, was Sync für dieses Wallet gespeichert hat, und schaltet Sync aus. Dein Geld bleibt in deinem Wallet.',
      heroTitle: 'Verlier nie deinen Verlauf',
      heroBody:
        'Sync bewahrt eine verschlüsselte Kopie der Zahlungen, Notizen und Kontakte dieses Wallets auf. Neues Handy oder Neuinstallation: Stelle mit deiner Wiederherstellungsphrase oder deinen Teilen wieder her, und alles kommt zurück.',
      pointEncrypted:
        'Ende-zu-Ende-verschlüsselt mit dem eigenen Schlüssel deines Wallets. Nur deine Phrase oder deine Teile öffnen sie.',
      pointFree: 'Gratis und an, solange du es nicht ausschaltest',
      pointDelete: 'Jederzeit ausschalten und löschen',
      thisWallet: 'Dieses Wallet synchronisieren',
      now: 'Jetzt synchronisieren',
      planLabel: 'Tarif: Gratis.',
      plan: 'Tarif',
      free: 'Gratis',
      deleting: 'Wird gelöscht…',
      deleteCopy: 'Synchronisierte Kopie löschen'
    },
    sweep: {
      failed:
        'Ein Schritt ist auf halbem Weg fehlgeschlagen. Sieh zuerst unter Aktivität nach und such dann erneut: Was noch auf dem alten Schlüssel liegt, wird wiedergefunden.',
      none: 'Nichts wurde verschoben. Die Münzen liegen noch auf dem alten Schlüssel, du kannst es also erneut versuchen.',
      partial:
        'Nur ein Teil wurde verschoben. Der Rest liegt noch auf dem alten Schlüssel: Such erneut, um den Rest zu holen.',
      busy: 'Das Netzwerk war ausgelastet. Warte eine Minute, bevor du erneut suchst.',
      tokens_one:
        '{{count}} Ein-Satoshi-Output sieht wie ein Token aus und blieb, wo er war. Behalte den alten Schlüssel, um ihn zu erreichen.',
      tokens_other:
        '{{count}} Ein-Satoshi-Outputs sehen wie Tokens aus und blieben, wo sie waren. Behalte den alten Schlüssel, um sie zu erreichen.',
      dust_one: '{{count}} Münze war weniger wert als die Gebühr für ihre Verschiebung und blieb.',
      dust_other: '{{count}} Münzen waren weniger wert als die Gebühr für ihre Verschiebung und blieben.',
      other_one: '{{count}} Output ist keine einfache Zahlung und blieb. Behalte den alten Schlüssel.',
      other_other: '{{count}} Outputs sind keine einfachen Zahlungen und blieben. Behalte den alten Schlüssel.'
    },
    history: {
      failedTitle: 'Verlauf nicht wiederhergestellt',
      failedBody:
        'Sync konnte die Zahlungen und das Guthaben deines Wallets nicht zurückholen. Versuch es erneut oder öffne das Wallet ohne sie. Ohne sie kann das Wallet hier leer wirken, aber dein Geld liegt weiter auf der Blockchain.',
      skip: 'Ohne Verlauf fortfahren',
      stillFailed: 'Sync antwortet noch immer nicht. Versuch es in einer Minute erneut.',
      skipped:
        'Dein Wallet ist offen, ohne Verlauf. Guthaben und frühere Zahlungen fehlen hier womöglich. Dein Geld liegt weiter auf der Blockchain.',
      restored: 'Deine Zahlungen und Kontakte sind aus Sync zurückgekommen.',
      restoredUnchecked:
        'Dein Verlauf ist aus Sync zurückgekommen, nur sein neuester Teil ließ sich nicht prüfen. Er holt auf.',
      noBackup: 'Für dieses Wallet gab es keinen Sync-Verlauf, es beginnt daher neu.',
      noSeed: 'Dieses Wallet hat keine Wiederherstellungsphrase und daher keinen Sync-Verlauf. Es beginnt neu.',
      pending: 'Sein Verlauf ist vielleicht noch unterwegs. Prüfe gleich dein Guthaben und deine Zahlungen.'
    },
    sheet: {
      titleAck: 'Sichern',
      titleSlices: 'Schlüsselteile',
      titlePhrase: 'Wiederherstellungsphrase',
      titleVerify: 'Sicherung prüfen',
      titleYourSlices: 'Deine Schlüsselteile',
      titleCheckSlices: 'Teile prüfen',
      titleDone: 'Sicherung',
      cantConfirm: 'Es ließ sich nicht bestätigen, dass du es bist. Versuch es erneut, wenn du bereit bist.',
      notRecorded: 'Deine Sicherung konnte nicht erfasst werden. Prüfe deine Verbindung und versuch es erneut.',
      printCancelled: 'Der Druck wurde abgebrochen. Es wurde nichts gespeichert.',
      cantSplit:
        'Die 24-Wörter-Phrase dieses Wallets lässt sich nicht in Teile aufteilen. Sichere es stattdessen mit der Phrase.',
      twoThings: 'Zwei Dinge sichern',
      needsBoth: 'Ein neues Handy braucht beides.',
      partKey: '1 · DEIN SCHLÜSSEL',
      keyLine: 'Öffnet dein Wallet. Bewahre einen auf, oder beide für mehr Sicherheit. Nur du kannst es.',
      showPhrase: 'Meine Phrase zeigen',
      showSlices: 'Meine Teile zeigen',
      partData: '2 · DEINE WALLET-DATEN',
      dataLine: 'Deine Zahlungen und Kontakte, die dein Schlüssel allein nicht zurückholen kann.',
      onByDefault: 'Standardmäßig an',
      syncOff: 'Aus: schalte es ein oder behalte unten deine eigene Kopie',
      exporting: 'Wird exportiert…',
      export: 'Kopie exportieren',
      exportNote:
        'Nicht verschlüsselt, bewahre sie also privat auf. Unter Einstellungen › Erweitert holst du sie zurück.',
      confirming: 'Es wird bestätigt, dass du es bist…',
      hexIntro:
        'Dieses Wallet wurde aus einem Schlüssel wiederhergestellt, du schreibst also seinen Schlüssel auf. Kopiere ihn sorgfältig, vier Zeichen auf einmal.',
      wordsIntro: 'Schreib sie zu viert auf. Tippe auf die Wörter, um sie groß zu sehen.',
      showLarge: 'Alle Wörter groß zeigen',
      hideAgain: 'Wieder ausblenden',
      copyPhrase: 'Wiederherstellungsphrase kopieren',
      printPhrase: 'Wiederherstellungsphrase drucken',
      print: 'Drucken',
      keepingSafe: 'Sicher aufbewahren',
      writtenIt: 'Ich habe sie aufgeschrieben',
      writeFour: 'Schreib sie zu viert auf',
      pickWords: 'Wähle die richtigen Wörter, um zu zeigen, dass du deine Phrase sicher gespeichert hast.',
      wordNum: 'Wort Nr. {{n}}',
      notWord: 'Das ist nicht Wort Nr. {{n}}. Prüfe dein Papier.',
      saving: 'Wird gespeichert…',
      confirm: 'Sicherung bestätigen',
      slicesIntro:
        'Dein Schlüssel, in drei Teile geteilt. Je zwei holen dieses Wallet zurück.\nJedes Teil wird als QR-Code auf eine eigene Seite gedruckt.',
      sliceOf: 'Teil {{n}} von 3',
      keepingThemSafe: 'Sicher aufbewahren',
      printSlices: 'Meine 3 Teile drucken',
      checkPages:
        'Prüfe die Seiten, bevor du weitermachst: drei Teile, jedes mit seinem QR-Code. Zwei beliebige holen dieses Wallet zurück.',
      allPrinted: 'Alle 3 Teile gedruckt. Ich bewahre sie an verschiedenen Orten auf.',
      printAgain: 'Erneut drucken',
      backedUp: 'Wallet gesichert',
      doneSlices: 'Bewahre jedes Teil an einem anderen Ort auf. Je zwei holen das Wallet zurück.',
      donePhrase: 'Bewahre dein Papier sicher auf. Die Wörter kannst du hier jederzeit wieder ansehen.',
      thisWallet: 'Dieses Wallet',
      whereToKeep: 'Wo du es aufbewahrst',
      keepSafe1:
        'Achte darauf, dass niemand deinen Bildschirm sehen kann, auch nicht über die Schulter oder per Kamera hinter dir.',
      keepSafe2: 'Tippe sie nie in eine Website oder App ein und teile sie nie.',
      keepSafe3: 'Niemand von BSV Wallet wird je danach fragen.',
      keepSafe4: 'Mach keinen Screenshot. Fotos werden leicht versehentlich geteilt.',
      keepSafe5: 'Kopierte Wörter liegen in der Zwischenablage, wo andere Apps sie lesen können. Papier ist sicherer.',
      slicePlace1: 'Diese hier behalten: Papier, zu Hause',
      slicePlace2: 'Diese hier behalten: Ein Passwortmanager',
      slicePlace3: 'Diese hier behalten: Jemand, dem du vertraust',
      sliceHint1: 'Gib eines einer Person, der du vertraust, und sag ihr, wofür es ist.',
      sliceHint2: 'Bewahre kein Teil bei deinem Handy oder in Geldbörse oder Tasche auf.',
      sliceHint3: 'Nur schlichte Beschriftungen: nichts, was nach „Krypto“ oder „Wallet“ klingt.',
      sliceHint4: 'Prüfe einmal im Jahr, ob du noch mindestens zwei findest.',
      storeHint1:
        'Bewahre das Papier dort auf, wo nur du hinkommst, etwa in einer abgeschlossenen Schublade oder einem Safe.',
      storeHint2: 'Bewahre es nicht bei deinem Handy oder in Geldbörse oder Tasche auf.',
      storeHint3: 'Schreib eine zweite Kopie und bewahre sie woanders auf, für den Fall von Feuer oder Wasser.',
      storeHint4: 'Beschrifte es nicht mit „Krypto“ oder „Wallet“. Schlichtes Papier erregt weniger Aufmerksamkeit.',
      storeHint5: 'Tippe sie nie in Handy oder Computer ein, nicht einmal in Notizen.',
      storeHint6: 'Sag einer Person, der du vertraust, wo es liegt, aber nicht, was darauf steht.'
    },
    import: {
      title: 'Wallet importieren',
      titleDone: 'Wallet importiert',
      titleOld: 'Geld aus einem alten Wallet',
      ownBackup:
        'Das ist eine BSV-Wallet-Sicherung, und dieses Handy hat schon ein Wallet. Ein Import ersetzt nie ein Wallet. Um diese Sicherung wiederherzustellen, sichere dieses Wallet und vergiss es dann unter Einstellungen › Wallet vergessen.',
      electrumSeed:
        'Diese Wörter liegen im eigenen Format von ElectrumSV, das BSV Wallet nicht lesen kann. Sende in jenem Wallet die Münzen an deine BSV-Wallet-Adresse oder exportiere einen privaten Schlüssel und importiere ihn hier.',
      unrecognised:
        'Das ist keine Wiederherstellungsphrase oder kein privater Schlüssel, den BSV Wallet erkennt. Prüfe die Wörter und ihre Reihenfolge.',
      looksKey: 'Ein privater Schlüssel',
      looksPhrase: 'Eine Phrase mit {{n}} Wörtern',
      looksSlice: 'Ein Schlüsselteil',
      looksSlices: '{{n}} Schlüsselteile',
      kind: {
        w12: 'Phrase mit 12 Wörtern',
        w24: 'Phrase mit 24 Wörtern',
        key: 'Privater Schlüssel',
        slices: 'Schlüsselteile'
      },
      example: {
        w12: 'Beispiel einer 12-Wörter-Phrase zeigen',
        w24: 'Beispiel einer 24-Wörter-Phrase zeigen',
        key: 'Beispiel eines privaten Schlüssels zeigen'
      },
      scanYourSlices: 'Schlüsselteile scannen',
      tapToTry: '{{label}} · zum Testen tippen',
      watermarkW12: 'Füge deine 12 Wörter ein…',
      watermarkW24: '…oder deine 24 Wörter…',
      watermarkKey: '…oder einen privaten Schlüssel…',
      watermarkSlices: '…oder scanne zwei Schlüsselteile',
      watermarkSlicesEg: 'zwei deiner drei QR-Codes',
      placeholder: '{{what}}\n\nZ. B. {{typed}}',
      headHere: 'Münzen hereinholen',
      head: 'Hol dein Wallet zurück',
      introHere:
        'Füge die Wiederherstellungsphrase oder den privaten Schlüssel eines anderen BSV-Wallets ein oder scanne den QR-Code eines privaten Schlüssels. Dessen Münzen wandern in das Wallet auf diesem Handy. Nichts wird ersetzt.',
      intro:
        'Füge deine Wiederherstellungsphrase oder deinen privaten Schlüssel ein, oder scanne zwei deiner drei Schlüsselteile oder den QR-Code eines privaten Schlüssels. Auch Wörter oder ein Schlüssel eines anderen BSV-Wallets gehen: Deren Münzen wandern herein.',
      whatHave: 'Was hast du?',
      kindOfBackup: 'Art der Sicherung',
      fieldLabel: 'Wiederherstellungsphrase oder privater Schlüssel',
      hideKey: 'Schlüssel verbergen',
      showKey: 'Schlüssel anzeigen',
      keepGoingHex: 'Weiter… ein privater Schlüssel hat 64 Zeichen',
      keepGoingKey: 'Weiter… das sieht nach einem privaten Schlüssel aus',
      restoreAnyway: 'Das sind meine BSV-Wallet-Wörter: Dieses Wallet trotzdem wiederherstellen',
      scanSlices: 'Schlüsselteile scannen',
      scanQr: 'QR-Code scannen',
      scanKeyHere: 'Scanne den QR-Code eines privaten Schlüssels eines anderen Wallets.',
      biometricRefused:
        'Dein Handy hat das Speichern des Wallets nicht erlaubt. Versuch es erneut und bestätige, dass du es bist.',
      importFailed: 'Das Wallet konnte nicht importiert werden. Prüfe deine Eingabe und versuch es erneut.',
      openFailed: 'Das Wallet konnte nicht geöffnet werden. Versuch es erneut.',
      needWallet:
        'Lege zuerst ein Wallet an. Importiere diesen Schlüssel dann unter Deine Wallets › Wallet importieren, und seine Münzen wandern herein.',
      noNetwork: 'Ein privater Schlüssel lässt sich in diesem Netzwerk nicht hereinholen.',
      wrongNetwork:
        'Dieser Schlüssel gehört zu {{key}}, und dieses Wallet läuft auf {{wallet}}. Ändere zuerst das Netzwerk unter Einstellungen › Erweitert.',
      keyOnlyUnmovable:
        'Dieser Schlüssel hält nur Münzen, die sich nicht verschieben lassen: Tokens oder Beträge unter der Gebühr.',
      keyNoCoins: 'Dieser Schlüssel hat keine Münzen zum Hereinholen.',
      keyCheckFailed:
        'Dieser Schlüssel ließ sich gerade nicht prüfen. Nichts wurde geändert. Prüfe deine Verbindung und versuch es erneut.',
      wordsCheckFailed:
        'Diese Wörter ließen sich gerade nicht prüfen. Nichts wurde geändert. Prüfe deine Verbindung und versuch es erneut.',
      recheckFailed: 'Das ließ sich gerade nicht prüfen. Versuch es in einer Minute erneut.',
      notSlice: 'Das ist kein Schlüsselteil.',
      sliceScanned: 'Teil {{n}} von {{total}} gescannt. Scanne ein weiteres. {{hint}}',
      scanOne: 'Scanne einen Schlüsselteil oder den QR-Code eines privaten Schlüssels. {{hint}}',
      nothingLeft: 'Nichts mehr hereinzuholen',
      noCoinsFound: 'Keine Münzen gefunden',
      wordsOnlyUnmovable:
        'Diese Wörter halten nur Tokens oder Beträge unter der Gebühr für ihre Verschiebung. Nichts wurde geändert.',
      wordsNoCoins: 'Kein älteres Wallet hält Münzen unter diesen Wörtern. Nichts wurde geändert.',
      nowhere: 'Nichts zu suchen',
      oldFromKey:
        'Dieses Wallet wurde aus einem privaten Schlüssel erzeugt, nicht aus Wörtern, daher hat kein älteres Wallet Münzen darunter geführt.',
      oldNoNetwork: 'Alte Münzen lassen sich in diesem Netzwerk nicht suchen.',
      nothingFound: 'Nichts gefunden',
      oldOnlyUnmovable:
        'Unter diesen Wörtern liegen in einem älteren Wallet nur Tokens oder Beträge unter der Gebühr für ihre Verschiebung.',
      oldNoCoins: 'Kein älteres Wallet hält Münzen unter den Wörtern dieses Wallets.',
      didntFinish: 'Das wurde nicht abgeschlossen',
      lookFailed:
        'Die Suche ließ sich gerade nicht abschließen. Nichts wurde geändert. Versuch es in einer Minute erneut.',
      looking: 'Deine Münzen werden gesucht',
      checkingOld: 'Ältere Wallets, die deine Phrase öffnen kann, werden geprüft.',
      foundSoFar: 'Bisher {{amount}} gefunden',
      takesMinute:
        'Das kann eine Minute dauern. Ältere Wallets legen Münzen an vielen Stellen ab, und jede wird geprüft. Noch wird nichts geändert.',
      found: '{{amount}} gefunden',
      yourWallet: 'dein Wallet',
      previewRestore:
        'Diese Wörter stammen aus einem anderen Wallet. Sie werden dein Wallet auf diesem Handy, und ihre Münzen wandern hinein.',
      previewKey:
        'Dieser Schlüssel stammt aus einem anderen Wallet. Seine Münzen wandern in {{name}}, der Schlüssel selbst wird nicht behalten.',
      previewOld:
        'Ein älteres Wallet hat diese Münzen unter den Wörtern dieses Wallets geführt. Sie wandern in {{name}}.',
      previewWords:
        'Diese Wörter stammen aus einem anderen Wallet. Dessen Münzen wandern in {{name}}. Nichts auf diesem Handy wird ersetzt.',
      from: 'Aus {{name}}',
      coinsFound: 'Münzen gefunden',
      feeAbout: 'Netzwerkgebühr, etwa',
      into: 'In',
      yourPhoneWallet: 'Dein Wallet auf diesem Handy',
      youGet: 'Du erhältst etwa',
      staysKey_one:
        '{{count}} Output bleibt, wo er ist: Tokens oder Beträge unter der Gebühr. Behalte den alten Schlüssel, um ihn zu erreichen.',
      staysKey_other:
        '{{count}} Outputs bleiben, wo sie sind: Tokens oder Beträge unter der Gebühr. Behalte den alten Schlüssel, um sie zu erreichen.',
      staysWords_one:
        '{{count}} Output bleibt, wo er ist: Tokens oder Beträge unter der Gebühr. Behalte die alten Wörter, um ihn zu erreichen.',
      staysWords_other:
        '{{count}} Outputs bleiben, wo sie sind: Tokens oder Beträge unter der Gebühr. Behalte die alten Wörter, um sie zu erreichen.',
      spendsKey:
        'Das gibt jede Münze dieses Schlüssels aus. Nutze den Schlüssel danach nicht mehr: Eine Zahlung, die später an ihn geht, kommt in diesem Wallet nicht an.',
      spendsWords:
        'Das gibt jede Münze dieser Wörter aus. Nutze diese Wörter oder das Wallet, aus dem sie stammen, danach nicht mehr: Eine Zahlung, die später dorthin geht, kommt in diesem Wallet nicht an.',
      bringIn: 'Hereinholen',
      oneDevice: 'Dieses Wallet auf einem Gerät nutzen',
      stopPhrase:
        'Hör auf, diese Wiederherstellungsphrase auf anderen Geräten zu nutzen, bevor du weitermachst. Nach der Wiederherstellung nutze sie nur noch auf diesem Handy.',
      stopWallet:
        'Hör auf, dieses Wallet auf anderen Geräten zu nutzen, bevor du weitermachst. Nach der Wiederherstellung nutze es nur noch auf diesem Handy, egal ob du mit Wörtern, einem privaten Schlüssel oder Schlüsselteilen wiederherstellst.',
      multiDevice:
        'Dasselbe Wallet auf mehreren Geräten zu nutzen kann dazu führen, dass Zahlungen und Guthaben nicht mehr richtig funktionieren. Bewahre deine Wiederherstellungssicherung sicher auf.',
      promisePhrase: 'Ich werde diese Wiederherstellungsphrase auf keinem anderen Gerät weiter nutzen.',
      promiseWallet: 'Ich werde dieses Wallet auf keinem anderen Gerät weiter nutzen.',
      restore: 'Wallet wiederherstellen',
      moving: 'Deine Münzen werden verschoben',
      keepOpen: 'Lass BSV Wallet offen, bis das fertig ist.',
      movedSoFar: 'Bisher {{amount}} verschoben',
      onItsWay: '{{amount}} sind auf dem Weg herein',
      sweptNote:
        'In {{name}}. Netzwerkgebühr: {{fee}}. Es erscheint unter Aktivität und wird wie jede Zahlung abgeschlossen.',
      lookAgain: 'Erneut suchen',
      restoring: 'Dein Wallet wird wiederhergestellt',
      stepSlices: 'Deine Schlüsselteile werden zusammengefügt',
      stepWords: 'Deine {{n}} Wörter werden geprüft',
      stepKey: 'Dein privater Schlüssel wird geprüft',
      stepFinding: 'Dein Wallet wird gesucht',
      stepHistory: 'Guthaben und Verlauf werden wiederhergestellt',
      stepReady: 'Wallet bereit',
      historyOf: 'Verlauf {{n}} von {{total}}',
      isBack: '{{name}} ist zurück',
      yourWalletCap: 'Dein Wallet',
      syncBackup: 'Sync-Sicherung',
      syncBackupState: 'Sync-Sicherung: {{state}}',
      notBackup: 'Keine Sicherung',
      checking: 'Wird geprüft',
      nothing: 'Nichts',
      state: {
        notBackup: 'keine Sicherung',
        checking: 'wird geprüft',
        waiting: 'wartet'
      },
      rowState: '{{name}}, Pfad {{path}}: {{value}}',
      foundCoins_one: '{{count}} Münze gefunden · {{amount}}',
      foundCoins_other: '{{count}} Münzen gefunden · {{amount}}',
      sweeping: 'Wird eingesammelt',
      sent: 'Gesendet',
      failed: 'Fehlgeschlagen',
      nothingToMove: 'Nichts zu verschieben',
      transaction: 'Transaktion',
      transactionOf: 'Transaktion {{n}} von {{total}}',
      coinCount_one: '{{count}} Münze',
      coinCount_other: '{{count}} Münzen',
      lineLabel: '{{label}}: {{value}}'
    }
  },
  prefs: {
    paidToast: {
      named: '{{name}} hat dich bezahlt',
      anon: 'Du wurdest bezahlt',
      justNow: 'Gerade angekommen',
      withNote: '„{{note}}“ · Gerade angekommen',
      inActivity: 'Es ist jetzt in deiner Aktivität'
    },
    notifyPrompt: {
      title: 'Benachrichtigungen',
      heading: 'Bei Zahlungseingang benachrichtigt werden',
      body: 'Als Nächstes fragt dein Handy, ob Benachrichtigungen erlaubt sind. So sagt dir BSV Wallet im Moment des Zahlungseingangs Bescheid, auch bei geschlossener App.'
    },
    about: {
      title: 'Warum BSV Wallet',
      heading: 'Geld, das sich bewegt wie eine Nachricht.',
      sub: 'Schneller und günstiger als mit Kreditkarte, und nur du hältst es.',
      foundOdd: 'Etwas Seltsames entdeckt?',
      versus: {
        cost: {
          value: '<1 ¢',
          label: 'pro Zahlung',
          rival: 'Kreditkarten:',
          rivalValue: '3 % + 30 ¢'
        },
        speed: {
          value: 'Sekunden',
          label: 'bis zum Abschluss',
          rival: 'Kreditkarten:',
          rivalValue: 'Tage'
        },
        details: {
          value: '0',
          label: 'persönliche Angaben',
          rival: 'Andere:',
          rivalValue: 'E-Mail, ID'
        }
      },
      reasons: {
        instant: {
          title: 'Sofort, wie Bargeld',
          body: 'Geld kommt in Sekunden an, jederzeit und überall.'
        },
        cheap: {
          title: 'Behalte mehr von deinem Geld',
          body: 'Unter einem Cent pro Zahlung, nicht 3 % + 30 ¢ wie bei Kreditkarten.'
        },
        handle: {
          title: 'Keine Krypto-Kenntnisse nötig',
          body: 'Zahle einen Alias wie @john, keine lange Adresse.'
        },
        yours: {
          title: 'Deins, und nur deins',
          body: 'Keine E-Mail, kein Telefon, keine ID. Nur du hältst die Schlüssel.'
        },
        locked: {
          title: 'An dich gebunden',
          body: 'Face ID oder Code deines Handys bewacht die Schlüssel.'
        },
        alerts: {
          title: 'Immer im Bilde',
          body: 'Ein Hinweis bei jeder Zahlung, sobald sie eintrifft.'
        }
      }
    },
    help: {
      title: 'Hilfe & Support',
      description: 'Antworten auf das, was Leute am meisten fragen.',
      quickHeading: 'SCHNELLE ANTWORTEN',
      feedbackTitle: 'Feedback senden',
      feedbackBody: 'Sag dem Team, was klappt und was nicht',
      foundOdd: 'Etwas Seltsames entdeckt?',
      payments: {
        q: 'Wie lange dauern Zahlungen?',
        a: 'Zahlungen zwischen BSV-Wallet-Nutzern kommen in Sekunden an, zu jeder Tageszeit. Aktivität zeigt den echten Status jeder Zahlung, bis sie abgeschlossen ist.'
      },
      fees: {
        q: 'Welche Gebühren gibt es?',
        a: 'BSV Wallet berechnet dir nichts fürs Senden oder Empfangen. Jede Zahlung trägt eine kleine Netzwerkgebühr, meist weit unter einem Cent.'
      },
      safe: {
        q: 'Ist mein Geld sicher?',
        a: 'Nur du hältst die Schlüssel zu deinem Wallet. Sie liegen auf diesem Handy, hinter Face ID oder Code, und deine Wiederherstellungsphrase oder Schlüsselteile bringen sie auf einem anderen zurück. BSV Wallet kann dein Geld weder sehen noch bewegen.'
      },
      newPhone: {
        q: 'Wie ziehe ich auf ein neues Handy um?',
        a: 'Tippe auf dem neuen Handy auf „Schon BSV Wallet genutzt? Anmelden“ und gib dann deine Wiederherstellungsphrase ein oder scanne zwei deiner Schlüsselteile. Sync holt deine Zahlungen und Kontakte zurück.'
      },
      wrongPerson: {
        q: 'Ich habe Geld an die falsche Person gesendet',
        a: 'Gesendete Zahlungen lassen sich nicht rückgängig machen, bitte die Person also, es zurückzusenden. Eine Zahlung, die noch aufs Senden wartet, lässt sich in ihren Details unter Aktivität abbrechen.'
      },
      yubikey: {
        q: 'Welche YubiKeys funktionieren mit meinem Tresor?',
        a: 'Nutze YubiKeys, die per NFC funktionieren und die du an die Rückseite des Handys hältst. Ein iPhone kann einen YubiKey nur per NFC lesen. Ein Schlüssel, der nur in USB-C steckt, funktioniert auf Android, kann deinen Tresor aber auf einem iPhone nicht öffnen. Falls du je ein iPhone nutzen könntest, richte mindestens einen NFC-Schlüssel ein.'
      }
    },
    forget: {
      title: 'Bist du sicher?',
      questionAll: 'Alle {{total}} Wallets auf diesem Gerät vergessen?',
      questionOne: 'Dieses Wallet auf diesem Gerät vergessen?',
      points: {
        safe: {
          title: 'Dein Geld bleibt sicher.',
          body: 'Es liegt auf der Blockchain, nicht auf diesem Handy.'
        },
        phrase: {
          title: 'Die Wiederherstellungsphrase ist der einzige Weg zurück.',
          body: 'Ihre 12 Wörter (oder zwei ihrer Schlüsselteile) stellen es auf jedem Handy wieder her, samt jedem daraus erzeugten Wallet.'
        },
        startOver: {
          title: 'Du fängst neu an.',
          body: 'Die App kehrt zum Willkommensbildschirm zurück.'
        }
      },
      notBackedUp: 'Dieses Wallet ist nicht gesichert.',
      notBackedUpBody: 'Ohne seine Wiederherstellungsphrase ist das Geld weg.',
      backUpNow: 'Jetzt sichern',
      confirmAll: 'Ich habe die Wiederherstellungsphrase gesichert, die diese Wallets teilen',
      confirmOne: 'Ich habe die Wiederherstellungsphrase dieses Wallets gesichert',
      buttonAll: 'Alle Wallets vergessen',
      buttonOne: 'Wallet vergessen',
      toastAll: 'Alle Wallets auf diesem Gerät vergessen',
      toastAllBody: 'Hol sie jederzeit mit der Wiederherstellungsphrase zurück.',
      toastOne: 'Wallet auf diesem Gerät vergessen',
      toastOneBody: 'Hol es jederzeit mit der Wiederherstellungsphrase zurück.',
      failed: 'Das Wallet ließ sich nicht vollständig von diesem Handy entfernen. Versuch es erneut.'
    },
    remove: {
      titleBlocked: '{{name}} kann noch nicht vergessen werden',
      titleAsk: '{{name}} vergessen?',
      body: '{{name}} wird von diesem Handy entfernt, deine anderen Wallets bleiben. Es hält nichts, und deine Wiederherstellungsphrase kann es zurückholen.',
      handleNote:
        'Sein Alias {{handle}} wird freigegeben. 30 Tage lang kann ihn niemand sonst beanspruchen, danach jeder.',
      button: '{{name}} vergessen',
      toast: '{{name}} auf diesem Gerät vergessen',
      toastBody: 'Deine Wiederherstellungsphrase kann es zurückholen.',
      problem: {
        funds: 'Es hält noch Geld oder Stablecoins. Sende sie zuerst an ein anderes Wallet.',
        pending:
          'Eine Zahlung läuft noch oder wartet darauf, gesendet oder gutgeschrieben zu werden. Versuch es erneut, wenn sie abgeschlossen ist.',
        network:
          'Es hält auch Geld oder unfertige Zahlungen in einem anderen Netzwerk. Wechsle in dieses Netzwerk, leere es dort und versuch es dann erneut.',
        check: 'Dieses Wallet ließ sich nicht prüfen, daher wurde nichts entfernt. Versuch es erneut.',
        offline: 'Verbinde dich mit dem Internet, um ein Wallet zu vergessen.',
        handle:
          'Sein Alias ließ sich nicht freigeben, oder eine Änderung daran läuft noch. Prüfe deine Verbindung und versuch es erneut. Nichts wurde entfernt.',
        failed: 'Dieses Wallet ließ sich nicht vergessen. Versuch es erneut.'
      }
    },
    currency: {
      titleAsking: 'Welches Geld?',
      descriptionAsking:
        'Belege und Kontoauszüge rechnen Bitcoin zum Tageskurs um. Wähle die Währung, in der du Buch führst. Du kannst sie später in den Einstellungen ändern.',
      title: 'Anzeigewährung',
      description: 'Dein Gesamtguthaben und Umrechnungen werden in dieser Währung gezeigt.',
      toast: 'Summen jetzt in {{code}}',
      rowLabel: '{{name}}, {{code}}',
      thisPhone: 'Dieses Handy · {{code}}'
    },
    export: {
      title: 'Export für die Buchhaltung',
      description: 'Die Zahlungen dieses Wallets als Datei zum Teilen.',
      headingPeriod: 'ZEITRAUM',
      headingPayments: 'ZAHLUNGEN',
      headingAmounts: 'BETRÄGE',
      headingFormat: 'FORMAT',
      headingRecent: 'ZULETZT',
      periods: {
        last30: 'Letzte 30 Tage',
        thisYear: 'Dieses Jahr',
        allTime: 'Gesamte Zeit',
        custom: 'Eigener Zeitraum'
      },
      types: {
        all: 'Alle Zahlungen',
        received: 'Empfangen',
        sent: 'Gesendet'
      },
      formats: {
        csv: {
          label: 'Tabelle (CSV)',
          hint: 'Öffnet sich in Excel, Numbers oder Google Sheets'
        },
        pdf: {
          label: 'Auszug (PDF)',
          hint: 'Zum Lesen, Drucken oder Weiterleiten'
        }
      },
      inCurrency: 'In {{code}}',
      inMoney: 'In Geld',
      inBsv: 'In BSV',
      preparing: 'Wird vorbereitet…',
      counting: 'Wird gezählt…',
      nothing: 'Nichts zu exportieren',
      exportCount_one: '{{count}} Zahlung exportieren',
      exportCount_other: '{{count}} Zahlungen exportieren',
      ready: 'Export fertig',
      saved_one: '{{count}} Zahlung als {{format}} gespeichert.',
      saved_other: '{{count}} Zahlungen als {{format}} gespeichert.',
      setsAgain: 'Stellt diese wieder ein',
      showBitcoinOnly: 'Nur Bitcoin zeigen',
      range: '{{from}} – {{to}}',
      start: 'Start',
      today: 'heute',
      recentLine_one: '{{wallet}} · {{count}} Zahlung · {{when}}',
      recentLine_other: '{{wallet}} · {{count}} Zahlungen · {{when}}',
      none: 'Es gibt keine Zahlungen zu exportieren',
      failed: 'Der Export ließ sich nicht erstellen. Versuch es erneut.'
    },
    statement: {
      documentTitle: 'BSV-Wallet-Auszug',
      kind: 'Kontoauszug',
      wallet: 'Wallet',
      period: 'Zeitraum',
      network: 'Netzwerk',
      networkMain: 'Bitcoin-SV-Mainnet',
      networkTest: 'Bitcoin-SV-Testnet',
      made: 'Erstellt am {{date}}',
      received: 'Empfangen',
      sent: 'Gesendet',
      net: 'Netto',
      balanceToday: 'Guthaben heute',
      running: 'Kontoauszug · {{wallet}} · {{period}}',
      thisWallet: 'Dieses Wallet',
      columnDate: 'Datum',
      columnPayment: 'Zahlung',
      columnCounterparty: 'Gegenpartei',
      columnStatus: 'Status',
      fee: 'Gebühr {{amount}}',
      netForPeriod: 'Netto für den Zeitraum',
      paymentCount_one: '{{count}} Zahlung',
      paymentCount_other: '{{count}} Zahlungen',
      theStart: 'dem Anfang',
      today: 'heute',
      range: '{{from}} – {{to}}',
      paymentSent: 'Zahlung gesendet',
      paymentReceived: 'Zahlung empfangen',
      footMade: 'Am {{date}} von BSV Wallet auf diesem Handy aus dem eigenen Verlauf dieses Wallets erstellt.',
      footPublic:
        'Jede Zahlung hier liegt auf der öffentlichen Blockchain: Die Kennung unter jeder ist ihre Transaktion, die jeder nachschlagen kann.',
      footRateToday:
        'Beträge in {{currency}} nutzen den Kurs, den dieses Handy bei der Zahlung festgehalten hat, und den heutigen Kurs, wo es keinen festgehalten hat.',
      footRateEach:
        'Beträge in {{currency}} werden zu dem Kurs umgerechnet, den dieses Handy bei jeder Zahlung festgehalten hat.',
      footBitcoin: 'Der Bitcoin-Betrag neben jedem Betrag ist genau der, den die Blockchain festhält.',
      footPending: 'Zahlungen, die noch unterwegs sind, sind enthalten und markiert.',
      csv: {
        date: 'Datum',
        direction: 'Richtung',
        description: 'Beschreibung',
        counterparty: 'Gegenpartei',
        counterpartyId: 'Gegenpartei-ID',
        feeSatoshis: 'Gebühr (Satoshis)',
        status: 'Status',
        transactionId: 'Transaktions-ID',
        received: 'Empfangen',
        sent: 'Gesendet'
      }
    },
    advanced: {
      title: 'Erweitert',
      description: 'Netzwerk, Senden und Entwicklerwerkzeuge',
      network: 'Netzwerk',
      switching: 'Wechsel läuft…',
      arc: 'ARC-Endpunkt',
      messageBox: 'Nachrichtenbox-Server',
      off: 'Aus',
      configured: 'Eingerichtet',
      autoSpend: 'Limit für Auto-Ausgabe',
      trust: 'Vertrauensnetz',
      check: 'Wallet prüfen',
      storage: 'Speicher',
      checking: 'Wird geprüft…',
      importData: 'Wallet-Daten importieren',
      importing: 'Wird importiert…',
      fromExport: 'Aus einem Export',
      debugging: 'Fehlersuche',
      debuggingValue: 'Logs und Aufgaben',
      onNetwork: 'Jetzt auf {{network}}',
      switchFailed: 'Das Netzwerk hat sich nicht geändert. Versuch es erneut.',
      importFailed: 'Diese Datei wurde nicht importiert.',
      networkDescription: 'Testnet- und Teratest-Münzen haben keinen Wert: zum Ausprobieren von Zahlungen.',
      arcDescription: 'Wo {{network}}-Transaktionen gesendet werden.',
      needsToken: 'Braucht ein Token',
      customUrl: 'Eigene URL',
      apiToken: 'API-Token',
      optional: 'Optional',
      apply: 'Übernehmen',
      resetDefault: 'Auf Standard zurücksetzen',
      tokenAgain: 'Gib das API-Token für den neuen Endpunkt erneut ein',
      saveFailed: 'Das wurde nicht gespeichert. Versuch es erneut.',
      resetFailed: 'Das wurde nicht zurückgesetzt. Versuch es erneut.',
      boxDescription: 'Nötig, um Zahlungen an einen Alias zu senden und zu empfangen.',
      serverUrl: 'Server-URL',
      useDefault: 'Standard nutzen',
      useNone: 'Keinen Server nutzen',
      spendDescription:
        'Eine verbundene Website kann bis zu diesem Betrag auf einmal ohne Rückfrage ausgeben. 0 schaltet es aus.',
      amount: 'Betrag ({{unit}})',
      zeroAmount: '0 {{unit}}'
    },
    appIcons: {
      dragon: 'Drache'
    },
    feedback: {
      topics: {
        payments: 'Zahlungen',
        speed: 'Tempo',
        design: 'Design',
        missing: 'Etwas fehlt',
        other: 'Sonstiges'
      },
      thanks: 'Danke!',
      ratingsLater: 'Bewertungen öffnen, sobald BSV Wallet im Store ist.',
      enjoying: 'Gefällt dir BSV Wallet?',
      askBody: 'Sag uns, was du denkst. Dein Feedback macht BSV Wallet besser.',
      love: 'Ich liebe es',
      dislike: 'Es gefällt mir nicht',
      thanksNote: 'Danke für dein Feedback',
      thanksNoteBody: 'Es geht direkt an unser Team.',
      saveFailed: 'Das ließ sich nicht speichern',
      saveFailedBody: 'Versuch es gleich noch einmal.',
      titleHelp: 'Feedback senden',
      titlePrompt: 'Das tut uns leid',
      bodyHelp: 'Was klappt, und was nicht? Es geht direkt an unser Team.',
      bodyPrompt: 'Was klappt bei dir nicht? Es geht direkt an unser Team.',
      placeholder: 'Erzähl uns mehr (optional)',
      moreLabel: 'Erzähl uns mehr',
      send: 'Feedback senden'
    },
    signin: {
      notCode: 'Das ist kein Anmeldecode.',
      expired: 'Dieser Code ist abgelaufen. Bitte die Website um einen neuen.',
      cantUseWhy: 'Dieser Code lässt sich nicht nutzen: {{reason}}',
      cantUse: 'Dieser Code lässt sich nicht nutzen.'
    },
    address: {
      title: 'Deine BSV-Adresse',
      description: 'Für ein Wallet oder einen Dienst, der deinen Zahlungslink nicht nutzen kann.',
      makeFailed: 'Deine Adresse ließ sich nicht erstellen. Versuch es erneut.',
      testnetWarn: 'Testnet-Adresse: Sende hier keine Mainnet-Münzen hin',
      brought: '{{amount}} in dein Wallet geholt',
      nothingNew: 'An dieser Adresse noch nichts Neues',
      checkFailed: 'Die Adresse ließ sich gerade nicht prüfen. Versuch es gleich noch einmal.',
      copiedTest: 'Adresse kopiert. Nur Testnet, keine Mainnet-Münzen',
      copied: 'Adresse kopiert',
      qrLabel: 'QR-Code. Tippe, um deine Adresse {{address}} zu kopieren',
      copyLabel: 'Deine Adresse {{address}} kopieren',
      note: 'Nur BSV. Zahlungen kommen von selbst an. Diese Adresse bleibt gleich, du kannst sie also einmal teilen und immer wieder nutzen. Ältere Adressen funktionieren weiter.',
      noteTest:
        'Eine Testnet-Adresse. Nur BSV. Zahlungen kommen von selbst an. Diese Adresse bleibt gleich, du kannst sie also einmal teilen und immer wieder nutzen. Ältere Adressen funktionieren weiter.',
      receivedHere: '{{amount}} hier empfangen',
      checking: 'Wird geprüft…',
      checkNow: 'Jetzt auf Zahlungen prüfen'
    },
    setupClip: {
      ios: 'Eine Aufnahme des Wegs durch Einstellungen, Apps, Safari und Erweiterungen, jede Zeile beim Antippen umringt',
      android:
        'Eine Aufnahme einer Seite in Chrome, die aus diesem Wallet bezahlt wird: Die Seite fragt an, das Wallet zeigt, was verlangt wird, du genehmigst, und der Browser kommt zurück'
    }
  },
  vaultPqc,
  vault: {
    title: 'Tresor',
    firstWalletOnly: 'Der Tresor gilt nur für das erste Wallet auf diesem Handy.',
    page: {
      setupInfo:
        'Dein Tresor verwahrt Ersparnisse hinter deinen YubiKeys. Nichts geht hinaus, ohne dass einer davon ans Handy gehalten und sein Kontakt berührt wird.',
      overviewInfo: 'Ersparnisse, getrennt vom Alltagsgeld. Zum Ein- oder Auszahlen braucht es einen deiner YubiKeys.',
      backUpFirst: 'Sichere zuerst dieses Wallet. Seine Wiederherstellungsphrase holt einen Tresor zurück.',
      connectTitle: 'YubiKeys verbinden',
      connectBody:
        'Dein Tresor öffnet sich mit einem YubiKey. Du richtest zwei ein, einen zum Nutzen und einen als Reserve, bewahre sie also sicher auf.',
      whatsAYubiKey: 'Was ist ein YubiKey?',
      aboutKeyDescription: 'Ein kleiner Hardware-Schlüssel, der beweist, dass du es wirklich bist.',
      seeYubikeys: 'YubiKeys auf yubico.com ansehen',
      setUp: 'Tresor einrichten',
      restoreExisting: 'Einen vorhandenen Tresor wiederherstellen',
      inYourVault: 'IN DEINEM TRESOR',
      inYourVaultHidden: 'In deinem Tresor, verborgen',
      inYourVaultAmount: 'In deinem Tresor, {{amount}} BSV',
      protectedBy: 'Geschützt von deinen YubiKeys',
      recentMoves: 'LETZTE BEWEGUNGEN',
      keysAndRecovery: 'Schlüssel und Wiederherstellung',
      moveIn: 'Geld einzahlen',
      takeOut: 'Geld auszahlen',
      movedToVault: 'In den Tresor verschoben',
      movedToSpending: 'Zum Ausgeben verschoben'
    },
    choose: {
      terms: 'Ein Tresor sperrt Geld an deine eigenen YubiKeys. Jeder einzelne davon öffnet ihn.',
      title: 'Wähle deinen Schutz',
      body: 'Diese Wahl triffst du für diesen Tresor nur einmal.',
      how: 'So schützt er dich',
      limit: 'Was du wissen solltest',
      use: 'So benutzt du ihn',
      pick: 'Wähle ihn, wenn',
      ecdsa: {
        name: 'ECDSA mit einem YubiKey',
        line: 'Der Schlüssel verlässt deinen YubiKey nie.',
        what: 'Was ist ECDSA?',
        how: 'ECDSA ist die Art von Signatur, die heute das meiste digitale Geld schützt. Dein YubiKey hält den Schlüssel und gibt ihn nie heraus. Dein Handy schickt ihm die Zahlung, und der YubiKey schickt eine Signatur zurück. Schadsoftware auf deinem Handy findet keinen Schlüssel zum Stehlen.',
        limit:
          'Ein ausreichend starker Quantencomputer oder eine nicht öffentlich bekannte Schwachstelle könnte ECDSA eines Tages brechen. Es ist niemand bekannt, der das heute kann.',
        use: 'Bei jeder Auszahlung gibst du die PIN des Schlüssels ein und berührst ihn. Schlüssel kannst du später hinzufügen oder ersetzen.',
        pick: 'Dir ist am wichtigsten, dass der Schlüssel nie auf deinem Handy ist.'
      },
      pqc: {
        name: 'Post-Quanten',
        line: 'Gebaut, um vor Quantencomputern sicher zu bleiben.',
        what: 'Was ist Post-Quanten-Kryptografie?',
        how: 'Das ist Kryptografie, die Quantencomputern standhalten soll. Dieser Tresor ergänzt die übliche Signatur um eine zweite, die auf Hashing beruht. Geld bewegt sich nur mit beiden, daher öffnet ein Bruch von ECDSA allein den Tresor nicht.',
        limit:
          'Diese Signatur erstellt dein Handy, nicht der YubiKey. Bei der Einrichtung und bei jeder Auszahlung sind Geheimnisse einen Moment lang im Speicher des Handys. Schadsoftware auf deinem Handy könnte sie in diesem Moment kopieren.',
        use: 'Einmal einen Schlüssel antippen zahlt Geld aus, ohne PIN. Du legst die Schlüssel bei der Einrichtung fest und kannst später keinen hinzufügen oder ersetzen. Die Einrichtung löscht auch, was in den Touch-Slots jedes Schlüssels ist.',
        pick: 'Dir macht ein Bruch von ECDSA mehr Sorgen als Schadsoftware auf deinem Handy.'
      },
      restoreTitle: 'Welchen Tresor möchtest du zurück?'
    },
    aboutKey: {
      money: {
        h: 'Ein Schlüssel für dein Geld',
        p: 'Ein YubiKey ist ein kleines Gerät von Yubico, etwa so groß wie ein Haustürschlüssel. Er steckt in USB-C oder wird ans Handy gehalten (NFC). Beim iPhone geht nur das Halten, wähle also Schlüssel mit NFC, falls du je eins nutzt. Es gibt keinen Akku und nichts zu laden.'
      },
      opens: {
        h: 'Wie er deinen Tresor öffnet',
        p: 'Halte ihn an die Rückseite deines Handys oder steck ihn ein, gib seine PIN ein und berühre den Goldkontakt, wenn er blinkt. Diese Berührung ist die Freigabe: Ohne den Schlüssel in der Hand bleibt der Tresor zu.'
      },
      safer: {
        h: 'Warum es sicherer ist',
        p: 'Das Geheimnis darin lässt sich nicht kopieren, phishen oder von einer App lesen. Selbst wer dein Handy und deinen Code hat, kann den Tresor ohne den Schlüssel nicht öffnen.'
      },
      which: {
        h: 'Welchen du nehmen solltest',
        p: 'Wähle einen YubiKey 5 mit NFC. Ein Schlüssel, der nur in USB-C steckt, funktioniert am iPhone nicht. Du richtest zwei ein, sodass dich der Verlust eines nie aussperrt: Bewahre den Reserveschlüssel sicher auf.'
      }
    },
    eligibility: {
      noMnemonic:
        'Ein Tresor braucht ein Wallet, das aus einer Wiederherstellungsphrase erzeugt wurde. Dieses Wallet wurde aus einem Schlüssel wiederhergestellt und kann keine haben.',
      unknown: 'Dieses Wallet ließ sich nicht prüfen. Versuch es erneut.'
    },
    scan: {
      button: 'Blockchain nach Einzahlungen durchsuchen',
      scanning: 'Blockchain wird durchsucht…',
      again: 'Erneut scannen',
      noneTitle: 'Kein Tresor gefunden',
      noneBody: 'Die Blockchain zeigt keine Tresor-Einzahlungen für dieses Wallet.',
      apartTitle_one: '1 Tresor gefunden, aber nicht wiederhergestellt',
      apartTitle_other: '{{count}} Tresore gefunden, aber nicht wiederhergestellt',
      apartBody: 'Sie stehen unten abgesetzt. Daraus wurde nichts wiederhergestellt.',
      unreachableTitle_one: '1 Einzahlung gefunden, die deine Schlüssel nicht öffnen können',
      unreachableTitle_other: '{{count}} Einzahlungen gefunden, die deine Schlüssel nicht öffnen können',
      unreachableBody: 'Sie gehören zu einer früheren Einrichtung. Daraus wurde nichts wiederhergestellt.',
      pendingTitle_one: '1 Einzahlung wartet auf Bestätigung',
      pendingTitle_other: '{{count}} Einzahlungen warten auf Bestätigung',
      pendingBody: 'Such in ein paar Minuten erneut, wenn sie bestätigt ist.',
      foundTitle_one: '1 Einzahlung gefunden',
      foundTitle_other: '{{count}} Einzahlungen gefunden',
      foundBody: 'Sie sind zurück in deinem Tresor. Prüfe deine Schlüssel, bevor du Geld einzahlst.',
      incompleteTitle_one: '1 Stelle der Blockchain ließ sich nicht prüfen',
      incompleteTitle_other: '{{count}} Stellen der Blockchain ließen sich nicht prüfen',
      incompleteBody:
        'Manche Einzahlungen werden vielleicht noch nicht gezeigt. Nichts wurde geändert. Such gleich erneut.',
      groupsConflict: 'Tresore, die zu diesem Wallet passen',
      groupsApart: 'Abgesetzt. Diese wurden nicht wiederhergestellt.',
      conflictTitle: 'Mehr als ein Tresor passt zu diesem Wallet',
      conflictBody:
        'Nichts wurde wiederhergestellt. Stelle mit einem deiner Schlüssel wieder her, damit du den Tresor zurückbekommst, den dieser Schlüssel öffnet.',
      needsKeyTitle: 'Tresor gefunden',
      needsKeyBody: 'Tippe einen seiner Schlüssel an, um ihn wiederherzustellen.',
      groupsNeedKey: 'Auf der Blockchain gefunden. Noch nichts wurde wiederhergestellt.',
      unreachable_one:
        '1 Einzahlung gefunden, die keiner deiner Schlüssel öffnen kann. Sie gehört zu einer früheren Einrichtung.',
      unreachable_other:
        '{{count}} Einzahlungen gefunden, die keiner deiner Schlüssel öffnen kann. Sie gehören zu einer früheren Einrichtung.',
      ignoredSmall_one: '1 sehr kleine Zahlung an deine Tresoradresse wurde ignoriert.',
      ignoredSmall_other: '{{count}} sehr kleine Zahlungen an deine Tresoradresse wurden ignoriert.',
      twoSentences: '{{first}}. {{second}}',
      threeSentences: '{{first}}. {{second}} {{third}}',
      date: '{{day}}. {{month}} {{year}}',
      months: {
        jan: 'Jan',
        feb: 'Feb',
        mar: 'Mär',
        apr: 'Apr',
        may: 'Mai',
        jun: 'Jun',
        jul: 'Jul',
        aug: 'Aug',
        sep: 'Sep',
        oct: 'Okt',
        nov: 'Nov',
        dec: 'Dez'
      },
      groupDeposits_one: '1 Einzahlung, getätigt {{created}}',
      groupDeposits_other: '{{count}} Einzahlungen, getätigt {{created}}',
      groupKeys: 'Schlüssel: {{names}}'
    },
    progress: {
      checked_one: '1 Stelle geprüft · {{percent}} %',
      checked_other: '{{count}} Stellen geprüft · {{percent}} %'
    },
    setupScan: {
      checking: 'Die Blockchain wird nach deinem Tresor durchsucht…',
      slow: 'Ein Scan kann mehrere Minuten dauern. Lass die App offen, solange er läuft.',
      checkingSlow:
        'Die Blockchain wird nach deinem Tresor durchsucht… Ein Scan kann mehrere Minuten dauern. Lass die App offen, solange er läuft.',
      scanningSlow:
        'Blockchain wird durchsucht… Ein Scan kann mehrere Minuten dauern. Lass die App offen, solange er läuft.',
      lastScan: 'Letzter Scan: {{when}}',
      restore: 'Tresor wiederherstellen',
      setUpAnyway: 'Trotzdem neuen Tresor einrichten',
      anywayTitle: 'Ohne vollständige Prüfung einrichten?',
      anywayBody:
        'Wir konnten nicht die ganze Blockchain prüfen. Hast du schon einen Tresor, stelle ihn zuerst wieder her. Ein zweiter Tresor verschiebt das Geld des ersten nicht.',
      anywayGo: 'Trotzdem einrichten',
      anywayBack: 'Erneut scannen',
      notScannedTitle: 'Ohne Scan einrichten?',
      notScannedBody:
        'Die Blockchain wurde nicht auf einen früheren Tresor geprüft. Hast du schon einen Tresor, stelle ihn zuerst wieder her. Ein zweiter Tresor verschiebt das Geld des ersten nicht.',
      notScannedBack: 'Erst scannen',
      oldScanTitle: 'Ohne neuen Scan einrichten?',
      oldScanBody:
        'Die Blockchain wurde zuletzt am {{when}} geprüft. Hast du danach einen Tresor angelegt, stelle ihn zuerst wieder her. Ein zweiter Tresor verschiebt das Geld des ersten nicht.'
    },
    restore: {
      title: 'Tresor wiederherstellen',
      intro:
        'Deine Wiederherstellungsphrase findet deinen Tresor auf der Blockchain. Einer deiner YubiKeys stellt ihn wieder her.',
      withKey: 'Mit einem Schlüssel wiederherstellen',
      withKeyBody:
        'Halte einen deiner Schlüssel ans Handy. Du bekommst den Tresor zurück, den dieser Schlüssel öffnet.',
      withKeyTxids: 'Aus diesen IDs wiederherstellen',
      withKeyTxidsBody:
        'Halte einen deiner Schlüssel ans Handy. Er stellt die Einzahlungen in diesen Transaktionen wieder her.',
      pinLabel: 'Schlüssel-PIN',
      useThisOne: 'Diesen nehmen',
      restored_one: '1 Einzahlung wiederhergestellt',
      restored_other: '{{count}} Einzahlungen wiederhergestellt',
      keyChecked: 'Schlüssel geprüft. Dein Tresor ist bereit.',
      forgetTitle: 'Diese Einrichtung auf diesem Handy vergessen',
      forgetBody:
        'Das entfernt den Tresor nur von diesem Handy. Dein Guthaben bleibt auf der Blockchain, und ein neuer Scan findet es.',
      forgetConfirm: 'Vergessen',
      forgetDone: 'Einrichtung auf diesem Handy vergessen',
      phaseScanning: 'Blockchain wird durchsucht…',
      phaseConnecting: 'Halte deinen Schlüssel ans Handy.',
      phaseCheckingPin: 'Schlüssel wird gelesen…',
      phaseTouch: 'Berühre den Goldkontakt deines Schlüssels, wenn er blinkt.'
    },
    txid: {
      title: 'Aus einer Transaktions-ID wiederherstellen',
      body: 'Kann der Scan eine Adresse nicht lesen, sieh sie in einem Block-Explorer nach. Füge die ID jeder Transaktion ein, die sie bezahlt hat.',
      label: 'Transaktions-IDs',
      placeholder: 'Eine ID pro Zeile',
      explorer: 'Diese Adresse nachschlagen',
      button: 'Aus diesen IDs wiederherstellen',
      none: 'Füge mindestens eine Transaktions-ID ein.',
      invalid_one: '1 davon ist keine Transaktions-ID. Eine ID hat 64 Buchstaben und Ziffern.',
      invalid_other: '{{count}} davon sind keine Transaktions-IDs. Eine ID hat 64 Buchstaben und Ziffern.',
      tooMany: 'Nutze höchstens {{max}} IDs auf einmal.'
    },
    key: {
      checked: 'Geprüft',
      notChecked: 'Auf diesem Handy nicht geprüft',
      checkKey: 'Schlüssel prüfen',
      checkOneFirst: 'Prüfe zuerst einen deiner Schlüssel. Nur ein geprüfter Schlüssel kann signieren.',
      uncheckedNotice:
        'Diese Schlüssel wurden auf diesem Handy nicht geprüft: {{names}}. Prüfe jeden, bevor du Geld einzahlst, oder entferne ihn.',
      discardBody: 'Der Schlüssel bleibt auf dem YubiKey. Du kannst ihn erneut hinzufügen.',
      fullBody:
        'Der Tresor sperrt auf höchstens fünf Schlüssel. Entferne einen Schlüssel, den du nicht mehr nutzt. Der neue Schlüssel wird gleichzeitig aktiviert.',
      stagedStatus: 'Noch nicht aktiv',
      activateRelock: 'Aktivieren (braucht neue Sperre)',
      activateEmpty: 'Mit einem deiner Schlüssel bestätigen',
      discardStaged: 'Diesen Schlüssel entfernen',
      activatedToast: 'Der neue Schlüssel ist aktiv.',
      activateBody: 'Der neue Schlüssel kann diesen Tresor erst nach diesem Schritt öffnen.',
      activateWait: 'Es wird geprüft, was der Tresor hält…',
      dropTitle: 'Ungeprüfte Schlüssel weglassen?',
      dropBody:
        'Diese Schlüssel wurden auf diesem Handy nicht geprüft: {{names}}. Das im Tresor verbleibende Geld lässt sich mit ihnen nicht mehr öffnen.',
      dropCheckFirst: 'Erst Schlüssel prüfen',
      blockedBody:
        'Eine neue Sperre braucht zwei geprüfte Schlüssel. Zahle alles aus oder füge einen neuen Schlüssel hinzu.',
      depositBody: 'Prüfe diese Schlüssel, bevor du Geld einzahlst: {{names}}.',
      continueWithout: 'Ohne sie fortfahren',
      checkAnother: 'Weiteren Schlüssel prüfen',
      addKey: 'Schlüssel hinzufügen',
      withdrawAll: 'Alles auszahlen',
      removeBalanceUnknown: 'Das Guthaben des Tresors ist noch nicht bekannt. Versuch es gleich noch einmal.',
      removeNeedsChecked:
        'Beim Entfernen dieses Schlüssels blieben weniger als zwei Schlüssel auf diesem Handy geprüft. Prüfe zuerst einen anderen Schlüssel und entferne dann diesen.'
    },
    reset: {
      affirm:
        'Alle Guthaben in einem Tresor, der diesen Schlüssel nutzt, sind endgültig verloren, wenn du ihn zurücksetzt.',
      checking: 'Die Blockchain wird nach einem Tresor durchsucht, den dieser Schlüssel öffnet…',
      fundsTitle: 'Dieser Schlüssel öffnet einen Tresor',
      fundsBody_one:
        '1 Einzahlung ({{amount}}) lässt sich mit diesem Schlüssel öffnen. Stelle den Tresor wieder her, statt den Schlüssel zurückzusetzen.',
      fundsBody_other:
        '{{count}} Einzahlungen ({{amount}}) lassen sich mit diesem Schlüssel öffnen. Stelle den Tresor wieder her, statt den Schlüssel zurückzusetzen.',
      restore: 'Diesen Tresor wiederherstellen',
      unknownTitle: 'Die Blockchain konnte nicht geprüft werden',
      unknownBody:
        'Der Schlüssel wurde nicht verändert. Versuch es erneut. Wenn du ihn ohne Prüfung zurücksetzt, ist jeder Tresor, den er öffnet, endgültig verloren.',
      resetAnyway: 'Trotzdem zurücksetzen'
    },
    keys: {
      info: 'Die *YubiKeys*, die deinen Tresor öffnen. Behalte mindestens *zwei*, damit dich der Verlust eines nie aussperrt. Deine Wiederherstellungsphrase bringt den Tresor auf ein neues Handy zurück, aber nur diese Schlüssel öffnen ihn.',
      addKey: 'Schlüssel hinzufügen',
      tapToForget: 'Tippen, um sie zu vergessen',
      tapToRelock: 'Tippen, um neu zu sperren',
      rowAdded: '{{status}} · hinzugefügt {{date}}',
      rowTap: '{{status}} · tippen für Optionen',
      exportData: 'Wallet-Daten exportieren',
      disableTitle: 'Tresor deaktivieren',
      disableSub: 'Sobald er leer ist. Vergisst diese Schlüssel auf diesem Handy.',
      renameTitle: 'Schlüssel umbenennen',
      keyName: 'Schlüsselname',
      proveTitle: 'Diesen Schlüssel nachweisen',
      recovery: 'Wiederherstellung',
      relockTitle: 'Tresor neu sperren',
      activateTitle: 'Neuen Schlüssel aktivieren',
      activateNow: 'Jetzt aktivieren',
      relockNow: 'Jetzt neu sperren'
    },
    move: {
      title: 'Geld verschieben',
      intoVault: 'In den Tresor',
      outOfVault: 'Aus dem Tresor',
      spending: 'AUSGEBEN',
      vault: 'TRESOR',
      amountLabel: 'Betrag in BSV',
      spendingBalance: 'Zum Ausgeben: {{amount}}',
      vaultBalance: 'In deinem Tresor: {{amount}}',
      all: 'Alle',
      limits: 'Mindestens {{min}} BSV. Die Netzwerkgebühr beträgt etwa {{fee}} BSV.',
      keyToTap: 'SCHLÜSSEL ZUM ANTIPPEN',
      keyBeingRemoved:
        'Ein Schlüssel wird gerade entfernt. Schließe das zuerst unter Schlüssel und Wiederherstellung ab.',
      mainnetOnly: 'Geld geht nur im Mainnet in den Tresor.',
      waiting: 'Wartet auf deinen Schlüssel…',
      moveIn: '{{amount}} BSV in den Tresor verschieben',
      enterAmount: 'Betrag eingeben',
      takeAllOut: 'Alles auszahlen',
      takeOut: '{{amount}} BSV auszahlen',
      movedIn: '{{amount}} BSV in deinen Tresor verschoben',
      movedOut: '{{amount}} BSV zum Ausgeben verschoben'
    },
    browser: {
      title: 'Dieses Wallet in {{browser}} nutzen',
      blurbIos: 'Zwei Schalter, einmalig. Danach kann jede Seite in Safari dieses Wallet um eine Zahlung bitten.',
      blurbAndroid:
        'Nichts einzurichten. Eine Seite in Chrome kann dieses Wallet um eine Zahlung bitten, und du antwortest hier.',
      safariStep1:
        'Folge dem Clip zu <ui>Einstellungen › Apps › Safari › Erweiterungen</ui> und schalte <ui>BSV Wallet</ui> ein.',
      safariStep2:
        'Öffne sie und stelle <ui>Zugriff erlauben</ui> auf <ui>Immer erlauben</ui>. Bis dahin hält Safari das Wallet vor jeder Seite verborgen.',
      chromeFlow:
        'Wähle auf einer Website, die BSV annimmt, die Zahlung mit diesem Wallet. Chrome übergibt, du genehmigst die Anfrage hier und bist gleich wieder zurück.',
      chromeNotify:
        'Beim ersten Mal fragt Android, ob dieses Wallet dich benachrichtigen darf. So sagt es dir Bescheid, dass eine Seite wartet, während du in Chrome bist. Lehnst du ab, wartet die Anfrage, bis du das Wallet das nächste Mal öffnest.',
      chromeVersion:
        'Braucht Chrome 142 oder neuer. Android kann nicht bürgen, auf welcher Website du wirklich bist, daher erscheint jede Anfrage als ungeprüft, wie im Clip. Lies sie, bevor du genehmigst.',
      assure: 'Eine Seite kann nur anfragen. Du genehmigst hier.'
    },
    requests: {
      callsThemselves: 'Nennt sich „{{name}}“',
      notInContacts: '{{name}} · nicht in deinen Kontakten',
      failed: 'Das ist nicht durchgegangen. Versuch es gleich noch einmal.',
      youRequested: 'Du hast bei {{who}} angefragt',
      requestsYou: '{{who}} fragt an',
      rowLabel: '{{title}}, {{amount}}, {{subtitle}}',
      rowStatus: {
        pending: 'Wartet',
        paid: 'Bezahlt',
        declined: 'Abgelehnt',
        cancelled: 'Abgebrochen'
      },
      header: 'Anfrage',
      pill: {
        pending: 'Wartet auf Zahlung',
        paid: 'Bezahlt',
        declined: 'Abgelehnt',
        cancelled: 'Abgebrochen'
      },
      state: {
        pendingOut: 'Wartet darauf, dass die Person zahlt',
        pendingIn: 'Wartet darauf, dass du zahlst',
        paidOut: 'Bezahlt',
        paidIn: 'Du hast das bezahlt',
        declinedOut: 'Die Person hat abgelehnt',
        declinedIn: 'Du hast abgelehnt',
        cancelledOut: 'Du hast sie abgebrochen',
        cancelledIn: 'Die Person hat sie abgebrochen'
      },
      amountStatus: '{{amount}}, {{status}}',
      claimedPaid: 'Sie sagt, sie habe bezahlt: noch nicht angekommen',
      factStatus: 'Status',
      factAsked: 'Angefragt',
      factPaid: 'Bezahlt',
      factClosed: 'Geschlossen',
      factNote: 'Notiz',
      pay: '{{amount}} zahlen',
      decline: 'Ablehnen',
      remind: '{{name}} erinnern',
      cancelRequest: 'Anfrage abbrechen',
      declinedToast: '{{name}} sieht, dass du abgelehnt hast',
      remindedToast: '{{name}} hat eine Erinnerung bekommen',
      cancelledToast: 'Anfrage abgebrochen',
      sentPayLink: '{{who}} hat den Zahlungslink gesendet',
      tapToPay: 'Tippen, um zu zahlen',
      requestsAmount: '{{who}} fragt {{amount}} an',
      tapToPayOrDecline: 'Tippen, um zu zahlen oder abzulehnen'
    },
    share: {
      titleRequest: 'Anfrage senden',
      titleLink: 'Deinen Link senden',
      description: 'Die Person bekommt ihn in ihrem BSV Wallet.',
      onePaymentOf: 'Eine Zahlung über',
      anyAmount: 'Zahl mir einen beliebigen Betrag',
      searchPlaceholder: 'Name oder @Alias',
      searchLabel: 'Kontakte suchen',
      noMatch: 'Niemand passt zu „{{query}}“.',
      noContacts: 'Noch keine Kontakte. Füge jemanden über den @Alias unter Kontakte hinzu.',
      them: 'die Person',
      pickPeople: 'Personen wählen',
      sendToOne: 'An {{name}} senden',
      sendToMany: 'An {{count}} Personen senden',
      sentRequest: 'Anfrage an {{who}} gesendet',
      sentLink: 'Link an {{who}} gesendet',
      andOthers_one: '{{first}} und {{count}} weitere Person',
      andOthers_other: '{{first}} und {{count}} weitere Personen',
      missed: '{{missed}} sind nicht durchgegangen. Versuch sie erneut.',
      findInActivity: 'Du findest sie in deiner Aktivität, bis sie bezahlt ist.'
    }
  },
  home: {
    cards: {
      tour: {
        title: 'Zur Tour',
        body: 'Ein kurzer Blick darauf, was alles auf diesem Bildschirm tut. Dauert zwanzig Sekunden.',
        cta: 'Zeig es mir'
      },
      seed: {
        title: 'Sichere deine Phrase',
        body: 'Verlierst du dein Handy, ist eine Sicherung der einzige Weg zu deinem Geld. Das dauert eine Minute.',
        cta: 'Jetzt sichern'
      },
      sync: {
        title: 'Behalte deinen Verlauf, überall',
        body: 'BSV Wallet Sync bewahrt eine verschlüsselte Kopie all deiner Wallets und Zahlungen auf. Sync ist aus, neue Zahlungen werden also nicht gespeichert. Schalte es wieder ein, um deinen Verlauf zu schützen.',
        cta: 'Sync einschalten'
      },
      browser: {
        title: 'Dieses Wallet in {{browser}} nutzen',
        bodyIos:
          'Schalte die Safari-Erweiterung ein, und eine Seite kann dieses Wallet um eine Zahlung bitten. Es fragt dich trotzdem jedes Mal zuerst.',
        bodyAndroid:
          'Eine Seite in Chrome kann dieses Wallet um eine Zahlung bitten. Nichts einzuschalten, und es fragt dich trotzdem jedes Mal zuerst.',
        ctaIos: 'Zeig mir wie',
        ctaAndroid: 'So funktioniert es'
      }
    },
    smallCards: {
      spoken: '{{title}}. {{body}}. {{action}}',
      hide: '{{title}} ausblenden',
      tour: {
        title: 'Zur Tour',
        body: 'Was hier alles passiert',
        action: 'Start'
      },
      seed: {
        title: 'Sichere deine Phrase',
        body: 'Dein einziger Weg zurück',
        action: 'Sichern'
      },
      sync: {
        title: 'Sync einschalten',
        body: 'Dein Verlauf auf jedem Handy',
        action: 'Einschalten'
      },
      browser: {
        title: 'In {{browser}} nutzen',
        bodyIos: 'Erweiterung einschalten',
        bodyAndroid: 'Im Web zahlen',
        actionIos: 'Einrichten',
        actionAndroid: 'Ansehen'
      }
    },
    stack: {
      showCard: 'Karte {{n}} von {{total}} zeigen',
      previous: 'Vorherige Karte',
      next: 'Nächste Karte',
      position: 'Karte {{n}} von {{total}}'
    },
    backupNudge: {
      title: 'Deine Schlüssel sichern',
      body: 'Jetzt ist Geld in deinem Wallet. Schreib deine Wiederherstellungsphrase auf, damit du es zurückholen kannst, falls du dieses Handy verlierst.',
      cta: 'Jetzt sichern'
    },
    checklist: {
      title: 'Loslegen',
      progress: '{{done}} von {{total}}',
      hide: 'Checkliste ausblenden',
      again: 'Nochmal'
    },
    keyLost: {
      title: 'Dein Handy hat den Wallet-Schlüssel entfernt',
      body: 'Dein Face ID oder Fingerabdruck hat sich geändert, daher hat dieses Handy den Schlüssel verworfen, der dein Wallet schützt. Dein Geld ist sicher. Um das Wallet wieder zu öffnen, stelle es mit deiner Wiederherstellungsphrase oder zwei Schlüsselteilen wieder her. Für Tresor-Ersparnisse brauchst du außerdem einen deiner YubiKeys.',
      button: 'Mein Wallet wiederherstellen',
      confirmTitle: 'Dieses Wallet wiederherstellen?',
      confirmBody:
        'Das löscht das Wallet von diesem Handy. Danach brauchst du deine Wiederherstellungsphrase oder zwei Schlüsselteile. Ohne sie lässt sich das Wallet nicht zurückholen.',
      confirmGo: 'Löschen und wiederherstellen',
      failed: 'Das Wallet ließ sich nicht von diesem Handy löschen. Versuch es erneut.'
    },
    coinRow: {
      loading: 'Wird geladen',
      loadingLabel: '{{name}}, wird geladen',
      hiddenLabel: '{{name}}, Guthaben ausgeblendet',
      label: '{{name}}, {{own}}',
      labelWorth: '{{name}}, {{own}}, {{worth}}'
    },
    balance: {
      label: 'GESAMTGUTHABEN',
      spokenHidden: 'Gesamtguthaben, ausgeblendet',
      spoken: 'Gesamtguthaben, {{amount}}',
      hint: 'Zeigt es in {{unit}}',
      show: 'Guthaben zeigen',
      hide: 'Guthaben ausblenden',
      usDollars: 'US-Dollar'
    },
    topBar: {
      wallets: 'Deine Wallets',
      scan: 'Zum Anmelden scannen',
      searchLabel: 'Kontakte, Transaktionen und mehr suchen',
      search: 'Alles suchen',
      help: 'Hilfe & Support'
    },
    wallets: {
      subscriptionNotMade:
        'Das neue Wallet konnte nicht angelegt werden, daher wurde dein Abo nicht bestätigt. Versuch es erneut.',
      numbered: 'Wallet {{n}}',
      switched: 'Zu {{name}} gewechselt',
      open: '{{name}}, geöffnet',
      tapToOpen: 'Tippen zum Öffnen',
      edit: '{{name}} bearbeiten',
      import: 'Wallet importieren',
      create: 'Neues Wallet anlegen',
      ready: 'Dein neues Wallet ist bereit. @{{handle}} wird beansprucht.',
      notMade: 'Das neue Wallet konnte nicht angelegt werden. Versuch es erneut.'
    },
    handles: {
      notGranted: '@{{handle}} wurde nicht vergeben, daher wurde dein Abo nicht bestätigt. {{why}}',
      notGrantedRetry: '@{{handle}} wurde nicht vergeben, daher wurde dein Abo nicht bestätigt. Versuch es erneut.',
      lapseCard: {
        noHandle: {
          title: 'Dein Abo bezahlt keinen Alias',
          bodyOld:
            '@{{old}} wurde freigegeben, und {{store}} hat seither eine Zahlung dafür eingezogen. Du kannst ihn erneut beanspruchen, solange er noch gehalten wird.',
          bodyNone:
            'Dein Abo bei {{store}} ist bezahlt, aber dieses Wallet hat keinen Alias dafür. Öffne es in {{store}}, um es zu beenden oder zu ändern.',
          claimAgain: '@{{old}} erneut beanspruchen',
          manage: 'Abo verwalten'
        },
        problem: {
          title: '@{{handle}} braucht eine Zahlung',
          bodyDateFallback:
            'Aktualisiere deine Zahlungsangaben in {{store}} bis {{date}}, um ihn zu behalten. Danach wird er freigegeben, und dieses Wallet wird zu @{{fallback}}.',
          bodyDate:
            'Aktualisiere deine Zahlungsangaben in {{store}} bis {{date}}, um ihn zu behalten. Danach wird er freigegeben, und dieses Wallet bekommt einen kostenlosen Alias.',
          bodyFallback:
            'Aktualisiere deine Zahlungsangaben in {{store}}, um ihn zu behalten. Danach wird er freigegeben, und dieses Wallet wird zu @{{fallback}}.',
          body: 'Aktualisiere deine Zahlungsangaben in {{store}}, um ihn zu behalten. Danach wird er freigegeben, und dieses Wallet bekommt einen kostenlosen Alias.',
          action: 'Zahlung aktualisieren'
        },
        ending: {
          titleDate: '@{{handle}} endet am {{date}}',
          titleSoon: '@{{handle}} endet bald',
          bodyFallback:
            'Bis dahin gehört er dir. Verlängere in {{store}}, um ihn zu behalten; danach wird dieses Wallet zu @{{fallback}}.',
          body: 'Bis dahin gehört er dir. Verlängere in {{store}}, um ihn zu behalten; danach bekommt dieses Wallet einen kostenlosen Alias.',
          action: 'Abo verlängern'
        }
      },
      released: {
        title: '@{{handle}} wurde freigegeben',
        bodyNowUntil:
          'Sein Abo ist beendet. Dieses Wallet ist jetzt @{{now}}. Bis {{until}} kannst nur du @{{handle}} zurückkaufen.',
        bodyNow:
          'Sein Abo ist beendet. Dieses Wallet ist jetzt @{{now}}. Vorerst kannst nur du @{{handle}} zurückkaufen.',
        bodyUntil: 'Sein Abo ist beendet. Bis {{until}} kannst nur du @{{handle}} zurückkaufen.',
        body: 'Sein Abo ist beendet. Vorerst kannst nur du @{{handle}} zurückkaufen.',
        buyBack: '@{{handle}} zurückkaufen',
        gotIt: 'Verstanden'
      },
      lapse: {
        soon: 'bald',
        renew: '{{handle}} gehört dir bis {{date}}. Verlängere in {{store}}, um ihn zu behalten.',
        payment:
          '{{handle}} braucht eine Zahlung. Aktualisiere deine Zahlungsangaben in {{store}} bis {{date}}, um ihn zu behalten.',
        reminder: '{{handle}} wird am {{date}} freigegeben.',
        releasedFallback:
          '{{handle}} wurde freigegeben. Dieses Wallet ist jetzt @{{fallback}}. Du kannst {{handle}} bis {{date}} zurückkaufen.',
        released: '{{handle}} wurde freigegeben. Du kannst {{handle}} bis {{date}} zurückkaufen.'
      },
      pill: {
        free: 'Gratis',
        paidRenews: 'Bezahlt, verlängert sich am {{date}}',
        paid: 'Bezahlt',
        endsOn: 'Endet am {{date}}',
        ending: 'Endet',
        problem: 'Zahlungsproblem'
      },
      deal: {
        monthsFree: '{{months}} Monate gratis',
        save: '{{percent}} % sparen'
      },
      rules: {
        typeHandle: 'Alias eingeben',
        atMost: 'Höchstens {{max}} Zeichen',
        characters: 'Nur Buchstaben, Ziffern, . _ und -',
        edges: 'Mit Buchstabe oder Ziffer beginnen und enden',
        needsLetter: 'Braucht mindestens einen Buchstaben',
        notAllowed: 'Dieser Alias ist nicht erlaubt',
        reserved: 'Dieser Alias ist reserviert',
        looksFree: 'Das sieht nach einem kostenlosen Alias aus. Würfle einen neuen oder wähle einen anderen Namen.'
      },
      field: {
        label: 'ALIAS',
        input: 'Alias',
        taken: 'Schon vergeben',
        tooSimilar: 'Zu nah an einem bestehenden Alias',
        cooldown: 'Kürzlich freigegeben; versuch es später erneut',
        notAvailable: 'Nicht verfügbar',
        suggest: 'Versuch @{{suggestion}}',
        current: 'Das ist jetzt dein Alias',
        checking: 'Wird geprüft…',
        freeOrOwn: 'Kostenloser Alias · oder eigenen eingeben',
        freeOrOwnNoRerolls: 'Kostenloser Alias · oder eigenen eingeben · keine Würfe mehr',
        noRerolls: 'Keine Würfe mehr',
        tapDice: 'Tippe auf den Würfel für einen anderen',
        paid: '<b>Bezahlter Alias</b> · monatlich oder jährlich über {{store}}, jährlich 2 Monate gratis',
        rerollFree: 'Neuer kostenloser Alias ({{left}} übrig)',
        reroll: 'Neuer Alias ({{left}} übrig)'
      },
      sheet: {
        changeTo: 'Zu @{{handle}} wechseln?',
        change: 'Alias ändern',
        get: 'Alias holen',
        nowChange: 'Du bist jetzt @{{was}}. Andere bezahlen dich über deinen Alias.',
        nowPaid: 'Damit bezahlen dich andere. Ein kostenloser oder dein eigener.',
        now: 'Damit bezahlen dich andere.',
        letGo:
          '<b>@{{was}}</b> gehört dir dann nicht mehr, und Zahlungen daran erreichen dich nicht. {{days}} Tage lang kann ihn niemand sonst nehmen, du kannst also zurückwechseln; danach jeder.',
        renewing:
          'Sein Abo bei {{store}} verlängert sich weiter, bis du es unter <link>Abos verwalten</link> kündigst.',
        continueSubscribe: 'Weiter zum Abo',
        changeButton: 'Zu @{{handle}} wechseln',
        getButton: '@{{handle}} holen',
        claiming: 'Wird beansprucht…',
        changeInstead: 'Stattdessen zu @{{handle}} wechseln',
        getInstead: 'Stattdessen @{{handle}} holen',
        nowYours: 'Du bist jetzt @{{name}}',
        yours: '@{{name}} gehört dir',
        beingClaimed: '@{{name}} wird beansprucht',
        letGoToast: 'Der Alias dieses Wallets wurde aufgegeben. Wähle einen neuen.'
      },
      claimAgain: {
        checking: '{{store}} wird nach deinem Abo gefragt',
        yoursAgain: '@{{handle}} gehört wieder dir',
        storeUnreachable: '{{store}} war nicht erreichbar. Versuch es erneut.',
        notClaimed: '@{{handle}} konnte nicht beansprucht werden'
      },
      claim: {
        keptNamed: '@{{lost}} ging zuerst an jemand anderen, du bist also weiterhin @{{current}}.',
        keptUnnamed: 'Der neue Alias ging zuerst an jemand anderen, du bist also weiterhin @{{current}}.',
        pending: 'Das Register hat noch nicht geantwortet. Es wird erneut versucht, wenn du die App öffnest.',
        notRestored:
          '@{{lost}} wurde nicht wiederhergestellt. Er wurde für den Wechsel aufgegeben, und das Register nahm ihn nicht zurück, daher hat dieses Wallet jetzt keinen Alias. Nichts, was du bezahlt hast, geht verloren: Versuch es erneut.',
        unavailable: 'Aliasse sind in dieser Version noch nicht verfügbar.',
        clockAhead: 'Die Uhr dieses Handys geht vor. Prüfe Datum und Uhrzeit und versuch es dann erneut.',
        sameHandle: 'Das ist schon dein Alias.',
        invalidHandle: 'Dieser Alias ist nicht erlaubt.',
        failed: 'Der Alias konnte nicht beansprucht werden. Prüfe deine Verbindung und versuch es erneut.',
        idle: 'Es wurde nichts gesendet. Versuch es erneut.'
      },
      refused: {
        taken: 'Diesen Alias hat jemand anderes.',
        tooSimilar: 'Das ist zu nah an einem Alias, den schon jemand hat.',
        cooldown: 'Dieser Alias wurde kürzlich aufgegeben und wird {{days}} Tage gehalten.',
        reserved: 'Dieser Alias ist reserviert.',
        keyHasHandle: 'Dieses Wallet hat schon einen Alias.',
        purchaseRequired: 'Dieser Alias braucht ein Abo.',
        purchaseInactive: 'Dieses Abo ist nicht aktiv: Es ist beendet, pausiert oder wird noch bestätigt.',
        purchaseInvalid: 'Der Store konnte dieses Abo nicht bestätigen.',
        tierMismatch: 'Dieses Abo gehört zu einem Alias mit anderer Länge.',
        purchaseUsed: 'Dieses Abo bezahlt schon einen anderen Alias.',
        fallbackUnavailable: 'Ein kostenloser Alias als Rückfall ließ sich nicht zurücklegen. Versuch es erneut.',
        storeUnavailable: 'Der Store war nicht erreichbar, um das Abo zu bestätigen. Versuch es gleich noch einmal.',
        said: 'Das Register hat abgelehnt: {{description}}',
        other: 'Das Register hat diesen Alias abgelehnt.'
      }
    },
    ui: {
      offline: {
        title: 'Keine Verbindung',
        note: 'Zahlungen, die du jetzt machst, werden gesendet, sobald du wieder da bist'
      },
      undo: 'Rückgängig',
      about: 'Etwa {{about}}',
      calendar: {
        from: 'Von',
        to: 'An',
        pickDay: 'Tag wählen',
        thenLast: 'Dann das letzte',
        previousMonth: 'Vorheriger Monat',
        nextMonth: 'Nächster Monat',
        weekdays: {
          mon: 'M',
          tue: 'D',
          wed: 'M',
          thu: 'D',
          fri: 'F',
          sat: 'S',
          sun: 'S'
        }
      }
    }
  },
  activity: {
    getPaid: 'Bezahlt werden',
    contactsList: {
      title: 'Kontakte',
      info: 'Deine Leute, an einem Ort. Tippe jemanden an, um zu zahlen oder euren gemeinsamen Verlauf zu sehen. Markiere Lieblinge mit einem *Stern*, um sie nah zu haben.',
      add: 'Kontakt hinzufügen',
      select: 'Kontakte auswählen',
      searchPlaceholder: 'Kontakte oder @Aliasse suchen',
      search: 'Kontakte suchen',
      tabFavourites: 'Favoriten',
      tabAll: 'Alle Kontakte',
      deleted: '{{name}} gelöscht',
      deletedMany: '{{count}} Kontakte gelöscht',
      starredBatch_one: '{{count}} Kontakt zu Favoriten hinzugefügt',
      starredBatch_other: '{{count}} Kontakte zu Favoriten hinzugefügt',
      unstarredBatch_one: '{{count}} Kontakt aus Favoriten entfernt',
      unstarredBatch_other: '{{count}} Kontakte aus Favoriten entfernt',
      tapToSelect: 'Tippe Kontakte an, um sie auszuwählen',
      selected: '{{count}} ausgewählt',
      selectNone: 'Keine wählen',
      selectAll: 'Alle wählen',
      unstar: 'Entfernen',
      favourite: 'Favorit',
      deleteCount: '{{count}} löschen?',
      identityKey: 'Identitätsschlüssel · {{key}}',
      addedToFavourites: '{{name}} zu Favoriten hinzugefügt',
      removedFromFavourites: '{{name}} aus Favoriten entfernt',
      keep: 'Kontakt behalten',
      pay: '{{name}} zahlen',
      rename: '{{name}} umbenennen',
      addToFavourites: '{{name}} zu Favoriten hinzufügen',
      removeFromFavourites: '{{name}} aus Favoriten entfernen',
      deleteNamed: '{{name}} löschen',
      renamed: 'Kontakt umbenannt',
      renamedNow: 'Wird jetzt als {{name}} angezeigt.',
      nameReset: 'Name auf {{name}} zurückgesetzt',
      renameTitle: 'Kontakt umbenennen',
      renameHint: 'Nur du siehst diesen Namen.',
      nameLabel: 'Name',
      reset: 'Auf {{name}} zurücksetzen'
    },
    contactPage: {
      title: 'Kontakt',
      newKey: '{{handle}} hat einen neuen Schlüssel',
      newKeyBodyOwner:
        '{{name}} heißt jetzt {{owner}}. Bestätige die Änderung mit {{first}}, bevor du zahlst. Beim Senden wirst du gefragt, was zu tun ist.',
      newKeyBody:
        'Bestätige die Änderung mit {{first}}, bevor du zahlst. Beim Senden wirst du gefragt, was zu tun ist.',
      send: 'Senden',
      request: 'Anfrage',
      youSent: 'Du hast gesendet',
      youReceived: 'Du hast empfangen',
      shareRequest: 'Bitte zahl mir {{amount}} BSV mit BSV Wallet: {{link}}',
      requestFailed: 'Die Anfrage ließ sich nicht senden. Versuch es gleich noch einmal.',
      sentTitle: 'Anfrage gesendet',
      sentBody:
        '{{name}} hat gerade eine Benachrichtigung bekommen. Du findest die Anfrage in deiner Aktivität, bis sie bezahlt ist.',
      requestFrom: 'Anfrage von {{name}}',
      getsItInWallet: '{{name}} bekommt sie in ihrem BSV Wallet.',
      getsALink: 'Die Person bekommt einen Link, der dich in dieser Höhe bezahlt.',
      amountLabel: 'Anfragebetrag in BSV',
      notePlaceholder: 'Wofür ist das? (optional)',
      noteLabel: 'Notiz',
      sending: 'Wird gesendet…',
      requestAmount: '{{amount}} BSV anfordern',
      enterAmount: 'Betrag eingeben'
    },
    addPage: {
      title: 'Kontakt hinzufügen',
      submit: 'Kontakt hinzufügen',
      addHandle: '{{handle}} hinzufügen',
      noHandle: 'Diesen Alias hat niemand.',
      noHandles: 'Aliasse sind in dieser Version noch nicht verfügbar.',
      directoryDown: 'Das Alias-Verzeichnis war nicht erreichbar. Prüfe deine Verbindung.',
      keyNotAccepted: 'Der neue Schlüssel ließ sich nicht übernehmen. Versuch es gleich noch einmal.',
      added: '{{name}} zu Kontakten hinzugefügt',
      addFailed: 'Die Person ließ sich nicht hinzufügen. Versuch es gleich noch einmal.',
      namePlaceholder: 'Name',
      labelPlaceholder: 'Bezeichnung (optional)',
      newKeyNotice: 'Dieser Alias hat einen neuen Schlüssel. Bestätige ihn mit der Person, bevor du sie hinzufügst.',
      adding: 'Wird hinzugefügt…',
      addWithNewKey: 'Mit neuem Schlüssel hinzufügen',
      handlePlaceholder: '@Alias',
      searchLabel: 'Aliasse suchen',
      inContacts: '{{handle}} · in deinen Kontakten'
    },
    contactsEmpty: {
      addFailed: 'Kontakt ließ sich nicht hinzufügen',
      starFailed: 'Kontakt ließ sich nicht markieren',
      noMatch: 'Keine Kontakte passen zu „{{query}}“',
      noFavourites: 'Noch keine Favoriten. Markiere einen Kontakt mit einem Stern, um ihn hier anzupinnen.',
      noneWithLast:
        'Noch keine Kontakte. Füge hinzu, wer dich zuletzt bezahlt hat, oder finde jemanden über den @Alias.',
      none: 'Noch keine Kontakte. Füge jemanden über den @Alias hinzu.',
      star: '{{name}} markieren',
      starRecent: '{{name}} markieren, hat dich kürzlich bezahlt',
      seeAll: 'Alle Kontakte ansehen',
      addLast: '{{name}} hinzufügen, hat deine letzte empfangene Zahlung gesendet',
      addAContact: 'Kontakt hinzufügen'
    },
    keyChanged: {
      title: '{{name}} hat einen neuen Schlüssel',
      goesBy: '{{name}} heißt jetzt {{owner}}',
      bodySaved:
        '{{handle}} gehört jetzt zu einem anderen Schlüssel als dem, den du gespeichert hast. Es kann ein neues Wallet sein oder jemand anderes, der den Alias übernommen hat. Bestätige die Änderung mit {{name}}, bevor du zahlst.',
      bodySeen:
        '{{handle}} gehört jetzt zu einem anderen Schlüssel als dem, den dieses Handy zuletzt gesehen hat. Es kann ein neues Wallet sein oder jemand anderes, der den Alias übernommen hat. Bestätige die Änderung mit {{name}}, bevor du zahlst.',
      cancel: 'Zahlung abbrechen',
      payOwner: '{{name}} bei {{owner}} zahlen',
      useAndUpdate: 'Neuen Schlüssel nutzen und Kontakt aktualisieren',
      use: 'Neuen Schlüssel nutzen'
    },
    coin: {
      switchLabel: '{{name}}. Währung wechseln',
      balanceHidden: '{{name}}, Guthaben ausgeblendet',
      balance: '{{name}}, {{amount}}',
      dockedSwitch: '{{name}}, {{amount}}. Währung wechseln',
      switchTitle: 'Währung wechseln',
      about: 'Über {{ticker}}',
      issuedBy: 'Ausgegeben von',
      ticker: 'Kürzel',
      idCopied: 'Asset-ID kopiert',
      copyId: 'Asset-ID kopieren',
      assetId: 'Asset-ID',
      seeOnChain: 'Auf WhatsOnChain ansehen',
      pausedBy:
        '{{ticker}} wird von {{issuer}} ausgegeben und kann von ihm pausiert werden. Dein BSV ist nie betroffen.',
      pausedByIssuer:
        '{{ticker}} wird von seinem Emittenten ausgegeben und kann von ihm pausiert werden. Dein BSV ist nie betroffen.',
      emptyTitle: 'Noch keine {{ticker}}-Aktivität',
      emptyBody: 'Werde in {{coin}} bezahlt. Jede Bewegung erscheint hier.'
    },
    list: {
      title: 'Aktivität',
      info: 'Jede Zahlung, ein- und ausgehend, in einer übersichtlichen Zeitleiste. *Suche* alles, woran du dich halb erinnerst: einen Namen, eine Notiz, sogar „Kaffee“. Tippe eine Zahlung an für die ganze Geschichte.',
      menu: 'Aktivitätseinstellungen',
      searchPlaceholder: 'Zahlungen, Personen, Einstellungen suchen',
      search: 'Zahlungen suchen',
      filters: 'Filter',
      filtersOn: 'Filter, {{count}} an',
      all: 'Alle',
      received: 'Empfangen',
      sent: 'Gesendet',
      pending: 'Ausstehend',
      requested: 'Angefordert',
      openRequests: 'Offene Anfragen',
      noMatch: 'Keine Zahlungen passen zu „{{query}}“.',
      theseFilters: 'diesen Filtern',
      errorTitle: 'Deine Aktivität ließ sich nicht lesen',
      errorBody: 'Prüfe deine Verbindung und versuch es gleich noch einmal.',
      noneTitle: 'Noch keine Aktivität',
      noneBody: 'Zahlungen erscheinen hier, die neuesten zuerst.',
      searchTitle: 'Keine Treffer für „{{query}}“',
      searchBody: 'Versuch einen Namen, eine Notiz, einen Betrag oder einen Teil einer Adresse.',
      filterTitle: 'Unter {{filter}} noch nichts',
      filterBody: 'Versuch einen anderen Filter oder sieh dir alles an.',
      clearSearch: 'Suche leeren',
      showAll: 'Alle zeigen',
      loading: 'Aktivität wird geladen'
    },
    payment: {
      gone: 'Diese Zahlung ist nicht mehr in deiner Aktivität.',
      more: 'Mehr',
      menuTitle: 'Zahlung',
      txid: 'Transaktions-ID',
      txidCopied: 'Transaktions-ID kopiert',
      copyTxid: 'Transaktions-ID kopieren',
      viewExplorer: 'Auf WhatsOnChain ansehen',
      viewExplorerLabel: 'Diese Transaktion auf WhatsOnChain ansehen',
      share: 'Diese Zahlung teilen',
      makingPicture: 'Bild wird erstellt…',
      downloadReceipt: 'Beleg herunterladen (PDF)',
      receiptFailed: 'Der Beleg ließ sich nicht erstellen. Versuch es erneut.',
      checkStatus: 'Zahlungsstatus prüfen',
      checking: 'Wird geprüft…',
      confirmed: 'Im Netzwerk bestätigt.',
      networkPending: 'Das Netzwerk hat sie, noch nicht bestätigt.',
      networkMissing: 'Das Netzwerk hat diese Zahlung nicht. Sende sie der Person erneut oder brich sie ab.',
      checkFailed: 'Ihr Status ließ sich nicht prüfen. Versuch es, wenn du online bist.',
      showCodeAgain: 'Zahlungscode erneut zeigen',
      codeTitle: 'Zahlungscode zeigen',
      codeHint:
        'Die Person scannt ihn auf der Anfrage, die sie dir gezeigt hat, falls sie auf ihrem Handy noch offen ist.',
      codeClosed:
        'Hat die Person diese Anfrage geschlossen, lässt sich der Code nicht mehr lesen. Sende ihn ihr stattdessen erneut: Er geht per Internet an ihr Wallet.',
      sendAgain: 'Der Person erneut senden',
      sending: 'Wird gesendet…',
      sentAgain: 'Der Person erneut gesendet',
      sentAgainNote: 'Hatte sie ihn schon, ändert sich nichts.',
      sendAgainFailed: 'Es ließ sich nicht erneut senden. Versuch es gleich noch einmal.',
      removeFromContacts: 'Aus Kontakten entfernen',
      removedFromContacts: '{{name}} aus Kontakten entfernt',
      addToContacts: 'Zu Kontakten hinzufügen',
      labelHint: 'Füge eine Bezeichnung hinzu, wenn du magst, damit du die Person nächstes Mal erkennst.',
      labelPlaceholder: 'Bezeichnung (optional)',
      identifier: 'Kennung · {{key}}',
      cancelPayment: 'Zahlung abbrechen',
      cancelling: 'Wird abgebrochen…',
      keepIt: 'Behalten',
      working: 'Wird bearbeitet…',
      retrySending: 'Senden erneut versuchen',
      cancelUncheckedTitle: 'Ohne Prüfung abbrechen?',
      cancelUncheckedBody:
        'Du bist offline, daher lässt sich nicht prüfen, ob die andere Person diese Zahlung schon gesendet hat. Hat sie das, stoppt das Abbrechen sie nicht.',
      cancelled: 'Zahlung abgebrochen. Das Geld ist zurück in deinem Wallet.',
      alreadySent: 'Sie wurde schon gesendet und lässt sich nicht abbrechen.',
      notFound: 'Diese Zahlung ließ sich zum Abbrechen nicht finden.',
      keptOffline: 'Behalten. Versuch es, wenn du online bist.',
      cancelFailed: 'Die Zahlung ließ sich nicht abbrechen. Versuch es gleich noch einmal.',
      cancelThisTitle: 'Diese Zahlung abbrechen?',
      cancelThisBody:
        'Das Wallet prüft zuerst das Netzwerk. Ist die Zahlung schon durchgegangen, lässt sie sich nicht abbrechen.',
      category: 'Kategorie',
      received: 'Zahlung empfangen',
      sent: 'Zahlung gesendet',
      receivedSeeAll: 'Zahlung empfangen. Alle ansehen',
      sentSeeAll: 'Zahlung gesendet. Alle ansehen',
      from: 'Von',
      to: 'An',
      fromIdentifier: 'Von Kennung',
      toIdentifier: 'An Kennung',
      fromAddress: 'Von Adresse',
      toAddress: 'An Adresse',
      senderSays: 'Absender schreibt',
      paidWith: 'Bezahlt mit',
      note: 'Notiz',
      openTheirPage: '{{name}}, Seite öffnen',
      addHandleToContacts: '{{handle}} zu Kontakten hinzufügen',
      bitcoinOnly: 'Nur Bitcoin zeigen',
      identifierCopied: 'Kennung kopiert',
      addressCopied: 'Adresse kopiert',
      addIdentifier: 'Diese Kennung zu Kontakten hinzufügen',
      addAddress: 'Diese Adresse zu Kontakten hinzufügen',
      copyIdentifier: 'Kennung kopieren',
      copyAddress: 'Adresse kopieren'
    },
    filters: {
      noMatch: 'Keine Zahlungen passen',
      show_one: '{{count}} Zahlung zeigen',
      show_other: '{{count}} Zahlungen zeigen',
      reset: 'Filter zurücksetzen',
      when: 'Wann',
      timeRange: 'Zeitraum',
      rangeAll: 'Gesamte Zeit',
      rangeToday: 'Heute',
      range7d: 'Letzte 7 Tage',
      range30d: 'Letzte 30 Tage',
      rangeYear: 'Dieses Jahr',
      rangeCustom: 'Eigener Zeitraum',
      currency: 'Währung',
      showHeading: 'Zeigen',
      stateCompleted: 'Abgeschlossen',
      stateCompletedHint: 'Zahlungen, die abgeschlossen sind',
      statePending: 'Ausstehend',
      statePendingHint: 'Noch nicht abgeschlossen',
      stateUnpaid: 'Unbezahlte Anfragen',
      stateUnpaidHint: 'Geld, das du angefordert hast und das nicht eingegangen ist',
      statePaid: 'Bezahlte Anfragen',
      statePaidHint: 'Anfragen, die bezahlt wurden',
      people: 'Personen',
      yourWallets: 'Deine Wallets',
      payments: 'Zahlungen',
      thisWallet: 'dieses Wallet'
    },
    menu: {
      export: 'Export für die Buchhaltung',
      help: 'Hilfe & Support'
    },
    card: {
      from: 'von',
      to: 'an',
      note: '„{{note}}“',
      failed: 'Das Bild ließ sich nicht erstellen. Versuch es erneut.'
    },
    receipt: {
      title: 'Beleg',
      pageTitle: 'Beleg {{number}}',
      address: 'Adresse',
      identityKey: 'Identitätsschlüssel',
      fromKey: 'Von Identitätsschlüssel',
      toKey: 'An Identitätsschlüssel',
      rateToday: '1 BSV = {{rate}} zum heutigen Kurs',
      rateOn: '1 BSV = {{rate}} am {{date}}',
      date: 'Datum',
      reference: 'Referenz',
      network: 'Netzwerk',
      networkFee: 'Netzwerkgebühr',
      status: 'Status',
      receivedFrom: 'Empfangen von',
      paidFrom: 'Bezahlt von',
      receivedInto: 'Empfangen auf',
      paidTo: 'Bezahlt an',
      verifyTitle: 'Diese Zahlung auf der Blockchain prüfen',
      verifyBody: 'Jeder kann sie am öffentlichen Register prüfen. Kein Konto nötig.',
      madeOn:
        'Am {{date}} von BSV Wallet auf diesem Handy aus dem eigenen Verlauf dieses Wallets zu dieser Zahlung erstellt.',
      balanceFee:
        'Der Betrag ist die Änderung im Guthaben dieses Wallets; die Netzwerkgebühr daneben ist das, was das Netzwerk für die Übermittlung berechnet hat.',
      balance: 'Der Betrag ist die Änderung im Guthaben dieses Wallets.',
      rateMoneyLeads:
        'Der Betrag in Geld ist eine Umrechnung zum oben genannten Kurs; der Bitcoin-Betrag daneben ist genau der, den die Blockchain festhält.',
      rateCoinLeads: 'Bitcoin-Beträge sind exakt; der Betrag in Geld ist eine Umrechnung zum oben genannten Kurs.',
      proof: 'Es ist keine Signatur nötig: Die oben genannte Transaktion ist der Beweis, und jeder kann sie prüfen.'
    },
    days: {
      today: 'Heute',
      yesterday: 'Gestern',
      earlier: 'Früher',
      when: '{{date}} um {{time}}'
    },
    items: {
      saysFrom: 'Sagt, sie sei von {{address}}'
    }
  },
  pay: {
    amount: {
      switchTo: 'Betrag auf {{unit}} umstellen',
      currency: 'Währung: {{unit}}'
    },
    send: {
      title: 'Zahlen',
      about:
        'Wähle jemanden, tippe einen Betrag ein, und los geht’s. Das Geld landet in *Sekunden*, die Gebühr liegt *unter einem Cent*.',
      scanHint: 'Öffnet die Kamera, um den Code zu scannen',
      searchPlaceholder: 'Name, @Alias oder Adresse',
      whoToPay: 'Wen bezahlen',
      pasteLabel: 'Einfügen, was du kopiert hast',
      paste: 'Einfügen',
      payThisAddress: 'Diese Adresse bezahlen',
      contacts: 'KONTAKTE',
      yourPeople: 'DEINE LEUTE',
      onWallet: 'IN BSV WALLET',
      onNetwork: 'IM NETZWERK',
      checking: 'Diese Adresse wird geprüft…',
      noOne: 'Niemand mit diesem Namen oder Alias.',
      hint: 'Tippe den @Alias einer Person oder füge ihren Zahlungslink oder ihre Adresse ein.',
      identityKey: 'Identitätsschlüssel · {{key}}',
      addressDetail: 'Adresse · {{address}}',
      badgeKey: '{{badge}} · {{key}}',
      otherNetwork: 'Eine {{theirs}}-Adresse. Dieses Wallet läuft auf {{ours}}.',
      badAddress: 'Diese Adresse ist ungültig. Prüfe sie und versuch es erneut.',
      badLink: 'Das ist kein Link, den BSV Wallet bezahlen kann.',
      keyUnverified: 'Der gespeicherte Schlüssel dieser Person ließ sich nicht prüfen. Versuch es erneut.',
      notSaved: 'Das ließ sich nicht speichern. Versuch es erneut.',
      payName: '{{name}} zahlen',
      amountIn: 'Betrag in {{unit}}',
      payAmount: '{{amount}} zahlen',
      available: 'Verfügbar: {{available}}',
      sendAllLabel: 'Verfügbar: {{available}}. Alles senden',
      chooseCurrency: 'Währung wählen',
      wrongCoin: 'Nicht die angefragte Münze',
      tokenNotHeld:
        'Diese Anfrage gilt einem Token, den dieses Wallet nicht hält. Du kannst die Person trotzdem in BSV bezahlen.',
      from: 'Von: <b>{{name}}</b>',
      fromLabel: 'Von {{name}}. Wallet wechseln',
      enterAmount: 'Betrag eingeben',
      notEnough: 'Nicht genug Guthaben',
      review: 'Zahlung prüfen',
      payFrom: 'Zahlen von',
      payFromLead: 'Das Wallet, aus dem diese Zahlung kommt.',
      payingFrom: 'Du zahlst aus {{name}}',
      confirmTitle: 'Zahlung senden',
      send: 'Zahlung senden',
      you: 'Du',
      everything: 'Alles',
      aboutLessFee: 'Etwa {{amount}}, abzüglich der Netzwerkgebühr',
      paidFrom: 'Aus deinem {{ticker}}-Guthaben bezahlt',
      descriptionPlaceholder: 'Beschreibung:',
      description: 'Beschreibung',
      fee: 'Wallet-Gebühr',
      feeValue: '< 1 Cent',
      total: 'Gesamt',
      wholeBalance: 'Dein ganzes Guthaben',
      arrives: 'Kommt an',
      arrivesLive: 'Live, wenn die Person bei Empfangen ist',
      arrivesSeconds: 'In Sekunden',
      arrivesAccepted: 'Sobald ihr Wallet sie annimmt',
      arrivesNetwork: 'Sobald das Netzwerk sie hat',
      deliveredTo: 'Zugestellt an',
      differentNetwork: 'Anderes Netzwerk',
      mayBeSent: 'Möglicherweise gesendet',
      notSent: 'Nicht gesendet',
      notSentYet: 'Noch nicht gesendet',
      payment: 'Zahlung',
      sentTo: 'An {{name}} gesendet',
      sentToLine: 'An {{name}} gesendet.',
      payAgain: 'Erneut zahlen',
      downloadReceipt: 'Beleg herunterladen',
      receiptFailed: 'Der Beleg ließ sich nicht erstellen. Versuch es erneut.',
      pendingRow:
        'Eine Zahlung an diese Adresse ist möglicherweise schon unterwegs. Öffne sie unter Aktivität, um es erneut zu versuchen oder abzubrechen. Zahle nicht noch einmal.',
      noTokensToAddress: 'Tokens lassen sich nicht an diese Adresse senden. Sende stattdessen BSV.',
      earlierPaymentsCheck:
        'Deine früheren Zahlungen ließen sich nicht prüfen. Es wurde nichts gesendet. Versuch es erneut.',
      sentToWallet: 'An ihr Wallet gesendet. In Sekunden gehört es ihr.',
      sentWaitsNamed: 'Gesendet. {{name}} bekommt es, wenn das Wallet das nächste Mal geöffnet wird.',
      sentWaits: 'Gesendet. Die Person bekommt es, wenn sie ihr Wallet das nächste Mal öffnet.'
    },
    paymail: {
      unreachableAddress: 'Diese Adresse war nicht erreichbar. Prüfe deine Verbindung.',
      unsecured: 'Diese Adresse liegt nicht auf einer gesicherten Domain, das Wallet kann sie daher nicht bezahlen.',
      noCapabilities: 'Diese Adresse kann nichts von diesem Wallet empfangen.',
      notSentFallback: 'Nicht gesendet. Versuch es erneut.',
      maybeSentGeneric:
        'Diese Zahlung wurde möglicherweise gesendet. Öffne sie unter Aktivität, um das zu prüfen. Zahle nicht noch einmal.',
      maybeSentUnclear:
        'Ihr Wallet hat nicht eindeutig geantwortet, die Zahlung wurde daher möglicherweise gesendet. Das Wallet versucht es weiter. Öffne sie unter Aktivität, um es erneut zu versuchen oder abzubrechen. Zahle nicht noch einmal.',
      notSent: {
        sendAllUnsupported: 'Wähle einen Betrag. Diese Adresse kann „alles senden“ nicht annehmen.',
        invalidPaymail: 'Diese Adresse ist ungültig. Prüfe sie und versuch es erneut.',
        unreachable: 'Ihr Wallet war nicht erreichbar. Es wurde nichts gesendet.',
        refused: 'Ihr Wallet hat die Zahlung abgewiesen. Es wurde nichts gesendet.',
        invalidDestination: 'Ihr Wallet hat fehlerhafte Zahlungsangaben geliefert. Es wurde nichts gesendet.',
        mintFailed: 'Die Zahlung ließ sich nicht ausführen. Es wurde nichts gesendet.',
        invalidAmount: 'Gib einen gültigen Betrag ein.',
        recipientRefused: 'Ihr Wallet hat die Zahlung abgelehnt. Dein Geld ist freigegeben.'
      },
      maybeSent: {
        alreadyDelivered:
          'Ihr Wallet hat diese Zahlung schon, sie lässt sich daher nicht abbrechen. Das Wallet schließt sie ab.',
        abortFailed:
          'Ihr Wallet hat die Zahlung abgelehnt, aber dein Geld ist noch nicht freigegeben. Das Wallet versucht es weiter. Öffne sie unter Aktivität, um es erneut zu versuchen oder abzubrechen.'
      },
      sentNote: 'An ihr Wallet gesendet. Sie hat es jetzt.',
      broadcastPendingNote: 'Ihr Wallet hat sie. Das Wallet meldet es dem Netzwerk noch.'
    },
    paymailRow: {
      cancelled: 'Zahlung abgebrochen. Das Geld ist zurück in deinem Wallet.',
      alreadySent: 'Sie wurde schon gesendet und lässt sich nicht abbrechen.',
      statusUnavailable:
        'Das Netzwerk ließ sich nicht prüfen, die Zahlung wurde daher behalten. Versuch es gleich noch einmal.',
      abortFailed:
        'Das Abbrechen hat noch nicht geklappt, die Zahlung wurde daher behalten. Das Wallet versucht es weiter.',
      cancelGeneric: 'Die Zahlung ließ sich nicht abbrechen. Versuch es gleich noch einmal.',
      retried: 'Erneut versucht. Der Status aktualisiert sich gleich.',
      refused:
        'Ihr Wallet hat diese Zahlung abgelehnt, ein erneuter Versuch hilft also nicht. Brich sie ab, um das Geld zurückzubekommen.',
      rowGone: 'Diese Zahlung hat sich schon geändert. Prüfe ihren Status unter Aktivität.',
      retryGeneric: 'Die Zahlung ließ sich nicht erneut versuchen. Versuch es gleich noch einmal.'
    },
    scan: {
      title: 'Scannen & zahlen',
      hint: 'Auf den Code auf dem Bildschirm oder an der Kasse zielen',
      cantPay: 'Diesen Code kann BSV Wallet nicht bezahlen.',
      badRequest: 'Ungültige oder abgelaufene Händler-Zahlungsanfrage.'
    },
    explainer: {
      titlePay: 'Zahle, indem du dein Handy nah heranhältst',
      titleReceive: 'Werde bezahlt, indem du dein Handy nah heranhältst',
      lead: 'Dein Handy fragt als Nächstes nach zwei Arten von Zugriff. Wofür jeder gedacht ist:',
      bluetooth: {
        name: 'Bluetooth-Verbindung',
        why: 'Trägt die Zahlung zum Handy neben dir.'
      },
      wifi: {
        name: 'Wi-Fi-Verbindung',
        why: 'Trägt sie übers lokale Netzwerk, nicht übers Internet.'
      },
      notePay: 'Nur genutzt, solange Scannen & zahlen offen ist. Ohne deine Bestätigung wird nichts bezahlt.',
      noteReceive: 'Nur genutzt, solange In der Nähe offen ist, und nur, um das Handy vor dir zu erreichen.'
    },
    nearby: {
      title: 'In der Nähe zahlen',
      amountIn: 'Betrag in {{unit}}',
      sendAllLabel: 'Verfügbar: {{available}}. Alles senden',
      paidFromAll: 'Aus deinem BSV-Guthaben bezahlt · <u>{{available}} verfügbar</u>',
      paidFrom: 'Aus deinem {{ticker}}-Guthaben bezahlt · {{available}} verfügbar',
      descriptionPlaceholder: 'Beschreibung:',
      description: 'Beschreibung',
      fee: 'Wallet-Gebühr',
      feeValue: '< 1 Cent',
      total: 'Gesamt',
      arrives: 'Kommt an',
      arrivesValue: 'In Sekunden, von Handy zu Handy',
      send: 'Zahlung senden',
      sending: 'Wird gesendet',
      sendingToPhone: 'Wird an ihr Handy gesendet…',
      showCode: 'Diesen Code zeigen',
      letThemScan: 'Lass {{name}} ihn scannen, um <b>{{amount}}</b> zu nehmen',
      holdSteady: 'Halte ruhig: Der Code läuft über ein paar Bilder.',
      theyScanned: 'Fertig, sie haben ihn gescannt',
      payment: 'Zahlung',
      toName: 'an {{name}}',
      toThem: 'an die Person',
      figureTo: '{{figure}} an {{name}}',
      trySaving: 'Erneut speichern versuchen',
      showCodeInstead: 'Stattdessen einen Code zeigen',
      checkWallet: 'Prüfe dein Wallet',
      received: 'Zahlung empfangen',
      fromName: 'von {{name}}',
      notCredited: 'Noch nicht in deinem Wallet. Sieh unter Aktivität nach, bevor du etwas übergibst.',
      creditedOffline: 'In deinem Wallet. Offline empfangen, es geht ans Netzwerk, sobald du online bist.',
      credited: 'In deinem Wallet.',
      crediting: 'Wird zu deinem Wallet hinzugefügt…'
    },
    flipCard: {
      hint: 'Karte umdrehen'
    },
    receive: {
      title: 'Empfangen',
      nearby: 'In der Nähe',
      nearbyHint: 'Von Handy zu Handy, kein Internet nötig',
      remoteTitle: 'Anfordern per Code oder Link',
      remote: 'Zahlungscode oder Link teilen',
      remoteHint: 'Jeder kann zahlen, jederzeit',
      remoteOffline: 'Braucht eine Internetverbindung',
      about:
        'Lege einen Betrag fest, wenn du willst, und wähle dann den Weg: *In der Nähe* für jemanden neben dir, einen *Link* für jeden überall oder eine schlichte *BSV-Adresse* für ein anderes Wallet.',
      more: 'Mehr',
      amountOptional: 'Angeforderter Betrag in {{unit}} (optional)',
      amountIn: 'Angeforderter Betrag in {{unit}}',
      chooseCurrency: 'Währung wählen',
      notePlaceholder: 'Notiz hinzufügen (optional)',
      note: 'Notiz (optional)',
      atZero: 'Bei 0 bestimmt die Person den Betrag',
      cantReceive: '{{ticker}} lässt sich hier noch nicht empfangen. {{why}}',
      details: 'DEINE ANGABEN',
      detailName: 'Name',
      detailHandle: 'Alias',
      notClaimed: 'Noch nicht beansprucht',
      detailCurrency: 'Währung',
      copyHandle: 'Deinen Alias {{handle}} kopieren',
      doneAmount: 'Betrag fertig geändert',
      changeAmount: '{{summary}}. Betrag ändern',
      tellAmount: 'Nenne der Person den Betrag: {{amount}}. Eine Adresse kann ihn nicht tragen.',
      requesting: '{{amount}} werden angefordert',
      anyAmount: 'Beliebiger Betrag',
      handleCopied: '{{handle}} kopiert',
      payLinkCopied: 'Zahlungslink kopiert',
      linkCopied: 'Link kopiert',
      qrCopyHandle: 'QR-Code. Tippe, um {{handle}} zu kopieren',
      qrCopyLink: 'QR-Code. Tippe, um deinen Zahlungslink zu kopieren',
      linkOne: 'Link für eine Zahlung',
      linkAny: 'Link, um dich mit beliebigem Betrag zu bezahlen',
      copyLink: 'Deinen Zahlungslink kopieren',
      copyLinkHint: 'Lange drücken zum Teilen',
      sendRequest: 'Diese Anfrage an Leute senden',
      sendLink: 'Deinen Link an Leute senden',
      send: 'Senden',
      shareOther: 'Den Link anders teilen',
      foot: 'Zahlungen kommen in Sekunden an und kosten den Sender unter einen Cent.',
      menuTitle: 'Bezahlt werden',
      sticker: 'Aufkleber „Hier akzeptiert“ drucken',
      stickerHint: 'Für die Ladentheke, auf einem Etikettendrucker'
    },
    avatar: {
      notImage: 'Diese Datei ist kein Bild',
      upload: 'Bild hochladen',
      choose: '{{name}} wählen',
      background: 'HINTERGRUND'
    },
    newWallet: {
      title: 'Neues Wallet',
      image: 'BILD',
      creating: 'Wird angelegt…',
      create: 'Wallet anlegen',
      continueToSubscribe: 'Weiter zum Abo'
    },
    checkout: {
      title: '@{{handle}} holen',
      length_one: '{{count}} Zeichen · deins, solange du ihn behältst',
      length_other: '{{count}} Zeichen · deins, solange du ihn behältst',
      handleTerms: 'Alias-Bedingungen',
      shortVersion: 'Die Kurzfassung.',
      terms: {
        store: 'Bezahlt über {{store}}, monatlich oder jährlich. Ein Jahr kostet etwa zehn Monate.',
        renews:
          'Verlängert sich automatisch, bis du kündigst, spätestens 24 Stunden vor Ende des Zeitraums, in den Einstellungen deines {{account}}. Der Alias bleibt dein, bis der bezahlte Zeitraum endet.',
        lapse:
          'Schlägt eine Zahlung fehl oder kündigst du, hast du 14 Tage zum Verlängern. Danach wird @{{handle}} freigegeben, und dieses Wallet wird zu @{{fallback}}.',
        buyBack: 'Noch 14 Tage kannst nur du @{{handle}} zurückkaufen. Danach jeder.',
        released: 'Zahlungen an einen freigegebenen Alias erreichen dich nicht mehr.',
        move: 'Verschiebe einen Alias zwischen deinen Wallets oder gib ihn frei unter Einstellungen → Aliasse.',
        withdrawn:
          'Aliasse, die jemanden nachahmen oder gegen Gesetze verstoßen, können entzogen werden. Rückerstattungen gewährt {{store}}.'
      },
      owned:
        'Dein {{account}} bezahlt schon <b>@{{handle}}</b>, es wird also nichts weiter berechnet. Nutze dieses Abo für dieses Wallet.',
      useMine: 'Mein Abo für @{{handle}} nutzen',
      useFree: '@{{fallback}} gratis nutzen',
      allInUse:
        'Dein {{account}} bezahlt schon so viele Aliasse, wie es gleichzeitig kann, es wurde also nichts berechnet. Kündige einen unter Abos verwalten, wenn er abgelaufen ist, oder starte mit deinem kostenlosen Alias <b>@{{fallback}}</b> und hol dir @{{handle}} später.',
      notSelling:
        '{{store}} verkauft hier noch keine Aliasse, es wurde also nichts berechnet. Du kannst mit deinem kostenlosen Alias <b>@{{fallback}}</b> starten und @{{handle}} später holen.',
      createAs: 'Wallet als @{{fallback}} anlegen',
      billing: 'Abrechnung',
      monthly: 'Monatlich',
      yearly: 'Jährlich',
      priceMonth: '{{price}} im Monat',
      priceYear: '{{price}} im Jahr',
      perMonthBilledYearly: '{{price}} im Monat, jährlich abgerechnet',
      perMo: 'Mon.',
      perYr: 'J.',
      maybeOwned:
        'Dein {{account}} hat ein älteres Alias-Abo. Gehört es zu @{{handle}}, tippe auf Käufe wiederherstellen, statt erneut zu abonnieren.',
      waiting: 'Warte auf {{store}}…',
      settingUp: '@{{handle}} wird eingerichtet…',
      checking: '{{store}} wird geprüft…',
      granting: '@{{handle}} wird jetzt eingerichtet. Lass das offen, es dauert ein paar Sekunden.',
      grantingBought:
        'Abo eingegangen. @{{handle}} wird jetzt eingerichtet. Lass das offen, es dauert ein paar Sekunden.',
      subscribe: 'Abonnieren',
      subscribeMonth: 'Für {{price}} im Monat abonnieren',
      subscribeYear: 'Für {{price}} im Jahr abonnieren',
      renews:
        'Verlängert sich automatisch, bis du kündigst. Kündige spätestens 24 Stunden vor der Verlängerung unter <a>Abos verwalten</a>.',
      renewsMonth:
        'Verlängert sich automatisch: {{price}} jeden Monat, abgebucht von deinem {{account}}, bis du kündigst. Kündige spätestens 24 Stunden vor der Verlängerung unter <a>Abos verwalten</a>.',
      renewsYear:
        'Verlängert sich automatisch: {{price}} jedes Jahr, abgebucht von deinem {{account}}, bis du kündigst. Kündige spätestens 24 Stunden vor der Verlängerung unter <a>Abos verwalten</a>.',
      termsOfUse: 'Nutzungsbedingungen',
      privacyPolicy: 'Datenschutzerklärung',
      restore: 'Käufe wiederherstellen',
      purchaseFailed: 'Der Kauf ist nicht durchgegangen. Dir wurde nichts berechnet.',
      setupFailed: 'Der Alias ließ sich nicht einrichten. Dir wurde nicht erneut etwas berechnet.',
      storeUnreachable: '{{store}} war nicht erreichbar. Versuch es erneut.',
      noSubscription: 'Kein Abo für @{{handle}} in {{store}}'
    },
    firstWallet: {
      isYours: '@{{handle}} gehört dir',
      notClaimed: '@{{handle}} konnte nicht beansprucht werden: {{reason}}',
      stillConfirming: 'wird noch bestätigt',
      noHandlesYet: 'Aliasse sind in dieser Version noch nicht verfügbar'
    },
    assets: {
      pegMarket: 'Der Preis folgt dem Markt',
      pegDollar: '1 {{ticker}} = 1,00 $',
      pegIssuedBy: 'Ausgegeben von {{issuer}}',
      pegIssuedByAnon: 'Ausgegeben von seinem Emittenten'
    },
    backup: {
      showPhrase: 'Deine Wiederherstellungsphrase zeigen',
      printSlices: 'Deine Schlüsselteile drucken',
      deleteCopy: 'Deine synchronisierte Kopie löschen'
    }
  }
} as const
