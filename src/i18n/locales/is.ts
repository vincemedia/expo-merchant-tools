// is: the app's own words. Same keys as src/i18n/en.ts, with this
// language's own plural forms. __tests__/i18nCatalog.test.ts checks it.
import { vaultPqc } from './vaultPqc/is'

export const is = {
  common: {
    continue: 'Áfram',
    notNow: 'Ekki núna',
    cancel: 'Hætta við',
    done: 'Lokið',
    close: 'Loka',
    save: 'Vista',
    back: 'Til baka',
    next: 'Áfram',
    ok: 'Í lagi',
    tryAgain: 'Reyna aftur',
    copy: 'Afrita',
    copied: 'Afritað',
    share: 'Deila',
    edit: 'Breyta',
    remove: 'Fjarlægja',
    delete: 'Eyða',
    retry: 'Reyna aftur',
    learnMore: 'Nánar',
    settings: 'Stillingar',
    openSettings: 'Opna stillingar',
    yes: 'Já',
    no: 'Nei'
  },
  failure: {
    funds: {
      title: 'Ekki nóg af {{asset}}',
      shortfall: 'Þig vantar {{amount}} {{asset}} í viðbót, með netgjaldi. Ekkert fór úr veskinu.',
      balance: 'Innistæðan þín í {{asset}} dugar ekki fyrir þessari greiðslu og gjaldinu. Ekkert fór úr veskinu.'
    },
    networkPermission: {
      title: 'Slökkt á staðarneti',
      body: 'BSV Wallet þarf það til að ná í síma hins aðilans. Ekkert fór úr veskinu.'
    },
    wrongNetwork: {
      title: 'Annað net'
    },
    declined: {
      title: 'Þau tóku ekki við því'
    },
    unsaved: {
      title: 'Ekki vistað enn',
      body: 'Greiðslan barst í þennan síma en er ekki í veskinu. Vistaðu hana áður en þú afhendir nokkuð.'
    },
    unverified: {
      title: 'Þau gátu ekki staðfest það',
      body: 'Sími þeirra þarf netið til að athuga það. Skannaðu kóðann þeirra aftur þegar þau eru á netinu. Ekkert fór úr veskinu.'
    },
    tooLarge: {
      title: 'Of stórt fyrir kóða'
    },
    unknown: {
      title: 'Greiðsla mistókst',
      body: 'Það fór ekki í gegn. Skoðaðu Virkni áður en þú reynir aftur.'
    }
  },
  resend: {
    noRecord: 'Ekki er hægt að senda þessa greiðslu aftur: veskið á enga skrá um hvernig hún var gerð.',
    noRecipient: 'Ekki er hægt að senda þessa greiðslu aftur: hún segir ekki fyrir hvern hún var.',
    noTransaction: 'Færslan fannst ekki til að senda aftur. Reyndu þegar þú ert á netinu.',
    noMessageBox: 'Til að senda aftur þarf að ljúka uppsetningu í Stillingar › Ítarlegt.',
    notReady: 'Veskið er ekki tilbúið enn. Reyndu aftur eftir stutta stund.'
  },
  stuck: {
    what: {
      undelivered: 'Aldrei afhent',
      refused: 'Netið tók ekki við henni',
      inFlight: 'Enn á leið á netið',
      held: 'Haldið þar til þú athugar hana'
    },
    fix: {
      resend: 'Senda aftur',
      check: 'Athuga'
    },
    title: {
      one: 'Greiðsla þarfnast þín',
      many_one: '{{count}} greiðsla þarfnast þín',
      many_other: '{{count}} greiðslur þarfnast þín'
    },
    body: {
      mixed: 'Þeim lauk ekki. Opnaðu þær til að sjá hvað hver þarf.',
      undeliveredOne: 'Hún barst aldrei. Ekkert hefur verið eytt.',
      undeliveredMany: 'Þær bárust engum. Ekkert hefur verið eytt.',
      refusedOne: 'Netið tók ekki við henni.',
      refusedMany: 'Netið tók ekki við þeim.',
      inFlightOne: 'Hún hefur ekki náð til netsins enn.',
      inFlightMany: 'Þær hafa ekki náð til netsins enn.',
      heldOne: 'Hún bíður eftir að þú athugir hana.',
      heldMany: 'Þær bíða eftir að þú athugir þær.'
    },
    sheet: {
      title: 'Þarfnast þín',
      lead: 'Hver opnast þar sem þú getur lagað hana.'
    }
  },
  settings: {
    searchAtBottom: {
      label: 'Leit neðst',
      description: 'Færa leitarstiku Heim innan seilingar þumals'
    },
    panes: {
      profile: 'Prófíllinn þinn',
      handles: 'Notandanöfn',
      signIns: 'Innskráningar',
      connectedSites: 'Tengdar vefsíður',
      appIcon: 'Táknmynd forrits'
    },
    quick: {
      heading: 'Flýtistillingar',
      backUp: {
        title: 'Afrita þetta veski',
        body: 'Tólf orð sem geta endurheimt allt.'
      },
      backedUp: {
        title: 'Afritið þitt',
        body: 'Athugaðu orðin eða gerðu nýtt afrit.'
      },
      currency: {
        title: 'Birtingargjaldmiðill',
        body: 'Gjaldmiðillinn sem innistæðan er talin í.'
      },
      theme: {
        title: 'Dökkur hamur',
        body: 'Fylgja símanum eða velja ljósan eða dökkan.'
      },
      export: {
        title: 'Flytja út fyrir bókhald',
        body: 'Greiðslurnar þínar sem CSV eða PDF.'
      }
    }
  },
  receive: {
    nearbyHint: 'Þau skanna þennan kóða og greiða beint úr síma í síma, yfir Wi-Fi eða Bluetooth. Ekkert net þarf.',
    legacy: {
      label: 'Gamalt vistfang',
      helpLabel: 'Um gömul vistföng',
      lead: 'Venjulegt BSV-vistfang, af þeirri gerð sem öll veski hafa skilið frá upphafi.',
      offLabel: 'Ekki í boði núna. {{why}}',
      offToken: 'Vistfang tekur aðeins við BSV, ekki {{ticker}}.',
      offNetwork: 'Þetta net hefur enga vistfangaleið, svo ekkert gæti verið sópað af slíku.',
      reasonsLabel: 'AF HVERJU ÞAÐ ER EKKI FYRSTI KOSTUR',
      reasons: {
        chain:
          'Vistfang er skrift á keðjunni. Allt sem greitt er á það má lesa saman, en hlekkur lendir á nýjum stað í hvert sinn.',
        amount: 'Það getur ekki borið upphæð, svo þú verður sjálf(ur) að nefna upphæðina.',
        sweep: 'Það sem berst á það kemur með sópun frekar en beint í innistæðuna, svo það birtist aðeins síðar.'
      },
      kept: 'Það er enn til staðar því eldra veski eða kauphöll skilur kannski ekkert annað. Þegar greitt er frá slíku er þetta leiðin.'
    }
  },
  radio: {
    helpLabel: 'Af hverju þetta er ekki í boði',
    title: '{{radio}} er ekki í notkun',
    wifi: 'Wi-Fi',
    bluetooth: 'Bluetooth',
    lead: 'Þetta er beina leiðin milli símanna tveggja, ekki netsambandið þitt. Greiðsla í nágrenni þarf það aldrei.',
    outcome:
      'Engu er tapað. Kóðinn á skjánum ber alla greiðsluna einn og sér. Greiðandinn skannar hann með myndavélinni og það tekur nokkrum sekúndum lengur.',
    reasonsLabel: 'YFIRLEITT EITT AF ÞESSU',
    wifiReasons: {
      off: 'Slökkt er á Wi-Fi eða síminn er í flugstillingu.',
      denied: 'Þessum síma var ekki leyft að ná til tækja í kring.',
      range: 'Símarnir sjá ekki hvor annan yfir Wi-Fi þar sem þú stendur.'
    },
    bluetoothReasons: {
      off: 'Slökkt er á Bluetooth.',
      denied: 'Þessum síma var ekki leyft að nota það.',
      busy: 'Bluetooth símans er upptekið eða ekki tiltækt núna.'
    }
  },
  firstWallet: {
    creating: 'Bý til veski',
    offlineTitle: 'Tengstu við netið',
    why: 'Veskið þarf að tengjast einu sinni til að geta athugað að greiðslur séu raunverulegar.',
    blocked: 'Þú getur búið til veskið um leið og þú ert á netinu.',
    homeBlocked: 'Tengstu við netið til að ljúka uppsetningu. Greiða og Fá greitt virka um leið og þú gerir það.'
  },
  addContact: {
    scan: 'Skanna kóðann hans',
    show: 'Sýna kóðann minn',
    scanHint: 'Beindu að tengiliðakóða þeirra',
    mine: {
      title: 'Tengiliðakóðinn þinn',
      lead: 'Þau skanna þetta til að bæta þér við. Hann greiðir þér líka, svo sami kóði virkar á afgreiðsluborði.',
      noHandle: 'Þú hefur ekki tekið notandanafn enn, svo þau nefna þig sjálf.',
      copy: 'Afrita hlekk',
      copied: 'Tengiliðahlekkurinn þinn er á klippiborðinu'
    },
    wrongTill: 'Þetta er greiðslubeiðni, ekki manneskja.',
    wrongNearby: 'Þetta er greiðslukóði í nágrenni, ekki manneskja.',
    wrongSignIn: 'Þetta er innskráningarkóði vefsíðu, ekki manneskja.',
    wrongAddress: 'Þetta er Bitcoin-vistfang. Vistfang er staður til að senda mynt á, ekki einhver manneskja.',
    wrongUnknown: 'Þetta er ekki kóði sem veskið getur lesið.',
    already: '{{name}} er þegar í tengiliðunum þínum',
    open: 'Opna',
    searching: 'Leita að þeim…'
  },
  contact: {
    gone: 'Þessi tengiliður er ekki lengur í tengiliðunum þínum.',
    noPayments: 'Engar greiðslur ykkar á milli enn.'
  },
  screens: {
    settings: {
      title: 'Stillingar',
      info: '*Notandanafnið* þitt og *afrit* eru efst, svo hvernig forritið lítur út, hljómar og lætur þig vita. Neðar: CSV- eða PDF-útflutningur fyrir bókarann þinn, hjálp og síðast *Ítarlegt*: hvaða net þú ert á og tól fyrir hönnuði.',
      yourWallet: 'Veskið þitt',
      testnetNoPrice: 'Prófunarmynt hafa ekkert verð, svo heildartölur haldast í BSV',
      saveFailed: 'Þetta vistaðist ekki. Reyndu aftur.',
      sections: {
        account: 'Reikningur',
        backups: 'Afrit',
        appearance: 'Útlit',
        notifications: 'Tilkynningar og hljóð',
        data: 'Gögn',
        support: 'Aðstoð',
        advanced: 'Ítarlegt'
      },
      rows: {
        handlesValue: '{{count}} í notkun',
        connectedSitesValue: 'Vefsíður sem nota veskið þitt',
        backups: 'Afrit',
        backupsSummary: '{{sync}} · {{backup}}',
        syncOff: 'Sync af',
        syncOn: 'Sync á',
        syncNoSeed: 'Sync ekki í boði',
        backedUp: 'Afritað',
        notBackedUp: 'Ekki afritað',
        sweep: 'Sópa fé úr gömlu veski',
        darkMode: 'Dökkur hamur',
        displayCurrency: 'Birtingargjaldmiðill',
        testnetValue: 'BSV (prófunarnet)',
        denomination: 'Einingar',
        hideBalances: 'Fela innistæður',
        hideBalancesHint: 'Sýna •••• í stað upphæða',
        vaultButton: 'Hnappur öryggishólfs',
        vaultButtonHint: 'Sýna Öryggishólf í flýtiaðgerðum',
        paymentAlerts: 'Greiðslutilkynningar',
        paymentAlertsHint: 'Þegar fé berst eða fer',
        sounds: 'Hljóð',
        soundsHint: 'Spila hljóð þegar fé kemur inn eða fer út',
        phoneNotifications: 'Símatilkynningar',
        notifyOn: 'Á',
        notifyOff: 'Af',
        notifyNotSet: 'Ekki stillt',
        livePayments: 'Beinar greiðslur',
        livePaymentsHint: 'Fá greitt beint meðan Taka við er opið',
        export: 'Flytja út fyrir bókhald',
        exportValue: 'CSV eða PDF',
        help: 'Hjálp og aðstoð',
        why: 'Af hverju BSV Wallet',
        tour: 'Taka skoðunarferð'
      },
      theme: {
        system: 'Sjálfvirkt',
        light: 'Ljós',
        dark: 'Dökkur'
      },
      toast: {
        balancesHidden: 'Innistæður faldar',
        balancesHiddenBody: 'Upphæðir birtast sem •••• þar til þú lítur aftur.',
        balancesVisible: 'Innistæður sýnilegar',
        balancesVisibleBody: 'Upphæðir eru sýndar um allt forritið.',
        alertsOn: 'Kveikt á greiðslutilkynningum',
        alertsOnBody: 'Þú veist um leið og fé berst.',
        alertsOff: 'Slökkt á greiðslutilkynningum',
        alertsOffBody: 'Þér er ekki sagt þegar greiðslur berast.',
        liveOn: 'Kveikt á beinum greiðslum',
        liveOnBody: 'Fólk getur greitt þér beint meðan Taka við er opið.',
        liveOff: 'Slökkt á beinum greiðslum',
        liveOffBody: 'Greiðslur berast þér samt. Þær koma þegar þú opnar forritið næst.',
        amountsIn: 'Upphæðir nú sýndar í {{unit}}'
      },
      denomination: {
        description:
          'Hvort bitcoin-upphæðir eru skrifaðar í BSV eða satoshis. Eitt BSV eru 100 milljónir þeirra, svo aðeins tölurnar breytast, aldrei féð.'
      },
      signIns: {
        count_one: '{{count}} vefsíða',
        count_other: '{{count}} vefsíður',
        none: 'Engin'
      }
    },
    welcome: {
      skip: 'Sleppa',
      screenDot: 'Skjár {{n}}',
      settingUp: 'Set upp veskið þitt',
      gotIt: 'Skil',
      signInPrompt: 'Notaðir BSV Wallet áður? <b>Skráðu þig inn</b>',
      why: {
        easy: {
          title: 'Engin dulritunarkunnátta nauðsynleg',
          body: 'Það virkar eins og hvert annað greiðsluforrit. Snerta, greiða, búið.'
        },
        fees: {
          title: 'Meira fyrir peninginn',
          body: 'Bitcoin SV kostar minna en eitt sent, sama hversu mikið þú sendir. Kort taka um 3% + 30¢.'
        },
        data: {
          title: 'Við viljum ekki gögnin þín',
          body: 'Ekkert netfang, símanúmer eða skilríki. Ekkert til að leka eða selja og aðeins þú getur opnað veskið þitt.'
        }
      },
      fees: {
        heading: 'GJÖLD AF 6 DOLLARA EGGJABAKKA',
        card: 'Kort',
        bsv: 'Bitcoin SV',
        cardFee: '47¢',
        bsvFee: 'minna en 1¢'
      },
      error: {
        refused: 'Þessi sími vildi ekki geyma lykil veskisins. Reyndu aftur.',
        failed: 'Ekki tókst að búa til veskið. Reyndu aftur.',
        notPurchased: 'Ekki tókst að búa til veskið þitt, svo áskriftin var ekki staðfest. Reyndu aftur.'
      },
      claim: {
        pending: 'Veskið þitt er tilbúið. @{{handle}} er ekki staðfest enn ({{reason}}); það verður reynt aftur.',
        refused: 'Veskið þitt er tilbúið en ekki tókst að taka @{{handle}}: {{reason}}.'
      }
    },
    home: {
      pay: 'Greiða',
      getPaid: 'Fá greitt',
      vault: 'Öryggishólf',
      backUp: 'Afrita þetta veski',
      tour: 'Taka skoðunarferð',
      recentActivity: 'Nýleg virkni',
      contacts: 'Tengiliðir',
      seeAll: 'Sjá alla virkni',
      openFailed: {
        title: 'Ekki tókst að opna veskið þitt',
        body: 'Það er enn í þessum síma. Opnaðu það til að halda áfram.',
        historyPending: 'Ferillinn þinn er ekki kominn úr Sync enn.',
        withoutHistory: 'Halda áfram án ferils'
      }
    },
    profile: {
      info: 'Svona sjá vinir þínir þig. *Myndin* þín og *@notandanafnið*. Hafðu það fallegt.',
      editPicture: 'Breyta mynd',
      copied: '{{handle}} afritað',
      copyHandle: 'Afrita {{handle}}',
      pending: 'Enn verið að staðfesta. Reynt er aftur þegar þú opnar forritið.',
      changeHandle: 'Breyta notandanafni',
      getHandle: 'Fá notandanafn',
      handleValue: 'Ókeypis, eða þitt eigið',
      payCode: 'Greiðslukóðinn þinn',
      payCodeValue: 'Fá greitt',
      security: 'Öryggi',
      backupPhrase: 'Endurheimtarorð',
      backedUp: 'Afritað',
      notBackedUp: 'Ekki afritað',
      vault: 'Öryggishólf',
      yourData: 'Gögnin þín',
      export: 'Flytja út færslur',
      exportValue: 'CSV eða PDF',
      forgetThis: 'Gleyma þessu veski',
      forget: 'Gleyma veski',
      photoTitle: 'Prófílmynd',
      imageUpdated: 'Mynd uppfærð',
      avatarUpdated: 'Auðkennismynd uppfærð',
      walletN: 'Veski {{n}}'
    },
    signIn: {
      title: 'Skrá inn',
      scanTitle: 'Skanna til að skrá inn',
      scanInfo:
        'Ertu að skrá þig inn á vefsíðu? Skannaðu QR-kóðann sem hún sýnir og veskið sannar hver þú ert. *Ekkert lykilorð* og *enginn aðgangur að peningunum þínum*.',
      scanHeading: 'Skanna innskráningarkóða vefsíðu',
      scanBody: 'Vefsíður sem vinna með BSV-veskjum sýna kóða til að skrá sig inn. Ekkert lykilorð þarf.',
      whatIs: 'Hvað er innskráning með Web3?',
      openCamera: 'Opna myndavél',
      cameraHint: 'Beindu að innskráningarkóðanum á vefsíðunni',
      signedIn: 'Skráð(ur) inn á {{domain}}',
      youAre: 'Þú ert inni sem <b>{{name}}</b>.\nÞú getur farið aftur á vefsíðuna núna.',
      you: 'þú',
      scanAnother: 'Skanna annan kóða',
      notSignedIn: 'Ekki skráð(ur) inn',
      scanAgain: 'Skanna aftur',
      wantsIn: '{{domain}} vill að þú skráir þig inn',
      signingInAs: 'INNSKRÁNING SEM',
      thisWallet: 'Þetta veski',
      willGet: '{{domain}} FÆR',
      getsIdentity: 'Opinbera auðkennið þitt og aðeins það sem þú velur að deila',
      getsProof: 'Sönnun þess að þetta sért þú, undirrituð af veskinu þínu',
      getsSpend:
        'Það getur eytt allt að {{amount}} BSV í einu ({{daily}} á dag) án þess að spyrja; meira spyr alltaf þig',
      getsNothing: 'Engar greiðslur án þess að spyrja þig fyrst',
      signing: 'Skrifa undir…',
      noAnswer: 'Vefsíðan svaraði ekki. Prófaðu nýjan kóða.',
      didntWork: 'Innskráning tókst ekki.',
      aboutTitle: 'Innskráning með Web3',
      aboutLead: 'Eins og „Skrá inn með Google“, nema þú átt lykilinn.',
      about: {
        noPassword: {
          h: 'Ekkert lykilorð, bara veskið þitt',
          p: 'Í stað þess að búa til enn einn reikninginn með lykilorði sannar þú hver þú ert með veskinu. Hugmyndin er sú sama og „Skrá inn með Google“, en ekkert stórfyrirtæki er í miðjunni. Þú átt lykilinn.'
        },
        how: {
          h: 'Hvernig það virkar',
          p: 'Vefsíðan sýnir QR-kóða með einnota þraut. Veskið leysir hana með því að skrifa undir hana með auðkennislyklinum þínum, leyndarmáli sem fer aldrei úr símanum. Síðan ber undirskriftina saman við opinbera lykilinn þinn. Ef þau passa veit hún að þetta ert þú.'
        },
        brc: {
          h: 'Hvað er BRC-100?',
          p: 'Það er opna reglubókin sem lætur hvaða BSV-forrit sem er tala við hvaða BSV-veski sem er á sama hátt: spyrja hver þú ert, biðja um undirskrift og fá aðeins það sem þú segir já við. Hugsaðu um það eins og USB-C, en fyrir veski og forrit.'
        },
        gets: {
          h: 'Hvað síðan fær og hvað ekki',
          p: 'Hún fær opinbera auðkennið þitt og það sem þú velur að deila. Hún fær aldrei endurheimtarorðin þín og getur aðeins eytt því sem þú leyfir: innskráningarskjárinn segir hversu mikið, ef eitthvað, hún má án þess að spyrja.'
        },
        safer: {
          h: 'Af hverju það er öruggara',
          p: 'Ekkert lykilorð er til að leka, giska á eða endurnota. Falskar síður hafa ekkert til að stela og þú sérð nákvæmlega hver er að biðja í hvert einasta sinn. Auk þess virkar eitt auðkenni í öllum forritum sem styðja það.'
        }
      }
    },
    signIns: {
      signedOut: 'Skráð(ur) út af {{site}}',
      signedOutBody: 'Þau sjá ekki veskið þitt lengur.',
      signedOutAll_one: 'Skráð(ur) út af {{count}} vefsíðu',
      signedOutAll_other: 'Skráð(ur) út af {{count}} vefsíðum',
      signedOutAllBody_one: 'Hún sér ekki veskið þitt lengur.',
      signedOutAllBody_other: 'Þær sjá ekki veskið þitt lengur.',
      emptyTitle: 'Engar innskráningar enn',
      emptyBody: 'Vefsíður sem þú skráir þig inn á með veskinu birtast hér svo þú getir skráð þig út af þeim.',
      connectedNow: 'Tengt núna',
      signedInWhen: 'Skráð(ur) inn {{when}}',
      signOutOf: 'Skrá út af {{site}}',
      signOut: 'Skrá út',
      signOutAll: 'Skrá út af öllum vefsíðum',
      signInToSite: 'Skrá inn á vefsíðu'
    },
    connectedSites: {
      emptyTitle: 'Engar tengdar vefsíður',
      emptyBody:
        'Vefsíður sem þú leyfir að nota veskið eða eyða úr því birtast hér. Þú getur fjarlægt aðgang þeirra hvenær sem er.',
      error: 'Ekki tókst að hlaða tengdum vefsíðum.',
      notVerified: 'Ekki staðfest',
      monthly: 'Allt að {{amount}} BSV á mánuði, þar til þú fjarlægir það',
      spent: '{{amount}} BSV eytt þennan mánuð',
      noSpending: 'Getur notað veskið þitt. Engin eyðsluheimild.',
      count_one: '{{count}} heimild',
      count_other: '{{count}} heimildir',
      removeLabel: 'Fjarlægja {{site}}',
      confirmTitle: 'Fjarlægja {{site}}?',
      confirmBody: 'Hún missir allan aðgang að veskinu þínu, líka mánaðarlega eyðsluheimild. Hún getur beðið aftur.',
      removed: '{{site}} fjarlægð',
      partial: 'Hluti af aðgangi {{site}} er enn til staðar. Reyndu aftur.',
      failed: 'Ekki tókst að fjarlægja {{site}}. Reyndu aftur.'
    },
    handles: {
      infoPaid: 'Hvert veski á ókeypis *notandanafn*: það sem fólk greiðir þér með. Snertu eitt til að afrita það.',
      info: 'Hvert veski á *notandanafn*: það sem fólk greiðir þér með. Snertu eitt til að afrita það.',
      inUse: 'Í NOTKUN',
      copied: '{{handle}} afritað',
      thisWallet: 'þetta veski',
      copyThisWallet: '{{handle}}, þetta veski. Afrita',
      copyHandle: '{{handle}}. Afrita',
      noHandleLabel: 'Veski {{n}}, ekkert notandanafn enn',
      noHandle: 'Ekkert notandanafn enn',
      free: 'Ókeypis',
      paid: 'Greitt',
      owned: 'Í EIGU',
      oneEach: 'Eitt notandanafn fyrir hvert veski',
      ownedBody:
        'Hvert keypt notandanafn er með sína áskrift. Ekki er enn hægt að færa keypt notandanafn í annað veski.'
    },
    appIcon: {
      refused: 'Síminn leyfði ekki að skipta um táknmynd',
      unsupported: 'Þessi útgáfa forritsins getur ekki skipt um táknmynd á heimaskjá.',
      devKeeps: 'Heimaskjárinn heldur táknmyndinni sem hann hefur: þróunarútgáfa þarf hana til að ræsa forritið.',
      shown: 'Heimaskjárinn sýnir hana líka.'
    }
  },
  print: {
    recoveryPhrase: 'Endurheimtarorð',
    sliceTitle: 'Lyklahluti {{n}} af {{total}}',
    printId: 'Prentauðkenni {{id}}',
    defaultWalletName: 'Veski {{n}}',
    designs: {
      minimal: {
        name: 'Einfalt',
        blurb: 'Hvítt og hreint, sparar blek'
      },
      satoshi: {
        name: 'Satoshi',
        blurb: 'Upprunalegi gullpeningurinn á sólgeislum'
      },
      classic: {
        name: 'Klassískt',
        blurb: 'Þríbrotið pappírsveski í hlýjum gulum lit'
      },
      banknote: {
        name: 'Peningaseðill',
        blurb: 'Ofin bönd og rósetta, eins og á seðli'
      },
      dragon: {
        name: 'Dreki',
        blurb: 'Mikill grafinn dreki að baki öllu'
      },
      certificate: {
        name: 'Skírteini',
        blurb: 'Rammað skírteini með medalíu'
      },
      plain: {
        name: 'Heil síða',
        blurb: 'Heil síða hver, með mestu lesefni'
      }
    },
    note: {
      walletId: 'AUÐKENNI VESKIS',
      payInCheck: 'Leggja inn og athuga',
      sliceSafe: 'Óhætt að sýna. Að skanna það greiðir\nþessu veski; það getur ekki eytt úr því.',
      seedSafe: 'Óhætt að sýna. Það getur ekki eytt.',
      derivation: 'AFLEIÐSLA · BIP39, ENGINN LYKILFRASI',
      wallet: 'Veski',
      keys: 'Lyklar',
      privileged: 'Forréttinda',
      moreWallets: "+{{rest}} í viðbót: m/0'/n' og m/1'/n', n = 0–{{last}}",
      phraseEyebrow: 'ENDURHEIMTARORÐ · {{n}} ORÐ',
      scanOrType: 'Skannaðu til\nað endurheimta\neða sláðu inn\n{{n}} orðin.',
      keepFolded: 'Haltu\nbrotið saman.',
      neverPhotograph: 'Aldrei\nmynda.',
      sliceEyebrow: 'LYKLAHLUTI {{n}} AF {{total}}',
      scanThisAndOne: 'Skannaðu þennan og einn annan hluta til að endurheimta.',
      sliceWord: 'Lyklahluti',
      ofTotal: 'af {{total}}',
      sliceSub: 'Hvaða tveir af þremur endurheimta veskið',
      seedSub: 'Öll veski í símanum, brotin saman inni',
      label: 'MERKIMIÐI',
      toRestore: 'Til að endurheimta',
      restoreSlice: 'Opnaðu BSV Wallet, snertu Skrá inn, svo\nSkanna lyklahluta og skannaðu tvo hvaða sem er.',
      restoreSeed: 'Opnaðu BSV Wallet, snertu Skrá inn, svo\nsláðu inn eða skannaðu orðin {{n}}.',
      private: 'EINKA',
      footSlice: 'Hluti {{n}} af {{total}}',
      footSeed: 'Afrit af endurheimtarorðum'
    },
    page: {
      foldCover: 'Forsíða',
      foldPublic: 'Opinbert',
      foldPrivate: 'Einka',
      foldPrivateSmall: 'einka',
      foldInside: 'inni',
      foldLabelIt: 'Merktu það',
      foldAndKeep: 'og geymdu',
      foldItSafe: 'það á öruggum stað',
      cutHeading: 'Klipptu út, brjóttu saman, merktu',
      cut1: 'Klipptu eftir heilu línunum, alla leið út að brúnum pappírsins.',
      cut2: 'Brjóttu <b>hægri</b> þriðjung inn, yfir miðjuna, við brotamerkin: einkahlutinn er nú inni.',
      cut3: 'Brjóttu <b>vinstri</b> þriðjung aftur fyrir miðjuna svo forsíðan snúi út.',
      cut4Slice: 'Skrifaðu merkimiða á forsíðuna með venjulegum orðum og geymdu hann aðskilinn frá öðrum hlutum.',
      cut4Seed: 'Skrifaðu merkimiða á forsíðuna með venjulegum orðum og geymdu hann þar sem aðeins þú nærð til.',
      keepSlice:
        'Þessi síða geymir lyklahluta {{n}} af {{total}}. Hver sem á tvo hluta getur tekið peningana þína: geymdu hann eins og reiðufé og aldrei mynda hann eða hlaða upp. Fleygðu afskurðinum.',
      keepSeed:
        'Þessi síða geymir endurheimtarorðin þín. Hver sem á þau getur tekið peningana þína: geymdu hana eins og reiðufé og aldrei mynda hana eða hlaða upp. Fleygðu afskurðinum.',
      printed: 'Prentað {{date}}',
      kindSlice: 'Afrit lyklahluta · bsvwallet.app',
      kindSeed: 'Afrit endurheimtarorða · bsvwallet.app',
      ledeSlice: 'Hvaða {{needed}} af {{total}} hlutum endurheimta veskið. Einn og sér getur það ekki.',
      ledePrintId: '<b>Prentauðkenni {{id}}</b>. Aðeins hlutar með sama prentauðkenni virka saman.',
      scanToRestore: 'Skanna til að endurheimta',
      scanThisCode: 'Skannaðu þennan kóða og einn annan hluta í BSV Wallet.',
      sliceCode: 'Hlutakóði',
      walletIdTitle: 'Auðkenni veskis',
      walletNoteSlice:
        'Það sama á öllum útprentunum þessa veskis. Það getur ekki eytt: að skanna það greiðir þessu veski. Notaðu prentauðkennið til að para hluta.',
      walletNoteSeed: 'Óhætt að sýna: að skanna það greiðir þessu veski. Það getur ekki eytt.',
      bringSlice: 'Endurheimtu veskið',
      bringSeed: 'Endurheimtu veskin',
      getApp: 'Náðu í BSV Wallet í hvaða síma sem er og opnaðu það.',
      stepSignInSlice: 'Snertu <b>Skrá inn</b>, svo <b>Skanna lyklahluta</b>.',
      stepScanSlices: 'Skannaðu hvaða {{needed}} af {{total}} hlutum sem er.',
      comesBackLegacy:
        'Daglega innistæðan kemur aftur. Þetta eru eldri hlutar. Með tveimur þeirra, einum YubiKey öryggishólfsins og PIN-númeri hans er líka hægt að opna öryggishólfið, svo geymdu þá vel.',
      comesBack: 'Veskið kemur aftur, með innistæðu og ferli.',
      stepSignInSeed: 'Snertu <b>Skrá inn</b>, svo sláðu inn orðin {{n}} eða skannaðu kóðann.',
      walletsComeBack: 'Veskin koma aftur, með innistæðum og ferli.',
      keepSafe: 'Geymdu það vel',
      keepSlice1: 'Geymdu hvern hluta á mismunandi stað.',
      keepSlice2: 'Tveir hlutar saman geta eytt peningunum þínum: geymdu þessa síðu eins vel og reiðufé.',
      keepSlice3: 'Aldrei mynda, skanna eða hlaða upp.',
      keepSlice4: 'Gefðu einn einhverjum sem þú treystir og segðu til hvers hann er.',
      keepSlice5: 'Einu sinni á ári skaltu athuga að þú finnir enn tvo.',
      ledeSeed: 'Þessi {{n}} orð eru öll veskin í símanum. Hver sem á þau getur tekið peningana þína.',
      codeTitle: 'Sömu orðin, sem kóði',
      codeNote: 'Skannaðu hann í BSV Wallet í stað þess að slá inn orðin. Hann er jafn leynilegur og orðin sjálf.',
      derivationTitle: 'Afleiðsla · BIP39 fræ, enginn lykilfrasi · BIP32 hertar slóðir',
      colWallet: 'Veski',
      colKeys: 'Lyklar',
      colPrivileged: 'Forréttindalykill',
      keepSeed1: 'Geymdu þessa síðu þar sem aðeins þú nærð til, til dæmis í peningaskáp.',
      keepSeed2: 'Aldrei mynda, skanna eða hlaða upp, né slá orðin inn á vefsíðu.',
      keepSeed3: 'Enginn frá BSV Wallet mun nokkru sinni biðja um þau.',
      keepSeed4: 'Einu sinni á ári skaltu athuga að þú finnir hana enn.',
      footSeed: 'Endurheimtarorð · {{n}} orð',
      labelName: 'Merkimiði',
      labelHint:
        'Hvar það er geymt eða hver á það, með venjulegum orðum: „Skrifborðsskúffa“, „Siggi“. Ekkert sem nefnir krypto eða veski.',
      numberWords: {
        zero: 'núll',
        one: 'einn',
        two: 'tveir',
        three: 'þrír'
      }
    },
    labels: {
      neverPhotograph: 'Aldrei mynda',
      wordsRange: 'Orð {{from}}–{{to}}',
      theWords: 'Orðin {{n}}',
      phraseQrTitle: 'Orðin sem QR-kóði',
      phraseQrSub: 'Skannaðu til að endurheimta öll {{n}} orðin',
      acceptedTitle: 'BitcoinSV tekið við hér',
      walletsTitle: 'Veski á þessum orðum',
      goesWith: 'Endurheimtarorð · {{part}}',
      sliceBig: 'Hluti\n{{n}} af {{total}}',
      sliceSub: 'Hvaða tveir endurheimta veskið',
      wordsHead: 'ORÐ {{from}}–{{to}} AF {{total}}',
      phraseHead: 'ENDURHEIMTARORÐ',
      set: 'SETT {{set}}',
      setPart: 'SETT {{set}} · {{part}}',
      orPay: 'eða greiddu <b>{{handle}}</b>',
      walletsNote: 'Orðin ({{goesWith}}) endurheimta hvert þeirra · Óhætt að deila: engir lyklar hér',
      colWallet: 'VESKI',
      colKeys: 'LYKLAR',
      colPrivileged: 'FORRÉTTINDA',
      moreWallets: "+{{rest}} í viðbót: m/0'/n' og m/1'/n'",
      seedNote: 'BIP39 fræ, enginn lykilfrasi',
      seedNoteTag: 'BIP39 fræ, enginn lykilfrasi · „{{tag}}“',
      size62: '62 mm rúlla'
    },
    sheet: {
      chooseDesign: 'Veldu hönnun',
      labelPrinter: 'Prenta á merkiprentara',
      descLabelsSlice: '50 × 30 mm merkimiði fyrir hvern hluta, svart á hvítu.',
      descLabelsSeed: 'Tveir 50 × 30 mm merkimiðar fyrir orðin þín, svart á hvítu, og límmiðar sem þú bætir við.',
      descDesignsSlice:
        'Hver hluti prentast á sína síðu, til að klippa út og brjóta saman. Öll hönnun prentast vel með svörtu bleki einu.',
      descDesignsSeed:
        'Orðin þín prentast á eina síðu, til að klippa út og brjóta saman. Öll hönnun prentast vel með svörtu bleki einu.',
      advanced: 'Ítarlegir valkostir',
      advancedInfo:
        'Bæta við merkimiðum: nafn á hverja síðu, prentað þar sem þú skrifaðir það með hendi. Prenta á merkiprentara: svarthvítar 50 × 30 mm myndir fyrir hitaprentara eins og Niimbot.',
      addCustomLabel: 'Bæta við eigin merkimiða',
      addLabels: 'Bæta við merkimiðum',
      customBlurb: 'Þinn eigin texti, eins og „sparibaukur“',
      labelsBlurbSlice: 'Prentað á hvern hluta, þar sem þú skrifaðir það með hendi',
      labelsBlurbSeed: 'Prentað á síðuna, þar sem þú skrifaðir það með hendi',
      labelsHint: 'Venjuleg orð, eins og „Skrifborðsskúffa“ eða „Siggi“: ekkert sem nefnir krypto eða veski.',
      labelPrinterBlurb: '50 × 30 mm merkimiðar svart á hvítu, fyrir hitaprentara eins og Niimbot',
      acceptedSticker: 'Límmiði „Tekið við hér“',
      acceptedBlurb: 'QR-kóði sem hver sem er getur skannað til að greiða þér. Óhætt að deila.',
      shopName: 'Nafn verslunar (valfrjálst)',
      walletsSticker: 'Veskjalímmiði',
      walletsBlurb: 'Öll veski sem þessi orð endurheimta, með slóðum þeirra. Óhætt að deila.',
      introSlice:
        'Merkimiði fyrir hvern hluta, sem mynd til að prenta á <site>labelprint.bsvb.net</site> eða úr forriti merkiprentarans.',
      introSeed:
        'Orðin, svo QR-kóðinn, sem myndir til að prenta á <site>labelprint.bsvb.net</site> eða úr forriti merkiprentarans.',
      printSlices: 'Prenta hlutana mína þrjá',
      printPhrase: 'Prenta orðin mín',
      labelFor: 'Merkimiði',
      labelForSlice: 'Merkimiði fyrir hluta {{n}}',
      yourLabels: 'Merkimiðarnir þínir',
      makeLabels: 'Búa til merkimiða',
      labelsFailed: 'Ekki tókst að búa til merkimiðana. Reyndu aftur.',
      printThem: 'Prentaðu þá á <site>labelprint.bsvb.net</site> eða úr forriti merkiprentarans.',
      printIt: 'Prentaðu það á <site>labelprint.bsvb.net</site> eða úr forriti merkiprentarans.',
      labelsSecret:
        'Hver merkimiði sýnir sama prentauðkenni. Aðeins merkimiðar með sama prentauðkenni virka saman. Myndunum er eytt úr símanum þegar þú lokar þessu.',
      sizeHeading: 'STÆRÐ',
      moreSizes: 'Fleiri stærðir',
      yourSticker: 'Límmiðinn þinn',
      makeSticker: 'Búa til límmiða',
      stickerIntro: 'Prentaðu hann á <site>labelprint.bsvb.net</site>'
    },
    slice: {
      printAgainTitle: 'Prenta nýtt sett?',
      printAgainBody:
        'Ný útprentun býr til nýtt sett með nýju prentauðkenni. Síður úr gömlu útprentuninni virka ekki með þeim nýju. Eyddu gömlu síðunum þegar þær nýju eru öruggar.',
      printAgainGo: 'Prenta nýtt sett',
      scanHint: 'Notaðu hluta með sama prentauðkenni.',
      walletHere:
        'Þetta er lyklahluti og þessi sími á þegar veski. Hluti kemur aldrei í stað þess. Til að endurheimta úr hlutum skaltu afrita þetta veski og gleyma því svo í Stillingar › Gleyma veski.',
      mixedSet:
        'Þessir hlutar mynda ekki veski saman. Líklega eru þeir úr mismunandi útprentunum. Athugaðu að hver hluti sýni sama prentauðkenni.',
      duplicate: 'Þú hefur þegar skannað þennan hluta. Skannaðu annan.',
      printMismatch:
        'Þessir hlutar eru úr mismunandi útprentunum og passa ekki saman. Notaðu hluta með sama prentauðkenni.',
      differentWallet: 'Þessi hluti er úr öðru veski.'
    },
    art: {
      backedUp: 'Afritað',
      email: 'Netfang',
      ads: 'Auglýsingar',
      phoneNumber: 'Símanúmer',
      tracking: 'Rakning',
      idScan: 'Skönnun skilríkja',
      onlyYouHold: 'Aðeins þú\nátt lykilinn',
      yourMoney: 'Peningarnir þínir',
      yourData: 'Gögnin þín',
      nothingShared: 'Engu deilt',
      tapAndPay: 'Snerta og greiða',
      underOneCent: 'Gjöld undir 1¢',
      safeForSavings: 'Öruggt fyrir sparnað',
      paid: 'Greitt',
      savings: 'Sparnaður',
      storedSafely: 'Geymt á öruggan hátt',
      onlyYouCanOpen: 'Aðeins þú getur opnað það',
      unlocked: 'Opið',
      unlocking: 'Opna…',
      getPaid: 'Fá greitt',
      paidByCard: 'Greitt með korti',
      paidWithBsv: 'Greitt með Bitcoin SV',
      connectWallet: 'Tengja veski',
      tapHere: 'Snertu hér',
      slicesJoined: 'Lyklahlutar sameinaðir í lykilinn þinn',
      slicesScanned: '{{n}} af {{total}} lyklahlutum skannaðir',
      keyWhole: 'Lykillinn þinn er heill aftur'
    },
    tour: {
      yourWallets: 'Veskin þín',
      signIn: 'Skrá inn',
      findAnything: 'Finndu hvað sem er',
      getHelp: 'Fá hjálp',
      payAndGetPaid: 'Greiða og fá greitt',
      searchFilter: 'Leita og sía\ngreiðslur',
      yourPeople: 'Fólkið þitt',
      addWallet: 'Bæta við veski',
      homeTour: 'Skoðunarferð um Heim',
      skip: 'Sleppa',
      stepOf: 'Skref {{n}} af {{total}}',
      video: 'Kynningarmyndband',
      loadingVideo: 'Hleð myndbandi',
      expandVideo: 'Stækka kynningarmyndband',
      closeVideo: 'Loka kynningarmyndbandi',
      hideSubtitles: 'Fela texta',
      showSubtitles: 'Sýna texta',
      minimise: 'Minnka í mynd í mynd',
      reviewsLater: 'Umsagnir opnast þegar BSV Wallet er í versluninni',
      enjoying: 'Líkar þér BSV Wallet?',
      rate: 'Gefa BSV Wallet einkunn',
      reviewBody: 'Umsögn hjálpar öðrum að finna það og segir okkur hvað má bæta.',
      fiveStars: 'Fimm stjörnur',
      leaveReview: 'Skrifa umsögn',
      watchAgain: 'Horfa aftur'
    }
  },
  backup: {
    explainer: {
      title: 'Orð eða hlutar?',
      description: 'Tvær leiðir til að geyma lykilinn. Báðar opna veskið; best er að nota báðar.',
      good: 'Kostur',
      watchOut: 'Athugaðu',
      pickIf: 'Veldu þetta ef ',
      seed: {
        tab: 'Orð',
        what: '12 orð í fastri röð. Sláðu þau inn í BSV Wallet í nýjum síma og þau opna veskið; gögn veskisins koma með.',
        pro1: 'Eitt til að geyma, ekkert til að afhenda',
        pro2: 'Fljótlegt að slá inn í nýjum síma',
        pro3: 'Staðallinn: önnur veski skilja það líka',
        con1: 'Hver sem finnur pappírinn getur tekið allt',
        con2: 'Týnist það með símanum eru peningarnir farnir',
        best: 'þú átt einn öruggan stað fyrir blað, eins og peningaskáp heima.'
      },
      slices: {
        tab: 'Hlutar',
        what: 'Lykillinn þinn skorinn í þrjá hluta. Hvaða tveir sem er opna veskið; einn og sér er gagnslaus.',
        pro1: 'Enginn einn staður geymir allt',
        pro2: 'Í lagi að týna einum hluta',
        pro3: 'Þjófur sem finnur einn hluta fær ekkert',
        con1: 'Þrír hlutir til að geyma á þremur stöðum',
        con2: 'Endurheimt krefst tveggja við höndina',
        best: 'þú vilt síður treysta einum stað, eða vilt að einhver sem þú treystir hjálpi þér að endurheimta.'
      }
    },
    briefing: {
      understand: 'Ég skil',
      availableSoon: '{{label}} (tiltækt eftir augnablik)',
      progress: '{{n}} af {{total}}',
      revealPhrase: 'Sýna endurheimtarorðin þín',
      revealSlices: 'Sýna lyklahlutana þína',
      hold: 'Haltu inni til að sýna',
      private: {
        title: 'Er skjárinn þinn einkamál?',
        body: 'Vertu á einkastað, í þínum eigin síma. Engar myndavélar, engin skjádeiling og enginn sem hjálpar þér.',
        button: 'Skjárinn minn er einkamál',
        promise: 'Haltu skjánum einkamáli'
      },
      what: {
        titlePhrase: 'Hvað eru endurheimtarorð?',
        titleSlices: 'Hvað eru lyklahlutar?',
        bodyPhrase:
          '12 orð sem eru veskið þitt. Hver sem á þau getur opnað það og allt í því. Verndaðu þau eins og peninga.',
        bodySlices:
          'Lykill veskisins, skiptur í þrennt. Hvaða tveir sem er opna veskið og allt í því. Verndaðu þá eins og peninga.',
        promisePhrase: 'Verndaðu orðin þín',
        promiseSlices: 'Verndaðu hlutana þína'
      },
      take: {
        title: 'Hver sem á það getur tekið peningana þína',
        bodyPhrase:
          'Ef einhver nær í endurheimtarorðin þín getur hann flutt allt út úr veskinu. Enginn getur stöðvað það eða afturkallað.',
        bodySlices:
          'Ef einhver nær í lyklahlutana þína getur hann flutt allt út úr veskinu. Enginn getur stöðvað það eða afturkallað.'
      },
      share: {
        title: 'Deildu því aldrei',
        bodyPhrase:
          'Ekki með vinum, fjölskyldu eða neinum sem segist vera þjónustufulltrúi. BSV Wallet biður aldrei um endurheimtarorðin þín.',
        bodySlices:
          'Ekki með vinum, fjölskyldu eða neinum sem segist vera þjónustufulltrúi. BSV Wallet biður aldrei um lyklahlutana þína.',
        promise: 'Deildu því aldrei'
      },
      write: {
        title: 'Skrifaðu það niður',
        bodyPhrase: 'Á pappír. Ekki taka skjámynd og ekki vista það í símanum eða tölvunni.',
        bodySlices:
          'Hver hluti á sinn pappír, geymdur á mismunandi stöðum. Ekki taka skjámyndir eða vista þá stafrænt.',
        promise: 'Skrifaðu það niður, ekki stafrænt'
      },
      lose: {
        title: 'Týndu því ekki',
        bodyPhrase:
          'Endurheimtarorðin eru leiðin til baka ef þú týnir þessum síma. Týnirðu hvoru tveggja eru peningarnir farnir fyrir fullt og allt: enginn getur endurheimt þá. Ef þú breytir Face ID eða fingrafari er lykill veskisins líka fjarlægður úr símanum. Þá endurheimta aðeins endurheimtarorðin veskið.',
        bodySlices:
          'Lyklahlutarnir eru leiðin til baka ef þú týnir þessum síma. Týnirðu hvoru tveggja eru peningarnir farnir fyrir fullt og allt: enginn getur endurheimt þá. Ef þú breytir Face ID eða fingrafari er lykill veskisins líka fjarlægður úr símanum. Þá endurheimta aðeins lyklahlutarnir veskið.',
        promise: 'Týndu því ekki'
      },
      ready: {
        title: 'Tilbúin(n)?',
        bodyPhrase: 'Þú veist hvað endurheimtarorðin eru, áhættuna og hvernig á að geyma þau á öruggan hátt.',
        bodySlices: 'Þú veist hvað lyklahlutarnir eru, áhættuna og hvernig á að geyma þá á öruggan hátt.',
        button: 'Byrjum'
      }
    },
    art: {
      recoveryPhrase: 'Endurheimtarorð',
      cameras: 'Myndavélar',
      screenSharing: 'Skjádeiling',
      someoneHelping: 'Einhver að hjálpa',
      totalBalance: 'Heildarinnistæða',
      sentToSomeone: 'Sent til einhvers annars',
      someoneElse: 'Einhver annar',
      support: '„Þjónusta“',
      scamMessage: 'Hæ! Til að athuga veskið þitt skaltu senda mér orðin 12.',
      scam: 'SVIK',
      friends: 'Vinir',
      family: 'Fjölskylda',
      screenshot: 'Skjámynd',
      notesApp: 'Glósuforrit',
      cloud: 'Ský',
      wallet: 'Veski',
      walletBack: 'Veskið aftur',
      private: 'Einka',
      writtenDown: 'Skrifað niður',
      neverShared: 'Aldrei deilt'
    },
    phraseParts: {
      say: 'Segðu „{{word}}“',
      writingLabel: 'Skriftarhamur, orð {{from}} til {{to}}',
      writingWords: 'Orð {{from}}–{{to}} af 12',
      closeWriting: 'Loka skriftarhami',
      wroteAll: 'Búið, ég skrifaði öll 12',
      nextFour: 'Næstu 4 orð',
      largeLabel: 'Endurheimtarorð, stórt',
      yourPhrase: 'Endurheimtarorðin þín',
      prevTip: 'Fyrri ábending',
      nextTip: 'Næsta ábending',
      tipOf: 'Ábending {{n}} af {{total}}'
    },
    encrypt: {
      title: 'Dulkóða og samstilla',
      pm: 'Lykilorðastjóri',
      cloud: 'Skýjageymsla',
      protect: 'Verja afritið',
      connect: 'Tengjast',
      connectTo: 'Tengja {{name}}',
      connecting: 'Tengist…',
      connectingTo: 'Tengist {{name}}…',
      intro:
        'Við læsum afritinu með lykilorði og vistum það í forriti sem þú notar nú þegar. Þau geta ekki lesið það. Aðeins þú.',
      savedPm: 'Vistað sem örugg glósa við hlið lykilorðanna þinna.',
      savedCloud: 'Vistað sem lítil dulkóðuð skrá í drifinu þínu.',
      pickPassword:
        'Veldu lykilorð til að læsa afritinu svo {{name}} geti ekki lesið það. Týndu því ekki: við getum ekki endurstillt það.',
      pickPasswordAnon:
        'Veldu lykilorð til að læsa afritinu svo þau geti ekki lesið það. Týndu því ekki: við getum ekki endurstillt það.',
      password: 'Lykilorð',
      repeatPassword: 'Endurtaktu lykilorð',
      hidePassword: 'Fela lykilorð',
      showPassword: 'Sýna lykilorð',
      passwordHint: 'Að minnsta kosti 8 stafir. Lengra er sterkara.',
      strength1: 'Of stutt',
      strength2: 'Í lagi',
      strength3: 'Gott',
      strength4: 'Sterkt',
      mismatch: 'Lykilorðin passa ekki saman.',
      unavailable: 'Ekki enn í boði',
      unavailableBody:
        'Vistun í {{name}} kemur í síðari uppfærslu. Engu var vistað. Endurheimtarorðin eða lyklahlutarnir afrita þetta veski í dag.',
      approve: 'Þú samþykkir aðgang í {{name}}. Það opnast eftir augnablik.',
      pointScope: 'BSV Wallet getur aðeins bætt við og lesið eigið afrit í {{name}}, ekkert annað.',
      pointPassword: 'Afritslykilorðið þitt fer aldrei úr þessum síma.',
      syncNotice: 'BSV Wallet Sync geymir nú þegar dulkóðað afrit af greiðslum þínum og tengiliðum.',
      otherWay: 'Afrita á annan hátt',
      info: {
        pm: {
          title: 'Hvað er lykilorðastjóri?',
          description: 'Öryggishvelfing fyrir öll lykilorðin þín.',
          h1: 'Eitt forrit, öll lykilorðin',
          p1: 'Það man öll lykilorð fyrir þig og fyllir þau inn, svo þú þarft aðeins að muna eitt: lykilorðið sem opnar það.',
          h2: 'Vel læst',
          p2: 'Allt inni í því er læst áður en það fer úr símanum. Jafnvel fyrirtækið sem býr það til getur ekki kíkt inn.',
          h3: 'Af hverju það hentar afritinu',
          p3: 'Afritið er við hlið lykilorðanna þinna, í öllum tækjum sem þú notar. Fáðu nýjan síma, skráðu þig inn og það er þar.'
        },
        cloud: {
          title: 'Hvað er skýjageymsla?',
          description: 'Skrárnar þínar, geymdar á netinu.',
          h1: 'Skrár sem fylgja þér',
          p1: 'Það geymir skrárnar á netinu í stað þess að vera aðeins í símanum, svo þær eru enn til ef síminn týnist eða bilar.',
          h2: 'Þú átt það líklega nú þegar',
          p2: 'iPhone fylgir iCloud Drive og Android-símum Google Drive. Dropbox virkar á báðum.',
          h3: 'Af hverju það hentar afritinu',
          p3: 'Við læsum afritinu fyrst með lykilorðinu þínu, svo skráin í drifinu þínu er gagnslaus öllum öðrum. Aðeins þú getur opnað hana.'
        }
      }
    },
    sync: {
      title: 'BSV Wallet Sync',
      justNow: 'rétt í þessu',
      minAgo: 'fyrir {{n}} mín.',
      hourAgo: 'fyrir {{n}} klst.',
      dayAgo: 'fyrir {{n}} d.',
      line: {
        unavailable: 'Ekki í boði í þessari útgáfu',
        noSeed: 'Ekki í boði: þetta veski hefur engin endurheimtarorð',
        off: 'Slökkt. Nýjar greiðslur eru ekki vistaðar.',
        syncing: 'Samstilli…',
        offline: 'Bíð eftir tengingu',
        failed: 'Ekki tókst að samstilla. Reyni aftur fljótlega.',
        syncedAt: 'Uppfært, {{ago}}',
        synced: 'Uppfært',
        waiting: 'Ræsi…'
      },
      on: 'Kveikt á Sync',
      off: 'Slökkt á Sync',
      offDetail: 'Nýjar greiðslur eru ekki vistaðar núna. Samstillta afritið helst þar til þú eyðir því.',
      turnOffTitle: 'Slökkva á Sync?',
      turnOffBody:
        'Endurheimtarorðin endurheimta peningana þína, en ekki allt: án Sync er ekki hægt að endurheimta hluta af ferli veskisins og upplýsingar sem það þarf til að eyða afgangi í nýjum síma.',
      turnOff: 'Slökkva',
      keysUnreadable: 'Ekki tókst að lesa lykla veskisins. Opnaðu veskið og reyndu aftur.',
      deleted: 'Samstillta afritinu var eytt.',
      nothingToDelete: 'Ekkert var til að eyða.',
      deleteFailed: 'Ekki tókst að eyða samstillta afritinu. Athugaðu tenginguna og reyndu aftur.',
      deleteTitle: 'Eyða samstillta afritinu?',
      deleteBody:
        'Þetta eyðir öllu sem Sync hefur vistað fyrir þetta veski og slekkur á Sync. Peningarnir haldast í veskinu.',
      heroTitle: 'Týndu aldrei ferlinum',
      heroBody:
        'Sync geymir dulkóðað afrit af greiðslum, athugasemdum og tengiliðum veskisins. Fáðu nýjan síma eða settu forritið aftur upp, endurheimtu með endurheimtarorðum eða hlutum og allt kemur aftur.',
      pointEncrypted: 'Dulkóðað frá enda til enda með eigin lykli veskisins. Aðeins orðin eða hlutarnir opna það.',
      pointFree: 'Ókeypis og kveikt nema þú slökkvir',
      pointDelete: 'Slökktu á því og eyddu hvenær sem er',
      thisWallet: 'Samstilla þetta veski',
      now: 'Samstilla núna',
      planLabel: 'Áskrift: Ókeypis.',
      plan: 'Áskrift',
      free: 'Ókeypis',
      deleting: 'Eyði…',
      deleteCopy: 'Eyða samstilltu afriti'
    },
    sweep: {
      failed:
        'Skref mistókst á miðri leið. Skoðaðu Virkni fyrst og leitaðu svo aftur: allt sem er enn á gamla lyklinum finnst aftur.',
      none: 'Ekkert var fært. Myntin eru enn á gamla lyklinum, svo þú getur reynt aftur.',
      partial:
        'Aðeins hluti var færður. Afgangurinn er enn á gamla lyklinum: leitaðu aftur til að sækja það sem eftir er.',
      busy: 'Netið var upptekið. Bíddu í eina mínútu áður en þú leitar aftur.',
      tokens_one:
        '{{count}} eins-satoshi úttak lítur út eins og tákn og varð eftir. Geymdu gamla lykilinn til að ná í það.',
      tokens_other:
        '{{count}} eins-satoshi úttök líta út eins og tákn og urðu eftir. Geymdu gamla lykilinn til að ná í þau.',
      dust_one: '{{count}} mynt var minna virði en gjaldið fyrir að færa það og varð eftir.',
      dust_other: '{{count}} mynt voru minna virði en gjaldið fyrir að færa þau og urðu eftir.',
      other_one: '{{count}} úttak er ekki venjuleg greiðsla og varð eftir. Geymdu gamla lykilinn.',
      other_other: '{{count}} úttök eru ekki venjuleg greiðsla og urðu eftir. Geymdu gamla lykilinn.'
    },
    history: {
      failedTitle: 'Ferill ekki endurheimtur',
      failedBody:
        'Sync tókst ekki að sækja greiðslur og innistæðu veskisins. Reyndu aftur eða opnaðu veskið án þeirra. Án þeirra getur veskið litið út fyrir að vera tómt hér, en peningarnir eru enn á blokkarkeðjunni.',
      skip: 'Halda áfram án ferils',
      stillFailed: 'Sync svarar enn ekki. Reyndu aftur eftir eina mínútu.',
      skipped:
        'Veskið er opið, án ferils. Innistæða og fyrri greiðslur kunna að vanta hér. Peningarnir eru enn á blokkarkeðjunni.',
      restored: 'Greiðslur og tengiliðir komu aftur úr Sync.',
      restoredUnchecked: 'Ferillinn kom aftur úr Sync, þó ekki tókst að athuga nýjasta hluta hans. Hann nær sér.',
      noBackup: 'Enginn Sync-ferill var til fyrir þetta veski, svo það byrjar upp á nýtt.',
      noSeed: 'Þetta veski hefur engin endurheimtarorð og því engan Sync-feril. Það byrjar upp á nýtt.',
      pending: 'Ferillinn gæti enn verið á leiðinni. Athugaðu innistæðu og greiðslur eftir stutta stund.'
    },
    sheet: {
      titleAck: 'Afrita',
      titleSlices: 'Lyklahlutar',
      titlePhrase: 'Endurheimtarorð',
      titleVerify: 'Athugaðu afritið',
      titleYourSlices: 'Lyklahlutarnir þínir',
      titleCheckSlices: 'Athugaðu hlutana þína',
      titleDone: 'Afrit',
      cantConfirm: 'Ekki tókst að staðfesta að þetta sért þú. Reyndu aftur þegar þú ert tilbúin(n).',
      notRecorded: 'Ekki tókst að skrá afritið. Athugaðu tenginguna og reyndu aftur.',
      printCancelled: 'Hætt var við prentun. Engu var vistað.',
      cantSplit:
        'Ekki er hægt að skipta 24 orða endurheimtarorðum þessa veskis í hluta. Afritaðu það með orðunum í staðinn.',
      twoThings: 'Afritaðu tvennt',
      needsBoth: 'Nýr sími þarf hvort tveggja.',
      partKey: '1 · LYKILLINN ÞINN',
      keyLine: 'Opnar veskið. Geymdu annað eða bæði til að vera öruggari. Aðeins þú getur.',
      showPhrase: 'Sýna orðin mín',
      showSlices: 'Sýna hlutana mína',
      partData: '2 · GÖGN VESKISINS',
      dataLine: 'Greiðslur og tengiliðir, sem lykillinn einn getur ekki endurheimt.',
      onByDefault: 'Kveikt sjálfgefið',
      syncOff: 'Slökkt: kveiktu á því eða geymdu eigið afrit hér að neðan',
      exporting: 'Flyt út…',
      export: 'Flytja út afrit',
      exportNote: 'Ekki dulkóðað, svo geymdu það á einkastað. Stillingar › Ítarlegt setur það aftur inn.',
      confirming: 'Staðfesti að þetta sért þú…',
      hexIntro:
        'Þetta veski var endurheimt úr lykli, svo lykillinn er það sem þú skrifar niður. Afritaðu hann vandlega, fjóra stafi í einu.',
      wordsIntro: 'Skrifaðu þau niður fjögur í einu. Snertu orðin til að sjá þau stór.',
      showLarge: 'Sýna öll orð stór',
      hideAgain: 'Fela aftur',
      copyPhrase: 'Afrita endurheimtarorð',
      printPhrase: 'Prenta endurheimtarorð',
      print: 'Prenta',
      keepingSafe: 'Geymd á öruggan hátt',
      writtenIt: 'Ég hef skrifað það niður',
      writeFour: 'Skrifaðu þau niður, 4 í einu',
      pickWords: 'Veldu réttu orðin til að sanna að þú hafir vistað orðin örugglega.',
      wordNum: 'Orð nr. {{n}}',
      notWord: 'Þetta er ekki orð nr. {{n}}. Athugaðu pappírinn.',
      saving: 'Vista…',
      confirm: 'Staðfesta afrit',
      slicesIntro:
        'Lykillinn þinn, skiptur í þrennt. Hvaða tveir sem er endurheimta þetta veski.\nHver hluti prentast sem QR-kóði á sinni eigin síðu.',
      sliceOf: 'Hluti {{n}} af 3',
      keepingThemSafe: 'Geymdir á öruggan hátt',
      printSlices: 'Prenta hlutana mína þrjá',
      checkPages:
        'Athugaðu síðurnar áður en þú heldur áfram: þrír hlutar, hver með sínum QR-kóða. Að skanna hvaða tvo sem er endurheimtir þetta veski.',
      allPrinted: 'Allir 3 hlutarnir prentaðir. Ég geymi þá á mismunandi stöðum.',
      printAgain: 'Prenta aftur',
      backedUp: 'Veskið afritað',
      doneSlices: 'Geymdu hvern hluta á mismunandi stað. Hvaða tveir sem er endurheimta veskið.',
      donePhrase: 'Geymdu pappírinn á öruggum stað. Þú getur séð orðin aftur hér hvenær sem er.',
      thisWallet: 'Þetta veski',
      whereToKeep: 'Hvar á að geyma það',
      keepSafe1:
        'Gakktu úr skugga um að enginn sjái skjáinn, ekki einu sinni yfir öxlina eða í myndavél fyrir aftan þig.',
      keepSafe2: 'Sláðu þau aldrei inn á vefsíðu eða í forrit og deildu þeim ekki.',
      keepSafe3: 'Enginn frá BSV Wallet mun nokkru sinni biðja um þau.',
      keepSafe4: 'Ekki taka skjámynd. Myndum má deila fyrir slysni.',
      keepSafe5: 'Afrituð orð liggja á klippiborðinu þar sem önnur forrit geta lesið þau. Pappír er öruggari.',
      slicePlace1: 'Geymdu þennan: Pappír, heima',
      slicePlace2: 'Geymdu þennan: Lykilorðastjóri',
      slicePlace3: 'Geymdu þennan: Einhver sem þú treystir',
      sliceHint1: 'Gefðu einn einhverjum sem þú treystir og segðu til hvers hann er.',
      sliceHint2: 'Ekki geyma hluta með símanum eða í veskinu eða töskunni.',
      sliceHint3: 'Aðeins venjulegir merkimiðar: ekkert sem nefnir „krypto“ eða „veski“.',
      sliceHint4: 'Athugaðu einu sinni á ári að þú finnir enn að minnsta kosti tvo.',
      storeHint1: 'Geymdu pappírinn þar sem aðeins þú nærð til, eins og í læstri skúffu eða peningaskáp.',
      storeHint2: 'Ekki geyma hann með símanum eða í veskinu eða töskunni.',
      storeHint3: 'Skrifaðu annað eintak og geymdu annars staðar, ef eldur eða flóð verður.',
      storeHint4: 'Merktu hann ekki „krypto“ eða „veski“. Venjulegur pappír vekur minni athygli.',
      storeHint5: 'Sláðu hann aldrei inn í símann eða tölvuna, ekki einu sinni í glósur.',
      storeHint6: 'Segðu einhverjum sem þú treystir hvar hann er, en ekki hvað á honum stendur.'
    },
    import: {
      title: 'Flytja inn veski',
      titleDone: 'Veski flutt inn',
      titleOld: 'Peningar úr gömlu veski',
      ownBackup:
        'Þetta er afrit af BSV Wallet og þessi sími á þegar veski. Innflutningur kemur aldrei í stað veskis. Til að endurheimta þetta afrit skaltu afrita þetta veski og gleyma því svo í Stillingar › Gleyma veski.',
      electrumSeed:
        'Þessi orð eru á sniði ElectrumSV sem BSV Wallet getur ekki lesið. Sendu myntin í því veski á vistfang í BSV Wallet eða fluttu út einkalykil og fluttu hann inn hér.',
      unrecognised:
        'Þetta eru ekki endurheimtarorð eða einkalykill sem BSV Wallet þekkir. Athugaðu orðin og röð þeirra.',
      looksKey: 'Einkalykill',
      looksPhrase: '{{n}} orða frasi',
      looksSlice: 'Lyklahluti',
      looksSlices: '{{n}} lyklahlutar',
      kind: {
        w12: '12 orða frasi',
        w24: '24 orða frasi',
        key: 'Einkalykill',
        slices: 'Lyklahlutar'
      },
      example: {
        w12: 'Sýna dæmi um 12 orða frasa',
        w24: 'Sýna dæmi um 24 orða frasa',
        key: 'Sýna dæmi um einkalykil'
      },
      scanYourSlices: 'Skannaðu lyklahlutana þína',
      tapToTry: '{{label}} · snertu til að prófa',
      watermarkW12: 'Límdu orðin 12…',
      watermarkW24: '…eða orðin 24…',
      watermarkKey: '…eða einkalykil…',
      watermarkSlices: '…eða skannaðu tvo lyklahluta',
      watermarkSlicesEg: 'hvaða tvo af QR-kóðunum þremur',
      placeholder: '{{what}}\n\nT.d. {{typed}}',
      headHere: 'Komdu með myntin þín inn',
      head: 'Endurheimtu veskið',
      introHere:
        'Límdu endurheimtarorð eða einkalykil annars BSV-veskis, eða skannaðu QR-kóða einkalykils. Myntin þess færast í veskið í þessum síma. Engu er skipt út.',
      intro:
        'Límdu endurheimtarorð eða einkalykil, eða skannaðu tvo af þremur lyklahlutum eða QR-kóða einkalykils. Orð eða lykill úr öðru BSV-veski virkar líka: myntin þess færast inn.',
      whatHave: 'Hvað áttu?',
      kindOfBackup: 'Tegund afrits',
      fieldLabel: 'Endurheimtarorð eða einkalykill',
      hideKey: 'Fela lykilinn',
      showKey: 'Sýna lykilinn',
      keepGoingHex: 'Haltu áfram… einkalykill er 64 stafir',
      keepGoingKey: 'Haltu áfram… þetta lítur út eins og einkalykill',
      restoreAnyway: 'Þetta eru orðin mín úr BSV Wallet: endurheimta það veski samt',
      scanSlices: 'Skanna lyklahluta',
      scanQr: 'Skanna QR-kóða',
      scanKeyHere: 'Skannaðu QR-kóða einkalykils úr öðru veski.',
      biometricRefused: 'Síminn leyfði ekki að veskið væri vistað. Reyndu aftur og staðfestu að þetta sért þú.',
      importFailed: 'Ekki tókst að flytja veskið inn. Athugaðu það sem þú slóst inn og reyndu aftur.',
      openFailed: 'Ekki tókst að opna veskið. Reyndu aftur.',
      needWallet:
        'Búðu fyrst til veski. Fluttu svo þennan lykil inn úr Veskin þín › Flytja inn veski og myntin færast inn.',
      noNetwork: 'Ekki er hægt að flytja einkalykil inn á þessu neti.',
      wrongNetwork:
        'Þessi lykill er fyrir {{key}} en veskið er á {{wallet}}. Breyttu netinu í Stillingar › Ítarlegt fyrst.',
      keyOnlyUnmovable: 'Sá lykill geymir aðeins mynt sem ekki er hægt að færa: tákn eða upphæðir lægri en gjaldið.',
      keyNoCoins: 'Sá lykill á engin mynt til að flytja inn.',
      keyCheckFailed: 'Ekki var hægt að athuga þann lykil núna. Engu var breytt. Athugaðu tenginguna og reyndu aftur.',
      wordsCheckFailed: 'Ekki var hægt að athuga þessi orð núna. Engu var breytt. Athugaðu tenginguna og reyndu aftur.',
      recheckFailed: 'Ekki var hægt að athuga þetta núna. Reyndu aftur eftir eina mínútu.',
      notSlice: 'Þetta er ekki lyklahluti.',
      sliceScanned: 'Hluti {{n}} af {{total}} skannaður. Skannaðu annan. {{hint}}',
      scanOne: 'Skannaðu lyklahluta eða QR-kóða einkalykils. {{hint}}',
      nothingLeft: 'Ekkert er eftir til að flytja inn',
      noCoinsFound: 'Engin mynt fundust',
      wordsOnlyUnmovable:
        'Þessi orð geyma aðeins tákn eða upphæðir lægri en gjaldið fyrir að færa þær. Engu var breytt.',
      wordsNoCoins: 'Ekkert eldra veski geymir mynt undir þessum orðum. Engu var breytt.',
      nowhere: 'Hvergi að leita',
      oldFromKey: 'Þetta veski var gert úr einkalykli, ekki orðum, svo ekkert eldra veski geymdi mynt undir því.',
      oldNoNetwork: 'Ekki er hægt að leita að gömlum myntum á þessu neti.',
      nothingFound: 'Ekkert fannst',
      oldOnlyUnmovable:
        'Aðeins tákn eða upphæðir lægri en gjaldið fyrir að færa þær eru undir þessum orðum í eldra veski.',
      oldNoCoins: 'Ekkert eldra veski geymir mynt undir orðum þessa veskis.',
      didntFinish: 'Því lauk ekki',
      lookFailed: 'Ekki tókst að ljúka leitinni núna. Engu var breytt. Reyndu aftur eftir eina mínútu.',
      looking: 'Leita að myntunum þínum',
      checkingOld: 'Athuga gömul veski sem orðin þín geta opnað.',
      foundSoFar: 'Fundið {{amount}} hingað til',
      takesMinute:
        'Þetta getur tekið mínútu. Eldri veski geyma mynt á mörgum stöðum og hver er athuguð. Engu hefur verið breytt enn.',
      found: 'Fundið {{amount}}',
      yourWallet: 'veskið þitt',
      previewRestore:
        'Þessi orð eru úr öðru veski. Þau verða veskið þitt í þessum síma og myntin sem þau geyma færast í það.',
      previewKey: 'Þessi lykill er úr öðru veski. Myntin hans færast í {{name}} og lykillinn sjálfur er ekki geymdur.',
      previewOld: 'Eldra veski geymdi þessi mynt undir orðum þessa veskis. Þau færast í {{name}}.',
      previewWords: 'Þessi orð eru úr öðru veski. Myntin þess færast í {{name}}. Engu í þessum síma er skipt út.',
      from: 'Frá {{name}}',
      coinsFound: 'Mynt fundin',
      feeAbout: 'Netgjald, um það bil',
      into: 'Í',
      yourPhoneWallet: 'Veskið þitt í þessum síma',
      youGet: 'Þú færð um það bil',
      staysKey_one:
        '{{count}} úttak verður eftir þar sem það er: tákn eða upphæðir lægri en gjaldið. Geymdu gamla lykilinn til að ná í það.',
      staysKey_other:
        '{{count}} úttök verða eftir þar sem þau eru: tákn eða upphæðir lægri en gjaldið. Geymdu gamla lykilinn til að ná í þau.',
      staysWords_one:
        '{{count}} úttak verður eftir þar sem það er: tákn eða upphæðir lægri en gjaldið. Geymdu gömlu orðin til að ná í það.',
      staysWords_other:
        '{{count}} úttök verða eftir þar sem þau eru: tákn eða upphæðir lægri en gjaldið. Geymdu gömlu orðin til að ná í þau.',
      spendsKey:
        'Þetta eyðir hverju mynti á þessum lykli. Notaðu lykilinn ekki aftur eftir þetta: greiðsla sem send er á hann síðar berst ekki í þetta veski.',
      spendsWords:
        'Þetta eyðir hverju mynti á þessum orðum. Notaðu þessi orð, eða veskið sem þau komu úr, ekki aftur eftir þetta: greiðsla sem send er þangað síðar berst ekki í þetta veski.',
      bringIn: 'Flytja inn',
      oneDevice: 'Notaðu þetta veski í einu tæki',
      stopPhrase:
        'Hættu að nota þessi endurheimtarorð í öllum öðrum tækjum áður en þú heldur áfram. Eftir endurheimt skaltu aðeins nota þau í þessum síma.',
      stopWallet:
        'Hættu að nota þetta veski í öllum öðrum tækjum áður en þú heldur áfram. Eftir endurheimt skaltu aðeins nota það í þessum síma, hvort sem þú endurheimtir með orðum, einkalykli eða lyklahlutum.',
      multiDevice:
        'Að nota sama veski í mörgum tækjum getur valdið því að greiðslur og innistæður hætta að virka rétt. Geymdu endurheimtarafritið vel.',
      promisePhrase: 'Ég mun ekki halda áfram að nota þessi endurheimtarorð í neinu öðru tæki.',
      promiseWallet: 'Ég mun ekki halda áfram að nota þetta veski í neinu öðru tæki.',
      restore: 'Endurheimta veski',
      moving: 'Færi myntin þín',
      keepOpen: 'Hafðu BSV Wallet opið þar til þessu lýkur.',
      movedSoFar: '{{amount}} fært hingað til',
      onItsWay: '{{amount}} er á leiðinni inn',
      sweptNote: 'Í {{name}}. Netgjald: {{fee}}. Það birtist í Virkni og gengur frá eins og hver önnur greiðsla.',
      lookAgain: 'Leita aftur',
      restoring: 'Endurheimti veskið þitt',
      stepSlices: 'Sameina lyklahlutana þína',
      stepWords: 'Athuga orðin {{n}}',
      stepKey: 'Athuga einkalykilinn þinn',
      stepFinding: 'Leita að veskinu þínu',
      stepHistory: 'Endurheimti innistæðu og feril',
      stepReady: 'Veski tilbúið',
      historyOf: 'Ferill {{n}} af {{total}}',
      isBack: '{{name}} er komið aftur',
      yourWalletCap: 'Veskið þitt',
      syncBackup: 'Sync-afrit',
      syncBackupState: 'Sync-afrit: {{state}}',
      notBackup: 'Ekki afrit',
      checking: 'Athuga',
      nothing: 'Ekkert',
      state: {
        notBackup: 'ekki afrit',
        checking: 'athuga',
        waiting: 'bíð'
      },
      rowState: '{{name}}, slóð {{path}}: {{value}}',
      foundCoins_one: 'Fannst {{count}} mynt · {{amount}}',
      foundCoins_other: 'Fundust {{count}} mynt · {{amount}}',
      sweeping: 'Sópa',
      sent: 'Sent',
      failed: 'Mistókst',
      nothingToMove: 'Ekkert til að færa',
      transaction: 'Færsla',
      transactionOf: 'Færsla {{n}} af {{total}}',
      coinCount_one: '{{count}} mynt',
      coinCount_other: '{{count}} mynt',
      lineLabel: '{{label}}: {{value}}'
    }
  },
  prefs: {
    paidToast: {
      named: '{{name}} greiddi þér',
      anon: 'Þú fékkst greitt',
      justNow: 'Barst rétt í þessu',
      withNote: '„{{note}}“ · Barst rétt í þessu',
      inActivity: 'Það er nú í virkni þinni'
    },
    notifyPrompt: {
      title: 'Tilkynningar',
      heading: 'Fáðu tilkynningu þegar þú færð greitt',
      body: 'Næst biður síminn um leyfi fyrir tilkynningum. Það lætur BSV Wallet segja þér um leið og greiðsla berst, jafnvel þegar forritið er lokað.'
    },
    about: {
      title: 'Af hverju BSV Wallet',
      heading: 'Peningar sem fara eins og skilaboð.',
      sub: 'Hraðara og ódýrara en að greiða með kreditkorti og aðeins þú átt þá.',
      foundOdd: 'Fannstu eitthvað skrýtið?',
      versus: {
        cost: {
          value: '<1¢',
          label: 'fyrir hverja greiðslu',
          rival: 'Kreditkort:',
          rivalValue: '3% + 30¢'
        },
        speed: {
          value: 'Sekúndur',
          label: 'að ganga frá',
          rival: 'Kreditkort:',
          rivalValue: 'dagar'
        },
        details: {
          value: '0',
          label: 'persónuupplýsingar',
          rival: 'Aðrir:',
          rivalValue: 'netfang, skilríki'
        }
      },
      reasons: {
        instant: {
          title: 'Samstundis, eins og reiðufé',
          body: 'Peningar berast á sekúndum, hvenær sem er, hvar sem er.'
        },
        cheap: {
          title: 'Haltu meiru af peningunum þínum',
          body: 'Undir einu senti á greiðslu, ekki 3% + 30¢ eins og kreditkort.'
        },
        handle: {
          title: 'Engin dulritunarkunnátta nauðsynleg',
          body: 'Greiddu notandanafn eins og @jon, ekki langt vistfang.'
        },
        yours: {
          title: 'Þitt, og aðeins þitt',
          body: 'Ekkert netfang, sími eða skilríki. Aðeins þú átt lyklana.'
        },
        locked: {
          title: 'Læst á þig',
          body: 'Face ID eða lykilkóði símans ver lyklana.'
        },
        alerts: {
          title: 'Alltaf upplýst(ur)',
          body: 'Tilkynning um hverja greiðslu, um leið og hún berst.'
        }
      }
    },
    help: {
      title: 'Hjálp og aðstoð',
      description: 'Svör við því sem fólk spyr mest um.',
      quickHeading: 'FLJÓT SVÖR',
      feedbackTitle: 'Senda ábendingu',
      feedbackBody: 'Segðu teyminu hvað virkar og hvað ekki',
      foundOdd: 'Fannstu eitthvað skrýtið?',
      payments: {
        q: 'Hversu lengi taka greiðslur?',
        a: 'Greiðslur milli notenda BSV Wallet berast á sekúndum, á öllum tímum sólarhrings. Virkni sýnir raunstöðu hverrar þar til gengið er frá henni.'
      },
      fees: {
        q: 'Hver eru gjöldin?',
        a: 'BSV Wallet rukkar þig ekki fyrir að senda eða taka við. Hver greiðsla ber lítið netgjald, yfirleitt langt undir einu senti.'
      },
      safe: {
        q: 'Eru peningarnir mínir öruggir?',
        a: 'Aðeins þú átt lyklana að veskinu þínu. Þeir eru í þessum síma, á bak við Face ID eða lykilkóða, og endurheimtarorðin eða lyklahlutarnir endurheimta þá í öðrum. BSV Wallet getur hvorki séð né fært peningana þína.'
      },
      newPhone: {
        q: 'Hvernig fer ég í nýjan síma?',
        a: 'Snertu „Notaðir BSV Wallet áður? Skráðu þig inn“ í nýja símanum og sláðu svo inn endurheimtarorðin eða skannaðu tvo lyklahluta. Sync sækir greiðslur og tengiliði.'
      },
      wrongPerson: {
        q: 'Ég sendi peninga á ranga manneskju',
        a: 'Ekki er hægt að afturkalla greiðslur eftir að þær eru sendar, svo biddu viðkomandi að senda þær til baka. Greiðslu sem bíður enn eftir að vera send má hætta við í upplýsingum hennar í Virkni.'
      },
      yubikey: {
        q: 'Hvaða YubiKey virka með öryggishólfinu mínu?',
        a: 'Notaðu YubiKey sem virka með NFC, sem þú snertir við bakhlið símans. iPhone getur aðeins lesið YubiKey með NFC. Lykill sem aðeins tengist með USB-C virkar á Android en getur ekki opnað öryggishólfið á iPhone. Ef þú gætir einhvern tíma notað iPhone skaltu setja upp að minnsta kosti einn NFC-lykil.'
      }
    },
    forget: {
      title: 'Ertu viss?',
      questionAll: 'Gleyma öllum {{total}} veskjunum í þessu tæki?',
      questionOne: 'Gleyma þessu veski í þessu tæki?',
      points: {
        safe: {
          title: 'Peningarnir þínir eru öruggir.',
          body: 'Þeir eru á blokkarkeðjunni, ekki í þessum síma.'
        },
        phrase: {
          title: 'Endurheimtarorðin eru eina leiðin til baka.',
          body: 'Orðin 12 (eða tveir lyklahlutar) endurheimta það í hvaða síma sem er, með öllum veskjum sem gerð eru úr þeim.'
        },
        startOver: {
          title: 'Þú byrjar upp á nýtt.',
          body: 'Forritið fer aftur á velkomuskjáinn.'
        }
      },
      notBackedUp: 'Þetta veski er ekki afritað.',
      notBackedUpBody: 'Án endurheimtarorðanna eru peningarnir farnir.',
      backUpNow: 'Afrita núna',
      confirmAll: 'Ég hef afritað endurheimtarorðin sem þessi veski deila',
      confirmOne: 'Ég hef afritað endurheimtarorð þessa veskis',
      buttonAll: 'Gleyma öllum veskjum',
      buttonOne: 'Gleyma veski',
      toastAll: 'Öll veski gleymd í þessu tæki',
      toastAllBody: 'Endurheimtu þau hvenær sem er með endurheimtarorðunum.',
      toastOne: 'Veski gleymt í þessu tæki',
      toastOneBody: 'Endurheimtu það hvenær sem er með endurheimtarorðunum.',
      failed: 'Ekki tókst að fjarlægja veskið að fullu úr þessum síma. Reyndu aftur.'
    },
    remove: {
      titleBlocked: 'Ekki er enn hægt að gleyma {{name}}',
      titleAsk: 'Gleyma {{name}}?',
      body: '{{name}} verður fjarlægt úr þessum síma og önnur veski haldast. Það geymir ekkert og endurheimtarorðin geta endurheimt það.',
      handleNote:
        'Notandanafni þess {{handle}} verður sleppt. Enginn annar getur tekið það í 30 daga; eftir það getur hver sem er það.',
      button: 'Gleyma {{name}}',
      toast: '{{name}} gleymt í þessu tæki',
      toastBody: 'Endurheimtarorðin geta endurheimt það.',
      problem: {
        funds: 'Það geymir enn fé eða stöðugmynt. Sendu það fyrst í annað veski.',
        pending: 'Greiðsla er enn í gangi eða bíður sendingar eða inneignar. Reyndu aftur þegar henni er lokið.',
        network:
          'Það geymir líka fé eða ókláraðar greiðslur á öðru neti. Skiptu yfir á það net, tæmdu það þar og reyndu svo aftur.',
        check: 'Ekki tókst að athuga þetta veski, svo engu var eytt. Reyndu aftur.',
        offline: 'Tengstu við netið til að gleyma veski.',
        handle:
          'Ekki tókst að sleppa notandanafni þess, eða breyting á því er enn í gangi. Athugaðu tenginguna og reyndu aftur. Engu var eytt.',
        failed: 'Ekki tókst að gleyma þessu veski. Reyndu aftur.'
      }
    },
    currency: {
      titleAsking: 'Hvaða gjaldmiðil?',
      descriptionAsking:
        'Kvittanir og yfirlit umreikna bitcoin á gengi dagsins. Veldu gjaldmiðilinn sem þú heldur bókhald í. Stillingar geta breytt því síðar.',
      title: 'Birtingargjaldmiðill',
      description: 'Heildarinnistæða þín og umreikningar eru sýnd í þessum gjaldmiðli.',
      toast: 'Heildartölur nú sýndar í {{code}}',
      rowLabel: '{{name}}, {{code}}',
      thisPhone: 'Þessi sími · {{code}}'
    },
    export: {
      title: 'Flytja út fyrir bókhald',
      description: 'Greiðslur þessa veskis, sem skrá til að deila.',
      headingPeriod: 'TÍMABIL',
      headingPayments: 'GREIÐSLUR',
      headingAmounts: 'UPPHÆÐIR',
      headingFormat: 'SNIÐ',
      headingRecent: 'NÝLEGT',
      periods: {
        last30: 'Síðustu 30 dagar',
        thisYear: 'Þetta ár',
        allTime: 'Allur tími',
        custom: 'Sérsniðið bil'
      },
      types: {
        all: 'Allar greiðslur',
        received: 'Tekið við',
        sent: 'Sent'
      },
      formats: {
        csv: {
          label: 'Töflureiknir (CSV)',
          hint: 'Opnast í Excel, Numbers eða Google Sheets'
        },
        pdf: {
          label: 'Yfirlit (PDF)',
          hint: 'Til að lesa, prenta eða áframsenda'
        }
      },
      inCurrency: 'Í {{code}}',
      inMoney: 'Í peningum',
      inBsv: 'Í BSV',
      preparing: 'Undirbý…',
      counting: 'Tel…',
      nothing: 'Ekkert til að flytja út',
      exportCount_one: 'Flytja út {{count}} greiðslu',
      exportCount_other: 'Flytja út {{count}} greiðslur',
      ready: 'Útflutningur tilbúinn',
      saved_one: '{{count}} greiðsla vistuð sem {{format}}.',
      saved_other: '{{count}} greiðslur vistaðar sem {{format}}.',
      setsAgain: 'Stillir þetta aftur',
      showBitcoinOnly: 'Sýna aðeins bitcoin',
      range: '{{from}} – {{to}}',
      start: 'Byrjun',
      today: 'í dag',
      recentLine_one: '{{wallet}} · {{count}} greiðsla · {{when}}',
      recentLine_other: '{{wallet}} · {{count}} greiðslur · {{when}}',
      none: 'Engar greiðslur til að flytja út',
      failed: 'Ekki tókst að gera útflutninginn. Reyndu aftur.'
    },
    statement: {
      documentTitle: 'Yfirlit BSV Wallet',
      kind: 'Reikningsyfirlit',
      wallet: 'Veski',
      period: 'Tímabil',
      network: 'Net',
      networkMain: 'Bitcoin SV aðalnet',
      networkTest: 'Bitcoin SV prófunarnet',
      made: 'Gert {{date}}',
      received: 'Tekið við',
      sent: 'Sent',
      net: 'Nettó',
      balanceToday: 'Innistæða í dag',
      running: 'Reikningsyfirlit · {{wallet}} · {{period}}',
      thisWallet: 'Þetta veski',
      columnDate: 'Dagsetning',
      columnPayment: 'Greiðsla',
      columnCounterparty: 'Gagnaðili',
      columnStatus: 'Staða',
      fee: 'gjald {{amount}}',
      netForPeriod: 'Nettó fyrir tímabilið',
      paymentCount_one: '{{count}} greiðsla',
      paymentCount_other: '{{count}} greiðslur',
      theStart: 'upphafið',
      today: 'í dag',
      range: '{{from}} – {{to}}',
      paymentSent: 'Greiðsla send',
      paymentReceived: 'Greiðsla móttekin',
      footMade: 'Gert í þessum síma af BSV Wallet {{date}} úr eigin skrá þessa veskis.',
      footPublic:
        'Hver greiðsla hér er á opinberu blokkarkeðjunni: auðkennið undir hverri er færsla hennar, sem hver sem er getur flett upp.',
      footRateToday:
        'Tölur í {{currency}} nota gengið sem þessi sími skráði þegar greiðsla var gerð og gengi dagsins þar sem ekkert var skráð.',
      footRateEach: 'Tölur í {{currency}} eru umreiknaðar á gengi sem þessi sími skráði þegar hver greiðsla var gerð.',
      footBitcoin: 'Bitcoin-talan við hverja upphæð er nákvæmlega sú sem blokkarkeðjan skráir.',
      footPending: 'Greiðslur sem eru enn á leiðinni eru með og merktar.',
      csv: {
        date: 'Dagsetning',
        direction: 'Átt',
        description: 'Lýsing',
        counterparty: 'Gagnaðili',
        counterpartyId: 'Auðkenni gagnaðila',
        feeSatoshis: 'Gjald (satoshis)',
        status: 'Staða',
        transactionId: 'Auðkenni færslu',
        received: 'Tekið við',
        sent: 'Sent'
      }
    },
    advanced: {
      title: 'Ítarlegt',
      description: 'Net, útsending og þróunartól',
      network: 'Net',
      switching: 'Skipti…',
      arc: 'ARC-endapunktur',
      messageBox: 'Skilaboðakassaþjónn',
      off: 'Af',
      configured: 'Stillt',
      autoSpend: 'Mörk sjálfvirkrar eyðslu',
      trust: 'Traust net',
      check: 'Athuga veski',
      storage: 'Geymsla',
      checking: 'Athuga…',
      importData: 'Flytja inn gögn veskis',
      importing: 'Flyt inn…',
      fromExport: 'Úr útflutningi',
      debugging: 'Villuleit',
      debuggingValue: 'Annálar og verkefni',
      onNetwork: 'Á {{network}} núna',
      switchFailed: 'Netinu var ekki breytt. Reyndu aftur.',
      importFailed: 'Sú skrá var ekki flutt inn.',
      networkDescription: 'Mynt á prófunarneti og teratest hafa ekkert gildi: til að prófa greiðslur.',
      arcDescription: 'Hvar {{network}}-færslur eru sendar út.',
      needsToken: 'Þarf tóka',
      customUrl: 'Sérsniðið vistfang',
      apiToken: 'API-tóki',
      optional: 'Valfrjálst',
      apply: 'Virkja',
      resetDefault: 'Endurstilla á sjálfgefið',
      tokenAgain: 'Sláðu API-tókann inn aftur fyrir nýja endapunktinn',
      saveFailed: 'Þetta vistaðist ekki. Reyndu aftur.',
      resetFailed: 'Þetta endurstillist ekki. Reyndu aftur.',
      boxDescription: 'Þarf til að senda og taka við greiðslum á notandanafn.',
      serverUrl: 'Slóð þjóns',
      useDefault: 'Nota sjálfgefið',
      useNone: 'Nota engan þjón',
      spendDescription: 'Tengd vefsíða getur eytt allt að þessu í einu án þess að spyrja þig. 0 slekkur á því.',
      amount: 'Upphæð ({{unit}})',
      zeroAmount: '0 {{unit}}'
    },
    appIcons: {
      dragon: 'Dreki'
    },
    feedback: {
      topics: {
        payments: 'Greiðslur',
        speed: 'Hraði',
        design: 'Hönnun',
        missing: 'Eitthvað vantar',
        other: 'Annað'
      },
      thanks: 'Takk fyrir!',
      ratingsLater: 'Einkunnagjöf opnast þegar BSV Wallet er í versluninni.',
      enjoying: 'Líkar þér BSV Wallet?',
      askBody: 'Segðu okkur hvað þér finnst. Ábendingin þín gerir BSV Wallet betra.',
      love: 'Ég elska það',
      dislike: 'Mér líkar það ekki',
      thanksNote: 'Takk fyrir ábendinguna',
      thanksNoteBody: 'Hún fer beint til teymisins okkar.',
      saveFailed: 'Ekki tókst að vista það',
      saveFailedBody: 'Reyndu aftur eftir stutta stund.',
      titleHelp: 'Senda ábendingu',
      titlePrompt: 'Leitt að heyra það',
      bodyHelp: 'Hvað virkar og hvað ekki? Þetta fer beint til teymisins okkar.',
      bodyPrompt: 'Hvað virkar ekki hjá þér? Þetta fer beint til teymisins okkar.',
      placeholder: 'Segðu okkur meira (valfrjálst)',
      moreLabel: 'Segðu okkur meira',
      send: 'Senda ábendingu'
    },
    signin: {
      notCode: 'Þetta er ekki innskráningarkóði.',
      expired: 'Þessi kóði er útrunninn. Biddu vefsíðuna um nýjan.',
      cantUseWhy: 'Ekki er hægt að nota þennan kóða: {{reason}}',
      cantUse: 'Ekki er hægt að nota þennan kóða.'
    },
    address: {
      title: 'BSV-vistfangið þitt',
      description: 'Fyrir veski eða þjónustu sem getur ekki notað greiðsluhlekkinn þinn.',
      makeFailed: 'Ekki tókst að búa til vistfangið. Reyndu aftur.',
      testnetWarn: 'Prófunarnetsvistfang: ekki senda mynt af aðalneti hingað',
      brought: '{{amount}} fært inn í veskið þitt',
      nothingNew: 'Ekkert nýtt á þessu vistfangi enn',
      checkFailed: 'Ekki tókst að athuga vistfangið núna. Reyndu aftur eftir stutta stund.',
      copiedTest: 'Vistfang afritað. Aðeins prófunarnet, engin mynt af aðalneti',
      copied: 'Vistfang afritað',
      qrLabel: 'QR-kóði. Snertu til að afrita vistfangið þitt, {{address}}',
      copyLabel: 'Afrita vistfangið þitt, {{address}}',
      note: 'Aðeins BSV. Greiðslur berast sjálfkrafa. Þetta vistfang helst óbreytt, svo þú getur deilt því einu sinni og notað það aftur. Eldri vistföng virka áfram.',
      noteTest:
        'Prófunarnetsvistfang. Aðeins BSV. Greiðslur berast sjálfkrafa. Þetta vistfang helst óbreytt, svo þú getur deilt því einu sinni og notað það aftur. Eldri vistföng virka áfram.',
      receivedHere: '{{amount}} bárust hingað',
      checking: 'Athuga…',
      checkNow: 'Athuga með greiðslur núna'
    },
    setupClip: {
      ios: 'Upptaka af leiðinni um Stillingar, Forrit, Safari og Viðbætur, þar sem hver lína er hringuð þegar snert er á henni',
      android:
        'Upptaka af síðu í Chrome sem er greidd úr þessu veski: síðan biður, veskið sýnir hvað er beðið um, þú samþykkir og vafrinn kemur aftur'
    }
  },
  vaultPqc,
  vault: {
    title: 'Öryggishólf',
    firstWalletOnly: 'Öryggishólfið er aðeins á fyrsta veski þessa síma.',
    page: {
      setupInfo:
        'Öryggishólfið geymir sparnað á bak við YubiKey-lyklana þína. Ekkert fer út án þess að einn þeirra sé haldinn upp við símann og snert á snertu hans.',
      overviewInfo: 'Sparnaður aðskilinn frá daglegri eyðslu. Til að færa fé inn eða út þarf einn YubiKey.',
      backUpFirst: 'Afritaðu þetta veski fyrst. Endurheimtarorðin endurheimta öryggishólfið.',
      connectTitle: 'Tengdu YubiKey-lyklana þína',
      connectBody:
        'Öryggishólfið opnast með YubiKey. Þú setur upp tvo, einn til að nota og einn til vara, svo geymdu þá á öruggum stað.',
      whatsAYubiKey: 'Hvað er YubiKey?',
      aboutKeyDescription: 'Lítill vélbúnaðarlykill sem sannar að þetta sért þú.',
      seeYubikeys: 'Sjá YubiKey á yubico.com',
      setUp: 'Setja upp öryggishólf',
      restoreExisting: 'Endurheimta öryggishólf sem þú átt þegar',
      inYourVault: 'Í ÖRYGGISHÓLFINU ÞÍNU',
      inYourVaultHidden: 'Í öryggishólfinu þínu, falið',
      inYourVaultAmount: 'Í öryggishólfinu þínu, {{amount}} BSV',
      protectedBy: 'Varið af YubiKey-lyklunum þínum',
      recentMoves: 'NÝLEGAR FÆRSLUR',
      keysAndRecovery: 'Lyklar og endurheimt',
      moveIn: 'Færa fé inn',
      takeOut: 'Taka fé út',
      movedToVault: 'Fært í Öryggishólf',
      movedToSpending: 'Fært í eyðslu'
    },
    choose: {
      terms: 'Hvelfing læsir peningum með þínum eigin YubiKey-lyklum. Hver þeirra sem er opnar hana.',
      title: 'Veldu vörnina þína',
      body: 'Þú velur þetta einu sinni fyrir þessa hvelfingu.',
      how: 'Svona ver hún þig',
      limit: 'Gott að vita',
      use: 'Notkun',
      pick: 'Veldu þetta ef',
      ecdsa: {
        name: 'ECDSA með YubiKey',
        line: 'Lykillinn fer aldrei úr YubiKey-lyklinum þínum.',
        what: 'Hvað er ECDSA?',
        how: 'ECDSA er sú tegund undirskriftar sem ver flesta stafræna peninga í dag. YubiKey geymir lykilinn og lætur hann aldrei af hendi. Síminn sendir honum greiðsluna og YubiKey sendir undirskrift til baka. Spilliforrit í símanum hefur engan lykil að stela.',
        limit:
          'Nógu öflug skammtatölva, eða galli sem enginn hefur gert opinberan, gæti einhvern tíma brotið ECDSA. Ekki er vitað um neinn sem getur það í dag.',
        use: 'Þú slærð inn PIN lykilsins og snertir hann í hvert sinn sem þú tekur peninga út. Þú getur bætt við eða skipt um lykla síðar.',
        pick: 'Þér er mikilvægast að lykillinn sé ekki í símanum.'
      },
      pqc: {
        name: 'Skammtaþolin',
        line: 'Gerð til að standast skammtatölvur.',
        what: 'Hvað er skammtaþolin dulritun?',
        how: 'Þetta er dulritun sem er gerð til að standast skammtatölvur. Þessi hvelfing bætir annarri undirskrift, byggðri á tætiföllum, við þá venjulegu. Peningar hreyfast aðeins með báðum, svo það opnar ekki hvelfinguna að brjóta ECDSA eitt og sér.',
        limit:
          'Síminn gerir þessa undirskrift, ekki YubiKey. Leyndarmál eru í minni símans í augnablik, við uppsetningu og í hvert sinn sem þú tekur peninga út. Spilliforrit í símanum gæti afritað þau á því augnabliki.',
        use: 'Ein snerting lykils tekur peninga út, án PIN. Þú velur lyklana við uppsetningu og getur ekki bætt við eða skipt um lykil síðar. Uppsetningin eyðir líka því sem er í snertihólfum hvers lykils.',
        pick: 'Þú hefur meiri áhyggjur af því að ECDSA verði brotið en af spilliforritum í símanum.'
      },
      restoreTitle: 'Hvaða hvelfingu viltu fá aftur?'
    },
    aboutKey: {
      money: {
        h: 'Lykill að peningunum þínum',
        p: 'YubiKey er lítið tæki frá Yubico, á stærð við húslykil. Það tengist með USB-C eða snertist við símann (NFC). Á iPhone virkar aðeins snertingin, svo veldu lykla með NFC ef þú gætir einhvern tíma notað slíkan. Engin rafhlaða og ekkert til að hlaða.'
      },
      opens: {
        h: 'Hvernig það opnar öryggishólfið',
        p: 'Haltu því upp við bakhlið símans eða tengdu það, sláðu inn PIN-númerið og snertu gullsnertuna þegar það blikkar. Snertingin er samþykkið: án lykilsins í hendi helst öryggishólfið lokað.'
      },
      safer: {
        h: 'Af hverju það er öruggara',
        p: 'Leyndarmálið inni í því er ekki hægt að afrita, veiða eða lesa með forriti. Jafnvel sá sem á símann þinn og lykilkóða getur ekki opnað öryggishólfið án lykilsins.'
      },
      which: {
        h: 'Hvern á að fá',
        p: 'Veldu YubiKey 5 með NFC. Lykill sem aðeins tengist með USB-C virkar ekki á iPhone. Þú setur upp tvo, svo þú lokast aldrei úti ef annar týnist: geymdu varalykilinn á öruggum stað.'
      }
    },
    eligibility: {
      noMnemonic:
        'Öryggishólf þarf veski sem gert er úr endurheimtarorðum. Þetta veski var endurheimt úr lykli, svo það getur ekki átt slíkt.',
      unknown: 'Ekki tókst að athuga þetta veski. Reyndu aftur.'
    },
    scan: {
      button: 'Skanna blokkarkeðjuna að innborgunum',
      scanning: 'Leitað á blokkarkeðjunni…',
      again: 'Skanna aftur',
      noneTitle: 'Ekkert öryggishólf fannst',
      noneBody: 'Blokkarkeðjan sýnir engar innborganir í öryggishólf fyrir þetta veski.',
      apartTitle_one: '{{count}} öryggishólf fannst en var ekki endurheimt',
      apartTitle_other: '{{count}} öryggishólf fundust en voru ekki endurheimt',
      apartBody: 'Þau eru aðskilin hér að neðan. Ekkert var endurheimt úr þeim.',
      unreachableTitle_one: '{{count}} innborgun fannst sem lyklarnir þínir geta ekki opnað',
      unreachableTitle_other: '{{count}} innborganir fundust sem lyklarnir þínir geta ekki opnað',
      unreachableBody: 'Þær tilheyra eldri uppsetningu. Ekkert var endurheimt úr þeim.',
      pendingTitle_one: '{{count}} innborgun bíður staðfestingar',
      pendingTitle_other: '{{count}} innborganir bíða staðfestingar',
      pendingBody: 'Skannaðu aftur eftir nokkrar mínútur, þegar hún hefur verið staðfest.',
      foundTitle_one: 'Fann {{count}} innborgun',
      foundTitle_other: 'Fann {{count}} innborganir',
      foundBody: 'Þær eru komnar aftur í öryggishólfið. Athugaðu lyklana áður en þú færir fé inn.',
      incompleteTitle_one: 'Ekki tókst að athuga {{count}} stað á blokkarkeðjunni',
      incompleteTitle_other: 'Ekki tókst að athuga {{count}} staði á blokkarkeðjunni',
      incompleteBody: 'Sumar innborganir birtast kannski ekki enn. Engu var breytt. Skannaðu aftur eftir augnablik.',
      groupsConflict: 'Öryggishólf sem passa við þetta veski',
      groupsApart: 'Aðskilið. Þetta var ekki endurheimt.',
      conflictTitle: 'Fleiri en eitt öryggishólf passa við þetta veski',
      conflictBody:
        'Ekkert var endurheimt. Endurheimtu með einum lyklanna þinna, svo öryggishólfið sem sá lykill opnar sé það sem þú færð til baka.',
      needsKeyTitle: 'Öryggishólf fannst',
      needsKeyBody: 'Snertu einn af lyklum þess til að endurheimta það.',
      groupsNeedKey: 'Fannst á blokkarkeðjunni. Ekkert var endurheimt enn.',
      unreachable_one:
        '{{count}} innborgun fannst sem enginn lyklanna þinna getur opnað. Hún tilheyrir eldri uppsetningu.',
      unreachable_other:
        '{{count}} innborganir fundust sem enginn lyklanna þinna getur opnað. Þær tilheyra eldri uppsetningu.',
      ignoredSmall_one: '{{count}} mjög lítilli greiðslu á öryggishólfsvistfangið þitt var sleppt.',
      ignoredSmall_other: '{{count}} mjög litlum greiðslum á öryggishólfsvistfangið þitt var sleppt.',
      twoSentences: '{{first}}. {{second}}',
      threeSentences: '{{first}}. {{second}} {{third}}',
      date: '{{day}}. {{month}} {{year}}',
      months: {
        jan: 'jan.',
        feb: 'feb.',
        mar: 'mar.',
        apr: 'apr.',
        may: 'maí',
        jun: 'jún.',
        jul: 'júl.',
        aug: 'ágú.',
        sep: 'sep.',
        oct: 'okt.',
        nov: 'nóv.',
        dec: 'des.'
      },
      groupDeposits_one: '{{count}} innborgun, gerð {{created}}',
      groupDeposits_other: '{{count}} innborganir, gerðar {{created}}',
      groupKeys: 'Lyklar: {{names}}'
    },
    progress: {
      checked_one: 'Athugaði {{count}} stað · {{percent}}%',
      checked_other: 'Athugaði {{count}} staði · {{percent}}%'
    },
    setupScan: {
      checking: 'Athuga blokkarkeðjuna að öryggishólfinu þínu…',
      slow: 'Skönnun getur tekið nokkrar mínútur. Hafðu forritið opið á meðan.',
      checkingSlow:
        'Athuga blokkarkeðjuna að öryggishólfinu þínu… Skönnun getur tekið nokkrar mínútur. Hafðu forritið opið á meðan.',
      scanningSlow: 'Skanna blokkarkeðjuna… Skönnun getur tekið nokkrar mínútur. Hafðu forritið opið á meðan.',
      lastScan: 'Síðasta skönnun: {{when}}',
      restore: 'Endurheimta öryggishólfið þitt',
      setUpAnyway: 'Setja samt upp nýtt öryggishólf',
      anywayTitle: 'Setja upp án fullrar athugunar?',
      anywayBody:
        'Okkur tókst ekki að athuga alla blokkarkeðjuna. Ef þú átt þegar öryggishólf skaltu endurheimta það fyrst. Annað öryggishólf færir ekki féð í því fyrsta.',
      anywayGo: 'Setja samt upp',
      anywayBack: 'Skanna aftur',
      notScannedTitle: 'Setja upp án skönnunar?',
      notScannedBody:
        'Blokkarkeðjan var ekki athuguð að eldra öryggishólfi. Ef þú átt þegar öryggishólf skaltu endurheimta það fyrst. Annað öryggishólf færir ekki féð í því fyrsta.',
      notScannedBack: 'Skanna fyrst',
      oldScanTitle: 'Setja upp án nýrrar skönnunar?',
      oldScanBody:
        'Blokkarkeðjan var síðast athuguð {{when}}. Ef þú bjóst til öryggishólf eftir það skaltu endurheimta það fyrst. Annað öryggishólf færir ekki féð í því fyrsta.'
    },
    restore: {
      title: 'Endurheimta öryggishólfið þitt',
      intro: 'Endurheimtarorðin finna öryggishólfið á blokkarkeðjunni. Einn YubiKey-lyklanna þinna endurheimtir það.',
      withKey: 'Endurheimta með lykli',
      withKeyBody:
        'Haltu einum lyklanna upp við símann. Öryggishólfið sem sá lykill opnar er það sem þú færð til baka.',
      withKeyTxids: 'Endurheimta úr þessum auðkennum',
      withKeyTxidsBody: 'Haltu einum lyklanna upp við símann. Hann endurheimtir innborganir í þeim færslum.',
      pinLabel: 'PIN lykils',
      useThisOne: 'Nota þetta',
      restored_one: 'Endurheimti {{count}} innborgun',
      restored_other: 'Endurheimti {{count}} innborganir',
      keyChecked: 'Lykill athugaður. Öryggishólfið þitt er tilbúið.',
      forgetTitle: 'Gleyma þessari uppsetningu í þessum síma',
      forgetBody:
        'Þetta fjarlægir öryggishólfið aðeins úr þessum síma. Féð þitt helst á blokkarkeðjunni og ný skönnun finnur það.',
      forgetConfirm: 'Gleyma',
      forgetDone: 'Uppsetning gleymd í þessum síma',
      phaseScanning: 'Leitað á blokkarkeðjunni…',
      phaseConnecting: 'Haltu lyklinum upp við símann.',
      phaseCheckingPin: 'Les lykil…',
      phaseTouch: 'Snertu gullsnertuna á lyklinum þegar hann blikkar.'
    },
    txid: {
      title: 'Endurheimta úr auðkenni færslu',
      body: 'Ef skönnunin getur ekki lesið vistfang skaltu fletta því upp í blokkarkönnuði. Límdu inn auðkenni hverrar færslu sem greiddi á það.',
      label: 'Auðkenni færslna',
      placeholder: 'Eitt auðkenni í línu',
      explorer: 'Fletta upp þessu vistfangi',
      button: 'Endurheimta úr þessum auðkennum',
      none: 'Límdu inn að minnsta kosti eitt færsluauðkenni.',
      invalid_one: '{{count}} af þessum er ekki færsluauðkenni. Auðkenni er 64 stafir og tölur.',
      invalid_other: '{{count}} af þessum eru ekki færsluauðkenni. Auðkenni er 64 stafir og tölur.',
      tooMany: 'Notaðu mest {{max}} auðkenni í einu.'
    },
    key: {
      checked: 'Athugaður',
      notChecked: 'Ekki athugaður í þessum síma',
      checkKey: 'Athuga lykil',
      checkOneFirst: 'Athugaðu einn lyklanna fyrst. Aðeins athugaður lykill getur skrifað undir.',
      uncheckedNotice:
        'Þessir lyklar hafa ekki verið athugaðir í þessum síma: {{names}}. Athugaðu hvern áður en þú færir fé inn, eða fjarlægðu hann.',
      discardBody: 'Lykillinn helst á YubiKey. Þú getur bætt honum við aftur.',
      fullBody:
        'Öryggishólfið læsist á mest fimm lykla. Fjarlægðu lykil sem þú notar ekki lengur. Nýi lykillinn er virkjaður samtímis.',
      stagedStatus: 'Ekki virkur enn',
      activateRelock: 'Virkja (þarf endurlæsingu)',
      activateEmpty: 'Staðfestu með einum lyklanna þinna',
      discardStaged: 'Fjarlægja þennan lykil',
      activatedToast: 'Nýi lykillinn er virkur.',
      activateBody: 'Nýi lykillinn getur aðeins opnað þetta öryggishólf eftir þetta skref.',
      activateWait: 'Athuga hvað öryggishólfið geymir…',
      dropTitle: 'Sleppa óathuguðum lyklum?',
      dropBody:
        'Þessir lyklar hafa ekki verið athugaðir í þessum síma: {{names}}. Féð sem eftir er í öryggishólfinu opnast ekki lengur með þeim.',
      dropCheckFirst: 'Athuga lykla fyrst',
      blockedBody: 'Ný læsing þarf tvo athugaða lykla. Taktu allt út eða bættu við nýjum lykli.',
      depositBody: 'Athugaðu þessa lykla áður en þú færir fé inn: {{names}}.',
      continueWithout: 'Halda áfram án þeirra',
      checkAnother: 'Athuga annan lykil',
      addKey: 'Bæta við lykli',
      withdrawAll: 'Taka allt út',
      removeBalanceUnknown: 'Innistæða öryggishólfsins er ekki þekkt enn. Reyndu aftur eftir stutta stund.',
      removeNeedsChecked:
        'Ef þessi lykill er fjarlægður verða færri en tveir lyklar athugaðir í þessum síma. Athugaðu annan lykil fyrst og fjarlægðu svo þennan.'
    },
    reset: {
      affirm: 'Ef þú endurstillir þennan lykil glatast allt fé í öryggishólfi sem notar hann fyrir fullt og allt.',
      checking: 'Leitað á blokkarkeðjunni að öryggishólfi sem þessi lykill opnar…',
      fundsTitle: 'Þessi lykill opnar öryggishólf',
      fundsBody_one:
        'Hægt er að opna {{count}} innborgun ({{amount}}) með þessum lykli. Endurheimtu öryggishólfið í stað þess að endurstilla lykilinn.',
      fundsBody_other:
        'Hægt er að opna {{count}} innborganir ({{amount}}) með þessum lykli. Endurheimtu öryggishólfið í stað þess að endurstilla lykilinn.',
      restore: 'Endurheimta þetta öryggishólf',
      unknownTitle: 'Ekki tókst að athuga blokkarkeðjuna',
      unknownBody:
        'Lyklinum var ekki breytt. Reyndu aftur. Ef þú endurstillir hann án þess að athuga glatast öll öryggishólf sem hann opnar fyrir fullt og allt.',
      resetAnyway: 'Endurstilla samt'
    },
    keys: {
      info: '*YubiKey-lyklarnir* sem opna öryggishólfið þitt. Hafðu að minnsta kosti *tvo*, svo þú lokist aldrei úti ef einn týnist. Endurheimtarorðin koma öryggishólfinu í nýjan síma, en aðeins þessir lyklar opna það.',
      addKey: 'Bæta við lykli',
      tapToForget: 'Snertu til að gleyma þeim',
      tapToRelock: 'Snertu til að læsa aftur',
      rowAdded: '{{status}} · bætt við {{date}}',
      rowTap: '{{status}} · snertu fyrir valkosti',
      exportData: 'Flytja út gögn veskis',
      disableTitle: 'Slökkva á öryggishólfi',
      disableSub: 'Þegar það er tómt. Gleymir þessum lyklum í þessum síma.',
      renameTitle: 'Endurnefna lykil',
      keyName: 'Nafn lykils',
      proveTitle: 'Sanna þennan lykil',
      recovery: 'Endurheimt',
      relockTitle: 'Læstu öryggishólfinu aftur',
      activateTitle: 'Virkja nýja lykilinn',
      activateNow: 'Virkja núna',
      relockNow: 'Læsa aftur núna'
    },
    move: {
      title: 'Færa fé',
      intoVault: 'Í öryggishólf',
      outOfVault: 'Úr öryggishólfi',
      spending: 'EYÐSLA',
      vault: 'ÖRYGGISHÓLF',
      amountLabel: 'Upphæð í BSV',
      spendingBalance: 'Eyðsla: {{amount}}',
      vaultBalance: 'Í öryggishólfinu: {{amount}}',
      all: 'Allt',
      limits: 'Að minnsta kosti {{min}} BSV. Netgjaldið er um {{fee}} BSV.',
      keyToTap: 'LYKILLINN SEM ÞÚ SNERTIR',
      keyBeingRemoved: 'Verið er að fjarlægja lykil. Ljúktu því fyrst í Lyklar og endurheimt.',
      mainnetOnly: 'Fé fer aðeins í öryggishólfið á aðalneti.',
      waiting: 'Bíð eftir lyklinum þínum…',
      moveIn: 'Færa {{amount}} BSV í öryggishólf',
      enterAmount: 'Sláðu inn upphæð',
      takeAllOut: 'Taka allt út',
      takeOut: 'Taka {{amount}} BSV út',
      movedIn: 'Færði {{amount}} BSV í öryggishólfið þitt',
      movedOut: 'Færði {{amount}} BSV í eyðslu'
    },
    browser: {
      title: 'Nota þetta veski í {{browser}}',
      blurbIos: 'Tveir rofar, einu sinni. Eftir það getur hvaða síða í Safari sem er beðið þetta veski um að greiða.',
      blurbAndroid: 'Ekkert þarf að setja upp. Síða í Chrome getur beðið þetta veski um að greiða og þú svarar hér.',
      safariStep1:
        'Fylgdu myndskeiðinu að <ui>Stillingar › Forrit › Safari › Viðbætur</ui> og kveiktu á <ui>BSV Wallet</ui>.',
      safariStep2:
        'Opnaðu það og stilltu <ui>Leyfa aðgang</ui> á <ui>Leyfa alltaf</ui>. Þar til þú gerir það felur Safari veskið fyrir öllum síðum.',
      chromeFlow:
        'Á vefsíðu sem tekur við BSV skaltu velja að greiða með þessu veski. Chrome afhendir það, þú samþykkir beiðnina hér og ferð beint til baka.',
      chromeNotify:
        'Í fyrsta sinn spyr Android hvort veskið megi senda þér tilkynningar. Þannig lætur það þig vita að síða bíður meðan þú ert í Chrome. Hafnirðu bíður beiðnin einfaldlega þar til þú opnar veskið næst.',
      chromeVersion:
        'Þarf Chrome 142 eða nýrra. Android getur ekki staðfest á hvaða vefsíðu þú ert í raun, svo hver beiðni birtist sem óstaðfest, eins og í myndskeiðinu. Lestu hana áður en þú samþykkir.',
      assure: 'Síða getur aðeins beðið. Þú samþykkir hér.'
    },
    requests: {
      callsThemselves: 'Kallar sig „{{name}}“',
      notInContacts: '{{name}} · ekki í tengiliðunum þínum',
      failed: 'Þetta fór ekki í gegn. Reyndu aftur eftir stutta stund.',
      youRequested: 'Þú baðst {{who}} um greiðslu',
      requestsYou: '{{who}} biður um greiðslu',
      rowLabel: '{{title}}, {{amount}}, {{subtitle}}',
      rowStatus: {
        pending: 'Bíður',
        paid: 'Greitt',
        declined: 'Hafnað',
        cancelled: 'Hætt við'
      },
      header: 'Beiðni',
      pill: {
        pending: 'Bíður greiðslu',
        paid: 'Greitt',
        declined: 'Hafnað',
        cancelled: 'Hætt við'
      },
      state: {
        pendingOut: 'Bíður eftir að þau greiði',
        pendingIn: 'Bíður eftir að þú greiðir',
        paidOut: 'Greitt',
        paidIn: 'Þú greiddir þetta',
        declinedOut: 'Þau höfnuðu því',
        declinedIn: 'Þú hafnaðir því',
        cancelledOut: 'Þú hættir við það',
        cancelledIn: 'Þau hættu við það'
      },
      amountStatus: '{{amount}}, {{status}}',
      claimedPaid: 'Þau segjast hafa greitt: ekki komið enn',
      factStatus: 'Staða',
      factAsked: 'Beðið',
      factPaid: 'Greitt',
      factClosed: 'Lokað',
      factNote: 'Athugasemd',
      pay: 'Greiða {{amount}}',
      decline: 'Hafna',
      remind: 'Minna {{name}} á',
      cancelRequest: 'Hætta við beiðni',
      declinedToast: '{{name}} sér að þú hafnaðir',
      remindedToast: '{{name}} fékk áminningu',
      cancelledToast: 'Hætt við beiðni',
      sentPayLink: '{{who}} sendi greiðsluhlekkinn sinn',
      tapToPay: 'Snertu til að greiða',
      requestsAmount: '{{who}} biður um {{amount}}',
      tapToPayOrDecline: 'Snertu til að greiða eða hafna'
    },
    share: {
      titleRequest: 'Senda beiðni',
      titleLink: 'Senda hlekkinn þinn',
      description: 'Þau fá hana í BSV Wallet.',
      onePaymentOf: 'Ein greiðsla upp á',
      anyAmount: 'Greiddu mér hvaða upphæð sem er',
      searchPlaceholder: 'Nafn eða @notandanafn',
      searchLabel: 'Leita í tengiliðum',
      noMatch: 'Enginn passar við „{{query}}“.',
      noContacts: 'Engir tengiliðir enn. Bættu einhverjum við með @notandanafni í Tengiliðir.',
      them: 'þau',
      pickPeople: 'Veldu fólk',
      sendToOne: 'Senda til {{name}}',
      sendToMany: 'Senda til {{count}} aðila',
      sentRequest: 'Beiðni send til {{who}}',
      sentLink: 'Hlekkur sendur til {{who}}',
      andOthers_one: '{{first}} og {{count}} annar',
      andOthers_other: '{{first}} og {{count}} aðrir',
      missed: '{{missed}} fóru ekki í gegn. Reyndu aftur.',
      findInActivity: 'Þú finnur hana í virkni þinni þar til hún er greidd.'
    }
  },
  home: {
    cards: {
      tour: {
        title: 'Taka skoðunarferð',
        body: 'Stutt yfirlit yfir það sem allt á þessum skjá gerir. Tekur tuttugu sekúndur.',
        cta: 'Sýndu mér'
      },
      seed: {
        title: 'Vistaðu endurheimtarorðin',
        body: 'Ef þú týnir símanum er afrit eina leiðin til að fá peningana þína aftur. Það tekur eina mínútu.',
        cta: 'Afrita núna'
      },
      sync: {
        title: 'Haltu ferlinum, hvar sem er',
        body: 'BSV Wallet Sync geymir dulkóðað afrit af öllum veskjum og greiðslum. Slökkt er á Sync, svo nýjar greiðslur eru ekki vistaðar. Kveiktu aftur á því til að halda ferlinum öruggum.',
        cta: 'Kveikja á Sync'
      },
      browser: {
        title: 'Nota þetta veski í {{browser}}',
        bodyIos:
          'Kveiktu á Safari-viðbótinni og síða getur beðið þetta veski um að greiða. Það spyr þig samt fyrst, í hvert sinn.',
        bodyAndroid:
          'Síða í Chrome getur beðið þetta veski um að greiða. Ekkert þarf að kveikja á og það spyr þig samt fyrst, í hvert sinn.',
        ctaIos: 'Sýna mér hvernig',
        ctaAndroid: 'Hvernig það virkar'
      }
    },
    smallCards: {
      spoken: '{{title}}. {{body}}. {{action}}',
      hide: 'Fela {{title}}',
      tour: {
        title: 'Taka skoðunarferð',
        body: 'Hvað allt hér gerir',
        action: 'Byrja'
      },
      seed: {
        title: 'Vistaðu endurheimtarorðin',
        body: 'Eina leiðin þín inn aftur',
        action: 'Afrita'
      },
      sync: {
        title: 'Kveikja á Sync',
        body: 'Ferillinn þinn í hvaða síma sem er',
        action: 'Kveikja'
      },
      browser: {
        title: 'Nota í {{browser}}',
        bodyIos: 'Kveiktu á viðbótinni',
        bodyAndroid: 'Greiddu á vefnum',
        actionIos: 'Setja upp',
        actionAndroid: 'Sjá hvernig'
      }
    },
    stack: {
      showCard: 'Sýna spjald {{n}} af {{total}}',
      previous: 'Fyrra spjald',
      next: 'Næsta spjald',
      position: 'Spjald {{n}} af {{total}}'
    },
    backupNudge: {
      title: 'Afritaðu lyklana þína',
      body: 'Nú er fé í veskinu þínu. Skrifaðu niður endurheimtarorðin svo þú getir sótt það ef þú týnir þessum síma.',
      cta: 'Afrita núna'
    },
    checklist: {
      title: 'Komdu þér af stað',
      progress: '{{done}} af {{total}}',
      hide: 'Fela gátlistann',
      again: 'Aftur'
    },
    keyLost: {
      title: 'Síminn fjarlægði lykil veskisins',
      body: 'Face ID eða fingrafarið þitt breyttist, svo þessi sími henti lyklinum sem ver veskið. Peningarnir þínir eru öruggir. Til að opna veskið aftur skaltu endurheimta það með endurheimtarorðunum eða tveimur lyklahlutum. Sparnaður í öryggishólfi þarf líka einn YubiKey.',
      button: 'Endurheimta veskið mitt',
      confirmTitle: 'Endurheimta þetta veski?',
      confirmBody:
        'Þetta hreinsar veskið úr þessum síma. Næst þarftu endurheimtarorðin eða tvo lyklahluta. Án þeirra er ekki hægt að endurheimta veskið.',
      confirmGo: 'Hreinsa og endurheimta',
      failed: 'Ekki tókst að hreinsa veskið úr þessum síma. Reyndu aftur.'
    },
    coinRow: {
      loading: 'Hleð',
      loadingLabel: '{{name}}, hleð',
      hiddenLabel: '{{name}}, innistæða falin',
      label: '{{name}}, {{own}}',
      labelWorth: '{{name}}, {{own}}, {{worth}}'
    },
    balance: {
      label: 'HEILDARINNISTÆÐA',
      spokenHidden: 'Heildarinnistæða, falin',
      spoken: 'Heildarinnistæða, {{amount}}',
      hint: 'Sýnir hana í {{unit}}',
      show: 'Sýna innistæður',
      hide: 'Fela innistæður',
      usDollars: 'Bandaríkjadalir'
    },
    topBar: {
      wallets: 'Veskin þín',
      scan: 'Skanna til að skrá inn',
      searchLabel: 'Leita í tengiliðum, færslum og fleiru',
      search: 'Leita að hverju sem er',
      help: 'Hjálp og aðstoð'
    },
    wallets: {
      subscriptionNotMade: 'Ekki tókst að búa til nýja veskið, svo áskriftin var ekki staðfest. Reyndu aftur.',
      numbered: 'Veski {{n}}',
      switched: 'Skipt yfir í {{name}}',
      open: '{{name}}, opið',
      tapToOpen: 'Snertu til að opna',
      edit: 'Breyta {{name}}',
      import: 'Flytja inn veski',
      create: 'Búa til nýtt veski',
      ready: 'Nýja veskið þitt er tilbúið. Verið er að taka @{{handle}}.',
      notMade: 'Ekki tókst að búa til nýja veskið. Reyndu aftur.'
    },
    handles: {
      notGranted: '@{{handle}} fékkst ekki, svo áskriftin var ekki staðfest. {{why}}',
      notGrantedRetry: '@{{handle}} fékkst ekki, svo áskriftin var ekki staðfest. Reyndu aftur.',
      lapseCard: {
        noHandle: {
          title: 'Áskriftin þín borgar fyrir ekkert notandanafn',
          bodyOld:
            '@{{old}} var sleppt og {{store}} hefur síðan tekið greiðslu fyrir það. Þú getur tekið það aftur meðan því er enn haldið.',
          bodyNone:
            '{{store}}-áskriftin þín er greidd en þetta veski á ekkert notandanafn á móti. Opnaðu hana í {{store}} til að ljúka henni eða breyta.',
          claimAgain: 'Taka @{{old}} aftur',
          manage: 'Stjórna áskrift'
        },
        problem: {
          title: '@{{handle}} þarf greiðslu',
          bodyDateFallback:
            'Uppfærðu greiðsluupplýsingar í {{store}} fyrir {{date}} til að halda því. Eftir það er því sleppt og þetta veski verður @{{fallback}}.',
          bodyDate:
            'Uppfærðu greiðsluupplýsingar í {{store}} fyrir {{date}} til að halda því. Eftir það er því sleppt og þetta veski fær ókeypis notandanafn.',
          bodyFallback:
            'Uppfærðu greiðsluupplýsingar í {{store}} til að halda því. Eftir það er því sleppt og þetta veski verður @{{fallback}}.',
          body: 'Uppfærðu greiðsluupplýsingar í {{store}} til að halda því. Eftir það er því sleppt og þetta veski fær ókeypis notandanafn.',
          action: 'Uppfæra greiðslu'
        },
        ending: {
          titleDate: '@{{handle}} rennur út {{date}}',
          titleSoon: '@{{handle}} rennur bráðum út',
          bodyFallback:
            'Það er þitt þangað til. Endurnýjaðu í {{store}} til að halda því; eftir það verður þetta veski @{{fallback}}.',
          body: 'Það er þitt þangað til. Endurnýjaðu í {{store}} til að halda því; eftir það fær þetta veski ókeypis notandanafn.',
          action: 'Endurnýja áskrift'
        }
      },
      released: {
        title: '@{{handle}} var sleppt',
        bodyNowUntil:
          'Áskriftinni lauk. Þetta veski er nú @{{now}}. Til {{until}} getur aðeins þú keypt @{{handle}} aftur.',
        bodyNow: 'Áskriftinni lauk. Þetta veski er nú @{{now}}. Aðeins þú getur keypt @{{handle}} aftur í bili.',
        bodyUntil: 'Áskriftinni lauk. Til {{until}} getur aðeins þú keypt @{{handle}} aftur.',
        body: 'Áskriftinni lauk. Aðeins þú getur keypt @{{handle}} aftur í bili.',
        buyBack: 'Kaupa @{{handle}} aftur',
        gotIt: 'Skil'
      },
      lapse: {
        soon: 'bráðum',
        renew: '{{handle}} er þitt til {{date}}. Endurnýjaðu í {{store}} til að halda því.',
        payment: '{{handle}} þarf greiðslu. Uppfærðu greiðsluupplýsingar í {{store}} fyrir {{date}} til að halda því.',
        reminder: '{{handle}} er sleppt {{date}}.',
        releasedFallback:
          '{{handle}} var sleppt. Þetta veski er nú @{{fallback}}. Þú getur keypt {{handle}} aftur til {{date}}.',
        released: '{{handle}} var sleppt. Þú getur keypt {{handle}} aftur til {{date}}.'
      },
      pill: {
        free: 'Ókeypis',
        paidRenews: 'Greitt, endurnýjast {{date}}',
        paid: 'Greitt',
        endsOn: 'Rennur út {{date}}',
        ending: 'Rennur út',
        problem: 'Greiðsluvandi'
      },
      deal: {
        monthsFree: '{{months}} mánuðir ókeypis',
        save: 'Sparaðu {{percent}}%'
      },
      rules: {
        typeHandle: 'Sláðu inn notandanafn',
        atMost: 'Í mesta lagi {{max}} stafir',
        characters: 'Aðeins bókstafir, tölur, . _ og -',
        edges: 'Byrja og enda á bókstaf eða tölu',
        needsLetter: 'Þarf að minnsta kosti einn bókstaf',
        notAllowed: 'Þetta notandanafn er ekki leyft',
        reserved: 'Þetta notandanafn er frátekið',
        looksFree: 'Þetta lítur út eins og ókeypis notandanafn. Fáðu nýtt eða veldu annað nafn.'
      },
      field: {
        label: 'NOTANDANAFN',
        input: 'Notandanafn',
        taken: 'Þegar tekið',
        tooSimilar: 'Of líkt notandanafni sem einhver á',
        cooldown: 'Var sleppt nýlega; reyndu síðar',
        notAvailable: 'Ekki í boði',
        suggest: 'Prófaðu @{{suggestion}}',
        current: 'Þetta er notandanafnið þitt núna',
        checking: 'Athuga…',
        freeOrOwn: 'Ókeypis notandanafn · eða sláðu inn þitt eigið',
        freeOrOwnNoRerolls: 'Ókeypis notandanafn · eða sláðu inn þitt eigið · engin fleiri teningaköst',
        noRerolls: 'Engin fleiri teningaköst',
        tapDice: 'Snertu teninginn fyrir annað',
        paid: '<b>Greitt notandanafn</b> · mánaðarlega eða árlega í gegnum {{store}}, 2 mánuðir ókeypis árlega',
        rerollFree: 'Nýtt ókeypis notandanafn ({{left}} eftir)',
        reroll: 'Nýtt notandanafn ({{left}} eftir)'
      },
      sheet: {
        changeTo: 'Breyta í @{{handle}}?',
        change: 'Breyta notandanafni',
        get: 'Fá notandanafn',
        nowChange: 'Þú ert nú @{{was}}. Fólk greiðir þér með notandanafninu þínu.',
        nowPaid: 'Það sem fólk greiðir þér með. Ókeypis eða þitt eigið.',
        now: 'Það sem fólk greiðir þér með.',
        letGo:
          '<b>@{{was}}</b> hættir að vera þitt og greiðslur á það berast þér ekki. Í {{days}} daga getur enginn annar tekið það, svo þú getur skipt til baka; eftir það getur hver sem er það.',
        renewing:
          '{{store}}-áskrift þess endurnýjast áfram þar til þú segir henni upp í <link>Stjórna áskriftum</link>.',
        continueSubscribe: 'Halda áfram í áskrift',
        changeButton: 'Breyta í @{{handle}}',
        getButton: 'Fá @{{handle}}',
        claiming: 'Tek…',
        changeInstead: 'Breyta frekar í @{{handle}}',
        getInstead: 'Fá frekar @{{handle}}',
        nowYours: 'Þú ert nú @{{name}}',
        yours: '@{{name}} er þitt',
        beingClaimed: 'Verið er að taka @{{name}}',
        letGoToast: 'Notandanafni þessa veskis var sleppt. Veldu nýtt.'
      },
      claimAgain: {
        checking: 'Athuga {{store}} að áskriftinni þinni',
        yoursAgain: '@{{handle}} er þitt aftur',
        storeUnreachable: 'Ekki náðist í {{store}}. Reyndu aftur.',
        notClaimed: 'Ekki tókst að taka @{{handle}}'
      },
      claim: {
        keptNamed: '@{{lost}} fór til annars á undan, svo þú ert enn @{{current}}.',
        keptUnnamed: 'Nýja notandanafnið fór til annars á undan, svo þú ert enn @{{current}}.',
        pending: 'Skráin svaraði ekki enn. Reynt er aftur þegar þú opnar forritið.',
        notRestored:
          '@{{lost}} var ekki endurheimt. Því var sleppt vegna breytingarinnar og skráin vildi ekki taka við því aftur, svo þetta veski á ekkert notandanafn núna. Ekkert sem þú greiddir fyrir tapast: reyndu aftur.',
        unavailable: 'Notandanöfn eru ekki enn í boði í þessari útgáfu.',
        clockAhead: 'Klukka símans er á undan. Athugaðu dagsetningu og tíma og reyndu aftur.',
        sameHandle: 'Þetta er nú þegar notandanafnið þitt.',
        invalidHandle: 'Þetta notandanafn er ekki leyft.',
        failed: 'Ekki tókst að taka notandanafnið. Athugaðu tenginguna og reyndu aftur.',
        idle: 'Engu var sent. Reyndu aftur.'
      },
      refused: {
        taken: 'Einhver annar á þetta notandanafn.',
        tooSimilar: 'Það er of líkt notandanafni sem einhver á þegar.',
        cooldown: 'Því notandanafni var sleppt nýlega og er haldið í {{days}} daga.',
        reserved: 'Þetta notandanafn er frátekið.',
        keyHasHandle: 'Þetta veski á þegar notandanafn.',
        purchaseRequired: 'Þetta notandanafn þarf áskrift.',
        purchaseInactive: 'Sú áskrift er ekki virk: henni er lokið, hún er í bið eða er enn verið að staðfesta hana.',
        purchaseInvalid: 'Verslunin gat ekki staðfest þá áskrift.',
        tierMismatch: 'Sú áskrift er fyrir notandanafn af annarri lengd.',
        purchaseUsed: 'Sú áskrift borgar nú þegar fyrir annað notandanafn.',
        fallbackUnavailable: 'Ekki tókst að taka frá ókeypis notandanafn til vara. Reyndu aftur.',
        storeUnavailable: 'Ekki náðist í verslunina til að staðfesta áskriftina. Reyndu aftur eftir stutta stund.',
        said: 'Skráin sagði nei: {{description}}',
        other: 'Skráin hafnaði þessu notandanafni.'
      }
    },
    ui: {
      offline: {
        title: 'Engin tenging',
        note: 'Greiðslur sem þú gerir núna eru sendar þegar þú ert aftur á netinu'
      },
      undo: 'Afturkalla',
      about: 'Um {{about}}',
      calendar: {
        from: 'Frá',
        to: 'Til',
        pickDay: 'Veldu dag',
        thenLast: 'Svo síðustu',
        previousMonth: 'Fyrri mánuður',
        nextMonth: 'Næsti mánuður',
        weekdays: {
          mon: 'M',
          tue: 'Þ',
          wed: 'M',
          thu: 'F',
          fri: 'F',
          sat: 'L',
          sun: 'S'
        }
      }
    }
  },
  activity: {
    getPaid: 'Fá greitt',
    contactsList: {
      title: 'Tengiliðir',
      info: 'Fólkið þitt á einum stað. Snertu einhvern til að greiða honum eða sjá sameiginlegan feril. *Stjörnumerktu* uppáhöldin til að hafa þau nálægt.',
      add: 'Bæta við tengilið',
      select: 'Velja tengiliði',
      searchPlaceholder: 'Leita í tengiliðum eða @notandanöfnum',
      search: 'Leita í tengiliðum',
      tabFavourites: 'Uppáhalds',
      tabAll: 'Allir tengiliðir',
      deleted: '{{name}} eytt',
      deletedMany: '{{count}} tengiliðum eytt',
      starredBatch_one: '{{count}} tengilið bætt í uppáhalds',
      starredBatch_other: '{{count}} tengiliðum bætt í uppáhalds',
      unstarredBatch_one: '{{count}} tengiliður fjarlægður úr uppáhaldi',
      unstarredBatch_other: '{{count}} tengiliðir fjarlægðir úr uppáhaldi',
      tapToSelect: 'Snertu tengiliði til að velja þá',
      selected: '{{count}} valdir',
      selectNone: 'Velja engan',
      selectAll: 'Velja alla',
      unstar: 'Fjarlægja stjörnu',
      favourite: 'Uppáhald',
      deleteCount: 'Eyða {{count}}?',
      identityKey: 'Auðkennislykill · {{key}}',
      addedToFavourites: '{{name}} bætt í uppáhalds',
      removedFromFavourites: '{{name}} fjarlægt úr uppáhaldi',
      keep: 'Halda tengilið',
      pay: 'Greiða {{name}}',
      rename: 'Endurnefna {{name}}',
      addToFavourites: 'Bæta {{name}} í uppáhalds',
      removeFromFavourites: 'Fjarlægja {{name}} úr uppáhaldi',
      deleteNamed: 'Eyða {{name}}',
      renamed: 'Tengiliður endurnefndur',
      renamedNow: 'Nú sýnt sem {{name}}.',
      nameReset: 'Nafn endurstillt á {{name}}',
      renameTitle: 'Endurnefna tengilið',
      renameHint: 'Aðeins þú sérð þetta nafn.',
      nameLabel: 'Nafn',
      reset: 'Endurstilla á {{name}}'
    },
    contactPage: {
      title: 'Tengiliður',
      newKey: '{{handle}} er með nýjan lykil',
      newKeyBodyOwner:
        '{{name}} heitir nú {{owner}}. Staðfestu breytinguna við {{first}} áður en þú greiðir. Senda spyr hvað á að gera.',
      newKeyBody: 'Staðfestu breytinguna við {{first}} áður en þú greiðir. Senda spyr hvað á að gera.',
      send: 'Senda',
      request: 'Biðja um',
      youSent: 'Þú sendir',
      youReceived: 'Þú fékkst',
      shareRequest: 'Greiddu mér {{amount}} BSV með BSV Wallet: {{link}}',
      requestFailed: 'Ekki tókst að senda beiðnina. Reyndu aftur eftir stutta stund.',
      sentTitle: 'Beiðni send',
      sentBody: '{{name}} fékk tilkynningu rétt í þessu. Þú finnur beiðnina í virkni þinni þar til hún er greidd.',
      requestFrom: 'Beiðni frá {{name}}',
      getsItInWallet: '{{name}} fær hana í BSV Wallet.',
      getsALink: 'Þau fá hlekk sem greiðir þér þessa upphæð.',
      amountLabel: 'Upphæð beiðni í BSV',
      notePlaceholder: 'Til hvers er það? (valfrjálst)',
      noteLabel: 'Athugasemd',
      sending: 'Sendi…',
      requestAmount: 'Biðja um {{amount}} BSV',
      enterAmount: 'Sláðu inn upphæð'
    },
    addPage: {
      title: 'Bæta við tengilið',
      submit: 'Bæta við tengilið',
      addHandle: 'Bæta við {{handle}}',
      noHandle: 'Enginn á þetta notandanafn.',
      noHandles: 'Notandanöfn eru ekki enn í boði í þessari útgáfu.',
      directoryDown: 'Ekki náðist í notandanafnaskrána. Athugaðu tenginguna.',
      keyNotAccepted: 'Ekki tókst að samþykkja nýja lykilinn. Reyndu aftur eftir stutta stund.',
      added: '{{name}} bætt við tengiliði',
      addFailed: 'Ekki tókst að bæta þeim við. Reyndu aftur eftir stutta stund.',
      namePlaceholder: 'Nafn',
      labelPlaceholder: 'Merki (valfrjálst)',
      newKeyNotice: 'Þetta notandanafn er með nýjan lykil. Staðfestu hann við manneskjuna áður en þú bætir henni við.',
      adding: 'Bæti við…',
      addWithNewKey: 'Bæta við með nýja lyklinum',
      handlePlaceholder: '@notandanafn',
      searchLabel: 'Leita að notandanöfnum',
      inContacts: '{{handle}} · í tengiliðunum þínum'
    },
    contactsEmpty: {
      addFailed: 'Ekki tókst að bæta þessum tengilið við',
      starFailed: 'Ekki tókst að stjörnumerkja þennan tengilið',
      noMatch: 'Enginn tengiliður passar við „{{query}}“',
      noFavourites: 'Engin uppáhöld enn. Stjörnumerktu tengilið til að festa hann hér.',
      noneWithLast:
        'Engir tengiliðir enn. Bættu við þeim sem greiddi þér síðast eða finndu einhvern með @notandanafni.',
      none: 'Engir tengiliðir enn. Bættu einhverjum við með @notandanafni.',
      star: 'Stjörnumerkja {{name}}',
      starRecent: 'Stjörnumerkja {{name}}, sem greiddi þér nýlega',
      seeAll: 'Sjá alla tengiliði',
      addLast: 'Bæta við {{name}}, sem sendi síðustu greiðsluna til þín',
      addAContact: 'Bæta við tengilið'
    },
    keyChanged: {
      title: '{{name}} er með nýjan lykil',
      goesBy: '{{name}} heitir nú {{owner}}',
      bodySaved:
        '{{handle}} tilheyrir nú öðrum lykli en þeim sem þú vistaðir. Það getur verið nýtt veski eða einhver annar sem tók notandanafnið. Staðfestu breytinguna við {{name}} áður en þú greiðir.',
      bodySeen:
        '{{handle}} tilheyrir nú öðrum lykli en þeim sem þessi sími sá síðast. Það getur verið nýtt veski eða einhver annar sem tók notandanafnið. Staðfestu breytinguna við {{name}} áður en þú greiðir.',
      cancel: 'Hætta við greiðslu',
      payOwner: 'Greiða {{name}} á {{owner}}',
      useAndUpdate: 'Nota nýja lykilinn og uppfæra tengilið',
      use: 'Nota nýja lykilinn'
    },
    coin: {
      switchLabel: '{{name}}. Skipta um gjaldmiðil',
      balanceHidden: '{{name}}, innistæða falin',
      balance: '{{name}}, {{amount}}',
      dockedSwitch: '{{name}}, {{amount}}. Skipta um gjaldmiðil',
      switchTitle: 'Skipta um gjaldmiðil',
      about: 'Um {{ticker}}',
      issuedBy: 'Gefið út af',
      ticker: 'Tákn',
      idCopied: 'Auðkenni eignar afritað',
      copyId: 'Afrita auðkenni eignar',
      assetId: 'Auðkenni eignar',
      seeOnChain: 'Sjá á WhatsOnChain',
      pausedBy:
        '{{ticker}} er gefið út af {{issuer}} sem getur sett það í bið. BSV hjá þér verður aldrei fyrir áhrifum.',
      pausedByIssuer:
        '{{ticker}} er gefið út af útgefanda sínum sem getur sett það í bið. BSV hjá þér verður aldrei fyrir áhrifum.',
      emptyTitle: 'Engin {{ticker}}-virkni enn',
      emptyBody: 'Fáðu greitt í {{coin}}. Hver hreyfing birtist hér.'
    },
    list: {
      title: 'Virkni',
      info: 'Hver greiðsla inn og út á einni snyrtilegri tímalínu. *Leitaðu* að hverju sem þú manst hálfpartinn: nafni, athugasemd, jafnvel „kaffi“. Snertu hvaða greiðslu sem er til að sjá alla söguna.',
      menu: 'Stillingar virkni',
      searchPlaceholder: 'Leita í greiðslum, fólki, stillingum',
      search: 'Leita í greiðslum',
      filters: 'Síur',
      filtersOn: 'Síur, {{count}} á',
      all: 'Allt',
      received: 'Tekið við',
      sent: 'Sent',
      pending: 'Í bið',
      requested: 'Beðið um',
      openRequests: 'Opnar beiðnir',
      noMatch: 'Engar greiðslur passa við „{{query}}“.',
      theseFilters: 'þessar síur',
      errorTitle: 'Ekki tókst að lesa virknina þína',
      errorBody: 'Athugaðu tenginguna og reyndu aftur eftir stutta stund.',
      noneTitle: 'Engin virkni enn',
      noneBody: 'Greiðslur birtast hér, nýjustu efst.',
      searchTitle: 'Engar niðurstöður fyrir „{{query}}“',
      searchBody: 'Prófaðu nafn, athugasemd, upphæð eða hluta af vistfangi.',
      filterTitle: 'Ekkert undir {{filter}} enn',
      filterBody: 'Prófaðu aðra síu eða sjáðu allt.',
      clearSearch: 'Hreinsa leit',
      showAll: 'Sýna allt',
      loading: 'Hleð virkni'
    },
    payment: {
      gone: 'Þessi greiðsla er ekki lengur í virkni þinni.',
      more: 'Meira',
      menuTitle: 'Greiðsla',
      txid: 'Auðkenni færslu',
      txidCopied: 'Auðkenni færslu afritað',
      copyTxid: 'Afrita auðkenni færslu',
      viewExplorer: 'Skoða á WhatsOnChain',
      viewExplorerLabel: 'Skoða þessa færslu á WhatsOnChain',
      share: 'Deila þessari greiðslu',
      makingPicture: 'Bý til myndina…',
      downloadReceipt: 'Sækja kvittun (PDF)',
      receiptFailed: 'Ekki tókst að gera kvittunina. Reyndu aftur.',
      checkStatus: 'Athuga stöðu greiðslu',
      checking: 'Athuga…',
      confirmed: 'Staðfest á netinu.',
      networkPending: 'Netið hefur hana, ekki staðfest enn.',
      networkMissing: 'Netið hefur ekki þessa greiðslu. Sendu hana aftur til þeirra eða hættu við hana.',
      checkFailed: 'Ekki tókst að athuga stöðuna. Reyndu aftur þegar þú ert á netinu.',
      showCodeAgain: 'Sýna greiðslukóðann aftur',
      codeTitle: 'Sýna greiðslukóðann',
      codeHint: 'Þau skanna hann á beiðninni sem þau sýndu þér, ef hún er enn opin í síma þeirra.',
      codeClosed:
        'Ef þau hafa lokað þeirri beiðni er ekki lengur hægt að lesa kóðann. Sendu hana frekar aftur til þeirra: hún fer í veski þeirra um netið.',
      sendAgain: 'Senda aftur til þeirra',
      sending: 'Sendi…',
      sentAgain: 'Sent aftur til þeirra',
      sentAgainNote: 'Ef þau höfðu hana þegar breytist ekkert.',
      sendAgainFailed: 'Ekki tókst að senda aftur. Reyndu aftur eftir stutta stund.',
      removeFromContacts: 'Fjarlægja úr tengiliðum',
      removedFromContacts: '{{name}} fjarlægt úr tengiliðum',
      addToContacts: 'Bæta við tengiliði',
      labelHint: 'Bættu við merki ef þú vilt svo þú þekkir þau næst.',
      labelPlaceholder: 'Merki (valfrjálst)',
      identifier: 'Auðkenni · {{key}}',
      cancelPayment: 'Hætta við greiðslu',
      cancelling: 'Hætti við…',
      keepIt: 'Halda henni',
      working: 'Vinn…',
      retrySending: 'Reyna að senda aftur',
      cancelUncheckedTitle: 'Hætta við án athugunar?',
      cancelUncheckedBody:
        'Þú ert án nettengingar, svo ekki er hægt að athuga hvort hinn aðilinn hafi þegar sent þessa greiðslu. Hafi hann gert það stöðvar það ekki að hætta við.',
      cancelled: 'Hætt við greiðslu. Peningarnir eru aftur í veskinu þínu.',
      alreadySent: 'Hún var þegar send, svo ekki er hægt að hætta við hana.',
      notFound: 'Ekki fannst greiðslan til að hætta við.',
      keptOffline: 'Haldið. Reyndu aftur þegar þú ert á netinu.',
      cancelFailed: 'Ekki tókst að hætta við greiðsluna. Reyndu aftur eftir stutta stund.',
      cancelThisTitle: 'Hætta við þessa greiðslu?',
      cancelThisBody: 'Veskið athugar netið fyrst. Ef greiðslan fór þegar í gegn er ekki hægt að hætta við hana.',
      category: 'Flokkur',
      received: 'Greiðsla móttekin',
      sent: 'Greiðsla send',
      receivedSeeAll: 'Greiðsla móttekin. Sjá allar',
      sentSeeAll: 'Greiðsla send. Sjá allar',
      from: 'Frá',
      to: 'Til',
      fromIdentifier: 'Frá auðkenni',
      toIdentifier: 'Til auðkennis',
      fromAddress: 'Frá vistfangi',
      toAddress: 'Til vistfangs',
      senderSays: 'Sendandi segir',
      paidWith: 'Greitt með',
      note: 'Athugasemd',
      openTheirPage: '{{name}}, opna síðu þeirra',
      addHandleToContacts: 'Bæta {{handle}} við tengiliði',
      bitcoinOnly: 'Sýna aðeins bitcoin',
      identifierCopied: 'Auðkenni afritað',
      addressCopied: 'Vistfang afritað',
      addIdentifier: 'Bæta þessu auðkenni við tengiliði',
      addAddress: 'Bæta þessu vistfangi við tengiliði',
      copyIdentifier: 'Afrita auðkenni',
      copyAddress: 'Afrita vistfang'
    },
    filters: {
      noMatch: 'Engar greiðslur passa',
      show_one: 'Sýna {{count}} greiðslu',
      show_other: 'Sýna {{count}} greiðslur',
      reset: 'Endurstilla síur',
      when: 'Hvenær',
      timeRange: 'Tímabil',
      rangeAll: 'Allur tími',
      rangeToday: 'Í dag',
      range7d: 'Síðustu 7 dagar',
      range30d: 'Síðustu 30 dagar',
      rangeYear: 'Þetta ár',
      rangeCustom: 'Sérsniðið bil',
      currency: 'Gjaldmiðill',
      showHeading: 'Sýna',
      stateCompleted: 'Lokið',
      stateCompletedHint: 'Greiðslur sem er gengið frá',
      statePending: 'Í bið',
      statePendingHint: 'Ekki gengið frá enn',
      stateUnpaid: 'Ógreiddar beiðnir',
      stateUnpaidHint: 'Fé sem þú baðst um og hefur ekki borist',
      statePaid: 'Greiddar beiðnir',
      statePaidHint: 'Beiðnir sem voru greiddar',
      people: 'Fólk',
      yourWallets: 'Veskin þín',
      payments: 'Greiðslur',
      thisWallet: 'þetta veski'
    },
    menu: {
      export: 'Flytja út fyrir bókhald',
      help: 'Hjálp og aðstoð'
    },
    card: {
      from: 'frá',
      to: 'til',
      note: '„{{note}}“',
      failed: 'Ekki tókst að búa til myndina. Reyndu aftur.'
    },
    receipt: {
      title: 'Kvittun',
      pageTitle: 'Kvittun {{number}}',
      address: 'Vistfang',
      identityKey: 'Auðkennislykill',
      fromKey: 'Frá auðkennislykli',
      toKey: 'Til auðkennislykils',
      rateToday: '1 BSV = {{rate}} á gengi dagsins',
      rateOn: '1 BSV = {{rate}} {{date}}',
      date: 'Dagsetning',
      reference: 'Tilvísun',
      network: 'Net',
      networkFee: 'Netgjald',
      status: 'Staða',
      receivedFrom: 'Móttekið frá',
      paidFrom: 'Greitt frá',
      receivedInto: 'Móttekið í',
      paidTo: 'Greitt til',
      verifyTitle: 'Staðfestu þessa greiðslu á blokkarkeðjunni',
      verifyBody: 'Hver sem er getur athugað hana í opinberu skránni. Enginn reikningur nauðsynlegur.',
      madeOn: 'Gert í þessum síma af BSV Wallet {{date}}, úr eigin skrá þessa veskis um greiðsluna.',
      balanceFee:
        'Upphæðin er breytingin á innistæðu þessa veskis; netgjaldið við hlið hennar er það sem netið tók fyrir að bera greiðsluna.',
      balance: 'Upphæðin er breytingin á innistæðu þessa veskis.',
      rateMoneyLeads:
        'Talan í peningum er umreikningur á genginu sem nefnt er hér að ofan; bitcoin-upphæðin við hlið hennar er nákvæmlega sú sem blokkarkeðjan skráir.',
      rateCoinLeads: 'Bitcoin-tölur eru nákvæmar; talan í peningum er umreikningur á genginu sem nefnt er hér að ofan.',
      proof:
        'Engin undirskrift er nauðsynleg: færslan sem nefnd er hér að ofan er sönnunin og hver sem er getur athugað hana.'
    },
    days: {
      today: 'Í dag',
      yesterday: 'Í gær',
      earlier: 'Fyrr',
      when: '{{date}} kl. {{time}}'
    },
    items: {
      saysFrom: 'Segist vera frá {{address}}'
    }
  },
  pay: {
    amount: {
      switchTo: 'Skipta upphæðinni yfir í {{unit}}',
      currency: 'Gjaldmiðill: {{unit}}'
    },
    send: {
      title: 'Greiða',
      about: 'Veldu einhvern, sláðu inn upphæð og af stað. Féð berst á *sekúndum* og gjaldið er *minna en eitt sent*.',
      scanHint: 'Opnar myndavélina til að skanna kóða þeirra',
      searchPlaceholder: 'Nafn, @notandanafn eða vistfang',
      whoToPay: 'Hver á að fá greiðslu',
      pasteLabel: 'Límdu það sem þú afritaðir',
      paste: 'Líma',
      payThisAddress: 'Greiða þetta vistfang',
      contacts: 'TENGILIÐIR',
      yourPeople: 'FÓLKIÐ ÞITT',
      onWallet: 'Á BSV WALLET',
      onNetwork: 'Á NETINU',
      checking: 'Athuga þetta vistfang…',
      noOne: 'Enginn með þessu nafni eða notandanafni.',
      hint: 'Sláðu inn @notandanafn einhvers, eða límdu greiðsluhlekk eða vistfang.',
      identityKey: 'Auðkennislykill · {{key}}',
      addressDetail: 'Vistfang · {{address}}',
      badgeKey: '{{badge}} · {{key}}',
      otherNetwork: '{{theirs}}-vistfang. Þetta veski er á {{ours}}.',
      badAddress: 'Þetta vistfang er ekki gilt. Athugaðu það og reyndu aftur.',
      badLink: 'Þetta er ekki hlekkur sem BSV Wallet getur greitt.',
      keyUnverified: 'Ekki tókst að athuga vistaðan lykil þessarar manneskju. Reyndu aftur.',
      notSaved: 'Ekki tókst að vista þetta. Reyndu aftur.',
      payName: 'Greiða {{name}}',
      amountIn: 'Upphæð í {{unit}}',
      payAmount: 'Greiða {{amount}}',
      available: 'Tiltækt: {{available}}',
      sendAllLabel: 'Tiltækt: {{available}}. Senda allt',
      chooseCurrency: 'Veldu gjaldmiðil',
      wrongCoin: 'Ekki myntin sem þau báðu um',
      tokenNotHeld: 'Þessi beiðni er um tákn sem þetta veski á ekki. Þú getur samt greitt þeim í BSV.',
      from: 'Frá: <b>{{name}}</b>',
      fromLabel: 'Frá {{name}}. Skipta um veski',
      enterAmount: 'Sláðu inn upphæð',
      notEnough: 'Ekki næg innistæða',
      review: 'Yfirfara greiðslu',
      payFrom: 'Greiða úr',
      payFromLead: 'Veskið sem þessi greiðsla fer úr.',
      payingFrom: 'Greiði úr {{name}}',
      confirmTitle: 'Senda greiðslu',
      send: 'Senda greiðslu',
      you: 'Þú',
      everything: 'Allt',
      aboutLessFee: 'Um {{amount}}, að frádregnu netgjaldi',
      paidFrom: 'Greitt af innistæðu þinni í {{ticker}}',
      descriptionPlaceholder: 'Lýsing:',
      description: 'Lýsing',
      fee: 'Veskisgjald',
      feeValue: '< 1 sent',
      total: 'Samtals',
      wholeBalance: 'Öll innistæðan þín',
      arrives: 'Berst',
      arrivesLive: 'Beint, ef þau eru á Taka við',
      arrivesSeconds: 'Á sekúndum',
      arrivesAccepted: 'Um leið og veski þeirra tekur við',
      arrivesNetwork: 'Þegar netið hefur hana',
      deliveredTo: 'Afhent til',
      differentNetwork: 'Annað net',
      mayBeSent: 'Gæti hafa verið send',
      notSent: 'Ekki send',
      notSentYet: 'Ekki send enn',
      payment: 'Greiðsla',
      sentTo: 'Sent til {{name}}',
      sentToLine: 'Sent til {{name}}.',
      payAgain: 'Greiða aftur',
      downloadReceipt: 'Sækja kvittun',
      receiptFailed: 'Ekki tókst að gera kvittunina. Reyndu aftur.',
      pendingRow:
        'Greiðsla á þetta vistfang kann þegar að vera á leiðinni. Opnaðu hana í Virkni til að reyna aftur eða hætta við. Ekki greiða aftur.',
      noTokensToAddress: 'Ekki er hægt að senda tákn á þetta vistfang. Sendu BSV í staðinn.',
      earlierPaymentsCheck: 'Ekki tókst að athuga fyrri greiðslur þínar. Engu var sent. Reyndu aftur.',
      sentToWallet: 'Sent í veski þeirra. Það er þeirra á sekúndum.',
      sentWaitsNamed: 'Sent. {{name}} fær það þegar viðkomandi opnar veskið næst.',
      sentWaits: 'Sent. Þau fá það þegar þau opna veskið næst.'
    },
    paymail: {
      unreachableAddress: 'Ekki náðist í þetta vistfang. Athugaðu tenginguna.',
      unsecured: 'Þetta vistfang er ekki á öruggu léni, svo veskið getur ekki greitt það.',
      noCapabilities: 'Þetta vistfang getur ekki tekið við frá þessu veski.',
      notSentFallback: 'Ekki sent. Reyndu aftur.',
      maybeSentGeneric:
        'Þessi greiðsla kann að hafa verið send. Opnaðu hana í Virkni til að athuga. Ekki greiða aftur.',
      maybeSentUnclear:
        'Veski þeirra svaraði ekki skýrt, svo hún kann að hafa verið send. Veskið heldur áfram að reyna. Opnaðu hana í Virkni til að reyna aftur eða hætta við. Ekki greiða aftur.',
      notSent: {
        sendAllUnsupported: 'Veldu upphæð. Þetta vistfang tekur ekki við „senda allt“.',
        invalidPaymail: 'Þetta vistfang er ekki gilt. Athugaðu það og reyndu aftur.',
        unreachable: 'Ekki náðist í veski þeirra. Engu var sent.',
        refused: 'Veski þeirra hafnaði greiðslunni. Engu var sent.',
        invalidDestination: 'Veski þeirra gaf rangar greiðsluupplýsingar. Engu var sent.',
        mintFailed: 'Ekki tókst að gera greiðsluna. Engu var sent.',
        invalidAmount: 'Sláðu inn gilda upphæð.',
        recipientRefused: 'Veski þeirra hafnaði greiðslunni. Peningarnir þínir eru ólæstir.'
      },
      maybeSent: {
        alreadyDelivered:
          'Veski þeirra hefur þegar þessa greiðslu, svo ekki er hægt að hætta við hana. Veskið er að ljúka henni.',
        abortFailed:
          'Veski þeirra hafnaði greiðslunni en peningarnir þínir eru ekki ólæstir enn. Veskið heldur áfram að reyna. Opnaðu hana í Virkni til að reyna aftur eða hætta við.'
      },
      sentNote: 'Sent í veski þeirra. Þau hafa hana núna.',
      broadcastPendingNote: 'Veski þeirra hefur hana. Veskið er enn að láta netið vita.'
    },
    paymailRow: {
      cancelled: 'Hætt við greiðslu. Peningarnir eru aftur í veskinu þínu.',
      alreadySent: 'Hún var þegar send, svo ekki er hægt að hætta við hana.',
      statusUnavailable: 'Ekki náðist í netið, svo greiðslan var geymd. Reyndu aftur eftir stutta stund.',
      abortFailed: 'Ekki tókst að hætta við enn, svo greiðslan var geymd. Veskið heldur áfram að reyna.',
      cancelGeneric: 'Ekki tókst að hætta við greiðsluna. Reyndu aftur eftir stutta stund.',
      retried: 'Reynt aftur. Staðan uppfærist eftir augnablik.',
      refused:
        'Veski þeirra hafnaði þessari greiðslu, svo ekki gagnast að reyna aftur. Hættu við hana til að fá peningana til baka.',
      rowGone: 'Þessi greiðsla hefur þegar breyst. Athugaðu stöðu hennar í Virkni.',
      retryGeneric: 'Ekki tókst að reyna greiðsluna aftur. Reyndu aftur eftir stutta stund.'
    },
    scan: {
      title: 'Skanna og greiða',
      hint: 'Beindu að kóðanum á skjá þeirra eða afgreiðsluborðinu',
      cantPay: 'Þetta er ekki kóði sem BSV Wallet getur greitt.',
      badRequest: 'Ógild eða útrunnin greiðslubeiðni söluaðila.'
    },
    explainer: {
      titlePay: 'Greiddu með því að halda símanum nálægt',
      titleReceive: 'Fáðu greitt með því að halda símanum nálægt',
      lead: 'Síminn biður næst um tvenns konar aðgang. Hér er til hvers hvor er.',
      bluetooth: {
        name: 'Bluetooth-tenging',
        why: 'Ber greiðsluna í símann við hliðina á þér.'
      },
      wifi: {
        name: 'Wi-Fi-tenging',
        why: 'Ber hana yfir staðarnetið, ekki internetið.'
      },
      notePay: 'Aðeins notað meðan Skanna og greiða er opið. Ekkert er greitt án þess að þú staðfestir það.',
      noteReceive: 'Aðeins notað meðan Í nágrenni er opið og aðeins til að ná í símann fyrir framan þig.'
    },
    nearby: {
      title: 'Greiða í nágrenni',
      amountIn: 'Upphæð í {{unit}}',
      sendAllLabel: 'Tiltækt: {{available}}. Senda allt',
      paidFromAll: 'Greitt af BSV-innistæðu þinni · <u>{{available}} tiltækt</u>',
      paidFrom: 'Greitt af innistæðu þinni í {{ticker}} · {{available}} tiltækt',
      descriptionPlaceholder: 'Lýsing:',
      description: 'Lýsing',
      fee: 'Veskisgjald',
      feeValue: '< 1 sent',
      total: 'Samtals',
      arrives: 'Berst',
      arrivesValue: 'Á sekúndum, úr síma í síma',
      send: 'Senda greiðslu',
      sending: 'Sendi',
      sendingToPhone: 'Sendi í síma þeirra…',
      showCode: 'Sýna þennan kóða',
      letThemScan: 'Láttu {{name}} skanna hann til að taka við <b>{{amount}}</b>',
      holdSteady: 'Haltu honum stöðugum: kóðinn spilast í gegnum nokkra ramma.',
      theyScanned: 'Búið, þau hafa skannað það',
      payment: 'Greiðsla',
      toName: 'til {{name}}',
      toThem: 'til þeirra',
      figureTo: '{{figure}} til {{name}}',
      trySaving: 'Reyna að vista aftur',
      showCodeInstead: 'Sýna frekar kóða',
      checkWallet: 'Athugaðu veskið þitt',
      received: 'Greiðsla móttekin',
      fromName: 'frá {{name}}',
      notCredited: 'Ekki í veskinu þínu enn. Skoðaðu Virkni áður en þú afhendir nokkuð.',
      creditedOffline: 'Í veskinu þínu. Tekið við án nettengingar, svo það fer á netið þegar þú ert tengd(ur).',
      credited: 'Í veskinu þínu.',
      crediting: 'Bæti því við veskið þitt…'
    },
    flipCard: {
      hint: 'Snúa spjaldinu við'
    },
    receive: {
      title: 'Taka við',
      nearby: 'Í nágrenni',
      nearbyHint: 'Úr síma í síma, ekkert net nauðsynlegt',
      remoteTitle: 'Biðja með kóða eða hlekk',
      remote: 'Deila greiðslukóða eða hlekk',
      remoteHint: 'Hver sem er getur greitt hann, hvenær sem er',
      remoteOffline: 'Þarf nettengingu',
      about:
        'Settu upphæð ef þú vilt, veldu svo leið: *í nágrenni* fyrir einhvern við hlið þér, *hlekk* fyrir hvern sem er hvar sem er, eða venjulegt *BSV-vistfang* fyrir annað veski.',
      more: 'Meira',
      amountOptional: 'Umbeðin upphæð í {{unit}} (valfrjálst)',
      amountIn: 'Umbeðin upphæð í {{unit}}',
      chooseCurrency: 'Veldu gjaldmiðil',
      notePlaceholder: 'Bættu við athugasemd (valfrjálst)',
      note: 'Athugasemd (valfrjálst)',
      atZero: 'Við 0 velja þau upphæðina',
      cantReceive: 'Ekki er enn hægt að taka við {{ticker}} hér. {{why}}',
      details: 'UPPLÝSINGARNAR ÞÍNAR',
      detailName: 'Nafn',
      detailHandle: 'Notandanafn',
      notClaimed: 'Ekki tekið enn',
      detailCurrency: 'Gjaldmiðill',
      copyHandle: 'Afrita notandanafnið þitt, {{handle}}',
      doneAmount: 'Lokið við að breyta upphæð',
      changeAmount: '{{summary}}. Breyta upphæð',
      tellAmount: 'Segðu þeim upphæðina: {{amount}}. Vistfang getur ekki borið hana.',
      requesting: 'Bið um {{amount}}',
      anyAmount: 'Hvaða upphæð sem er',
      handleCopied: '{{handle}} afritað',
      payLinkCopied: 'Greiðsluhlekkur afritaður',
      linkCopied: 'Hlekkur afritaður',
      qrCopyHandle: 'QR-kóði. Snertu til að afrita {{handle}}',
      qrCopyLink: 'QR-kóði. Snertu til að afrita greiðsluhlekkinn þinn',
      linkOne: 'Hlekkur fyrir eina greiðslu',
      linkAny: 'Hlekkur til að greiða þér hvaða upphæð sem er',
      copyLink: 'Afrita greiðsluhlekkinn þinn',
      copyLinkHint: 'Haltu inni til að deila honum',
      sendRequest: 'Senda þessa beiðni til fólks',
      sendLink: 'Senda hlekkinn þinn til fólks',
      send: 'Senda',
      shareOther: 'Deila hlekknum á annan hátt',
      foot: 'Greiðslur berast á sekúndum og kosta sendanda minna en eitt sent.',
      menuTitle: 'Fá greitt',
      sticker: 'Prenta límmiða „Tekið við hér“',
      stickerHint: 'Fyrir afgreiðsluborð verslunar, á merkiprentara'
    },
    avatar: {
      notImage: 'Þessi skrá er ekki mynd',
      upload: 'Hlaða upp mynd',
      choose: 'Veldu {{name}}',
      background: 'BAKGRUNNUR'
    },
    newWallet: {
      title: 'Nýtt veski',
      image: 'MYND',
      creating: 'Bý til…',
      create: 'Búa til veski',
      continueToSubscribe: 'Halda áfram í áskrift'
    },
    checkout: {
      title: 'Fá @{{handle}}',
      length_one: '{{count}} stafur · þitt svo lengi sem þú heldur því',
      length_other: '{{count}} stafir · þitt svo lengi sem þú heldur því',
      handleTerms: 'Skilmálar notandanafns',
      shortVersion: 'Stutta útgáfan.',
      terms: {
        store: 'Greitt í gegnum {{store}}, mánaðarlega eða árlega. Ár kostar um tíu mánuði.',
        renews:
          'Endurnýjast sjálfkrafa þar til þú segir upp, í síðasta lagi 24 klukkustundum áður en tímabilinu lýkur, í stillingum {{account}}. Notandanafnið er þitt þar til greidda tímabilinu lýkur.',
        lapse:
          'Ef greiðsla mistekst eða þú segir upp hefurðu 14 daga til að endurnýja. Eftir það er @{{handle}} sleppt og þetta veski verður @{{fallback}}.',
        buyBack: 'Í 14 daga í viðbót getur aðeins þú keypt @{{handle}} aftur. Eftir það getur hver sem er það.',
        released: 'Greiðslur á notandanafn sem er sleppt berast þér ekki lengur.',
        move: 'Færðu notandanafn milli veskja þinna, eða slepptu því, í Stillingar → Notandanöfn.',
        withdrawn:
          'Notandanöfn sem villa á sér heimildir eða brjóta lög má afturkalla. Endurgreiðslur eru á valdi {{store}}.'
      },
      owned:
        '{{account}} þinn greiðir þegar fyrir <b>@{{handle}}</b>, svo ekkert meira er rukkað. Notaðu þá áskrift fyrir þetta veski.',
      useMine: 'Nota @{{handle}}-áskriftina mína',
      useFree: 'Nota @{{fallback}} ókeypis',
      allInUse:
        '{{account}} þinn greiðir þegar fyrir eins mörg notandanöfn og hann getur í einu, svo ekkert var rukkað. Segðu upp einni í Stjórna áskriftum þegar henni er lokið, eða byrjaðu með ókeypis notandanafninu þínu, <b>@{{fallback}}</b>, og fáðu @{{handle}} síðar.',
      notSelling:
        '{{store}} selur ekki notandanöfn hér enn, svo ekkert var rukkað. Þú getur byrjað með ókeypis notandanafninu þínu, <b>@{{fallback}}</b>, og fengið @{{handle}} síðar.',
      createAs: 'Búa til veski sem @{{fallback}}',
      billing: 'Innheimta',
      monthly: 'Mánaðarlega',
      yearly: 'Árlega',
      priceMonth: '{{price}} á mánuði',
      priceYear: '{{price}} á ári',
      perMonthBilledYearly: '{{price}} á mánuði, innheimt árlega',
      perMo: 'mán.',
      perYr: 'ár',
      maybeOwned:
        '{{account}} þinn er með eldri notandanafnsáskrift. Ef hún er fyrir @{{handle}} skaltu snerta Endurheimta kaup í stað þess að gerast áskrifandi aftur.',
      waiting: 'Bíð eftir {{store}}…',
      settingUp: 'Set upp @{{handle}}…',
      checking: 'Athuga {{store}}…',
      granting: 'Set upp @{{handle}} núna. Hafðu þetta opið, það tekur nokkrar sekúndur.',
      grantingBought: 'Áskrift móttekin. Set upp @{{handle}} núna. Hafðu þetta opið, það tekur nokkrar sekúndur.',
      subscribe: 'Gerast áskrifandi',
      subscribeMonth: 'Gerast áskrifandi á {{price}} á mánuði',
      subscribeYear: 'Gerast áskrifandi á {{price}} á ári',
      renews:
        'Endurnýjast sjálfkrafa þar til þú segir upp. Segðu upp í síðasta lagi 24 klukkustundum áður en hún endurnýjast, í <a>Stjórna áskriftum</a>.',
      renewsMonth:
        'Endurnýjast sjálfkrafa: {{price}} í hverjum mánuði, skuldfært á {{account}} þinn, þar til þú segir upp. Segðu upp í síðasta lagi 24 klukkustundum áður en hún endurnýjast, í <a>Stjórna áskriftum</a>.',
      renewsYear:
        'Endurnýjast sjálfkrafa: {{price}} á hverju ári, skuldfært á {{account}} þinn, þar til þú segir upp. Segðu upp í síðasta lagi 24 klukkustundum áður en hún endurnýjast, í <a>Stjórna áskriftum</a>.',
      termsOfUse: 'Notkunarskilmálar',
      privacyPolicy: 'Persónuverndarstefna',
      restore: 'Endurheimta kaup',
      purchaseFailed: 'Kaupin fóru ekki í gegn. Þú hefur ekki verið rukkuð(ur).',
      setupFailed: 'Ekki tókst að setja upp notandanafnið. Þú hefur ekki verið rukkuð(ur) aftur.',
      storeUnreachable: 'Ekki náðist í {{store}}. Reyndu aftur.',
      noSubscription: 'Engin áskrift fyrir @{{handle}} í {{store}}'
    },
    firstWallet: {
      isYours: '@{{handle}} er þitt',
      notClaimed: 'Ekki tókst að taka @{{handle}}: {{reason}}',
      stillConfirming: 'enn verið að staðfesta',
      noHandlesYet: 'notandanöfn eru ekki enn í boði í þessari útgáfu'
    },
    assets: {
      pegMarket: 'Verðið hreyfist með markaðnum',
      pegDollar: '1 {{ticker}} = 1,00 $',
      pegIssuedBy: 'Gefið út af {{issuer}}',
      pegIssuedByAnon: 'Gefið út af útgefanda sínum'
    },
    backup: {
      showPhrase: 'Sýna endurheimtarorðin þín',
      printSlices: 'Prenta lyklahlutana þína',
      deleteCopy: 'Eyða samstilltu afriti þínu'
    }
  }
} as const
