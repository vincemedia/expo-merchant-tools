// Deutsch: Post-Quanten-Tresor (src/vaultPqc, app/vault/pq*.tsx), eingebunden als `vaultPqc.`.
export const vaultPqc = {
  title: 'Post-Quanten-Tresor',

  card: {
    holds: '{{amount}} BSV darin',
    hidden: 'Betrag verborgen',
    problem: 'Braucht deine Aufmerksamkeit'
  },

  page: {
    info: 'Ersparnisse, getrennt vom Alltagsgeld. Geld geht nur mit diesem Handy und einem der YubiKeys des Tresors hinaus.',
    protectedBy: 'Geschützt durch deine YubiKeys, Post-Quanten',
    keys: 'YUBIKEYS',
    oneKeyOnly:
      'Dieses Handy kennt nur den Schlüssel, mit dem du wiederhergestellt hast. Um einen anderen Schlüssel zu nutzen, vergiss diesen Tresor hier und stelle ihn dann mit diesem Schlüssel wieder her.',
    fixedKeys:
      'Diese Schlüssel wurden bei der Einrichtung gewählt. Bei dieser Art von Tresor lässt sich später kein Schlüssel hinzufügen oder ersetzen.',
    forget: 'Auf diesem Handy vergessen',
    forgetTitle: 'Diesen Tresor auf diesem Handy vergessen?',
    forgetBody:
      'Das Geld bleibt auf der Blockchain. Um es hier zurückzuholen, brauchst du deine Wiederherstellungsphrase und einen der Schlüssel dieses Tresors.',
    forgetDone: 'Tresor auf diesem Handy vergessen',
    switchedOff: 'Diese Version kann hier kein Geld einzahlen. Du kannst alles auszahlen.',
    damagedTitle: 'Der Eintrag dieses Tresors ist nicht lesbar',
    damagedBody:
      'Vergiss ihn auf diesem Handy und stelle ihn dann mit einem seiner Schlüssel wieder her. Das Geld bleibt auf der Blockchain.'
  },

  setup: {
    title: 'Einrichten',
    beforeTitle: 'Bevor du anfängst',
    replaces:
      'Die Einrichtung ersetzt, was in beiden Touch-Slots jedes Schlüssels liegt. Ein Schlüssel tippt dann keine Yubico-Codes mehr für andere Dienste.',
    lostKeys:
      'Das Geheimnis liegt nur auf diesen Schlüsseln. Verlierst du alle, ist das Geld in diesem Tresor für immer verloren. Einen Schlüssel später hinzuzufügen ist nicht möglich.',
    accept: 'Ich verstehe',
    start: 'Schlüssel wählen',
    keysTitle: 'Zwei bis fünf Schlüssel hinzufügen',
    keysBody: 'Halte jeden Schlüssel einmal ans Handy, damit die App ihn lesen kann. Noch wird nichts geschrieben.',
    readFirst: 'Einen Schlüssel lesen',
    readNext: 'Weiteren Schlüssel lesen',
    keyName: 'Schlüssel {{number}}',
    alreadyListed: 'Dieser Schlüssel steht schon in der Liste.',
    inUse: 'Dieser Schlüssel gehört schon zu einem Post-Quanten-Tresor. Nimm einen anderen Schlüssel.',
    slotTitle: 'Den Inhalt dieses Schlüssels ersetzen?',
    slotBody:
      'Der zweite Touch-Slot dieses Schlüssels ist belegt, zum Beispiel mit einem Passwort oder einer Computeranmeldung. Die Einrichtung löscht ihn für immer. Wenn dieser Schlüssel einen Post-Quanten-Tresor in einem anderen Wallet oder auf einem anderen Telefon öffnet, kann er ihn danach nie wieder öffnen.',
    slotReplace: 'Ersetzen',
    checkNote:
      'Vor dem Schreiben sucht die App auf der Blockchain nach einem früheren Tresor. Das kann einige Minuten dauern.',
    writeTitle: 'Schlüssel {{number}} von {{total}}',
    writeBody: 'Halte einen dieser Schlüssel ans Handy: {{names}}. Halte ihn ruhig, bis es fertig ist.',
    writeButton: 'Ich bin bereit',
    saving: 'Dein Tresor wird fertiggestellt. Lass die App offen…',
    done: 'Dein Post-Quanten-Tresor ist bereit',
    leaveTitle: 'Einrichtung abbrechen?',
    leaveBody: 'Es wird kein Tresor angelegt. Schlüssel, die schon beschrieben wurden, behalten ihren neuen Inhalt.',
    leaveStop: 'Abbrechen',
    riskTitle: 'Ein früherer Tresor könnte Geld enthalten',
    riskBody:
      'Die Blockchain zeigt einen früheren Post-Quanten-Tresor dieses Wallets, oder die Prüfung konnte nicht abgeschlossen werden. Eine neue Einrichtung kann den einzigen Weg löschen, ihn zu öffnen.',
    riskRestore: 'Wiederherstellen',
    riskAnyway: 'Trotzdem einrichten',
    riskSureTitle: 'Den früheren Tresor aufgeben?',
    riskSureBody: 'Geld darin kann für immer verloren gehen. Das lässt sich nicht rückgängig machen.',
    riskSureGo: 'Aufgeben'
  },

  tap: {
    hold: 'Halte deinen Schlüssel ans Handy oder steck ihn ein…',
    reasonWithdraw: 'Halte deinen Schlüssel ans Handy, um Geld auszuzahlen',
    reasonRefill: 'Halte deinen Schlüssel ans Handy, um dich auf Einzahlungen vorzubereiten',
    reasonRestore: 'Halte deinen Schlüssel ans Handy, um deinen Tresor wiederherzustellen'
  },

  move: {
    balance: 'In diesem Tresor: {{amount}}',
    signing: 'Wird bearbeitet. Halte deinen Schlüssel ans Handy, bis es fertig ist…',
    sending: 'Dein Geld wird bewegt…',
    refillBody: 'Dieser Tresor braucht eine Berührung mit einem Schlüssel vor der nächsten Einzahlung.',
    refill: 'Schlüssel berühren und weiter',
    finishBody: 'Eine frühere Bewegung wurde nicht abgeschlossen. Schließe sie zuerst ab.',
    finish: 'Abschließen',
    finished: 'Die frühere Bewegung ist abgeschlossen',
    restTitle: 'Alles auszahlen?',
    restBody:
      'Es würden nur {{amount}} BSV bleiben. Das ist zu wenig, um es erneut zu sperren, also wird es mit ausgezahlt.',
    firstTitle: 'Erste Einzahlung',
    firstBody:
      'Nur diese Schlüssel öffnen diesen Tresor: {{names}}. Verlierst du alle, ist das Geld für immer verloren.',
    moreLeft_one: '{{count}} Einzahlung liegt noch im Tresor. Zahle erneut Geld aus, um sie zu bewegen.',
    moreLeft_other: '{{count}} Einzahlungen liegen noch im Tresor. Zahle erneut Geld aus, um sie zu bewegen.',
    apart: '{{amount}} BSV ließen sich mit den Schlüsseln dieses Tresors nicht öffnen. Sie bleiben, wo sie sind.'
  },

  restore: {
    title: 'Wiederherstellen',
    intro:
      'Deine Wiederherstellungsphrase findet den Tresor auf der Blockchain. Einer seiner YubiKeys stellt ihn wieder her.',
    look: 'Meinen Tresor suchen',
    looking: 'Die Blockchain wird geprüft. Das kann einige Minuten dauern. Lass die App offen…',
    none: 'Für dieses Wallet wurde kein Post-Quanten-Tresor mit Geld darin gefunden.',
    found_one: '{{count}} Einzahlung gefunden, {{amount}} BSV. Ein Schlüssel hat sie noch nicht bestätigt.',
    found_other: '{{count}} Einzahlungen gefunden, {{amount}} BSV. Ein Schlüssel hat sie noch nicht bestätigt.',
    unclear_one: '{{count}} Stelle ließ sich nicht prüfen. Such erneut, um sicher zu sein.',
    unclear_other: '{{count}} Stellen ließen sich nicht prüfen. Such erneut, um sicher zu sein.',
    withKey: 'Mit einem Schlüssel wiederherstellen',
    working: 'Die Blockchain wird erneut geprüft. Halte dann deinen Schlüssel ans Handy…',
    done_one: '{{count}} Einzahlung wiederhergestellt',
    done_other: '{{count}} Einzahlungen wiederhergestellt',
    excluded_one: '{{count}} Einzahlung gehört nicht zum Tresor dieses Schlüssels. Sie wurde ausgelassen.',
    excluded_other: '{{count}} Einzahlungen gehören nicht zum Tresor dieses Schlüssels. Sie wurden ausgelassen.'
  }
} as const
