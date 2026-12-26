// Íslenska: skammtaöruggt öryggishólf (src/vaultPqc, app/vault/pq*.tsx), tengt sem `vaultPqc.`.
export const vaultPqc = {
  title: 'Öryggishólf gegn skammtatölvum',

  card: {
    holds: '{{amount}} BSV inni',
    hidden: 'Upphæð falin',
    problem: 'Þarf athygli þína'
  },

  page: {
    info: 'Sparnaður aðskilinn frá daglegri eyðslu. Peningar fara aðeins út með þessum síma og einum af YubiKey-lyklum hvelfingarinnar.',
    protectedBy: 'Varin af YubiKey-lyklunum þínum, skammtaþolin',
    keys: 'YUBIKEY-LYKLAR',
    oneKeyOnly:
      'Þessi sími þekkir aðeins lykilinn sem þú endurheimtir með. Til að nota annan lykil skaltu gleyma þessu öryggishólfi hér og endurheimta það svo með þeim lykli.',
    fixedKeys:
      'Þessir lyklar voru valdir við uppsetningu. Í þessari tegund hvelfingar er ekki hægt að bæta við eða skipta um lykil síðar.',
    forget: 'Gleyma í þessum síma',
    forgetTitle: 'Gleyma þessu öryggishólfi í þessum síma?',
    forgetBody:
      'Féð helst á blokkarkeðjunni. Til að fá það aftur hingað þarftu endurheimtarorðin þín og einn af lyklum öryggishólfsins.',
    forgetDone: 'Öryggishólf gleymt í þessum síma',
    switchedOff: 'Þessi útgáfa getur ekki bætt fé hér inn. Þú getur tekið allt út.',
    damagedTitle: 'Ekki er hægt að lesa skrá þessa öryggishólfs',
    damagedBody: 'Gleymdu því í þessum síma og endurheimtu það svo með einum lykla þess. Féð helst á blokkarkeðjunni.'
  },

  setup: {
    title: 'Setja upp',
    beforeTitle: 'Áður en þú byrjar',
    replaces:
      'Uppsetningin skiptir út því sem er í báðum snertihólfum hvers lykils. Lykillinn skrifar þá ekki lengur Yubico-kóða fyrir aðra þjónustu.',
    lostKeys:
      'Leyndarmálið er aðeins á þessum lyklum. Ef þú týnir þeim öllum er féð í þessu öryggishólfi glatað fyrir fullt og allt. Ekki er hægt að bæta við lykli síðar.',
    accept: 'Ég skil',
    start: 'Velja lykla',
    keysTitle: 'Bættu við tveimur til fimm lyklum',
    keysBody: 'Haltu hverjum lykli einu sinni upp við símann svo forritið geti lesið hann. Ekkert er skrifað enn.',
    readFirst: 'Lesa lykil',
    readNext: 'Lesa annan lykil',
    keyName: 'Lykill {{number}}',
    alreadyListed: 'Þessi lykill er þegar á listanum.',
    inUse: 'Þessi lykill tilheyrir þegar öryggishólfi gegn skammtatölvum. Notaðu annan lykil.',
    slotTitle: 'Skipta út því sem er á þessum lykli?',
    slotBody:
      'Seinna snertihólf þessa lykils er í notkun, til dæmis fyrir lykilorð eða innskráningu á tölvu. Uppsetningin eyðir því fyrir fullt og allt. Ef þessi lykill opnar öryggishólf gegn skammtatölvum í öðru veski eða öðrum síma getur hann aldrei opnað það aftur.',
    slotReplace: 'Skipta út',
    checkNote:
      'Áður en skrifað er leitar appið að eldra öryggishólfi á bálkakeðjunni. Það getur tekið nokkrar mínútur.',
    writeTitle: 'Lykill {{number}} af {{total}}',
    writeBody: 'Haltu einum af þessum lyklum upp við símann: {{names}}. Haltu honum kyrrum þar til því er lokið.',
    writeButton: 'Allt klárt',
    saving: 'Geng frá öryggishólfinu þínu. Hafðu forritið opið…',
    done: 'Öryggishólfið þitt gegn skammtatölvum er tilbúið',
    leaveTitle: 'Hætta við uppsetninguna?',
    leaveBody: 'Ekkert öryggishólf er búið til. Lyklar sem þegar var skrifað á halda nýja innihaldinu.',
    leaveStop: 'Hætta',
    riskTitle: 'Eldra öryggishólf gæti geymt fé',
    riskBody:
      'Blokkarkeðjan sýnir eldra öryggishólf gegn skammtatölvum á þessu veski, eða athuguninni lauk ekki. Ný uppsetning getur eytt einu leiðinni til að opna það.',
    riskRestore: 'Endurheimta það',
    riskAnyway: 'Setja samt upp',
    riskSureTitle: 'Gefa eldra öryggishólfið upp á bátinn?',
    riskSureBody: 'Allt fé í því getur glatast fyrir fullt og allt. Ekki er hægt að afturkalla þetta.',
    riskSureGo: 'Gefa upp á bátinn'
  },

  tap: {
    hold: 'Haltu lyklinum upp við símann eða stingdu honum í samband…',
    reasonWithdraw: 'Haltu lyklinum upp við símann til að taka fé út',
    reasonRefill: 'Haltu lyklinum upp við símann til að undirbúa innborganir',
    reasonRestore: 'Haltu lyklinum upp við símann til að endurheimta öryggishólfið'
  },

  move: {
    balance: 'Í þessu öryggishólfi: {{amount}}',
    signing: 'Vinn að þessu. Haltu lyklinum upp við símann þar til því er lokið…',
    sending: 'Færi féð þitt…',
    refillBody: 'Þetta öryggishólf þarf eina snertingu lykils fyrir næstu innborgun.',
    refill: 'Snerta lykil og halda áfram',
    finishBody: 'Fyrri færslu lauk ekki. Ljúktu henni fyrst.',
    finish: 'Ljúka henni',
    finished: 'Fyrri færslu er lokið',
    restTitle: 'Taka allt út?',
    restBody: 'Aðeins {{amount}} BSV yrðu eftir. Það er of lítið til að læsa aftur, svo það fer líka út.',
    firstTitle: 'Fyrsta innborgun',
    firstBody:
      'Aðeins þessir lyklar opna þetta öryggishólf: {{names}}. Ef þú týnir þeim öllum er féð glatað fyrir fullt og allt.',
    moreLeft_one: '{{count}} innborgun er enn í öryggishólfinu. Taktu fé út aftur til að færa hana.',
    moreLeft_other: '{{count}} innborganir eru enn í öryggishólfinu. Taktu fé út aftur til að færa þær.',
    apart: 'Ekki tókst að opna {{amount}} BSV með lyklum þessa öryggishólfs. Það helst þar sem það er.'
  },

  restore: {
    title: 'Endurheimta',
    intro: 'Endurheimtarorðin finna öryggishólfið á blokkarkeðjunni. Einn YubiKey-lykla þess endurheimtir það.',
    look: 'Leita að öryggishólfinu mínu',
    looking: 'Athuga blokkarkeðjuna. Það getur tekið nokkrar mínútur. Hafðu forritið opið…',
    none: 'Ekkert öryggishólf gegn skammtatölvum með fé í fannst fyrir þetta veski.',
    found_one: 'Fann {{count}} innborgun, {{amount}} BSV. Lykill hefur ekki staðfest hana enn.',
    found_other: 'Fann {{count}} innborganir, {{amount}} BSV. Lykill hefur ekki staðfest þær enn.',
    unclear_one: 'Ekki tókst að athuga {{count}} stað. Leitaðu aftur til að vera viss.',
    unclear_other: 'Ekki tókst að athuga {{count}} staði. Leitaðu aftur til að vera viss.',
    withKey: 'Endurheimta með lykli',
    working: 'Athuga blokkarkeðjuna aftur. Haltu svo lyklinum upp við símann…',
    done_one: 'Endurheimti {{count}} innborgun',
    done_other: 'Endurheimti {{count}} innborganir',
    excluded_one: '{{count}} innborgun tilheyrir ekki öryggishólfi þessa lykils. Hún var skilin eftir.',
    excluded_other: '{{count}} innborganir tilheyra ekki öryggishólfi þessa lykils. Þær voru skildar eftir.'
  }
} as const
