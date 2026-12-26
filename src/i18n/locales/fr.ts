// fr: the app's own words. Same keys as src/i18n/en.ts, with this
// language's own plural forms. __tests__/i18nCatalog.test.ts checks it.
import { vaultPqc } from './vaultPqc/fr'

export const fr = {
  common: {
    continue: 'Continuer',
    notNow: 'Plus tard',
    cancel: 'Annuler',
    done: 'Terminé',
    close: 'Fermer',
    save: 'Enregistrer',
    back: 'Retour',
    next: 'Suivant',
    ok: 'OK',
    tryAgain: 'Réessayer',
    copy: 'Copier',
    copied: 'Copié',
    share: 'Partager',
    edit: 'Modifier',
    remove: 'Retirer',
    delete: 'Supprimer',
    retry: 'Réessayer',
    learnMore: 'En savoir plus',
    settings: 'Paramètres',
    openSettings: 'Ouvrir les Réglages',
    yes: 'Oui',
    no: 'Non'
  },
  failure: {
    funds: {
      title: 'Pas assez de {{asset}}',
      shortfall: 'Il vous manque {{amount}} {{asset}}, frais de réseau compris. Rien n’a quitté votre portefeuille.',
      balance: 'Votre solde en {{asset}} ne couvre pas ce paiement et ses frais. Rien n’a quitté votre portefeuille.'
    },
    networkPermission: {
      title: 'Réseau local désactivé',
      body: 'BSV Wallet en a besoin pour joindre son téléphone. Rien n’a quitté votre portefeuille.'
    },
    wrongNetwork: {
      title: 'Réseau différent'
    },
    declined: {
      title: 'Ils ne l’ont pas accepté'
    },
    unsaved: {
      title: 'Pas encore enregistré',
      body: 'Le paiement est arrivé sur ce téléphone, mais n’est pas dans le portefeuille. Enregistrez-le avant de rien remettre.'
    },
    unverified: {
      title: 'Ils n’ont pas pu le vérifier',
      body: 'Leur téléphone a besoin d’internet pour le vérifier. Une fois qu’ils sont en ligne, scannez de nouveau leur code. Rien n’a quitté votre portefeuille.'
    },
    tooLarge: {
      title: 'Trop gros pour un code'
    },
    unknown: {
      title: 'Échec du paiement',
      body: 'Le paiement n’a pas abouti. Vérifiez Activité avant de réessayer.'
    }
  },
  resend: {
    noRecord: 'Ce paiement ne peut pas être renvoyé : ce portefeuille n’a aucune trace de sa création.',
    noRecipient: 'Ce paiement ne peut pas être renvoyé : il n’indique pas à qui il était destiné.',
    noTransaction: 'La transaction est introuvable pour le renvoi. Réessayez une fois en ligne.',
    noMessageBox: 'Pour le renvoyer, terminez la configuration dans Paramètres › Avancé.',
    notReady: 'Votre portefeuille n’est pas encore prêt. Réessayez dans un instant.'
  },
  stuck: {
    what: {
      undelivered: 'Jamais remis',
      refused: 'Refusé par le réseau',
      inFlight: 'Encore en route vers le réseau',
      held: 'Retenu jusqu’à votre vérification'
    },
    fix: {
      resend: 'Le renvoyer',
      check: 'Le vérifier'
    },
    title: {
      one: 'Un paiement a besoin de vous',
      many_one: '{{count}} paiement a besoin de vous',
      many_many: '{{count}} de paiements ont besoin de vous',
      many_other: '{{count}} paiements ont besoin de vous'
    },
    body: {
      mixed: 'Ils ne sont pas terminés. Ouvrez-les pour voir ce qu’il faut à chacun.',
      undeliveredOne: 'Il n’est jamais arrivé. Rien n’a été dépensé.',
      undeliveredMany: 'Aucun n’est arrivé à destination. Rien n’a été dépensé.',
      refusedOne: 'Le réseau ne l’a pas accepté.',
      refusedMany: 'Le réseau ne les a pas acceptés.',
      inFlightOne: 'Il n’a pas encore atteint le réseau.',
      inFlightMany: 'Ils n’ont pas encore atteint le réseau.',
      heldOne: 'Il attend que vous le vérifiiez.',
      heldMany: 'Ils attendent que vous les vérifiiez.'
    },
    sheet: {
      title: 'À traiter',
      lead: 'Chacun s’ouvre là où vous pouvez le régler.'
    }
  },
  settings: {
    searchAtBottom: {
      label: 'Recherche en bas',
      description: 'Rapproche la barre d’Accueil de votre pouce'
    },
    panes: {
      profile: 'Votre profil',
      handles: 'Pseudos',
      signIns: 'Connexions',
      connectedSites: 'Sites connectés',
      appIcon: 'Icône de l’application'
    },
    quick: {
      heading: 'Paramètres rapides',
      backUp: {
        title: 'Sauvegarder ce portefeuille',
        body: 'Douze mots qui peuvent tout restaurer.'
      },
      backedUp: {
        title: 'Votre sauvegarde',
        body: 'Vérifiez les mots, ou refaites une sauvegarde.'
      },
      currency: {
        title: 'Devise d’affichage',
        body: 'La monnaie dans laquelle votre solde est compté.'
      },
      theme: {
        title: 'Mode sombre',
        body: 'Suivre le téléphone, ou choisir clair ou sombre.'
      },
      export: {
        title: 'Exporter pour la comptabilité',
        body: 'Vos paiements en CSV ou en PDF.'
      }
    }
  },
  receive: {
    nearbyHint: 'Ils scannent ce code et paient de téléphone à téléphone, par Wi-Fi ou Bluetooth. Sans internet.',
    legacy: {
      label: 'Adresse classique',
      helpLabel: 'À propos des adresses classiques',
      lead: 'Une simple adresse BSV, comprise par tous les portefeuilles depuis le début.',
      offLabel: 'Indisponible pour l’instant. {{why}}',
      offToken: 'Une adresse accepte uniquement des BSV, pas des {{ticker}}.',
      offNetwork: 'Ce réseau n’a pas de voie par adresse, donc rien n’y serait transféré.',
      reasonsLabel: 'POURQUOI CE N’EST PAS LE PREMIER CHOIX',
      reasons: {
        chain:
          'Une adresse est un script sur la chaîne. Tout ce qui lui est payé peut être lu ensemble, alors qu’un lien aboutit chaque fois ailleurs.',
        amount: 'Elle ne peut pas porter de montant : vous devez l’indiquer vous-même.',
        sweep:
          'Ce qui y arrive est transféré, et non versé directement dans votre solde, donc cela apparaît un peu plus tard.'
      },
      kept: 'Elle est toujours là car un ancien portefeuille ou une plateforme d’échange peut ne comprendre rien d’autre. Si c’est de là qu’on vous paie, c’est la voie à suivre.'
    }
  },
  radio: {
    helpLabel: 'Pourquoi ce n’est pas disponible',
    title: '{{radio}} n’est pas utilisé',
    wifi: 'Wi-Fi',
    bluetooth: 'Bluetooth',
    lead: 'C’est le lien direct entre les deux téléphones, pas votre connexion internet. Un paiement à proximité n’en a jamais besoin.',
    outcome:
      'Rien n’est perdu. Le code à l’écran porte à lui seul tout le paiement. Le payeur le scanne avec son appareil photo, et cela prend quelques secondes de plus.',
    reasonsLabel: 'SOUVENT L’UNE DE CES CAUSES',
    wifiReasons: {
      off: 'Le Wi-Fi est désactivé, ou le téléphone est en mode avion.',
      denied: 'Ce téléphone n’a pas reçu l’autorisation de joindre les appareils autour de lui.',
      range: 'Les deux téléphones ne se voient pas en Wi-Fi là où vous êtes.'
    },
    bluetoothReasons: {
      off: 'Le Bluetooth est désactivé.',
      denied: 'Ce téléphone n’a pas reçu l’autorisation de l’utiliser.',
      busy: 'Le Bluetooth du téléphone est occupé ou indisponible pour le moment.'
    }
  },
  firstWallet: {
    creating: 'Création du portefeuille',
    offlineTitle: 'Connectez-vous à internet',
    why: 'Votre portefeuille doit se connecter une fois, pour vérifier que les paiements sont réels.',
    blocked: 'Vous pourrez créer votre portefeuille dès que vous serez en ligne.',
    homeBlocked:
      'Connectez-vous à internet pour terminer la configuration. Payer et Être payé fonctionneront dès que vous le serez.'
  },
  addContact: {
    scan: 'Scannez son code',
    show: 'Afficher mon code',
    scanHint: 'Visez leur code de contact',
    mine: {
      title: 'Votre code de contact',
      lead: 'Ils le scannent pour vous ajouter. Il permet aussi de vous payer, donc le même code sert en caisse.',
      noHandle: 'Vous n’avez pas encore de pseudo, ils vous nommeront donc eux-mêmes.',
      copy: 'Copier le lien',
      copied: 'Votre lien de contact est dans le presse-papiers'
    },
    wrongTill: 'C’est une demande de paiement, pas une personne.',
    wrongNearby: 'C’est un code de paiement à proximité, pas une personne.',
    wrongSignIn: 'C’est un code de connexion à un site web, pas une personne.',
    wrongAddress: 'C’est une adresse Bitcoin. Une adresse sert à envoyer des pièces, ce n’est pas quelqu’un.',
    wrongUnknown: 'Ce portefeuille ne peut pas lire ce code.',
    already: '{{name}} est déjà dans vos contacts',
    open: 'Ouvrir',
    searching: 'Recherche en cours…'
  },
  contact: {
    gone: 'Ce contact n’est plus dans vos contacts.',
    noPayments: 'Aucun paiement entre vous pour l’instant.'
  },
  screens: {
    settings: {
      title: 'Paramètres',
      info: 'Votre *pseudo* et vos *sauvegardes* sont en haut, puis l’apparence, les sons et les alertes de l’application. Plus bas : une exportation CSV ou PDF pour votre comptable, l’aide, et enfin *Avancé* : le réseau utilisé et les outils pour développeurs.',
      yourWallet: 'Votre portefeuille',
      testnetNoPrice: 'Les pièces testnet n’ont pas de prix : les totaux restent donc en BSV',
      saveFailed: 'L’enregistrement n’a pas fonctionné. Réessayez.',
      sections: {
        account: 'Compte',
        backups: 'Sauvegardes',
        appearance: 'Apparence',
        notifications: 'Notifications et sons',
        data: 'Données',
        support: 'Assistance',
        advanced: 'Avancé'
      },
      rows: {
        handlesValue: '{{count}} utilisés',
        connectedSitesValue: 'Sites utilisant votre portefeuille',
        backups: 'Sauvegardes',
        backupsSummary: '{{sync}} · {{backup}}',
        syncOff: 'Synchronisation désactivée',
        syncOn: 'Synchronisation activée',
        syncNoSeed: 'Synchronisation indisponible',
        backedUp: 'Sauvegardé',
        notBackedUp: 'Non sauvegardé',
        sweep: 'Récupérer l’argent d’un ancien portefeuille',
        darkMode: 'Mode sombre',
        displayCurrency: 'Devise d’affichage',
        testnetValue: 'BSV (testnet)',
        denomination: 'Unité',
        hideBalances: 'Masquer les soldes',
        hideBalancesHint: 'Afficher •••• à la place des montants',
        vaultButton: 'Bouton Coffre',
        vaultButtonHint: 'Afficher Coffre dans vos actions rapides',
        paymentAlerts: 'Alertes de paiement',
        paymentAlertsHint: 'Quand de l’argent arrive ou part',
        sounds: 'Sons',
        soundsHint: 'Jouer un son quand de l’argent entre ou sort',
        phoneNotifications: 'Notifications du téléphone',
        notifyOn: 'Activées',
        notifyOff: 'Désactivées',
        notifyNotSet: 'Non défini',
        livePayments: 'Paiements en direct',
        livePaymentsHint: 'Être payé directement quand Recevoir est ouvert',
        export: 'Exporter pour la comptabilité',
        exportValue: 'CSV ou PDF',
        help: 'Aide et assistance',
        why: 'Pourquoi BSV Wallet',
        tour: 'Faire la visite'
      },
      theme: {
        system: 'Automatique',
        light: 'Clair',
        dark: 'Sombre'
      },
      toast: {
        balancesHidden: 'Soldes masqués',
        balancesHiddenBody: 'Les montants s’affichent comme •••• jusqu’à ce que vous regardiez à nouveau.',
        balancesVisible: 'Soldes visibles',
        balancesVisibleBody: 'Les montants sont affichés dans toute l’application.',
        alertsOn: 'Alertes de paiement activées',
        alertsOnBody: 'Vous saurez dès que l’argent arrive.',
        alertsOff: 'Alertes de paiement désactivées',
        alertsOffBody: 'Vous ne serez pas prévenu à l’arrivée des paiements.',
        liveOn: 'Paiements en direct activés',
        liveOnBody: 'On peut vous payer directement quand Recevoir est ouvert.',
        liveOff: 'Paiements en direct désactivés',
        liveOffBody: 'Les paiements vous parviennent toujours. Ils arrivent à votre prochaine ouverture de l’app.',
        amountsIn: 'Montants maintenant affichés en {{unit}}'
      },
      denomination: {
        description:
          'Indique si les montants en bitcoin sont écrits en BSV ou en satoshis. Un BSV vaut 100 millions de satoshis : seuls les chiffres changent, jamais l’argent.'
      },
      signIns: {
        count_one: '{{count}} site web',
        count_many: '{{count}} de sites web',
        count_other: '{{count}} sites web',
        none: 'Aucun'
      }
    },
    welcome: {
      skip: 'Passer',
      screenDot: 'Écran {{n}}',
      settingUp: 'Configuration de votre portefeuille',
      gotIt: 'Compris',
      signInPrompt: 'Vous avez déjà utilisé BSV Wallet ? <b>Se connecter</b>',
      why: {
        easy: {
          title: 'Aucune compétence crypto requise',
          body: 'Ça marche comme n’importe quelle application de paiement. Touchez, payez, c’est fait.'
        },
        fees: {
          title: 'Plus pour votre argent',
          body: 'Bitcoin SV coûte moins d’un centime, quel que soit le montant envoyé. Les cartes prennent environ 3 % + 0,30 $.'
        },
        data: {
          title: 'Nous ne voulons pas de vos données',
          body: 'Ni e-mail, ni numéro de téléphone, ni pièce d’identité. Rien à divulguer ni à vendre, et vous seul pouvez ouvrir votre portefeuille.'
        }
      },
      fees: {
        heading: 'FRAIS SUR UNE BOÎTE D’ŒUFS À 6 $',
        card: 'Carte',
        bsv: 'Bitcoin SV',
        cardFee: '47¢',
        bsvFee: 'moins de 1 ¢'
      },
      error: {
        refused: 'Ce téléphone n’a pas voulu stocker la clé du portefeuille. Réessayez.',
        failed: 'Impossible de créer le portefeuille. Réessayez.',
        notPurchased: 'Votre portefeuille n’a pas pu être créé, votre abonnement n’a donc pas été confirmé. Réessayez.'
      },
      claim: {
        pending:
          'Votre portefeuille est prêt. @{{handle}} n’est pas encore confirmé ({{reason}}) ; une nouvelle tentative aura lieu.',
        refused: 'Votre portefeuille est prêt, mais @{{handle}} n’a pas pu être réclamé : {{reason}}.'
      }
    },
    home: {
      pay: 'Payer',
      getPaid: 'Être payé',
      vault: 'Coffre',
      backUp: 'Sauvegarder ce portefeuille',
      tour: 'Faire la visite',
      recentActivity: 'Activité récente',
      contacts: 'Contacts',
      seeAll: 'Voir toute l’activité',
      openFailed: {
        title: 'Impossible d’ouvrir votre portefeuille',
        body: 'Il est toujours sur ce téléphone. Déverrouillez-le pour continuer.',
        historyPending: 'Votre historique n’est pas encore revenu de la synchronisation.',
        withoutHistory: 'Continuer sans historique'
      }
    },
    profile: {
      info: 'C’est vous, tel que vos amis vous voient. Votre *photo* et votre *@pseudo*. Soignez-les.',
      editPicture: 'Modifier l’image',
      copied: '{{handle}} copié',
      copyHandle: 'Copier {{handle}}',
      pending: 'Toujours en cours de confirmation. Une nouvelle tentative a lieu à l’ouverture de l’application.',
      changeHandle: 'Changer de pseudo',
      getHandle: 'Obtenir un pseudo',
      handleValue: 'Gratuit, ou le vôtre',
      payCode: 'Votre code de paiement',
      payCodeValue: 'Être payé',
      security: 'Sécurité',
      backupPhrase: 'Phrase de sauvegarde',
      backedUp: 'Sauvegardé',
      notBackedUp: 'Non sauvegardé',
      vault: 'Coffre',
      yourData: 'Vos données',
      export: 'Exporter les transactions',
      exportValue: 'CSV ou PDF',
      forgetThis: 'Oublier ce portefeuille',
      forget: 'Oublier le portefeuille',
      photoTitle: 'Photo de profil',
      imageUpdated: 'Image mise à jour',
      avatarUpdated: 'Avatar mis à jour',
      walletN: 'Portefeuille {{n}}'
    },
    signIn: {
      title: 'Se connecter',
      scanTitle: 'Scanner pour se connecter',
      scanInfo:
        'Vous vous connectez à un site web ? Scannez le code QR qu’il affiche et votre portefeuille prouve que c’est vous. *Pas de mot de passe*, et *aucun accès à votre argent*.',
      scanHeading: 'Scanner le code de connexion d’un site web',
      scanBody:
        'Les sites web compatibles avec les portefeuilles BSV affichent un code de connexion. Aucun mot de passe nécessaire.',
      whatIs: 'Qu’est-ce que Se connecter avec Web3 ?',
      openCamera: 'Ouvrir la caméra',
      cameraHint: 'Visez le code de connexion sur le site web',
      signedIn: 'Connecté à {{domain}}',
      youAre: 'Vous êtes connecté en tant que <b>{{name}}</b>.\nVous pouvez revenir au site web.',
      you: 'vous',
      scanAnother: 'Scanner un autre code',
      notSignedIn: 'Non connecté',
      scanAgain: 'Scanner à nouveau',
      wantsIn: '{{domain}} souhaite que vous vous connectiez',
      signingInAs: 'CONNEXION EN TANT QUE',
      thisWallet: 'Ce portefeuille',
      willGet: '{{domain}} OBTIENDRA',
      getsIdentity: 'Votre identité publique, et seulement ce que vous choisissez de partager',
      getsProof: 'La preuve que c’est bien vous, signée par votre portefeuille',
      getsSpend:
        'Il peut dépenser jusqu’à {{amount}} BSV par paiement ({{daily}} par jour) sans demander ; au-delà, il vous demande toujours',
      getsNothing: 'Aucun paiement sans vous demander d’abord',
      signing: 'Signature…',
      noAnswer: 'Le site web n’a pas répondu. Essayez un nouveau code.',
      didntWork: 'La connexion a échoué.',
      aboutTitle: 'Se connecter avec Web3',
      aboutLead: 'Comme « Se connecter avec Google », sauf que la clé vous appartient.',
      about: {
        noPassword: {
          h: 'Pas de mot de passe, juste votre portefeuille',
          p: 'Au lieu de créer encore un compte avec un mot de passe, vous prouvez qui vous êtes avec votre portefeuille. C’est le même principe que « Se connecter avec Google », mais sans grande entreprise au milieu. La clé vous appartient.'
        },
        how: {
          h: 'Comment ça marche',
          p: 'Le site affiche un code QR contenant une énigme à usage unique. Votre portefeuille la résout en la signant avec votre clé d’identité, un secret qui ne quitte jamais votre téléphone. Le site vérifie la signature avec votre clé publique. Si elle correspond, il sait que c’est vous.'
        },
        brc: {
          h: 'Alors, qu’est-ce que BRC-100 ?',
          p: 'C’est le règlement ouvert qui permet à toute application BSV de parler à tout portefeuille BSV de la même façon : demander qui vous êtes, demander une signature, et n’obtenir que ce que vous acceptez. Comme l’USB-C, mais pour les portefeuilles et les applications.'
        },
        gets: {
          h: 'Ce que le site obtient, et ce qu’il n’obtient pas',
          p: 'Il obtient votre identité publique et ce que vous choisissez de partager. Il n’obtient jamais votre phrase de récupération, et ne peut dépenser que ce que vous autorisez : l’écran de connexion indique combien, le cas échéant, sans vous demander.'
        },
        safer: {
          h: 'Pourquoi c’est plus sûr',
          p: 'Pas de mot de passe à divulguer, deviner ou réutiliser. Les faux sites n’ont rien à voler, et vous voyez exactement qui demande, à chaque fois. De plus, une seule identité fonctionne dans toutes les applications qui la prennent en charge.'
        }
      }
    },
    signIns: {
      signedOut: 'Déconnecté de {{site}}',
      signedOutBody: 'Il ne peut plus voir votre portefeuille.',
      signedOutAll_one: 'Déconnecté de {{count}} site web',
      signedOutAll_many: 'Déconnecté de {{count}} de sites web',
      signedOutAll_other: 'Déconnecté de {{count}} sites web',
      signedOutAllBody_one: 'Il ne peut plus voir votre portefeuille.',
      signedOutAllBody_many: 'Ils ne peuvent plus voir votre portefeuille.',
      signedOutAllBody_other: 'Ils ne peuvent plus voir votre portefeuille.',
      emptyTitle: 'Aucune connexion pour l’instant',
      emptyBody:
        'Les sites web auxquels vous vous connectez avec votre portefeuille apparaissent ici, pour que vous puissiez vous en déconnecter.',
      connectedNow: 'Connecté actuellement',
      signedInWhen: 'Connecté {{when}}',
      signOutOf: 'Se déconnecter de {{site}}',
      signOut: 'Se déconnecter',
      signOutAll: 'Se déconnecter de tous les sites web',
      signInToSite: 'Se connecter à un site web'
    },
    connectedSites: {
      emptyTitle: 'Aucun site connecté',
      emptyBody:
        'Les sites que vous autorisez à utiliser ou dépenser depuis votre portefeuille apparaissent ici. Vous pouvez retirer leur accès à tout moment.',
      error: 'Impossible de charger les sites connectés.',
      notVerified: 'Non vérifié',
      monthly: 'Jusqu’à {{amount}} BSV par mois, jusqu’à ce que vous le retiriez',
      spent: '{{amount}} BSV dépensés ce mois-ci',
      noSpending: 'Peut utiliser votre portefeuille. Aucune dépense autorisée.',
      count_one: '{{count}} autorisation',
      count_many: '{{count}} d’autorisations',
      count_other: '{{count}} autorisations',
      removeLabel: 'Retirer {{site}}',
      confirmTitle: 'Retirer {{site}} ?',
      confirmBody: 'Il perd tout accès à votre portefeuille, y compris sa dépense mensuelle. Il peut redemander.',
      removed: '{{site}} retiré',
      partial: 'Une partie de l’accès de {{site}} est toujours là. Réessayez.',
      failed: 'Impossible de retirer {{site}}. Réessayez.'
    },
    handles: {
      infoPaid: 'Chaque portefeuille a un *pseudo* gratuit : ce par quoi on vous paie. Touchez-en un pour le copier.',
      info: 'Chaque portefeuille a un *pseudo* : ce par quoi on vous paie. Touchez-en un pour le copier.',
      inUse: 'UTILISÉ',
      copied: '{{handle}} copié',
      thisWallet: 'ce portefeuille',
      copyThisWallet: '{{handle}}, ce portefeuille. Copier',
      copyHandle: '{{handle}}. Copier',
      noHandleLabel: 'Portefeuille {{n}}, pas encore de pseudo',
      noHandle: 'Pas encore de pseudo',
      free: 'Gratuit',
      paid: 'Payé',
      owned: 'ACQUIS',
      oneEach: 'Un pseudo par portefeuille',
      ownedBody:
        'Chaque pseudo acheté a son propre abonnement. Déplacer un pseudo acheté vers un autre portefeuille n’est pas encore possible.'
    },
    appIcon: {
      refused: 'Ce téléphone n’a pas autorisé le changement d’icône',
      unsupported: 'Cette version de l’application ne peut pas changer son icône d’écran d’accueil.',
      devKeeps:
        'Votre écran d’accueil garde l’icône actuelle : une version de développement en a besoin pour démarrer l’application.',
      shown: 'Votre écran d’accueil l’affiche aussi.'
    }
  },
  print: {
    recoveryPhrase: 'Phrase de récupération',
    sliceTitle: 'Part de clé {{n}} sur {{total}}',
    printId: 'ID d’impression {{id}}',
    defaultWalletName: 'Portefeuille {{n}}',
    designs: {
      minimal: {
        name: 'Minimal',
        blurb: 'Blanc et épuré, économe en encre'
      },
      satoshi: {
        name: 'Satoshi',
        blurb: 'La pièce d’or d’origine sur un soleil levant'
      },
      classic: {
        name: 'Classique',
        blurb: 'Le portefeuille de papier en trois volets, en jaune chaud'
      },
      banknote: {
        name: 'Billet de banque',
        blurb: 'Bandes tissées et rosace, comme un billet'
      },
      dragon: {
        name: 'Dragon',
        blurb: 'Un grand dragon gravé en arrière-plan'
      },
      certificate: {
        name: 'Certificat',
        blurb: 'Un certificat encadré avec un médaillon'
      },
      plain: {
        name: 'Pleine page',
        blurb: 'Une page entière chacune, avec le plus à lire'
      }
    },
    note: {
      walletId: 'ID DU PORTEFEUILLE',
      payInCheck: 'Déposer et vérifier',
      sliceSafe: 'Sans risque à montrer. Le scanner paie ce\nportefeuille ; il ne peut rien en dépenser.',
      seedSafe: 'Sans risque à montrer. Il ne peut pas dépenser.',
      derivation: 'DÉRIVATION · BIP39, SANS PASSPHRASE',
      wallet: 'Portefeuille',
      keys: 'Clés',
      privileged: 'Privilégiée',
      moreWallets: "+{{rest}} de plus : m/0'/n' et m/1'/n', n = 0–{{last}}",
      phraseEyebrow: 'PHRASE DE RÉCUPÉRATION · {{n}} MOTS',
      scanOrType: 'Scannez\npour restaurer,\nou saisissez\nles {{n}} mots.',
      keepFolded: 'Gardez\nplié.',
      neverPhotograph: 'Ne\njamais\nphotographier.',
      sliceEyebrow: 'PART DE CLÉ {{n}} SUR {{total}}',
      scanThisAndOne: 'Scannez ceci et une autre part pour restaurer.',
      sliceWord: 'Part de clé',
      ofTotal: 'sur {{total}}',
      sliceSub: 'N’importe quelles deux sur trois rétablissent votre portefeuille',
      seedSub: 'Tous les portefeuilles de votre téléphone, pliés à l’intérieur',
      label: 'ÉTIQUETTE',
      toRestore: 'Pour restaurer',
      restoreSlice: 'Ouvrez BSV Wallet, touchez Se connecter, puis\nScanner les parts de clé, et scannez-en deux.',
      restoreSeed: 'Ouvrez BSV Wallet, touchez Se connecter, puis\nsaisissez ou scannez vos {{n}} mots.',
      private: 'PRIVÉ',
      footSlice: 'Part {{n}} sur {{total}}',
      footSeed: 'Sauvegarde de la phrase de récupération'
    },
    page: {
      foldCover: 'Couverture',
      foldPublic: 'Public',
      foldPrivate: 'Privé',
      foldPrivateSmall: 'privé',
      foldInside: 'à l’intérieur',
      foldLabelIt: 'Étiquetez-le',
      foldAndKeep: 'et gardez-le',
      foldItSafe: 'en lieu sûr',
      cutHeading: 'Découpez, pliez, étiquetez',
      cut1: 'Découpez le long des lignes pleines, jusqu’aux bords du papier.',
      cut2: 'Pliez le tiers de <b>droite</b> vers l’intérieur, sur le milieu, au niveau des pointillés : la partie privée est maintenant à l’intérieur.',
      cut3: 'Pliez le tiers de <b>gauche</b> vers l’arrière, derrière le milieu, pour que la couverture soit visible.',
      cut4Slice:
        'Écrivez une étiquette sur la couverture avec des mots simples, et gardez-la à part de vos autres parts.',
      cut4Seed:
        'Écrivez une étiquette sur la couverture avec des mots simples, et gardez-la dans un endroit auquel vous seul avez accès.',
      keepSlice:
        'Cette page contient votre part de clé {{n}} sur {{total}}. Quiconque détient deux parts peut prendre votre argent : gardez-la comme de l’argent liquide, et ne la photographiez ni ne la téléversez jamais. Jetez les chutes.',
      keepSeed:
        'Cette page contient votre phrase de récupération. Quiconque la détient peut prendre votre argent : gardez-la comme de l’argent liquide, et ne la photographiez ni ne la téléversez jamais. Jetez les chutes.',
      printed: 'Imprimé le {{date}}',
      kindSlice: 'Sauvegarde par parts de clé · bsvwallet.app',
      kindSeed: 'Sauvegarde par phrase de récupération · bsvwallet.app',
      ledeSlice:
        'N’importe quelles {{needed}} de vos {{total}} parts rétablissent votre portefeuille. Une seule ne le peut pas.',
      ledePrintId:
        '<b>ID d’impression {{id}}</b>. Seules les parts avec le même ID d’impression fonctionnent ensemble.',
      scanToRestore: 'Scanner pour restaurer',
      scanThisCode: 'Scannez ce code, et une autre part, dans BSV Wallet.',
      sliceCode: 'Code de la part',
      walletIdTitle: 'ID du portefeuille',
      walletNoteSlice:
        'Identique sur chaque impression de ce portefeuille. Il ne peut pas dépenser : le scanner paie ce portefeuille. Pour associer des parts, utilisez l’ID d’impression.',
      walletNoteSeed: 'Sans risque à montrer : le scanner paie ce portefeuille. Il ne peut pas dépenser.',
      bringSlice: 'Retrouvez votre portefeuille',
      bringSeed: 'Retrouvez vos portefeuilles',
      getApp: 'Installez BSV Wallet sur n’importe quel téléphone et ouvrez-le.',
      stepSignInSlice: 'Touchez <b>Se connecter</b>, puis <b>Scanner les parts de clé</b>.',
      stepScanSlices: 'Scannez {{needed}} parts de vos {{total}}.',
      comesBackLegacy:
        'Votre solde courant revient. Ce sont des parts plus anciennes. Avec deux d’entre elles, l’une des YubiKeys de votre coffre et son PIN, votre coffre peut aussi être ouvert : gardez-les en sécurité.',
      comesBack: 'Votre portefeuille revient, avec son solde et son historique.',
      stepSignInSeed: 'Touchez <b>Se connecter</b>, puis saisissez les {{n}} mots ou scannez le code.',
      walletsComeBack: 'Vos portefeuilles reviennent, avec leurs soldes et leur historique.',
      keepSafe: 'Gardez-la en sécurité',
      keepSlice1: 'Gardez chaque part à un endroit différent.',
      keepSlice2:
        'Deux parts ensemble peuvent dépenser votre argent : gardez cette page aussi précieusement que de l’argent liquide.',
      keepSlice3: 'Ne la photographiez, ne la scannez ni ne la téléversez jamais.',
      keepSlice4: 'Donnez-en une à quelqu’un de confiance, et expliquez-lui à quoi elle sert.',
      keepSlice5: 'Une fois par an, vérifiez que vous pouvez encore en retrouver deux.',
      ledeSeed:
        'Ces {{n}} mots donnent accès à chaque portefeuille de votre téléphone. Qui les a peut prendre votre argent.',
      codeTitle: 'Les mêmes mots, sous forme de code',
      codeNote: 'Scannez-le dans BSV Wallet au lieu de saisir les mots. Il est aussi privé que les mots eux-mêmes.',
      derivationTitle: 'Dérivation · phrase BIP39, sans passphrase · chemins renforcés BIP32',
      colWallet: 'Portefeuille',
      colKeys: 'Clés',
      colPrivileged: 'Clé privilégiée',
      keepSeed1: 'Gardez cette page dans un endroit auquel vous seul avez accès, comme un coffre-fort.',
      keepSeed2:
        'Ne la photographiez, ne la scannez ni ne la téléversez jamais, et ne saisissez jamais les mots sur un site web.',
      keepSeed3: 'Personne de BSV Wallet ne vous les demandera jamais.',
      keepSeed4: 'Une fois par an, vérifiez que vous pouvez toujours la retrouver.',
      footSeed: 'Phrase de récupération · {{n}} mots',
      labelName: 'Étiquette',
      labelHint:
        'Où elle se trouve ou qui l’a, en mots simples : « Tiroir du bureau », « Sam ». Rien qui dise crypto ou portefeuille.',
      numberWords: {
        zero: 'zéro',
        one: 'un',
        two: 'deux',
        three: 'trois'
      }
    },
    labels: {
      neverPhotograph: 'Ne jamais photographier',
      wordsRange: 'Mots {{from}}–{{to}}',
      theWords: 'Les {{n}} mots',
      phraseQrTitle: 'La phrase sous forme de code QR',
      phraseQrSub: 'Scannez pour restaurer les {{n}} mots',
      acceptedTitle: 'BitcoinSV accepté ici',
      walletsTitle: 'Portefeuilles de cette phrase',
      goesWith: 'Phrase de récupération · {{part}}',
      sliceBig: 'Part\n{{n}} sur {{total}}',
      sliceSub: 'N’importe quelles deux rétablissent votre portefeuille',
      wordsHead: 'MOTS {{from}}–{{to}} SUR {{total}}',
      phraseHead: 'PHRASE DE RÉCUPÉRATION',
      set: 'JEU {{set}}',
      setPart: 'JEU {{set}} · {{part}}',
      orPay: 'ou payez <b>{{handle}}</b>',
      walletsNote: 'La phrase ({{goesWith}}) les restaure tous · Sans risque à partager : aucune clé ici',
      colWallet: 'PORTEFEUILLE',
      colKeys: 'CLÉS',
      colPrivileged: 'PRIVILÉGIÉE',
      moreWallets: "+{{rest}} de plus : m/0'/n' et m/1'/n'",
      seedNote: 'Phrase BIP39, sans passphrase',
      seedNoteTag: 'Phrase BIP39, sans passphrase · « {{tag}} »',
      size62: 'Rouleau de 62 mm'
    },
    sheet: {
      chooseDesign: 'Choisir un design',
      labelPrinter: 'Imprimer sur imprimante d’étiquettes',
      descLabelsSlice: 'Une étiquette de 50 × 30 mm pour chaque part, en noir et blanc.',
      descLabelsSeed:
        'Deux étiquettes de 50 × 30 mm pour votre phrase, en noir et blanc, et les autocollants que vous ajoutez.',
      descDesignsSlice:
        'Chaque part s’imprime sur sa propre page, à découper et plier. Chaque design s’imprime très bien à l’encre noire seule.',
      descDesignsSeed:
        'Votre phrase s’imprime sur une page, à découper et plier. Chaque design s’imprime très bien à l’encre noire seule.',
      advanced: 'Options avancées',
      advancedInfo:
        'Ajouter des étiquettes : un nom pour chaque page, imprimé là où vous l’écririez à la main. Imprimer sur imprimante d’étiquettes : images noir et blanc de 50 × 30 mm pour imprimantes thermiques comme Niimbot.',
      addCustomLabel: 'Ajouter une étiquette personnalisée',
      addLabels: 'Ajouter des étiquettes',
      customBlurb: 'Votre propre texte, comme « tirelire »',
      labelsBlurbSlice: 'Imprimé sur chaque part, là où vous l’écririez à la main',
      labelsBlurbSeed: 'Imprimé sur la page, là où vous l’écririez à la main',
      labelsHint: 'Des mots simples, comme « Tiroir du bureau » ou « Sam » : rien qui dise crypto ou portefeuille.',
      labelPrinterBlurb: 'Étiquettes de 50 × 30 mm en noir et blanc, pour imprimantes thermiques comme Niimbot',
      acceptedSticker: 'Autocollant « Accepté ici »',
      acceptedBlurb: 'Un code QR que tout le monde peut scanner pour vous payer. Sans risque à partager.',
      shopName: 'Nom de la boutique (facultatif)',
      walletsSticker: 'Autocollant des portefeuilles',
      walletsBlurb: 'Tous les portefeuilles que cette phrase restaure, avec leurs chemins. Sans risque à partager.',
      introSlice:
        'Une étiquette par part, en image à imprimer sur <site>labelprint.bsvb.net</site> ou depuis l’app de votre imprimante d’étiquettes.',
      introSeed:
        'Les mots, puis le code QR, en images à imprimer sur <site>labelprint.bsvb.net</site> ou depuis l’app de votre imprimante d’étiquettes.',
      printSlices: 'Imprimer mes 3 parts',
      printPhrase: 'Imprimer ma phrase',
      labelFor: 'Étiquette',
      labelForSlice: 'Étiquette de la part {{n}}',
      yourLabels: 'Vos étiquettes',
      makeLabels: 'Créer des étiquettes',
      labelsFailed: 'Les étiquettes n’ont pas pu être créées. Réessayez.',
      printThem: 'Imprimez-les sur <site>labelprint.bsvb.net</site> ou depuis l’app de votre imprimante d’étiquettes.',
      printIt: 'Imprimez-la sur <site>labelprint.bsvb.net</site> ou depuis l’app de votre imprimante d’étiquettes.',
      labelsSecret:
        'Chaque étiquette affiche le même ID d’impression. Seules les étiquettes avec le même ID d’impression fonctionnent ensemble. Les images sont supprimées de ce téléphone quand vous fermez ceci.',
      sizeHeading: 'TAILLE',
      moreSizes: 'Plus de tailles',
      yourSticker: 'Votre autocollant',
      makeSticker: 'Créer un autocollant',
      stickerIntro: 'Imprimez-la sur <site>labelprint.bsvb.net</site>'
    },
    slice: {
      printAgainTitle: 'Imprimer un nouveau jeu ?',
      printAgainBody:
        'Une nouvelle impression crée un nouveau jeu avec un nouvel ID d’impression. Les pages de l’ancienne impression ne fonctionneront pas avec les nouvelles. Détruisez les anciennes pages une fois les nouvelles en sécurité.',
      printAgainGo: 'Imprimer un nouveau jeu',
      scanHint: 'Utilisez des parts avec le même ID d’impression.',
      walletHere:
        'C’est une part de clé, et ce téléphone a déjà un portefeuille. Une part ne le remplace jamais. Pour restaurer à partir de vos parts, sauvegardez ce portefeuille, puis oubliez-le dans Paramètres › Oublier le portefeuille.',
      mixedSet:
        'Ces parts ne forment pas un portefeuille ensemble. Elles proviennent probablement d’impressions différentes. Vérifiez que chaque part affiche le même ID d’impression.',
      duplicate: 'Vous avez déjà scanné cette part. Scannez-en une autre.',
      printMismatch:
        'Ces parts proviennent d’impressions différentes et ne se combinent pas. Utilisez des parts avec le même ID d’impression.',
      differentWallet: 'Cette part provient d’un autre portefeuille.'
    },
    art: {
      backedUp: 'Sauvegardé',
      email: 'E-mail',
      ads: 'Publicités',
      phoneNumber: 'Numéro de téléphone',
      tracking: 'Suivi',
      idScan: 'Scan d’identité',
      onlyYouHold: 'Vous seul\ndétenez la clé',
      yourMoney: 'Votre argent',
      yourData: 'Vos données',
      nothingShared: 'Rien n’est partagé',
      tapAndPay: 'Touchez et payez',
      underOneCent: 'Frais sous 1 ¢',
      safeForSavings: 'Sûr pour l’épargne',
      paid: 'Payé',
      savings: 'Épargne',
      storedSafely: 'Stocké en lieu sûr',
      onlyYouCanOpen: 'Vous seul pouvez l’ouvrir',
      unlocked: 'Déverrouillé',
      unlocking: 'Déverrouillage…',
      getPaid: 'Être payé',
      paidByCard: 'Payé par carte',
      paidWithBsv: 'Payé avec Bitcoin SV',
      connectWallet: 'Connecter le portefeuille',
      tapHere: 'Touchez ici',
      slicesJoined: 'Parts de clé réunies en votre clé',
      slicesScanned: '{{n}} parts de clé sur {{total}} scannées',
      keyWhole: 'Votre clé est de nouveau complète'
    },
    tour: {
      yourWallets: 'Vos portefeuilles',
      signIn: 'Se connecter',
      findAnything: 'Tout trouver',
      getHelp: 'Obtenir de l’aide',
      payAndGetPaid: 'Payer et être payé',
      searchFilter: 'Rechercher et filtrer\nles paiements',
      yourPeople: 'Vos proches',
      addWallet: 'Ajouter un portefeuille',
      homeTour: 'Visite de l’écran d’accueil',
      skip: 'Passer',
      stepOf: 'Étape {{n}} sur {{total}}',
      video: 'Vidéo de la visite',
      loadingVideo: 'Chargement de la vidéo',
      expandVideo: 'Agrandir la vidéo de la visite',
      closeVideo: 'Fermer la vidéo de la visite',
      hideSubtitles: 'Masquer les sous-titres',
      showSubtitles: 'Afficher les sous-titres',
      minimise: 'Réduire en image dans l’image',
      reviewsLater: 'Les avis ouvriront dès que BSV Wallet sera sur la boutique',
      enjoying: 'Vous aimez BSV Wallet ?',
      rate: 'Noter BSV Wallet',
      reviewBody: 'Un avis aide d’autres personnes à la trouver, et nous dit ce qu’il faut améliorer.',
      fiveStars: 'Cinq étoiles',
      leaveReview: 'Laisser un avis',
      watchAgain: 'Revoir'
    }
  },
  backup: {
    explainer: {
      title: 'Phrase ou parts ?',
      description:
        'Deux façons de garder votre clé. L’une ou l’autre ouvre votre portefeuille ; les garder toutes les deux est plus sûr.',
      good: 'Bien',
      watchOut: 'Attention',
      pickIf: 'À choisir si ',
      seed: {
        tab: 'Phrase',
        what: '12 mots dans un ordre précis. Saisissez-les dans BSV Wallet sur un nouveau téléphone et ils ouvrent votre portefeuille ; les données de votre portefeuille reviennent avec.',
        pro1: 'Une seule chose à garder en sécurité, rien à distribuer',
        pro2: 'Rapide à saisir sur un nouveau téléphone',
        pro3: 'Le standard : d’autres portefeuilles le comprennent aussi',
        con1: 'Celui qui trouve le papier peut tout prendre',
        con2: 'Si vous le perdez avec votre téléphone, l’argent est perdu',
        best: 'vous avez un endroit sûr pour une feuille de papier, comme un coffre-fort à la maison.'
      },
      slices: {
        tab: 'Parts',
        what: 'Votre clé découpée en trois parts. N’importe quelles deux ouvrent votre portefeuille ; une seule est inutile.',
        pro1: 'Aucun endroit ne détient tout',
        pro2: 'Perdre une part n’est pas grave',
        pro3: 'Un voleur qui trouve une part n’obtient rien',
        con1: 'Trois éléments à conserver, en trois endroits',
        con2: 'La restauration en exige deux à portée de main',
        best: 'vous préférez ne pas vous fier à un seul endroit, ou voulez qu’une personne de confiance vous aide à récupérer.'
      }
    },
    briefing: {
      understand: "J'ai compris",
      availableSoon: '{{label}} (disponible dans un instant)',
      progress: '{{n}} sur {{total}}',
      revealPhrase: 'Afficher votre phrase de récupération',
      revealSlices: 'Afficher vos parts de clé',
      hold: 'Maintenez appuyé pour afficher',
      private: {
        title: 'Votre écran est-il privé ?',
        body: 'Mettez-vous dans un endroit privé, avec votre propre téléphone. Pas de caméras, pas de partage d’écran, et personne pour vous aider.',
        button: 'Mon écran est privé',
        promise: 'Gardez votre écran privé'
      },
      what: {
        titlePhrase: 'Qu’est-ce qu’une phrase de récupération ?',
        titleSlices: 'Que sont les parts de clé ?',
        bodyPhrase:
          '12 mots qui sont votre portefeuille. Qui les possède peut l’ouvrir, ainsi que tout ce qu’il contient. Protégez-les comme de l’argent.',
        bodySlices:
          'La clé de votre portefeuille, répartie en trois. N’importe quelles deux parts ouvrent votre portefeuille et tout ce qu’il contient. Protégez-les comme de l’argent.',
        promisePhrase: 'Protégez votre phrase',
        promiseSlices: 'Protégez vos parts'
      },
      take: {
        title: 'Quiconque la détient peut prendre votre argent',
        bodyPhrase:
          'Si quelqu’un obtient votre phrase de récupération, il peut tout sortir de votre portefeuille. Personne ne peut l’empêcher ni l’annuler.',
        bodySlices:
          'Si quelqu’un obtient vos parts de clé, il peut tout sortir de votre portefeuille. Personne ne peut l’empêcher ni l’annuler.'
      },
      share: {
        title: 'Ne la partagez jamais',
        bodyPhrase:
          'Pas avec des amis, la famille, ni quiconque se disant assistance. BSV Wallet ne vous demandera jamais votre phrase de récupération.',
        bodySlices:
          'Pas avec des amis, la famille, ni quiconque se disant assistance. BSV Wallet ne vous demandera jamais vos parts de clé.',
        promise: 'Ne la partagez jamais'
      },
      write: {
        title: 'Notez-la sur papier',
        bodyPhrase:
          'Sur papier. Ne faites pas de capture d’écran et ne l’enregistrez pas sur votre téléphone ni votre ordinateur.',
        bodySlices:
          'Chaque part sur son propre papier, gardées à des endroits différents. Ne faites pas de captures d’écran et ne les enregistrez pas en numérique.',
        promise: 'Notez-la sur papier, pas en numérique'
      },
      lose: {
        title: 'Ne la perdez pas',
        bodyPhrase:
          'Votre phrase de récupération est le moyen de revenir si vous perdez ce téléphone. Si vous perdez les deux, votre argent est perdu pour toujours : personne ne peut le récupérer. Modifier votre Face ID ou votre empreinte supprime aussi la clé du portefeuille de ce téléphone. Seule votre phrase de récupération rétablit alors le portefeuille.',
        bodySlices:
          'Vos parts de clé sont le moyen de revenir si vous perdez ce téléphone. Si vous perdez les deux, votre argent est perdu pour toujours : personne ne peut le récupérer. Modifier votre Face ID ou votre empreinte supprime aussi la clé du portefeuille de ce téléphone. Seules vos parts de clé rétablissent alors le portefeuille.',
        promise: 'Ne la perdez pas'
      },
      ready: {
        title: 'Prêt ?',
        bodyPhrase: 'Vous savez ce qu’est votre phrase de récupération, les risques, et comment la protéger.',
        bodySlices: 'Vous savez ce que sont vos parts de clé, les risques, et comment les protéger.',
        button: 'C’est parti'
      }
    },
    art: {
      recoveryPhrase: 'Phrase de récupération',
      cameras: 'Caméras',
      screenSharing: 'Partage d’écran',
      someoneHelping: 'Quelqu’un qui aide',
      totalBalance: 'Solde total',
      sentToSomeone: 'Envoyée à quelqu’un d’autre',
      someoneElse: 'Quelqu’un d’autre',
      support: '« Assistance »',
      scamMessage: 'Bonjour ! Pour vérifier votre portefeuille, envoyez-moi vos 12 mots.',
      scam: 'ARNAQUE',
      friends: 'Amis',
      family: 'Famille',
      screenshot: 'Capture d’écran',
      notesApp: 'Application Notes',
      cloud: 'Cloud',
      wallet: 'Portefeuille',
      walletBack: 'Portefeuille retrouvé',
      private: 'Privé',
      writtenDown: 'Notée sur papier',
      neverShared: 'Jamais partagée'
    },
    phraseParts: {
      say: 'Dites « {{word}} »',
      writingLabel: 'Mode écriture, mots {{from}} à {{to}}',
      writingWords: 'Mots {{from}}–{{to}} sur 12',
      closeWriting: 'Fermer le mode écriture',
      wroteAll: 'Terminé, j’ai noté les 12',
      nextFour: '4 mots suivants',
      largeLabel: 'Phrase de récupération, en grand',
      yourPhrase: 'Votre phrase de récupération',
      prevTip: 'Conseil précédent',
      nextTip: 'Conseil suivant',
      tipOf: 'Conseil {{n}} sur {{total}}'
    },
    encrypt: {
      title: 'Chiffrer et synchroniser',
      pm: 'Gestionnaire de mots de passe',
      cloud: 'Stockage cloud',
      protect: 'Protéger la sauvegarde',
      connect: 'Connecter',
      connectTo: 'Connecter {{name}}',
      connecting: 'Connexion…',
      connectingTo: 'Connexion à {{name}}…',
      intro:
        'Nous verrouillons votre sauvegarde avec un mot de passe, puis l’enregistrons dans une application que vous utilisez déjà. Elle ne peut pas la lire. Vous seul le pouvez.',
      savedPm: 'Enregistré sous forme de note sécurisée, à côté de vos mots de passe.',
      savedCloud: 'Enregistré sous forme de petit fichier chiffré dans votre espace.',
      pickPassword:
        'Choisissez un mot de passe pour verrouiller votre sauvegarde, afin que {{name}} ne puisse pas la lire. Ne le perdez pas : nous ne pouvons pas le réinitialiser.',
      pickPasswordAnon:
        'Choisissez un mot de passe pour verrouiller votre sauvegarde, afin qu’elle ne puisse pas la lire. Ne le perdez pas : nous ne pouvons pas le réinitialiser.',
      password: 'Mot de passe',
      repeatPassword: 'Répétez le mot de passe',
      hidePassword: 'Masquer le mot de passe',
      showPassword: 'Afficher le mot de passe',
      passwordHint: 'Au moins 8 caractères. Plus c’est long, plus c’est solide.',
      strength1: 'Trop court',
      strength2: 'Correct',
      strength3: 'Bien',
      strength4: 'Solide',
      mismatch: 'Les mots de passe ne correspondent pas.',
      unavailable: 'Pas encore disponible',
      unavailableBody:
        'L’enregistrement dans {{name}} arrive dans une prochaine mise à jour. Rien n’a été enregistré. Votre phrase ou vos parts de clé sauvegardent ce portefeuille dès aujourd’hui.',
      approve: 'Vous autoriserez l’accès dans {{name}}. Il s’ouvre dans un instant.',
      pointScope: 'BSV Wallet peut seulement ajouter et lire sa propre sauvegarde dans {{name}}, rien d’autre.',
      pointPassword: 'Le mot de passe de votre sauvegarde ne quitte jamais ce téléphone.',
      syncNotice: 'BSV Wallet Sync conserve déjà pour vous une copie chiffrée de vos paiements et contacts.',
      otherWay: 'Sauvegarder autrement',
      info: {
        pm: {
          title: 'Qu’est-ce qu’un gestionnaire de mots de passe ?',
          description: 'Un coffre-fort pour tous vos mots de passe.',
          h1: 'Une application, tous vos mots de passe',
          p1: 'Elle retient chaque mot de passe pour vous et les saisit à votre place : vous n’avez qu’à en retenir un, celui qui l’ouvre.',
          h2: 'Bien verrouillé',
          p2: 'Tout ce qu’elle contient est verrouillé avant de quitter votre téléphone. Même l’entreprise qui la fabrique ne peut pas regarder à l’intérieur.',
          h3: 'Pourquoi c’est bien pour votre sauvegarde',
          p3: 'Votre sauvegarde se trouve à côté de vos mots de passe, sur chaque appareil que vous utilisez. Nouveau téléphone : connectez-vous, et elle est là.'
        },
        cloud: {
          title: 'Qu’est-ce que le stockage cloud ?',
          description: 'Vos fichiers, conservés en ligne.',
          h1: 'Des fichiers qui vous suivent',
          p1: 'Il garde vos fichiers sur Internet plutôt que seulement sur votre téléphone, pour qu’ils soient toujours là si votre téléphone est perdu ou cassé.',
          h2: 'Vous l’avez probablement déjà',
          p2: 'Les iPhone sont livrés avec iCloud Drive et les téléphones Android avec Google Drive. Dropbox fonctionne sur les deux.',
          h3: 'Pourquoi c’est bien pour votre sauvegarde',
          p3: 'Nous verrouillons d’abord votre sauvegarde avec votre mot de passe : le fichier dans votre espace est donc inutile à toute autre personne. Vous seul pouvez l’ouvrir.'
        }
      }
    },
    sync: {
      title: 'BSV Wallet Sync',
      justNow: 'à l’instant',
      minAgo: 'il y a {{n}} min',
      hourAgo: 'il y a {{n}} h',
      dayAgo: 'il y a {{n}} j',
      line: {
        unavailable: 'Indisponible dans cette version',
        noSeed: 'Indisponible : ce portefeuille n’a pas de phrase de récupération',
        off: 'Désactivée. Les nouveaux paiements ne sont pas enregistrés.',
        syncing: 'Synchronisation…',
        offline: 'En attente d’une connexion',
        failed: 'Synchronisation impossible. Nouvelle tentative bientôt.',
        syncedAt: 'À jour, {{ago}}',
        synced: 'À jour',
        waiting: 'Démarrage…'
      },
      on: 'La synchronisation est activée',
      off: 'La synchronisation est désactivée',
      offDetail:
        'Les nouveaux paiements ne sont plus enregistrés. Votre copie synchronisée reste jusqu’à ce que vous la supprimiez.',
      turnOffTitle: 'Désactiver la synchronisation ?',
      turnOffBody:
        'Votre phrase de récupération ramène votre argent, mais pas tout : sans la synchronisation, une partie de l’historique de ce portefeuille et les informations nécessaires pour dépenser la monnaie rendue ne peuvent pas être restaurées sur un nouveau téléphone.',
      turnOff: 'Désactiver',
      keysUnreadable:
        'Les clés de votre portefeuille n’ont pas pu être lues. Déverrouillez votre portefeuille et réessayez.',
      deleted: 'Votre copie synchronisée a été supprimée.',
      nothingToDelete: 'Il n’y avait rien à supprimer.',
      deleteFailed: 'Votre copie synchronisée n’a pas pu être supprimée. Vérifiez votre connexion et réessayez.',
      deleteTitle: 'Supprimer votre copie synchronisée ?',
      deleteBody:
        'Cela supprime tout ce que la synchronisation a enregistré pour ce portefeuille et la désactive. Votre argent reste dans votre portefeuille.',
      heroTitle: 'Ne perdez jamais votre historique',
      heroBody:
        'La synchronisation conserve une copie chiffrée des paiements, notes et contacts de ce portefeuille. Nouveau téléphone ou réinstallation : restaurez avec votre phrase de récupération ou vos parts, et tout revient.',
      pointEncrypted:
        'Chiffrée de bout en bout avec la clé propre de votre portefeuille. Seuls votre phrase ou vos parts l’ouvrent.',
      pointFree: 'Gratuite, et activée sauf si vous la désactivez',
      pointDelete: 'Désactivez-la et supprimez-la à tout moment',
      thisWallet: 'Synchroniser ce portefeuille',
      now: 'Synchroniser maintenant',
      planLabel: 'Formule : Gratuite.',
      plan: 'Formule',
      free: 'Gratuit',
      deleting: 'Suppression…',
      deleteCopy: 'Supprimer la copie synchronisée'
    },
    sweep: {
      failed:
        'Une étape a échoué en cours de route. Consultez d’abord Activité, puis cherchez à nouveau : tout ce qui reste sur l’ancienne clé sera retrouvé.',
      none: 'Rien n’a bougé. Les pièces sont toujours sur l’ancienne clé : vous pouvez donc réessayer.',
      partial:
        'Seule une partie a été déplacée. Le reste est toujours sur l’ancienne clé : cherchez à nouveau pour intégrer ce qui reste.',
      busy: 'Le réseau était occupé. Attendez une minute avant de chercher à nouveau.',
      tokens_one:
        '{{count}} sortie d’un satoshi ressemble à un jeton et est restée où elle était. Gardez l’ancienne clé pour y accéder.',
      tokens_many:
        '{{count}} de sorties d’un satoshi ressemblent à des jetons et sont restées où elles étaient. Gardez l’ancienne clé pour y accéder.',
      tokens_other:
        '{{count}} sorties d’un satoshi ressemblent à des jetons et sont restées où elles étaient. Gardez l’ancienne clé pour y accéder.',
      dust_one: '{{count}} pièce valait moins que les frais de déplacement, et est restée.',
      dust_many: '{{count}} de pièces valaient moins que les frais de déplacement, et sont restées.',
      dust_other: '{{count}} pièces valaient moins que les frais de déplacement, et sont restées.',
      other_one: '{{count}} sortie n’est pas un simple paiement et est restée. Gardez l’ancienne clé.',
      other_many: '{{count}} de sorties ne sont pas de simples paiements et sont restées. Gardez l’ancienne clé.',
      other_other: '{{count}} sorties ne sont pas de simples paiements et sont restées. Gardez l’ancienne clé.'
    },
    history: {
      failedTitle: 'Historique non restauré',
      failedBody:
        'La synchronisation n’a pas pu récupérer les paiements et le solde de votre portefeuille. Réessayez, ou ouvrez le portefeuille sans eux. Sans eux, le portefeuille peut sembler vide ici, mais votre argent est toujours sur la blockchain.',
      skip: 'Continuer sans historique',
      stillFailed: 'La synchronisation ne répond toujours pas. Réessayez dans une minute.',
      skipped:
        'Votre portefeuille est ouvert, sans son historique. Votre solde et vos paiements passés peuvent manquer ici. Votre argent est toujours sur la blockchain.',
      restored: 'Vos paiements et contacts sont revenus de la synchronisation.',
      restoredUnchecked:
        'Votre historique est revenu de la synchronisation, mais sa partie la plus récente n’a pas pu être vérifiée. Elle rattrapera son retard.',
      noBackup: 'Il n’y avait aucun historique de synchronisation pour ce portefeuille : il repart donc de zéro.',
      noSeed:
        'Ce portefeuille n’a pas de phrase de récupération, donc aucun historique de synchronisation. Il repart de zéro.',
      pending: 'Son historique est peut-être encore en route. Vérifiez votre solde et vos paiements dans un instant.'
    },
    sheet: {
      titleAck: 'Sauvegarder',
      titleSlices: 'Parts de clé',
      titlePhrase: 'Phrase de récupération',
      titleVerify: 'Vérifiez votre sauvegarde',
      titleYourSlices: 'Vos parts de clé',
      titleCheckSlices: 'Vérifiez vos parts',
      titleDone: 'Sauvegarde',
      cantConfirm: 'Impossible de confirmer votre identité. Réessayez quand vous êtes prêt.',
      notRecorded: 'Votre sauvegarde n’a pas pu être enregistrée. Vérifiez votre connexion et réessayez.',
      printCancelled: 'L’impression a été annulée. Rien n’a été enregistré.',
      cantSplit:
        'La phrase de 24 mots de ce portefeuille ne peut pas être répartie en parts. Sauvegardez-le plutôt avec la phrase.',
      twoThings: 'Sauvegardez deux choses',
      needsBoth: 'Un nouveau téléphone a besoin des deux.',
      partKey: '1 · VOTRE CLÉ',
      keyLine: 'Ouvre votre portefeuille. Gardez-en une, ou les deux pour plus de sécurité. Vous seul le pouvez.',
      showPhrase: 'Afficher ma phrase',
      showSlices: 'Afficher mes parts',
      partData: '2 · LES DONNÉES DE VOTRE PORTEFEUILLE',
      dataLine: 'Vos paiements et contacts, que votre clé seule ne peut pas restaurer.',
      onByDefault: 'Activé par défaut',
      syncOff: 'Désactivée : activez-la, ou gardez votre propre copie ci-dessous',
      exporting: 'Exportation…',
      export: 'Exporter une copie',
      exportNote: 'Non chiffrée : gardez-la en lieu privé. Paramètres › Avancé la remet en place.',
      confirming: 'Confirmation de votre identité…',
      hexIntro:
        'Ce portefeuille a été restauré à partir d’une clé : c’est donc elle que vous notez. Copiez-la avec soin, quatre caractères à la fois.',
      wordsIntro: 'Notez-les quatre par quatre. Touchez les mots pour les voir en grand.',
      showLarge: 'Afficher tous les mots en grand',
      hideAgain: 'Masquer à nouveau',
      copyPhrase: 'Copier la phrase de récupération',
      printPhrase: 'Imprimer la phrase de récupération',
      print: 'Imprimer',
      keepingSafe: 'La garder en sécurité',
      writtenIt: 'Je l’ai notée',
      writeFour: 'Notez-les, 4 par 4',
      pickWords: 'Choisissez les bons mots pour prouver que vous avez bien conservé votre phrase.',
      wordNum: 'Mot n° {{n}}',
      notWord: 'Ce n’est pas le mot n° {{n}}. Vérifiez votre papier.',
      saving: 'Enregistrement…',
      confirm: 'Confirmer la sauvegarde',
      slicesIntro:
        'Votre clé, répartie en trois. N’importe quelles deux rétablissent ce portefeuille.\nChaque part s’imprime sous forme de code QR sur sa propre page.',
      sliceOf: 'Part {{n}} sur 3',
      keepingThemSafe: 'Les garder en sécurité',
      printSlices: 'Imprimer mes 3 parts',
      checkPages:
        'Vérifiez les pages avant de continuer : trois parts, chacune avec son code QR. En scanner deux suffit à rétablir ce portefeuille.',
      allPrinted: 'Les 3 parts sont imprimées. Je les garderai à des endroits différents.',
      printAgain: 'Réimprimer',
      backedUp: 'Portefeuille sauvegardé',
      doneSlices: 'Gardez chaque part à un endroit différent. N’importe quelles deux rétablissent le portefeuille.',
      donePhrase: 'Gardez votre papier en lieu sûr. Vous pouvez revoir les mots ici à tout moment.',
      thisWallet: 'Ce portefeuille',
      whereToKeep: 'Où la garder',
      keepSafe1:
        'Vérifiez que personne ne voit votre écran, même par-dessus votre épaule ou avec une caméra derrière vous.',
      keepSafe2: 'Ne les saisissez jamais sur un site ou dans une application, et ne les partagez pas.',
      keepSafe3: 'Personne de BSV Wallet ne vous les demandera jamais.',
      keepSafe4: 'Ne faites pas de capture d’écran. Les photos peuvent être partagées par erreur.',
      keepSafe5:
        'Les mots copiés restent dans le presse-papiers, où d’autres applications peuvent les lire. Le papier est plus sûr.',
      slicePlace1: 'Gardez celle-ci : papier, à la maison',
      slicePlace2: 'Gardez celle-ci : gestionnaire de mots de passe',
      slicePlace3: 'Gardez celle-ci : une personne de confiance',
      sliceHint1: 'Donnez-en une à quelqu’un de confiance, et expliquez-lui à quoi elle sert.',
      sliceHint2: 'Ne gardez pas une part avec votre téléphone, ni dans votre portefeuille ou votre sac.',
      sliceHint3: 'Des étiquettes neutres seulement : rien qui dise « crypto » ou « portefeuille ».',
      sliceHint4: 'Vérifiez une fois par an que vous pouvez encore en retrouver au moins deux.',
      storeHint1:
        'Gardez le papier dans un endroit auquel vous seul avez accès, comme un tiroir verrouillé ou un coffre-fort.',
      storeHint2: 'Ne le gardez pas avec votre téléphone, ni dans votre portefeuille ou votre sac.',
      storeHint3: 'Écrivez une seconde copie et gardez-la ailleurs, en cas d’incendie ou d’inondation.',
      storeHint4: 'Ne l’étiquetez pas « crypto » ou « portefeuille ». Un papier banal attire moins l’attention.',
      storeHint5: 'Ne la saisissez jamais sur votre téléphone ou ordinateur, pas même dans des notes.',
      storeHint6: 'Dites à quelqu’un de confiance où elle se trouve, mais pas ce qu’elle contient.'
    },
    import: {
      title: 'Importer un portefeuille',
      titleDone: 'Portefeuille importé',
      titleOld: 'L’argent d’un ancien portefeuille',
      ownBackup:
        'Il s’agit d’une sauvegarde BSV Wallet, et ce téléphone a déjà un portefeuille. L’importation ne remplace jamais un portefeuille. Pour restaurer cette sauvegarde, sauvegardez ce portefeuille, puis oubliez-le dans Paramètres › Oublier le portefeuille.',
      electrumSeed:
        'Ces mots sont dans le format propre à ElectrumSV, que BSV Wallet ne peut pas lire. Dans ce portefeuille, envoyez les pièces vers votre adresse BSV Wallet, ou exportez une clé privée et importez-la ici.',
      unrecognised:
        'Ce n’est pas une phrase de récupération ou une clé privée que BSV Wallet reconnaît. Vérifiez les mots et leur ordre.',
      looksKey: 'Une clé privée',
      looksPhrase: 'Une phrase de {{n}} mots',
      looksSlice: 'Une part de clé',
      looksSlices: '{{n}} parts de clé',
      kind: {
        w12: 'Phrase de 12 mots',
        w24: 'Phrase de 24 mots',
        key: 'Clé privée',
        slices: 'Parts de clé'
      },
      example: {
        w12: 'Afficher un exemple de phrase de 12 mots',
        w24: 'Afficher un exemple de phrase de 24 mots',
        key: 'Afficher un exemple de clé privée'
      },
      scanYourSlices: 'Scannez vos parts de clé',
      tapToTry: '{{label}} · touchez pour essayer',
      watermarkW12: 'Collez vos 12 mots…',
      watermarkW24: '…ou vos 24 mots…',
      watermarkKey: '…ou une clé privée…',
      watermarkSlices: '…ou scannez deux parts de clé',
      watermarkSlicesEg: 'deux de vos trois codes QR, au choix',
      placeholder: '{{what}}\n\nEx. : {{typed}}',
      headHere: 'Intégrez vos pièces',
      head: 'Retrouvez votre portefeuille',
      introHere:
        'Collez la phrase de récupération ou la clé privée d’un autre portefeuille BSV, ou scannez le code QR d’une clé privée. Ses pièces passent dans le portefeuille de ce téléphone. Rien ici n’est remplacé.',
      intro:
        'Collez votre phrase de récupération ou votre clé privée, ou scannez deux de vos trois parts de clé ou le code QR d’une clé privée. Les mots ou la clé d’un autre portefeuille BSV fonctionnent aussi : leurs pièces passent dans celui-ci.',
      whatHave: 'Que possédez-vous ?',
      kindOfBackup: 'Type de sauvegarde',
      fieldLabel: 'Phrase de récupération ou clé privée',
      hideKey: 'Masquer la clé',
      showKey: 'Afficher la clé',
      keepGoingHex: 'Continuez… une clé privée fait 64 caractères',
      keepGoingKey: 'Continuez… cela ressemble à une clé privée',
      restoreAnyway: 'Ce sont mes mots BSV Wallet : restaurer quand même ce portefeuille',
      scanSlices: 'Scanner les parts de clé',
      scanQr: 'Scanner un code QR',
      scanKeyHere: 'Scannez le code QR d’une clé privée d’un autre portefeuille.',
      biometricRefused:
        'Votre téléphone n’a pas autorisé l’enregistrement du portefeuille. Réessayez et confirmez votre identité.',
      importFailed: 'Le portefeuille n’a pas pu être importé. Vérifiez ce que vous avez saisi et réessayez.',
      openFailed: 'Le portefeuille n’a pas pu être ouvert. Réessayez.',
      needWallet:
        'Créez d’abord un portefeuille. Importez ensuite cette clé depuis Vos portefeuilles › Importer un portefeuille, et ses pièces passeront dedans.',
      noNetwork: 'Une clé privée ne peut pas être intégrée sur ce réseau.',
      wrongNetwork:
        'Cette clé est pour {{key}}, et ce portefeuille est sur {{wallet}}. Changez d’abord le réseau dans Paramètres › Avancé.',
      keyOnlyUnmovable:
        'Cette clé ne contient que des pièces qui ne peuvent pas être déplacées : jetons, ou montants inférieurs aux frais.',
      keyNoCoins: 'Cette clé n’a aucune pièce à intégrer.',
      keyCheckFailed:
        'Cette clé n’a pas pu être vérifiée pour le moment. Rien n’a été modifié. Vérifiez votre connexion et réessayez.',
      wordsCheckFailed:
        'Ces mots n’ont pas pu être vérifiés pour le moment. Rien n’a été modifié. Vérifiez votre connexion et réessayez.',
      recheckFailed: 'Cela n’a pas pu être vérifié pour le moment. Réessayez dans une minute.',
      notSlice: 'Ce n’est pas une part de clé.',
      sliceScanned: 'Part {{n}} sur {{total}} scannée. Scannez-en une autre. {{hint}}',
      scanOne: 'Scannez une part de clé ou le code QR d’une clé privée. {{hint}}',
      nothingLeft: 'Il ne reste rien à intégrer',
      noCoinsFound: 'Aucune pièce trouvée',
      wordsOnlyUnmovable:
        'Ces mots ne contiennent que des jetons, ou des montants inférieurs aux frais de déplacement. Rien n’a été modifié.',
      wordsNoCoins: 'Aucun ancien portefeuille ne détient de pièces sous ces mots. Rien n’a été modifié.',
      nowhere: 'Nulle part où chercher',
      oldFromKey:
        'Ce portefeuille a été créé à partir d’une clé privée, pas de mots : aucun ancien portefeuille n’a donc gardé de pièces sous celle-ci.',
      oldNoNetwork: 'Les anciennes pièces ne peuvent pas être recherchées sur ce réseau.',
      nothingFound: 'Rien trouvé',
      oldOnlyUnmovable:
        'Seuls des jetons, ou des montants inférieurs aux frais de déplacement, se trouvent sous ces mots dans un ancien portefeuille.',
      oldNoCoins: 'Aucun ancien portefeuille ne détient de pièces sous les mots de ce portefeuille.',
      didntFinish: 'Cela ne s’est pas terminé',
      lookFailed: 'La recherche n’a pas pu aboutir pour le moment. Rien n’a été modifié. Réessayez dans une minute.',
      looking: 'Recherche de vos pièces',
      checkingOld: 'Recherche des anciens portefeuilles que votre phrase peut ouvrir.',
      foundSoFar: '{{amount}} trouvés jusqu’ici',
      takesMinute:
        'Cela peut prendre une minute. Les anciens portefeuilles gardent des pièces à de nombreux endroits, et chacun est vérifié. Rien n’est encore modifié.',
      found: '{{amount}} trouvés',
      yourWallet: 'votre portefeuille',
      previewRestore:
        'Ces mots viennent d’un autre portefeuille. Ils deviennent votre portefeuille sur ce téléphone, et les pièces qu’ils détiennent y passent.',
      previewKey:
        'Cette clé vient d’un autre portefeuille. Ses pièces passent dans {{name}}, et la clé elle-même n’est pas conservée.',
      previewOld:
        'Un ancien portefeuille gardait ces pièces sous les mots de ce portefeuille. Elles passent dans {{name}}.',
      previewWords:
        'Ces mots viennent d’un autre portefeuille. Ses pièces passent dans {{name}}. Rien sur ce téléphone n’est remplacé.',
      from: 'De {{name}}',
      coinsFound: 'Pièces trouvées',
      feeAbout: 'Frais de réseau, environ',
      into: 'Vers',
      yourPhoneWallet: 'Votre portefeuille sur ce téléphone',
      youGet: 'Vous recevez environ',
      staysKey_one:
        '{{count}} sortie reste où elle est : jetons, ou montants inférieurs aux frais. Gardez l’ancienne clé pour y accéder.',
      staysKey_many:
        '{{count}} de sorties restent où elles sont : jetons, ou montants inférieurs aux frais. Gardez l’ancienne clé pour y accéder.',
      staysKey_other:
        '{{count}} sorties restent où elles sont : jetons, ou montants inférieurs aux frais. Gardez l’ancienne clé pour y accéder.',
      staysWords_one:
        '{{count}} sortie reste où elle est : jetons, ou montants inférieurs aux frais. Gardez les anciens mots pour y accéder.',
      staysWords_many:
        '{{count}} de sorties restent où elles sont : jetons, ou montants inférieurs aux frais. Gardez les anciens mots pour y accéder.',
      staysWords_other:
        '{{count}} sorties restent où elles sont : jetons, ou montants inférieurs aux frais. Gardez les anciens mots pour y accéder.',
      spendsKey:
        'Cela dépense chaque pièce de cette clé. N’utilisez plus la clé ensuite : un paiement envoyé vers elle plus tard n’arrive pas dans ce portefeuille.',
      spendsWords:
        'Cela dépense chaque pièce de ces mots. N’utilisez plus ces mots, ni le portefeuille dont ils viennent, ensuite : un paiement envoyé là plus tard n’arrive pas dans ce portefeuille.',
      bringIn: 'Les intégrer',
      oneDevice: 'Utilisez ce portefeuille sur un seul appareil',
      stopPhrase:
        'Avant de continuer, cessez d’utiliser cette phrase de récupération sur tout autre appareil. Une fois restaurée, utilisez-la uniquement sur ce téléphone.',
      stopWallet:
        'Avant de continuer, cessez d’utiliser ce portefeuille sur tout autre appareil. Une fois restauré, utilisez-le uniquement sur ce téléphone, que vous le restauriez avec des mots, une clé privée ou des parts de clé.',
      multiDevice:
        'Utiliser le même portefeuille sur plusieurs appareils peut empêcher les paiements et les soldes de fonctionner correctement. Conservez votre sauvegarde de récupération en lieu sûr.',
      promisePhrase: 'Je n’utiliserai plus cette phrase de récupération sur aucun autre appareil.',
      promiseWallet: 'Je n’utiliserai plus ce portefeuille sur aucun autre appareil.',
      restore: 'Restaurer le portefeuille',
      moving: 'Déplacement de vos pièces',
      keepOpen: 'Gardez BSV Wallet ouvert jusqu’à la fin.',
      movedSoFar: '{{amount}} déplacés jusqu’ici',
      onItsWay: '{{amount}} en cours d’arrivée',
      sweptNote: 'Dans {{name}}. Frais de réseau : {{fee}}. Visible dans Activité, et réglé comme tout paiement.',
      lookAgain: 'Chercher à nouveau',
      restoring: 'Restauration de votre portefeuille',
      stepSlices: 'Assemblage de vos parts de clé',
      stepWords: 'Vérification de vos {{n}} mots',
      stepKey: 'Vérification de votre clé privée',
      stepFinding: 'Recherche de votre portefeuille',
      stepHistory: 'Restauration du solde et de l’historique',
      stepReady: 'Portefeuille prêt',
      historyOf: 'Historique {{n}} sur {{total}}',
      isBack: '{{name}} est de retour',
      yourWalletCap: 'Votre portefeuille',
      syncBackup: 'Sauvegarde Sync',
      syncBackupState: 'Sauvegarde Sync : {{state}}',
      notBackup: 'Pas une sauvegarde',
      checking: 'Vérification',
      nothing: 'Rien',
      state: {
        notBackup: 'pas une sauvegarde',
        checking: 'vérification',
        waiting: 'en attente'
      },
      rowState: '{{name}}, chemin {{path}} : {{value}}',
      foundCoins_one: '{{count}} pièce trouvée · {{amount}}',
      foundCoins_many: '{{count}} de pièces trouvées · {{amount}}',
      foundCoins_other: '{{count}} pièces trouvées · {{amount}}',
      sweeping: 'Transfert',
      sent: 'Envoyé',
      failed: 'Échoué',
      nothingToMove: 'Rien à déplacer',
      transaction: 'Transaction',
      transactionOf: 'Transaction {{n}} sur {{total}}',
      coinCount_one: '{{count}} pièce',
      coinCount_many: '{{count}} de pièces',
      coinCount_other: '{{count}} pièces',
      lineLabel: '{{label}} : {{value}}'
    }
  },
  prefs: {
    paidToast: {
      named: '{{name}} vous a payé',
      anon: 'Vous avez été payé',
      justNow: 'Arrivé à l’instant',
      withNote: '« {{note}} » · Arrivé à l’instant',
      inActivity: 'Il est maintenant dans votre activité'
    },
    notifyPrompt: {
      title: 'Notifications',
      heading: 'Être averti quand vous êtes payé',
      body: 'Ensuite, votre téléphone demandera d’autoriser les notifications. BSV Wallet pourra ainsi vous prévenir dès qu’un paiement arrive, même quand l’application est fermée.'
    },
    about: {
      title: 'Pourquoi BSV Wallet',
      heading: 'De l’argent qui circule comme un message.',
      sub: 'Plus rapide et moins cher qu’un paiement par carte bancaire, et vous seul le détenez.',
      foundOdd: 'Quelque chose d’étrange ?',
      versus: {
        cost: {
          value: '<1 ¢',
          label: 'par paiement',
          rival: 'Cartes bancaires :',
          rivalValue: '3 % + 30¢'
        },
        speed: {
          value: 'Secondes',
          label: 'pour régler',
          rival: 'Cartes bancaires :',
          rivalValue: 'jours'
        },
        details: {
          value: '0',
          label: 'informations personnelles',
          rival: 'Autres :',
          rivalValue: 'e-mail, pièce d’identité'
        }
      },
      reasons: {
        instant: {
          title: 'Instantané, comme l’argent liquide',
          body: 'L’argent arrive en quelques secondes, à tout moment, partout.'
        },
        cheap: {
          title: 'Gardez plus de votre argent',
          body: 'Moins d’un centime par paiement, et non 3 % + 0,30 $ comme une carte bancaire.'
        },
        handle: {
          title: 'Aucune compétence crypto requise',
          body: 'Payez un pseudo comme @john, pas une longue adresse.'
        },
        yours: {
          title: 'À vous, et rien qu’à vous',
          body: 'Ni e-mail, ni téléphone, ni pièce d’identité. Vous seul détenez les clés.'
        },
        locked: {
          title: 'Verrouillé pour vous',
          body: 'Le Face ID ou le code de votre téléphone protège les clés.'
        },
        alerts: {
          title: 'Toujours informé',
          body: 'Une alerte pour chaque paiement, dès son arrivée.'
        }
      }
    },
    help: {
      title: 'Aide et assistance',
      description: 'Réponses à ce que l’on demande le plus.',
      quickHeading: 'RÉPONSES RAPIDES',
      feedbackTitle: 'Envoyer un commentaire',
      feedbackBody: 'Dites à l’équipe ce qui fonctionne et ce qui ne fonctionne pas',
      foundOdd: 'Quelque chose d’étrange ?',
      payments: {
        q: 'Combien de temps prennent les paiements ?',
        a: 'Les paiements entre utilisateurs de BSV Wallet arrivent en quelques secondes, à toute heure. Activité affiche le statut réel de chacun jusqu’à son règlement.'
      },
      fees: {
        q: 'Quels sont les frais ?',
        a: 'BSV Wallet ne vous facture rien pour envoyer ou recevoir. Chaque paiement comporte de petits frais de réseau, généralement bien inférieurs à un centime.'
      },
      safe: {
        q: 'Mon argent est-il en sécurité ?',
        a: 'Vous seul détenez les clés de votre portefeuille. Elles sont sur ce téléphone, derrière son Face ID ou son code, et votre phrase de récupération ou vos parts de clé les ramènent sur un autre. BSV Wallet ne peut ni voir ni déplacer votre argent.'
      },
      newPhone: {
        q: 'Comment passer à un nouveau téléphone ?',
        a: 'Sur le nouveau téléphone, touchez « Déjà utilisé BSV Wallet ? Se connecter », puis saisissez votre phrase de récupération ou scannez deux de vos parts de clé. La synchronisation récupère vos paiements et contacts.'
      },
      wrongPerson: {
        q: 'J’ai envoyé de l’argent à la mauvaise personne',
        a: 'Les paiements ne peuvent pas être annulés une fois envoyés : demandez donc à la personne de vous le renvoyer. Un paiement encore en attente d’envoi peut être annulé depuis ses détails dans Activité.'
      },
      yubikey: {
        q: 'Quelles YubiKeys fonctionnent avec mon coffre ?',
        a: 'Utilisez des YubiKeys compatibles NFC, que vous posez au dos du téléphone. Un iPhone ne peut lire une YubiKey que par NFC. Une clé qui se branche uniquement en USB-C fonctionne sur Android mais ne peut pas ouvrir votre coffre sur un iPhone. Si vous pouvez un jour utiliser un iPhone, configurez au moins une clé NFC.'
      }
    },
    forget: {
      title: 'Êtes-vous sûr ?',
      questionAll: 'Oublier les {{total}} portefeuilles de cet appareil ?',
      questionOne: 'Oublier ce portefeuille sur cet appareil ?',
      points: {
        safe: {
          title: 'Votre argent reste en sécurité.',
          body: 'Il est sur la blockchain, pas sur ce téléphone.'
        },
        phrase: {
          title: 'La phrase de récupération est le seul moyen de revenir.',
          body: 'Ses 12 mots (ou deux de ses parts de clé) le restaurent sur n’importe quel téléphone, avec tous les portefeuilles qui en sont issus.'
        },
        startOver: {
          title: 'Vous repartirez de zéro.',
          body: 'L’application revient à l’écran d’accueil.'
        }
      },
      notBackedUp: 'Ce portefeuille n’est pas sauvegardé.',
      notBackedUpBody: 'Sans sa phrase de récupération, l’argent est perdu.',
      backUpNow: 'Sauvegarder maintenant',
      confirmAll: 'J’ai sauvegardé la phrase de récupération que ces portefeuilles partagent',
      confirmOne: 'J’ai sauvegardé la phrase de récupération de ce portefeuille',
      buttonAll: 'Oublier tous les portefeuilles',
      buttonOne: 'Oublier le portefeuille',
      toastAll: 'Tous les portefeuilles oubliés sur cet appareil',
      toastAllBody: 'Retrouvez-les à tout moment avec la phrase de récupération.',
      toastOne: 'Portefeuille oublié sur cet appareil',
      toastOneBody: 'Retrouvez-le à tout moment avec la phrase de récupération.',
      failed: 'Le portefeuille n’a pas pu être entièrement supprimé de ce téléphone. Réessayez.'
    },
    remove: {
      titleBlocked: '{{name}} ne peut pas encore être oublié',
      titleAsk: 'Oublier {{name}} ?',
      body: '{{name}} sera retiré de ce téléphone, et vos autres portefeuilles restent. Il ne contient rien, et votre phrase de récupération peut le ramener.',
      handleNote:
        'Son pseudo {{handle}} sera libéré. Personne d’autre ne peut le réclamer pendant 30 jours ; ensuite, tout le monde le peut.',
      button: 'Oublier {{name}}',
      toast: '{{name}} oublié sur cet appareil',
      toastBody: 'Votre phrase de récupération peut le ramener.',
      problem: {
        funds: 'Il contient encore de l’argent ou des stablecoins. Envoyez-les d’abord vers un autre portefeuille.',
        pending:
          'Un paiement est encore en cours, ou en attente d’envoi ou de crédit. Réessayez une fois que tout est réglé.',
        network:
          'Il contient aussi de l’argent ou des paiements inachevés sur un autre réseau. Passez-le sur ce réseau, videz-le là-bas, puis réessayez.',
        check: 'Ce portefeuille n’a pas pu être vérifié : rien n’a donc été supprimé. Réessayez.',
        offline: 'Connectez-vous à Internet pour oublier un portefeuille.',
        handle:
          'Son pseudo n’a pas pu être libéré, ou une modification est encore en cours. Vérifiez votre connexion et réessayez. Rien n’a été supprimé.',
        failed: 'Ce portefeuille n’a pas pu être oublié. Réessayez.'
      }
    },
    currency: {
      titleAsking: 'Quelle monnaie ?',
      descriptionAsking:
        'Les reçus et relevés convertissent le bitcoin au taux du jour. Choisissez la monnaie de votre comptabilité. Les Paramètres permettent de la changer plus tard.',
      title: 'Devise d’affichage',
      description: 'Votre solde total et les conversions sont affichés dans cette devise.',
      toast: 'Totaux désormais affichés en {{code}}',
      rowLabel: '{{name}}, {{code}}',
      thisPhone: 'Ce téléphone · {{code}}'
    },
    export: {
      title: 'Exporter pour la comptabilité',
      description: 'Les paiements de ce portefeuille, sous forme de fichier à partager.',
      headingPeriod: 'PÉRIODE',
      headingPayments: 'PAIEMENTS',
      headingAmounts: 'MONTANTS',
      headingFormat: 'FORMAT',
      headingRecent: 'RÉCENTS',
      periods: {
        last30: '30 derniers jours',
        thisYear: 'Cette année',
        allTime: 'Depuis toujours',
        custom: 'Période personnalisée'
      },
      types: {
        all: 'Tous les paiements',
        received: 'Reçu',
        sent: 'Envoyé'
      },
      formats: {
        csv: {
          label: 'Tableur (CSV)',
          hint: 'S’ouvre dans Excel, Numbers ou Google Sheets'
        },
        pdf: {
          label: 'Relevé (PDF)',
          hint: 'À lire, imprimer ou transmettre'
        }
      },
      inCurrency: 'En {{code}}',
      inMoney: 'En monnaie',
      inBsv: 'En BSV',
      preparing: 'Préparation…',
      counting: 'Comptage…',
      nothing: 'Rien à exporter',
      exportCount_one: 'Exporter {{count}} paiement',
      exportCount_many: 'Exporter {{count}} de paiements',
      exportCount_other: 'Exporter {{count}} paiements',
      ready: 'Exportation prête',
      saved_one: '{{count}} paiement enregistré en {{format}}.',
      saved_many: '{{count}} de paiements enregistrés en {{format}}.',
      saved_other: '{{count}} paiements enregistrés en {{format}}.',
      setsAgain: 'Les redéfinit',
      showBitcoinOnly: 'Afficher uniquement le bitcoin',
      range: '{{from}} – {{to}}',
      start: 'Début',
      today: 'aujourd’hui',
      recentLine_one: '{{wallet}} · {{count}} paiement · {{when}}',
      recentLine_many: '{{wallet}} · {{count}} de paiements · {{when}}',
      recentLine_other: '{{wallet}} · {{count}} paiements · {{when}}',
      none: 'Aucun paiement à exporter',
      failed: 'L’exportation n’a pas pu être créée. Réessayez.'
    },
    statement: {
      documentTitle: 'Relevé BSV Wallet',
      kind: 'Relevé de compte',
      wallet: 'Portefeuille',
      period: 'Période',
      network: 'Réseau',
      networkMain: 'Bitcoin SV mainnet',
      networkTest: 'Bitcoin SV testnet',
      made: 'Établi le {{date}}',
      received: 'Reçu',
      sent: 'Envoyé',
      net: 'Net',
      balanceToday: 'Solde aujourd’hui',
      running: 'Relevé de compte · {{wallet}} · {{period}}',
      thisWallet: 'Ce portefeuille',
      columnDate: 'Date',
      columnPayment: 'Paiement',
      columnCounterparty: 'Contrepartie',
      columnStatus: 'Statut',
      fee: 'frais {{amount}}',
      netForPeriod: 'Net sur la période',
      paymentCount_one: '{{count}} paiement',
      paymentCount_many: '{{count}} de paiements',
      paymentCount_other: '{{count}} paiements',
      theStart: 'le début',
      today: 'aujourd’hui',
      range: '{{from}} – {{to}}',
      paymentSent: 'Paiement envoyé',
      paymentReceived: 'Paiement reçu',
      footMade:
        'Établi sur ce téléphone par BSV Wallet le {{date}}, à partir de l’historique propre à ce portefeuille.',
      footPublic:
        'Chaque paiement ici figure sur la blockchain publique : l’identifiant sous chacun est sa transaction, que chacun peut consulter.',
      footRateToday:
        'Les montants en {{currency}} utilisent le taux enregistré par ce téléphone au moment du paiement, et le taux du jour quand il n’en a gardé aucun.',
      footRateEach:
        'Les montants en {{currency}} sont convertis au taux enregistré par ce téléphone au moment de chaque paiement.',
      footBitcoin: 'Le montant en bitcoin à côté de chaque somme est celui, exact, que la blockchain enregistre.',
      footPending: 'Les paiements encore en route sont inclus et signalés.',
      csv: {
        date: 'Date',
        direction: 'Sens',
        description: 'Description',
        counterparty: 'Contrepartie',
        counterpartyId: 'ID de la contrepartie',
        feeSatoshis: 'Frais (satoshis)',
        status: 'Statut',
        transactionId: 'ID de transaction',
        received: 'Reçu',
        sent: 'Envoyé'
      }
    },
    advanced: {
      title: 'Avancé',
      description: 'Réseau, diffusion et outils de développement',
      network: 'Réseau',
      switching: 'Changement…',
      arc: 'Point d’accès ARC',
      messageBox: 'Serveur de boîte de messages',
      off: 'Désactivées',
      configured: 'Configuré',
      autoSpend: 'Limite de dépense automatique',
      trust: 'Réseau de confiance',
      check: 'Vérifier le portefeuille',
      storage: 'Stockage',
      checking: 'Vérification…',
      importData: 'Importer des données de portefeuille',
      importing: 'Importation…',
      fromExport: 'À partir d’une exportation',
      debugging: 'Débogage',
      debuggingValue: 'Journaux et tâches',
      onNetwork: 'Sur {{network}} actuellement',
      switchFailed: 'Le réseau n’a pas changé. Réessayez.',
      importFailed: 'Ce fichier n’a pas été importé.',
      networkDescription: 'Les pièces testnet et teratest n’ont aucune valeur : elles servent à essayer les paiements.',
      arcDescription: 'Où les transactions {{network}} sont diffusées.',
      needsToken: 'Nécessite un jeton',
      customUrl: 'URL personnalisée',
      apiToken: 'Jeton d’API',
      optional: 'Facultatif',
      apply: 'Appliquer',
      resetDefault: 'Rétablir la valeur par défaut',
      tokenAgain: 'Saisissez à nouveau le jeton d’API pour le nouveau point d’accès',
      saveFailed: 'L’enregistrement n’a pas fonctionné. Réessayez.',
      resetFailed: 'La réinitialisation n’a pas fonctionné. Réessayez.',
      boxDescription: 'Nécessaire pour envoyer et recevoir des paiements vers un pseudo.',
      serverUrl: 'URL du serveur',
      useDefault: 'Utiliser la valeur par défaut',
      useNone: 'Ne pas utiliser de serveur',
      spendDescription:
        'Un site connecté peut dépenser jusqu’à ce montant à la fois sans vous demander. 0 la désactive.',
      amount: 'Montant ({{unit}})',
      zeroAmount: '0 {{unit}}'
    },
    appIcons: {
      dragon: 'Dragon'
    },
    feedback: {
      topics: {
        payments: 'Paiements',
        speed: 'Rapidité',
        design: 'Design',
        missing: 'Il manque quelque chose',
        other: 'Autre'
      },
      thanks: 'Merci !',
      ratingsLater: 'Les avis ouvriront dès que BSV Wallet sera sur la boutique.',
      enjoying: 'Vous aimez BSV Wallet ?',
      askBody: 'Dites-nous ce que vous en pensez. Vos commentaires améliorent BSV Wallet.',
      love: 'J’adore',
      dislike: 'Je n’aime pas',
      thanksNote: 'Merci pour votre commentaire',
      thanksNoteBody: 'Cela arrive directement à notre équipe.',
      saveFailed: 'Impossible de l’enregistrer',
      saveFailedBody: 'Réessayez dans un instant.',
      titleHelp: 'Envoyer un commentaire',
      titlePrompt: 'Désolé de l’apprendre',
      bodyHelp:
        'Qu’est-ce qui fonctionne, et qu’est-ce qui ne fonctionne pas ? Cela arrive directement à notre équipe.',
      bodyPrompt: 'Qu’est-ce qui ne fonctionne pas pour vous ? Cela arrive directement à notre équipe.',
      placeholder: 'Dites-nous en plus (facultatif)',
      moreLabel: 'Dites-nous en plus',
      send: 'Envoyer un commentaire'
    },
    signin: {
      notCode: 'Ce n’est pas un code de connexion.',
      expired: 'Ce code a expiré. Demandez-en un nouveau au site web.',
      cantUseWhy: 'Ce code ne peut pas être utilisé : {{reason}}',
      cantUse: 'Ce code ne peut pas être utilisé.'
    },
    address: {
      title: 'Votre adresse BSV',
      description: 'Pour un portefeuille ou un service qui ne peut pas utiliser votre lien de paiement.',
      makeFailed: 'Votre adresse n’a pas pu être créée. Réessayez.',
      testnetWarn: 'Adresse testnet : n’y envoyez pas de pièces mainnet',
      brought: '{{amount}} intégrés à votre portefeuille',
      nothingNew: 'Rien de nouveau à cette adresse pour l’instant',
      checkFailed: 'L’adresse n’a pas pu être vérifiée pour le moment. Réessayez dans un instant.',
      copiedTest: 'Adresse copiée. Testnet uniquement, pas de pièces mainnet',
      copied: 'Adresse copiée',
      qrLabel: 'Code QR. Touchez pour copier votre adresse, {{address}}',
      copyLabel: 'Copier votre adresse, {{address}}',
      note: 'BSV uniquement. Les paiements arrivent tout seuls. Cette adresse ne change pas : vous pouvez la partager une fois et la réutiliser. Les anciennes fonctionnent toujours.',
      noteTest:
        'Une adresse testnet. BSV uniquement. Les paiements arrivent tout seuls. Cette adresse ne change pas : vous pouvez la partager une fois et la réutiliser. Les anciennes fonctionnent toujours.',
      receivedHere: '{{amount}} reçus ici',
      checking: 'Vérification…',
      checkNow: 'Vérifier les paiements maintenant'
    },
    setupClip: {
      ios: 'Un enregistrement du parcours dans Réglages, Apps, Safari, Extensions, chaque ligne entourée au moment où elle est touchée',
      android:
        'Un enregistrement d’une page dans Chrome payée depuis ce portefeuille : la page demande, le portefeuille montre ce qui est demandé, vous approuvez, et le navigateur revient'
    }
  },
  vaultPqc,
  vault: {
    title: 'Coffre',
    firstWalletOnly: 'Le coffre n’existe que sur le premier portefeuille de ce téléphone.',
    page: {
      setupInfo:
        'Votre coffre garde l’épargne derrière vos YubiKeys. Rien ne sort sans que l’une d’elles soit approchée de votre téléphone et touchée sur son contact.',
      overviewInfo:
        'Épargne gardée à part des dépenses courantes. Déposer ou retirer de l’argent nécessite l’une de vos YubiKeys.',
      backUpFirst: 'Sauvegardez d’abord ce portefeuille. Sa phrase de récupération est ce qui ramène un coffre.',
      connectTitle: 'Connectez vos YubiKeys',
      connectBody:
        'Votre coffre s’ouvre avec une YubiKey. Vous en configurez deux, une à utiliser et une de secours : gardez-les en lieu sûr.',
      whatsAYubiKey: 'Qu’est-ce qu’une YubiKey ?',
      aboutKeyDescription: 'Une petite clé matérielle qui prouve que c’est bien vous.',
      seeYubikeys: 'Voir les YubiKeys sur yubico.com',
      setUp: 'Configurer votre coffre',
      restoreExisting: 'Restaurer un coffre que vous avez déjà',
      inYourVault: 'DANS VOTRE COFFRE',
      inYourVaultHidden: 'Dans votre coffre, masqué',
      inYourVaultAmount: 'Dans votre coffre, {{amount}} BSV',
      protectedBy: 'Protégé par vos YubiKeys',
      recentMoves: 'DERNIERS MOUVEMENTS',
      keysAndRecovery: 'Clés et récupération',
      moveIn: 'Déposer de l’argent',
      takeOut: 'Retirer de l’argent',
      movedToVault: 'Déplacé vers le coffre',
      movedToSpending: 'Déplacé vers le solde courant'
    },
    choose: {
      terms: 'Un coffre verrouille l’argent avec vos propres YubiKeys. N’importe laquelle l’ouvre.',
      title: 'Choisissez votre protection',
      body: 'Vous faites ce choix une seule fois pour ce coffre.',
      how: 'Comment il vous protège',
      limit: 'À savoir',
      use: 'Utilisation',
      pick: 'Choisissez-le si',
      ecdsa: {
        name: 'ECDSA avec une YubiKey',
        line: 'La clé ne quitte jamais votre YubiKey.',
        what: 'Qu’est-ce que l’ECDSA ?',
        how: 'ECDSA est le type de signature qui protège aujourd’hui la plupart de l’argent numérique. Votre YubiKey garde la clé et ne la donne jamais. Votre téléphone lui envoie le paiement, et la YubiKey renvoie une signature. Un logiciel malveillant sur votre téléphone n’a aucune clé à voler.',
        limit:
          'Un ordinateur quantique assez puissant, ou une faille que personne n’a rendue publique, pourrait un jour casser ECDSA. À ce jour, personne n’est connu pour en être capable.',
        use: 'À chaque retrait, vous saisissez le code PIN de la clé et vous la touchez. Vous pouvez ajouter ou remplacer des clés plus tard.',
        pick: 'Le plus important pour vous est que la clé reste hors de votre téléphone.'
      },
      pqc: {
        name: 'Post-quantique',
        line: 'Conçu pour résister aux ordinateurs quantiques.',
        what: 'Qu’est-ce que la cryptographie post-quantique ?',
        how: 'C’est une cryptographie conçue pour résister aux ordinateurs quantiques. Ce coffre ajoute à la signature habituelle une seconde signature, fondée sur le hachage. L’argent ne bouge qu’avec les deux : casser ECDSA seul n’ouvre pas le coffre.',
        limit:
          'C’est votre téléphone qui produit cette signature, pas la YubiKey. Des secrets se trouvent un instant dans la mémoire du téléphone, à la configuration et à chaque retrait. Un logiciel malveillant présent à ce moment-là pourrait les copier.',
        use: 'Un seul contact avec une clé suffit pour retirer de l’argent, sans code PIN. Vous choisissez les clés à la configuration et ne pouvez pas en ajouter ni en remplacer ensuite. La configuration efface aussi le contenu des emplacements tactiles de chaque clé.',
        pick: 'Vous craignez davantage que l’ECDSA soit cassé qu’un logiciel malveillant sur votre téléphone.'
      },
      restoreTitle: 'Quel coffre voulez-vous récupérer ?'
    },
    aboutKey: {
      money: {
        h: 'Une clé pour votre argent',
        p: 'Une YubiKey est un petit appareil fabriqué par Yubico, de la taille d’une clé de maison. Elle se branche en USB-C ou se pose contre votre téléphone (NFC). Sur un iPhone, seul le contact NFC fonctionne : choisissez donc des clés avec NFC si vous pouvez un jour en utiliser un. Pas de pile, rien à recharger.'
      },
      opens: {
        h: 'Comment elle ouvre votre coffre',
        p: 'Posez-la au dos de votre téléphone ou branchez-la, saisissez son PIN, puis touchez le contact doré quand elle clignote. Ce contact est l’approbation : sans la clé en main, le coffre reste fermé.'
      },
      safer: {
        h: 'Pourquoi c’est plus sûr',
        p: 'Le secret à l’intérieur ne peut pas être copié, piraté par hameçonnage ni lu par une application. Même quelqu’un qui a votre téléphone et votre code ne peut pas ouvrir le coffre sans la clé.'
      },
      which: {
        h: 'Laquelle choisir',
        p: 'Choisissez une YubiKey 5 avec NFC. Une clé qui se branche uniquement en USB-C ne fonctionne pas sur un iPhone. Vous en configurez deux, pour que perdre l’une ne vous bloque jamais : gardez la seconde en lieu sûr.'
      }
    },
    eligibility: {
      noMnemonic:
        'Un coffre nécessite un portefeuille créé à partir d’une phrase de récupération. Ce portefeuille a été restauré à partir d’une clé : il ne peut donc pas en avoir.',
      unknown: 'Impossible de vérifier ce portefeuille. Réessayez.'
    },
    scan: {
      button: 'Analyser la blockchain à la recherche de dépôts',
      scanning: 'Analyse de la blockchain…',
      again: 'Scanner à nouveau',
      noneTitle: 'Aucun coffre trouvé',
      noneBody: 'La blockchain n’affiche aucun dépôt de coffre pour ce portefeuille.',
      apartTitle_one: '1 coffre a été trouvé mais pas restauré',
      apartTitle_many: '{{count}} de coffres ont été trouvés mais n’ont pas été restaurés',
      apartTitle_other: '{{count}} coffres ont été trouvés mais n’ont pas été restaurés',
      apartBody: 'Ils sont mis de côté ci-dessous. Rien n’en a été restauré.',
      unreachableTitle_one: '1 dépôt a été trouvé que vos clés ne peuvent pas ouvrir',
      unreachableTitle_many: '{{count}} de dépôts ont été trouvés que vos clés ne peuvent pas ouvrir',
      unreachableTitle_other: '{{count}} dépôts ont été trouvés que vos clés ne peuvent pas ouvrir',
      unreachableBody: 'Ils appartiennent à une configuration précédente. Rien n’en a été restauré.',
      pendingTitle_one: '1 dépôt attend sa confirmation',
      pendingTitle_many: '{{count}} de dépôts attendent leur confirmation',
      pendingTitle_other: '{{count}} dépôts attendent leur confirmation',
      pendingBody: 'Scannez à nouveau dans quelques minutes, une fois confirmé.',
      foundTitle_one: '1 dépôt trouvé',
      foundTitle_many: '{{count}} de dépôts trouvés',
      foundTitle_other: '{{count}} dépôts trouvés',
      foundBody: 'Ils sont de retour dans votre coffre. Vérifiez vos clés avant de déposer de l’argent.',
      incompleteTitle_one: 'Impossible de vérifier 1 emplacement sur la blockchain',
      incompleteTitle_many: 'Impossible de vérifier {{count}} d’emplacements sur la blockchain',
      incompleteTitle_other: 'Impossible de vérifier {{count}} emplacements sur la blockchain',
      incompleteBody:
        'Certains dépôts peuvent ne pas encore apparaître. Rien n’a été modifié. Scannez à nouveau dans un instant.',
      groupsConflict: 'Coffres correspondant à ce portefeuille',
      groupsApart: 'Mis de côté. Ceux-ci n’ont pas été restaurés.',
      conflictTitle: 'Plusieurs coffres correspondent à ce portefeuille',
      conflictBody:
        'Rien n’a été restauré. Restaurez avec l’une de vos clés, afin que le coffre que cette clé ouvre soit celui que vous récupérez.',
      needsKeyTitle: 'Coffre trouvé',
      needsKeyBody: 'Touchez l’une de ses clés pour le restaurer.',
      groupsNeedKey: 'Trouvé sur la blockchain. Rien n’a encore été restauré.',
      unreachable_one:
        '1 dépôt a été trouvé qu’aucune de vos clés ne peut ouvrir. Il appartient à une configuration précédente.',
      unreachable_many:
        '{{count}} de dépôts ont été trouvés qu’aucune de vos clés ne peut ouvrir. Ils appartiennent à une configuration précédente.',
      unreachable_other:
        '{{count}} dépôts ont été trouvés qu’aucune de vos clés ne peut ouvrir. Ils appartiennent à une configuration précédente.',
      ignoredSmall_one: '1 paiement très modeste vers l’adresse de votre coffre a été ignoré.',
      ignoredSmall_many: '{{count}} de paiements très modestes vers l’adresse de votre coffre ont été ignorés.',
      ignoredSmall_other: '{{count}} paiements très modestes vers l’adresse de votre coffre ont été ignorés.',
      twoSentences: '{{first}}. {{second}}',
      threeSentences: '{{first}}. {{second}} {{third}}',
      date: '{{day}} {{month}} {{year}}',
      months: {
        jan: 'janv.',
        feb: 'févr.',
        mar: 'mars',
        apr: 'avr.',
        may: 'mai',
        jun: 'juin',
        jul: 'juil.',
        aug: 'août',
        sep: 'sept.',
        oct: 'oct.',
        nov: 'nov.',
        dec: 'déc.'
      },
      groupDeposits_one: '1 dépôt, effectué le {{created}}',
      groupDeposits_many: '{{count}} de dépôts, effectués le {{created}}',
      groupDeposits_other: '{{count}} dépôts, effectués le {{created}}',
      groupKeys: 'Clés : {{names}}'
    },
    progress: {
      checked_one: '1 emplacement vérifié · {{percent}} %',
      checked_many: '{{count}} d’emplacements vérifiés · {{percent}} %',
      checked_other: '{{count}} emplacements vérifiés · {{percent}} %'
    },
    setupScan: {
      checking: 'Recherche de votre coffre sur la blockchain…',
      slow: 'Une analyse peut prendre plusieurs minutes. Gardez l’app ouverte pendant ce temps.',
      checkingSlow:
        'Recherche de votre coffre sur la blockchain… Une analyse peut prendre plusieurs minutes. Gardez l’app ouverte pendant ce temps.',
      scanningSlow:
        'Analyse de la blockchain… Une analyse peut prendre plusieurs minutes. Gardez l’app ouverte pendant ce temps.',
      lastScan: 'Dernière analyse : {{when}}',
      restore: 'Restaurer votre coffre',
      setUpAnyway: 'Configurer quand même un nouveau coffre',
      anywayTitle: 'Configurer sans vérification complète ?',
      anywayBody:
        'Nous n’avons pas pu vérifier toute la blockchain. Si vous avez déjà un coffre, restaurez-le d’abord. Un second coffre ne déplace pas l’argent du premier.',
      anywayGo: 'Configurer quand même',
      anywayBack: 'Scanner à nouveau',
      notScannedTitle: 'Configurer sans analyse ?',
      notScannedBody:
        'La blockchain n’a pas été vérifiée pour un coffre antérieur. Si vous avez déjà un coffre, restaurez-le d’abord. Un deuxième coffre ne déplace pas l’argent du premier.',
      notScannedBack: 'Analyser d’abord',
      oldScanTitle: 'Configurer sans nouvelle analyse ?',
      oldScanBody:
        'La blockchain a été vérifiée pour la dernière fois le {{when}}. Si vous avez créé un coffre depuis, restaurez-le d’abord. Un deuxième coffre ne déplace pas l’argent du premier.'
    },
    restore: {
      title: 'Restaurer votre coffre',
      intro: 'Votre phrase de récupération retrouve votre coffre sur la blockchain. L’une de vos YubiKeys le restaure.',
      withKey: 'Restaurer avec une clé',
      withKeyBody:
        'Approchez l’une de vos clés du téléphone. Le coffre que cette clé ouvre est celui que vous récupérez.',
      withKeyTxids: 'Restaurer à partir de ces ID',
      withKeyTxidsBody: 'Approchez l’une de vos clés du téléphone. Elle restaure les dépôts de ces transactions.',
      pinLabel: 'PIN de la clé',
      useThisOne: 'Utiliser celui-ci',
      restored_one: '1 dépôt restauré',
      restored_many: '{{count}} de dépôts restaurés',
      restored_other: '{{count}} dépôts restaurés',
      keyChecked: 'Clé vérifiée. Votre coffre est prêt.',
      forgetTitle: 'Oublier cette configuration sur ce téléphone',
      forgetBody:
        'Cela retire le coffre de ce téléphone uniquement. Vos fonds restent sur la blockchain et un nouveau scan les retrouve.',
      forgetConfirm: 'Oublier',
      forgetDone: 'Configuration oubliée sur ce téléphone',
      phaseScanning: 'Analyse de la blockchain…',
      phaseConnecting: 'Approchez votre clé du téléphone.',
      phaseCheckingPin: 'Lecture de votre clé…',
      phaseTouch: 'Touchez le contact doré de votre clé lorsqu’elle clignote.'
    },
    txid: {
      title: 'Restaurer à partir d’un ID de transaction',
      body: 'Si le scan ne peut pas lire une adresse, cherchez-la dans un explorateur de blocs. Collez l’ID de chaque transaction qui l’a payée.',
      label: 'ID de transaction',
      placeholder: 'Un ID par ligne',
      explorer: 'Rechercher cette adresse',
      button: 'Restaurer à partir de ces ID',
      none: 'Collez au moins un ID de transaction.',
      invalid_one: '1 d’entre eux n’est pas un ID de transaction. Un ID comporte 64 lettres et chiffres.',
      invalid_many: '{{count}} de ceux-ci ne sont pas des ID de transaction. Un ID comporte 64 lettres et chiffres.',
      invalid_other: '{{count}} de ceux-ci ne sont pas des ID de transaction. Un ID comporte 64 lettres et chiffres.',
      tooMany: 'Utilisez au plus {{max}} ID à la fois.'
    },
    key: {
      checked: 'Vérifiée',
      notChecked: 'Non vérifiée sur ce téléphone',
      checkKey: 'Vérifier la clé',
      checkOneFirst: 'Vérifiez d’abord l’une de vos clés. Seule une clé vérifiée peut signer.',
      uncheckedNotice:
        'Ces clés n’ont pas été vérifiées sur ce téléphone : {{names}}. Vérifiez chacune avant de déposer de l’argent, ou retirez-la.',
      discardBody: 'La clé reste sur la YubiKey. Vous pouvez la rajouter.',
      fullBody:
        'Le coffre se verrouille avec cinq clés au plus. Retirez une clé que vous n’utilisez plus. La nouvelle clé est activée en même temps.',
      stagedStatus: 'Pas encore active',
      activateRelock: 'Activer (nécessite un reverrouillage)',
      activateEmpty: 'Confirmez avec l’une de vos clés',
      discardStaged: 'Retirer cette clé',
      activatedToast: 'La nouvelle clé est active.',
      activateBody: 'La nouvelle clé ne peut ouvrir ce coffre qu’après cette étape.',
      activateWait: 'Vérification du contenu du coffre…',
      dropTitle: 'Exclure les clés non vérifiées ?',
      dropBody:
        'Ces clés n’ont pas été vérifiées sur ce téléphone : {{names}}. L’argent restant dans le coffre ne s’ouvrira plus avec elles.',
      dropCheckFirst: 'Vérifier d’abord les clés',
      blockedBody: 'Un nouveau verrou nécessite deux clés vérifiées. Retirez tout, ou ajoutez une nouvelle clé.',
      depositBody: 'Vérifiez ces clés avant de déposer de l’argent : {{names}}.',
      continueWithout: 'Continuer sans elles',
      checkAnother: 'Vérifier une autre clé',
      addKey: 'Ajouter une clé',
      withdrawAll: 'Tout retirer',
      removeBalanceUnknown: 'Le solde du coffre n’est pas encore connu. Réessayez dans un instant.',
      removeNeedsChecked:
        'Retirer cette clé laisserait moins de deux clés vérifiées sur ce téléphone. Vérifiez d’abord une autre clé, puis retirez celle-ci.'
    },
    reset: {
      affirm:
        'Si vous la réinitialisez, tous les fonds d’un coffre qui utilise cette clé seront perdus définitivement.',
      checking: 'Recherche sur la blockchain d’un coffre ouvert par cette clé…',
      fundsTitle: 'Cette clé ouvre un coffre',
      fundsBody_one: 'Cette clé peut ouvrir 1 dépôt ({{amount}}). Restaurez le coffre au lieu de réinitialiser la clé.',
      fundsBody_many:
        'Cette clé peut ouvrir {{count}} de dépôts ({{amount}}). Restaurez le coffre au lieu de réinitialiser la clé.',
      fundsBody_other:
        'Cette clé peut ouvrir {{count}} dépôts ({{amount}}). Restaurez le coffre au lieu de réinitialiser la clé.',
      restore: 'Restaurer ce coffre',
      unknownTitle: 'Impossible de vérifier la blockchain',
      unknownBody:
        'La clé n’a pas été modifiée. Réessayez. Si vous la réinitialisez sans vérifier, tout coffre qu’elle ouvre sera perdu définitivement.',
      resetAnyway: 'Réinitialiser quand même'
    },
    keys: {
      info: 'Les *YubiKeys* qui ouvrent votre coffre. Gardez-en au moins *deux*, pour que perdre l’une ne vous bloque jamais. Votre phrase de récupération ramène le coffre sur un nouveau téléphone, mais seules ces clés l’ouvrent.',
      addKey: 'Ajouter une clé',
      tapToForget: 'Touchez pour les oublier',
      tapToRelock: 'Touchez pour reverrouiller',
      rowAdded: '{{status}} · ajoutée le {{date}}',
      rowTap: '{{status}} · touchez pour les options',
      exportData: 'Exporter les données du portefeuille',
      disableTitle: 'Désactiver le coffre',
      disableSub: 'Une fois qu’il est vide. Oublie ces clés sur ce téléphone.',
      renameTitle: 'Renommer la clé',
      keyName: 'Nom de la clé',
      proveTitle: 'Prouver cette clé',
      recovery: 'Récupération',
      relockTitle: 'Reverrouiller votre coffre',
      activateTitle: 'Activer la nouvelle clé',
      activateNow: 'Activer maintenant',
      relockNow: 'Reverrouiller maintenant'
    },
    move: {
      title: 'Déplacer de l’argent',
      intoVault: 'Vers le coffre',
      outOfVault: 'Hors du coffre',
      spending: 'COURANT',
      vault: 'COFFRE',
      amountLabel: 'Montant en BSV',
      spendingBalance: 'Courant : {{amount}}',
      vaultBalance: 'Dans votre coffre : {{amount}}',
      all: 'Tout',
      limits: 'Au moins {{min}} BSV. Les frais de réseau sont d’environ {{fee}} BSV.',
      keyToTap: 'CLÉ À APPROCHER',
      keyBeingRemoved: 'Une clé est en cours de retrait. Terminez d’abord cela dans Clés et récupération.',
      mainnetOnly: 'L’argent n’entre dans le coffre que sur le réseau principal.',
      waiting: 'En attente de votre clé…',
      moveIn: 'Déplacer {{amount}} BSV dans le coffre',
      enterAmount: 'Saisissez un montant',
      takeAllOut: 'Tout retirer',
      takeOut: 'Retirer {{amount}} BSV',
      movedIn: '{{amount}} BSV déplacés dans votre coffre',
      movedOut: '{{amount}} BSV déplacés vers le solde courant'
    },
    browser: {
      title: 'Utiliser ce portefeuille dans {{browser}}',
      blurbIos:
        'Deux réglages, une seule fois. Ensuite, n’importe quelle page dans Safari peut demander à ce portefeuille de payer.',
      blurbAndroid:
        'Rien à configurer. Une page dans Chrome peut demander à ce portefeuille de payer, et vous répondez ici.',
      safariStep1:
        'Suivez le clip jusqu’à <ui>Réglages › Apps › Safari › Extensions</ui>, puis activez <ui>BSV Wallet</ui>.',
      safariStep2:
        'Ouvrez-la et réglez <ui>Autoriser l’accès</ui> sur <ui>Toujours autoriser</ui>. Tant que ce n’est pas fait, Safari cache le portefeuille à toutes les pages.',
      chromeFlow:
        'Sur un site qui accepte les BSV, choisissez de payer avec ce portefeuille. Chrome vous le transmet, vous approuvez la demande ici, et vous revenez directement.',
      chromeNotify:
        'La première fois, Android demande si ce portefeuille peut vous envoyer des notifications. C’est ainsi qu’il vous prévient qu’une page attend pendant que vous êtes dans Chrome. Refusez, et la demande attend simplement votre prochaine ouverture du portefeuille.',
      chromeVersion:
        'Nécessite Chrome 142 ou une version plus récente. Android ne peut pas garantir sur quel site vous êtes vraiment, donc chaque demande s’affiche comme non vérifiée, comme dans le clip. Lisez-la avant d’approuver.',
      assure: 'Une page peut seulement demander. Vous approuvez ici.'
    },
    requests: {
      callsThemselves: 'Se fait appeler « {{name}} »',
      notInContacts: '{{name}} · pas dans vos contacts',
      failed: 'Cela n’a pas abouti. Réessayez dans un instant.',
      youRequested: 'Vous avez demandé à {{who}}',
      requestsYou: '{{who}} demande',
      rowLabel: '{{title}}, {{amount}}, {{subtitle}}',
      rowStatus: {
        pending: 'En attente',
        paid: 'Payé',
        declined: 'Refusée',
        cancelled: 'Annulée'
      },
      header: 'Demande',
      pill: {
        pending: 'En attente de paiement',
        paid: 'Payé',
        declined: 'Refusée',
        cancelled: 'Annulée'
      },
      state: {
        pendingOut: 'En attente de son paiement',
        pendingIn: 'En attente de votre paiement',
        paidOut: 'Payé',
        paidIn: 'Vous l’avez payée',
        declinedOut: 'Elle l’a refusée',
        declinedIn: 'Vous l’avez refusée',
        cancelledOut: 'Vous l’avez annulée',
        cancelledIn: 'Elle l’a annulée'
      },
      amountStatus: '{{amount}}, {{status}}',
      claimedPaid: 'Elle dit avoir payé : pas encore arrivé',
      factStatus: 'Statut',
      factAsked: 'Demandé',
      factPaid: 'Payé',
      factClosed: 'Clôturée',
      factNote: 'Note',
      pay: 'Payer {{amount}}',
      decline: 'Refuser',
      remind: 'Relancer {{name}}',
      cancelRequest: 'Annuler la demande',
      declinedToast: '{{name}} verra que vous avez refusé',
      remindedToast: '{{name}} a reçu un rappel',
      cancelledToast: 'Demande annulée',
      sentPayLink: '{{who}} a envoyé son lien de paiement',
      tapToPay: 'Touchez pour la payer',
      requestsAmount: '{{who}} demande {{amount}}',
      tapToPayOrDecline: 'Touchez pour la payer ou la refuser'
    },
    share: {
      titleRequest: 'Envoyer la demande',
      titleLink: 'Envoyer votre lien',
      description: 'Elles la recevront dans leur BSV Wallet.',
      onePaymentOf: 'Un paiement de',
      anyAmount: 'Payez-moi n’importe quel montant',
      searchPlaceholder: 'Nom ou @pseudo',
      searchLabel: 'Rechercher des contacts',
      noMatch: 'Personne ne correspond à « {{query}} ».',
      noContacts: 'Aucun contact pour l’instant. Ajoutez quelqu’un par son @pseudo dans Contacts.',
      them: 'cette personne',
      pickPeople: 'Choisir des personnes',
      sendToOne: 'Envoyer à {{name}}',
      sendToMany: 'Envoyer à {{count}} personnes',
      sentRequest: 'Demande envoyée à {{who}}',
      sentLink: 'Lien envoyé à {{who}}',
      andOthers_one: '{{first}} et {{count}} autre',
      andOthers_many: '{{first}} et {{count}} d’autres',
      andOthers_other: '{{first}} et {{count}} autres',
      missed: '{{missed}} n’a pas abouti. Réessayez.',
      findInActivity: 'Vous la retrouverez dans votre activité jusqu’à son paiement.'
    }
  },
  home: {
    cards: {
      tour: {
        title: 'Faire la visite',
        body: 'Un aperçu rapide de ce que fait chaque élément de cet écran. Vingt secondes.',
        cta: 'Faites-moi visiter'
      },
      seed: {
        title: 'Sauvegardez votre phrase',
        body: 'Si vous perdez votre téléphone, une sauvegarde est le seul moyen de récupérer votre argent. Cela prend une minute.',
        cta: 'Sauvegarder maintenant'
      },
      sync: {
        title: 'Gardez votre historique, partout',
        body: 'BSV Wallet Sync conserve une copie chiffrée de tous vos portefeuilles et paiements. La synchronisation est désactivée : les nouveaux paiements ne sont donc pas enregistrés. Réactivez-la pour garder votre historique en sécurité.',
        cta: 'Activer la synchronisation'
      },
      browser: {
        title: 'Utiliser ce portefeuille dans {{browser}}',
        bodyIos:
          'Activez l’extension Safari et une page pourra demander à ce portefeuille de payer. Il vous demande toujours d’abord, à chaque fois.',
        bodyAndroid:
          'Une page dans Chrome peut demander à ce portefeuille de payer. Rien à activer, et il vous demande toujours d’abord, à chaque fois.',
        ctaIos: 'Montrez-moi',
        ctaAndroid: 'Comment ça marche'
      }
    },
    smallCards: {
      spoken: '{{title}}. {{body}}. {{action}}',
      hide: 'Masquer {{title}}',
      tour: {
        title: 'Faire la visite',
        body: 'Ce que fait chaque élément ici',
        action: 'Début'
      },
      seed: {
        title: 'Sauvegardez votre phrase',
        body: 'Votre seul moyen de revenir',
        action: 'Sauvegarder'
      },
      sync: {
        title: 'Activer la synchronisation',
        body: 'Votre historique sur n’importe quel téléphone',
        action: 'Activer'
      },
      browser: {
        title: 'Utiliser dans {{browser}}',
        bodyIos: 'Activer l’extension',
        bodyAndroid: 'Payer sur le web',
        actionIos: 'Configurer',
        actionAndroid: 'Voir comment'
      }
    },
    stack: {
      showCard: 'Afficher la carte {{n}} sur {{total}}',
      previous: 'Carte précédente',
      next: 'Carte suivante',
      position: 'Carte {{n}} sur {{total}}'
    },
    backupNudge: {
      title: 'Sauvegardez vos clés',
      body: 'Il y a maintenant de l’argent dans votre portefeuille. Notez votre phrase de récupération pour pouvoir le récupérer si vous perdez ce téléphone.',
      cta: 'Sauvegarder maintenant'
    },
    checklist: {
      title: 'Configurer',
      progress: '{{done}} sur {{total}}',
      hide: 'Masquer la liste de contrôle',
      again: 'Encore'
    },
    keyLost: {
      title: 'Votre téléphone a supprimé la clé du portefeuille',
      body: 'Votre Face ID ou votre empreinte a changé : ce téléphone a donc supprimé la clé qui protège votre portefeuille. Votre argent est en sécurité. Pour rouvrir le portefeuille, restaurez-le avec votre phrase de récupération ou deux parts de clé. L’épargne du coffre nécessite aussi l’une de vos YubiKeys.',
      button: 'Restaurer mon portefeuille',
      confirmTitle: 'Restaurer ce portefeuille ?',
      confirmBody:
        'Cela efface le portefeuille de ce téléphone. Il vous faudra ensuite votre phrase de récupération ou deux parts de clé. Sans elles, le portefeuille ne peut pas être récupéré.',
      confirmGo: 'Effacer et restaurer',
      failed: 'Le portefeuille n’a pas pu être effacé de ce téléphone. Réessayez.'
    },
    coinRow: {
      loading: 'Chargement',
      loadingLabel: '{{name}}, chargement',
      hiddenLabel: '{{name}}, solde masqué',
      label: '{{name}}, {{own}}',
      labelWorth: '{{name}}, {{own}}, {{worth}}'
    },
    balance: {
      label: 'SOLDE TOTAL',
      spokenHidden: 'Solde total, masqué',
      spoken: 'Solde total, {{amount}}',
      hint: 'L’affiche en {{unit}}',
      show: 'Afficher les soldes',
      hide: 'Masquer les soldes',
      usDollars: 'Dollars américains'
    },
    topBar: {
      wallets: 'Vos portefeuilles',
      scan: 'Scanner pour se connecter',
      searchLabel: 'Rechercher des contacts, des transactions et plus',
      search: 'Rechercher n’importe quoi',
      help: 'Aide et assistance'
    },
    wallets: {
      subscriptionNotMade:
        'Le nouveau portefeuille n’a pas pu être créé, donc votre abonnement n’a pas été confirmé. Réessayez.',
      numbered: 'Portefeuille {{n}}',
      switched: 'Passé à {{name}}',
      open: '{{name}}, ouvrir',
      tapToOpen: 'Touchez pour ouvrir',
      edit: 'Modifier {{name}}',
      import: 'Importer un portefeuille',
      create: 'Créer un nouveau portefeuille',
      ready: 'Votre nouveau portefeuille est prêt. @{{handle}} est en cours de réclamation.',
      notMade: 'Le nouveau portefeuille n’a pas pu être créé. Réessayez.'
    },
    handles: {
      notGranted: '@{{handle}} n’a pas été attribué, donc votre abonnement n’a pas été confirmé. {{why}}',
      notGrantedRetry: '@{{handle}} n’a pas été attribué, donc votre abonnement n’a pas été confirmé. Réessayez.',
      lapseCard: {
        noHandle: {
          title: 'Votre abonnement ne paie aucun pseudo',
          bodyOld:
            '@{{old}} a été libéré, et {{store}} a depuis encaissé un paiement pour lui. Vous pouvez le réclamer de nouveau tant qu’il est encore réservé.',
          bodyNone:
            'Votre abonnement {{store}} est payé, mais ce portefeuille n’a aucun pseudo associé. Ouvrez-le sur {{store}} pour y mettre fin ou le modifier.',
          claimAgain: 'Réclamer @{{old}} de nouveau',
          manage: 'Gérer l’abonnement'
        },
        problem: {
          title: '@{{handle}} nécessite un paiement',
          bodyDateFallback:
            'Mettez à jour vos informations de paiement sur {{store}} avant le {{date}} pour le garder. Ensuite, il est libéré et ce portefeuille devient @{{fallback}}.',
          bodyDate:
            'Mettez à jour vos informations de paiement sur {{store}} avant le {{date}} pour le garder. Ensuite, il est libéré et ce portefeuille aura un pseudo gratuit.',
          bodyFallback:
            'Mettez à jour vos informations de paiement sur {{store}} pour le garder. Ensuite, il est libéré et ce portefeuille devient @{{fallback}}.',
          body: 'Mettez à jour vos informations de paiement sur {{store}} pour le garder. Ensuite, il est libéré et ce portefeuille aura un pseudo gratuit.',
          action: 'Mettre à jour le paiement'
        },
        ending: {
          titleDate: '@{{handle}} se termine le {{date}}',
          titleSoon: '@{{handle}} se termine bientôt',
          bodyFallback:
            'Il est à vous jusque-là. Renouvelez sur {{store}} pour le garder ; ensuite, ce portefeuille deviendra @{{fallback}}.',
          body: 'Il est à vous jusque-là. Renouvelez sur {{store}} pour le garder ; ensuite, ce portefeuille aura un pseudo gratuit.',
          action: 'Renouveler l’abonnement'
        }
      },
      released: {
        title: '@{{handle}} a été libéré',
        bodyNowUntil:
          'Son abonnement est terminé. Ce portefeuille est désormais @{{now}}. Jusqu’au {{until}}, vous seul pouvez racheter @{{handle}}.',
        bodyNow:
          'Son abonnement est terminé. Ce portefeuille est désormais @{{now}}. Pour l’instant, vous seul pouvez racheter @{{handle}}.',
        bodyUntil: 'Son abonnement est terminé. Jusqu’au {{until}}, vous seul pouvez racheter @{{handle}}.',
        body: 'Son abonnement est terminé. Pour l’instant, vous seul pouvez racheter @{{handle}}.',
        buyBack: 'Racheter @{{handle}}',
        gotIt: 'Compris'
      },
      lapse: {
        soon: 'bientôt',
        renew: '{{handle}} est à vous jusqu’au {{date}}. Renouvelez sur {{store}} pour le garder.',
        payment:
          '{{handle}} nécessite un paiement. Mettez à jour vos informations de paiement sur {{store}} avant le {{date}} pour le garder.',
        reminder: '{{handle}} sera libéré le {{date}}.',
        releasedFallback:
          '{{handle}} a été libéré. Ce portefeuille est désormais @{{fallback}}. Vous pouvez racheter {{handle}} jusqu’au {{date}}.',
        released: '{{handle}} a été libéré. Vous pouvez racheter {{handle}} jusqu’au {{date}}.'
      },
      pill: {
        free: 'Gratuit',
        paidRenews: 'Payant, renouvelé le {{date}}',
        paid: 'Payé',
        endsOn: 'Se termine le {{date}}',
        ending: 'Se termine',
        problem: 'Problème de paiement'
      },
      deal: {
        monthsFree: '{{months}} mois offerts',
        save: 'Économisez {{percent}} %'
      },
      rules: {
        typeHandle: 'Saisissez un pseudo',
        atMost: '{{max}} caractères au plus',
        characters: 'Lettres, chiffres, . _ et - uniquement',
        edges: 'Commence et finit par une lettre ou un chiffre',
        needsLetter: 'Au moins une lettre requise',
        notAllowed: 'Ce pseudo n’est pas autorisé',
        reserved: 'Ce pseudo est réservé',
        looksFree: 'Cela ressemble à un pseudo gratuit. Tirez-en un nouveau, ou choisissez un autre nom.'
      },
      field: {
        label: 'PSEUDO',
        input: 'Pseudo',
        taken: 'Déjà pris',
        tooSimilar: 'Trop proche d’un pseudo déjà pris',
        cooldown: 'Libéré récemment ; réessayez plus tard',
        notAvailable: 'Indisponible',
        suggest: 'Essayez @{{suggestion}}',
        current: 'C’est désormais votre pseudo',
        checking: 'Vérification…',
        freeOrOwn: 'Pseudo gratuit · ou saisissez le vôtre',
        freeOrOwnNoRerolls: 'Pseudo gratuit · ou saisissez le vôtre · plus de tirages',
        noRerolls: 'Plus de tirages',
        tapDice: 'Touchez le dé pour en obtenir un autre',
        paid: '<b>Pseudo payant</b> · mensuel ou annuel via {{store}}, 2 mois offerts en annuel',
        rerollFree: 'Nouveau pseudo gratuit ({{left}} restant(s))',
        reroll: 'Nouveau pseudo ({{left}} restant(s))'
      },
      sheet: {
        changeTo: 'Passer à @{{handle}} ?',
        change: 'Changer de pseudo',
        get: 'Obtenir un pseudo',
        nowChange: 'Vous êtes @{{was}} actuellement. On vous paie via votre pseudo.',
        nowPaid: 'Ce par quoi on vous paie. Un gratuit, ou le vôtre.',
        now: 'Ce par quoi on vous paie.',
        letGo:
          '<b>@{{was}}</b> cesse de vous appartenir, et les paiements qui lui sont adressés ne vous parviendront pas. Pendant {{days}} jours, personne d’autre ne peut le prendre, donc vous pouvez revenir ; après, n’importe qui le peut.',
        renewing:
          'Son abonnement {{store}} continue de se renouveler tant que vous ne l’annulez pas dans <link>Gérer les abonnements</link>.',
        continueSubscribe: 'Continuer pour s’abonner',
        changeButton: 'Passer à @{{handle}}',
        getButton: 'Obtenir @{{handle}}',
        claiming: 'Réclamation…',
        changeInstead: 'Passer plutôt à @{{handle}}',
        getInstead: 'Obtenir plutôt @{{handle}}',
        nowYours: 'Vous êtes désormais @{{name}}',
        yours: '@{{name}} est à vous',
        beingClaimed: '@{{name}} est en cours de réclamation',
        letGoToast: 'Le pseudo de ce portefeuille a été abandonné. Choisissez-en un nouveau.'
      },
      claimAgain: {
        checking: 'Vérification de votre abonnement sur {{store}}',
        yoursAgain: '@{{handle}} est de nouveau à vous',
        storeUnreachable: '{{store}} est injoignable. Réessayez.',
        notClaimed: '@{{handle}} n’a pas pu être réclamé'
      },
      claim: {
        keptNamed: '@{{lost}} est allé à quelqu’un d’autre en premier, vous restez donc @{{current}}.',
        keptUnnamed: 'Le nouveau pseudo est allé à quelqu’un d’autre en premier, vous restez donc @{{current}}.',
        pending: 'Le registre n’a pas encore répondu. Une nouvelle tentative a lieu à l’ouverture de l’application.',
        notRestored:
          '@{{lost}} n’a pas été restauré. Il a été abandonné pour le changement, et le registre ne l’a pas repris : ce portefeuille n’a donc plus de pseudo. Rien de ce que vous avez payé n’est perdu : réessayez.',
        unavailable: 'Les pseudos ne sont pas encore disponibles dans cette version.',
        clockAhead: 'L’horloge de ce téléphone est en avance. Vérifiez la date et l’heure, puis réessayez.',
        sameHandle: 'C’est déjà votre pseudo.',
        invalidHandle: 'Ce pseudo n’est pas autorisé.',
        failed: 'Le pseudo n’a pas pu être réclamé. Vérifiez votre connexion et réessayez.',
        idle: 'Rien n’a été envoyé. Réessayez.'
      },
      refused: {
        taken: 'Quelqu’un d’autre a ce pseudo.',
        tooSimilar: 'C’est trop proche d’un pseudo déjà pris par quelqu’un.',
        cooldown: 'Ce pseudo a été libéré récemment, et il est réservé pendant {{days}} jours.',
        reserved: 'Ce pseudo est réservé.',
        keyHasHandle: 'Ce portefeuille a déjà un pseudo.',
        purchaseRequired: 'Ce pseudo nécessite un abonnement.',
        purchaseInactive:
          'Cet abonnement n’est pas actif : il est terminé, suspendu, ou encore en cours de confirmation.',
        purchaseInvalid: 'La boutique n’a pas pu confirmer cet abonnement.',
        tierMismatch: 'Cet abonnement concerne un pseudo d’une autre longueur.',
        purchaseUsed: 'Cet abonnement paie déjà un autre pseudo.',
        fallbackUnavailable: 'Un pseudo gratuit de repli n’a pas pu être mis de côté. Réessayez.',
        storeUnavailable: 'La boutique est injoignable pour confirmer l’abonnement. Réessayez dans un instant.',
        said: 'Le registre a refusé : {{description}}',
        other: 'Le registre a refusé ce pseudo.'
      }
    },
    ui: {
      offline: {
        title: 'Pas de connexion',
        note: 'Les paiements que vous faites maintenant seront envoyés à votre retour'
      },
      undo: 'Annuler',
      about: 'Environ {{about}}',
      calendar: {
        from: 'Du',
        to: 'À',
        pickDay: 'Choisir un jour',
        thenLast: 'Puis le dernier',
        previousMonth: 'Mois précédent',
        nextMonth: 'Mois suivant',
        weekdays: {
          mon: 'L',
          tue: 'M',
          wed: 'M',
          thu: 'M',
          fri: 'V',
          sat: 'D',
          sun: 'D'
        }
      }
    }
  },
  activity: {
    getPaid: 'Être payé',
    contactsList: {
      title: 'Contacts',
      info: 'Vos proches, au même endroit. Touchez quelqu’un pour le payer ou voir votre historique commun. *Mettez en favori* ceux qui comptent pour les garder près de vous.',
      add: 'Ajouter un contact',
      select: 'Sélectionner des contacts',
      searchPlaceholder: 'Rechercher des contacts ou des @pseudos',
      search: 'Rechercher des contacts',
      tabFavourites: 'Favoris',
      tabAll: 'Tous les contacts',
      deleted: '{{name}} supprimé',
      deletedMany: '{{count}} contacts supprimés',
      starredBatch_one: '{{count}} contact ajouté aux favoris',
      starredBatch_many: '{{count}} de contacts ajoutés aux favoris',
      starredBatch_other: '{{count}} contacts ajoutés aux favoris',
      unstarredBatch_one: '{{count}} contact retiré des favoris',
      unstarredBatch_many: '{{count}} de contacts retirés des favoris',
      unstarredBatch_other: '{{count}} contacts retirés des favoris',
      tapToSelect: 'Touchez des contacts pour les sélectionner',
      selected: '{{count}} sélectionnés',
      selectNone: 'Tout désélectionner',
      selectAll: 'Tout sélectionner',
      unstar: 'Retirer des favoris',
      favourite: 'Favori',
      deleteCount: 'Supprimer {{count}} ?',
      identityKey: 'Clé d’identité · {{key}}',
      addedToFavourites: '{{name}} ajouté aux favoris',
      removedFromFavourites: '{{name}} retiré des favoris',
      keep: 'Garder le contact',
      pay: 'Payer {{name}}',
      rename: 'Renommer {{name}}',
      addToFavourites: 'Ajouter {{name}} aux favoris',
      removeFromFavourites: 'Retirer {{name}} des favoris',
      deleteNamed: 'Supprimer {{name}}',
      renamed: 'Contact renommé',
      renamedNow: 'Désormais affiché comme {{name}}.',
      nameReset: 'Nom réinitialisé en {{name}}',
      renameTitle: 'Renommer le contact',
      renameHint: 'Vous seul voyez ce nom.',
      nameLabel: 'Nom',
      reset: 'Réinitialiser en {{name}}'
    },
    contactPage: {
      title: 'Contact',
      newKey: '{{handle}} a une nouvelle clé',
      newKeyBodyOwner:
        '{{name}} utilise désormais {{owner}}. Confirmez le changement avec {{first}} avant de payer. Envoyer vous demandera quoi faire.',
      newKeyBody: 'Confirmez le changement auprès de {{first}} avant de payer. L’envoi vous demandera quoi faire.',
      send: 'Envoyer',
      request: 'Demande',
      youSent: 'Vous avez envoyé',
      youReceived: 'Vous avez reçu',
      shareRequest: 'Merci de me payer {{amount}} BSV avec BSV Wallet : {{link}}',
      requestFailed: 'La demande n’a pas pu être envoyée. Réessayez dans un instant.',
      sentTitle: 'Demande envoyée',
      sentBody:
        '{{name}} vient de recevoir une notification. Vous retrouverez la demande dans votre activité jusqu’à son paiement.',
      requestFrom: 'Demande de {{name}}',
      getsItInWallet: '{{name}} le reçoit dans son BSV Wallet.',
      getsALink: 'Elle recevra un lien qui vous paie ce montant.',
      amountLabel: 'Montant demandé en BSV',
      notePlaceholder: 'C’est pour quoi ? (facultatif)',
      noteLabel: 'Note',
      sending: 'Envoi…',
      requestAmount: 'Demander {{amount}} BSV',
      enterAmount: 'Saisissez un montant'
    },
    addPage: {
      title: 'Ajouter un contact',
      submit: 'Ajouter un contact',
      addHandle: 'Ajouter {{handle}}',
      noHandle: 'Personne n’a ce pseudo.',
      noHandles: 'Les pseudos ne sont pas encore disponibles dans cette version.',
      directoryDown: 'L’annuaire des pseudos est injoignable. Vérifiez votre connexion.',
      keyNotAccepted: 'La nouvelle clé n’a pas pu être acceptée. Réessayez dans un instant.',
      added: '{{name}} ajouté aux contacts',
      addFailed: 'Ils n’ont pas pu être ajoutés. Réessayez dans un instant.',
      namePlaceholder: 'Nom',
      labelPlaceholder: 'Étiquette (facultatif)',
      newKeyNotice: 'Ce pseudo a une nouvelle clé. Confirmez-le auprès de la personne avant de l’ajouter.',
      adding: 'Ajout…',
      addWithNewKey: 'Ajouter avec la nouvelle clé',
      handlePlaceholder: '@pseudo',
      searchLabel: 'Rechercher des pseudos',
      inContacts: '{{handle}} · dans vos contacts'
    },
    contactsEmpty: {
      addFailed: 'Impossible d’ajouter ce contact',
      starFailed: 'Impossible de mettre ce contact en favori',
      noMatch: 'Aucun contact ne correspond à « {{query}} »',
      noFavourites: 'Aucun favori pour l’instant. Mettez un contact en favori pour l’épingler ici.',
      noneWithLast:
        'Aucun contact pour l’instant. Ajoutez la dernière personne qui vous a payé, ou trouvez quelqu’un par son @pseudo.',
      none: 'Aucun contact pour l’instant. Ajoutez quelqu’un par son @pseudo.',
      star: 'Mettre {{name}} en favori',
      starRecent: 'Mettre {{name}}, qui vous a payé récemment, en favori',
      seeAll: 'Voir tous les contacts',
      addLast: 'Ajouter {{name}}, qui a envoyé votre dernier paiement reçu',
      addAContact: 'Ajouter un contact'
    },
    keyChanged: {
      title: '{{name}} a une nouvelle clé',
      goesBy: '{{name}} utilise désormais {{owner}}',
      bodySaved:
        '{{handle}} appartient désormais à une autre clé que celle que vous avez enregistrée. Il peut s’agir d’un nouveau portefeuille, ou de quelqu’un d’autre qui a pris le pseudo. Confirmez le changement auprès de {{name}} avant de payer.',
      bodySeen:
        '{{handle}} appartient désormais à une autre clé que la dernière vue par ce téléphone. Il peut s’agir d’un nouveau portefeuille, ou de quelqu’un d’autre qui a pris le pseudo. Confirmez le changement auprès de {{name}} avant de payer.',
      cancel: 'Annuler le paiement',
      payOwner: 'Payer {{name}} à {{owner}}',
      useAndUpdate: 'Utiliser la nouvelle clé et mettre à jour le contact',
      use: 'Utiliser la nouvelle clé'
    },
    coin: {
      switchLabel: '{{name}}. Changer de monnaie',
      balanceHidden: '{{name}}, solde masqué',
      balance: '{{name}}, {{amount}}',
      dockedSwitch: '{{name}}, {{amount}}. Changer de monnaie',
      switchTitle: 'Changer de monnaie',
      about: 'À propos de {{ticker}}',
      issuedBy: 'Émis par',
      ticker: 'Symbole',
      idCopied: 'ID de l’actif copié',
      copyId: 'Copier l’ID de l’actif',
      assetId: 'ID de l’actif',
      seeOnChain: 'Voir sur WhatsOnChain',
      pausedBy: '{{ticker}} est émis et peut être suspendu par {{issuer}}. Vos BSV ne sont jamais concernés.',
      pausedByIssuer: '{{ticker}} est émis et peut être suspendu par son émetteur. Vos BSV ne sont jamais concernés.',
      emptyTitle: 'Aucune activité {{ticker}} pour l’instant',
      emptyBody: 'Soyez payé en {{coin}}. Chaque mouvement apparaît ici.'
    },
    list: {
      title: 'Activité',
      info: 'Chaque paiement entrant et sortant, dans une chronologie bien rangée. *Cherchez* tout ce dont vous vous souvenez à moitié : un nom, une note, même « café ». Touchez un paiement pour tout savoir.',
      menu: 'Paramètres de l’activité',
      searchPlaceholder: 'Rechercher des paiements, des personnes, des paramètres',
      search: 'Rechercher des paiements',
      filters: 'Filtres',
      filtersOn: 'Filtres, {{count}} actif(s)',
      all: 'Tout',
      received: 'Reçu',
      sent: 'Envoyé',
      pending: 'En attente',
      requested: 'Demandés',
      openRequests: 'Demandes ouvertes',
      noMatch: 'Aucun paiement ne correspond à « {{query}} ».',
      theseFilters: 'ces filtres',
      errorTitle: 'Votre activité n’a pas pu être lue',
      errorBody: 'Vérifiez votre connexion et réessayez dans un instant.',
      noneTitle: 'Aucune activité pour l’instant',
      noneBody: 'Les paiements apparaîtront ici, les plus récents en premier.',
      searchTitle: 'Aucun résultat pour « {{query}} »',
      searchBody: 'Essayez un nom, une note, un montant ou une partie d’adresse.',
      filterTitle: 'Rien dans {{filter}} pour l’instant',
      filterBody: 'Essayez un autre filtre, ou affichez tout.',
      clearSearch: 'Effacer la recherche',
      showAll: 'Tout afficher',
      loading: 'Chargement de l’activité'
    },
    payment: {
      gone: 'Ce paiement ne figure plus dans votre activité.',
      more: 'Plus',
      menuTitle: 'Paiement',
      txid: 'ID de transaction',
      txidCopied: 'ID de transaction copié',
      copyTxid: 'Copier l’ID de transaction',
      viewExplorer: 'Voir sur WhatsOnChain',
      viewExplorerLabel: 'Voir cette transaction sur WhatsOnChain',
      share: 'Partager ce paiement',
      makingPicture: 'Création de l’image…',
      downloadReceipt: 'Télécharger le reçu (PDF)',
      receiptFailed: 'Le reçu n’a pas pu être créé. Réessayez.',
      checkStatus: 'Vérifier le statut du paiement',
      checking: 'Vérification…',
      confirmed: 'Confirmé sur le réseau.',
      networkPending: 'Le réseau l’a reçu, pas encore confirmé.',
      networkMissing: 'Le réseau n’a pas ce paiement. Envoyez-le-lui à nouveau, ou annulez-le.',
      checkFailed: 'Son statut n’a pas pu être vérifié. Réessayez une fois en ligne.',
      showCodeAgain: 'Afficher à nouveau le code de paiement',
      codeTitle: 'Afficher le code de paiement',
      codeHint:
        'Elle le scanne sur la demande que vous lui avez montrée, si elle est encore ouverte sur son téléphone.',
      codeClosed:
        'Si cette personne a fermé la demande, le code ne peut plus être lu. Envoyez-le-lui plutôt à nouveau : il arrive dans son portefeuille par Internet.',
      sendAgain: 'Le lui envoyer à nouveau',
      sending: 'Envoi…',
      sentAgain: 'Renvoyé',
      sentAgainNote: 'S’il l’avait déjà, rien ne change.',
      sendAgainFailed: 'L’envoi a échoué. Réessayez dans un instant.',
      removeFromContacts: 'Retirer des contacts',
      removedFromContacts: '{{name}} retiré des contacts',
      addToContacts: 'Ajouter aux contacts',
      labelHint: 'Ajoutez une étiquette si vous le souhaitez, pour les reconnaître la prochaine fois.',
      labelPlaceholder: 'Étiquette (facultatif)',
      identifier: 'Identifiant · {{key}}',
      cancelPayment: 'Annuler le paiement',
      cancelling: 'Annulation…',
      keepIt: 'Le garder',
      working: 'En cours…',
      retrySending: 'Réessayer l’envoi',
      cancelUncheckedTitle: 'Annuler sans vérifier ?',
      cancelUncheckedBody:
        'Vous êtes hors ligne : impossible de vérifier si l’autre personne a déjà envoyé ce paiement. Si c’est le cas, l’annuler ne l’arrêtera pas.',
      cancelled: 'Paiement annulé. L’argent est de retour dans votre portefeuille.',
      alreadySent: 'Il a déjà été envoyé, il ne peut donc pas être annulé.',
      notFound: 'Ce paiement est introuvable, impossible de l’annuler.',
      keptOffline: 'Conservé. Réessayez une fois en ligne.',
      cancelFailed: 'Le paiement n’a pas pu être annulé. Réessayez dans un instant.',
      cancelThisTitle: 'Annuler ce paiement ?',
      cancelThisBody:
        'Le portefeuille vérifie d’abord le réseau. Si le paiement est déjà passé, il ne peut pas être annulé.',
      category: 'Catégorie',
      received: 'Paiement reçu',
      sent: 'Paiement envoyé',
      receivedSeeAll: 'Paiement reçu. Voir tous',
      sentSeeAll: 'Paiement envoyé. Voir tous',
      from: 'Du',
      to: 'À',
      fromIdentifier: 'De l’identifiant',
      toIdentifier: 'À l’identifiant',
      fromAddress: 'Depuis l’adresse',
      toAddress: 'Vers l’adresse',
      senderSays: 'L’expéditeur indique',
      paidWith: 'Payé avec',
      note: 'Note',
      openTheirPage: '{{name}}, ouvrir sa page',
      addHandleToContacts: 'Ajouter {{handle}} aux contacts',
      bitcoinOnly: 'Afficher uniquement le bitcoin',
      identifierCopied: 'Identifiant copié',
      addressCopied: 'Adresse copiée',
      addIdentifier: 'Ajouter cet identifiant aux contacts',
      addAddress: 'Ajouter cette adresse aux contacts',
      copyIdentifier: 'Copier l’identifiant',
      copyAddress: 'Copier l’adresse'
    },
    filters: {
      noMatch: 'Aucun paiement ne correspond',
      show_one: 'Afficher {{count}} paiement',
      show_many: 'Afficher {{count}} de paiements',
      show_other: 'Afficher {{count}} paiements',
      reset: 'Réinitialiser les filtres',
      when: 'Quand',
      timeRange: 'Période',
      rangeAll: 'Depuis toujours',
      rangeToday: "Aujourd'hui",
      range7d: '7 derniers jours',
      range30d: '30 derniers jours',
      rangeYear: 'Cette année',
      rangeCustom: 'Période personnalisée',
      currency: 'Monnaie',
      showHeading: 'Afficher',
      stateCompleted: 'Terminés',
      stateCompletedHint: 'Paiements réglés',
      statePending: 'En attente',
      statePendingHint: 'Pas encore réglé',
      stateUnpaid: 'Demandes impayées',
      stateUnpaidHint: 'L’argent que vous avez demandé et qui n’est pas arrivé',
      statePaid: 'Demandes payées',
      statePaidHint: 'Demandes qui ont été payées',
      people: 'Personnes',
      yourWallets: 'Vos portefeuilles',
      payments: 'Paiements',
      thisWallet: 'ce portefeuille'
    },
    menu: {
      export: 'Exporter pour la comptabilité',
      help: 'Aide et assistance'
    },
    card: {
      from: 'de',
      to: 'à',
      note: '« {{note}} »',
      failed: 'L’image n’a pas pu être créée. Réessayez.'
    },
    receipt: {
      title: 'Reçu',
      pageTitle: 'Reçu {{number}}',
      address: 'Adresse',
      identityKey: 'Clé d’identité',
      fromKey: 'Depuis la clé d’identité',
      toKey: 'Vers la clé d’identité',
      rateToday: '1 BSV = {{rate}} au taux du jour',
      rateOn: '1 BSV = {{rate}} le {{date}}',
      date: 'Date',
      reference: 'Référence',
      network: 'Réseau',
      networkFee: 'Frais de réseau',
      status: 'Statut',
      receivedFrom: 'Reçu de',
      paidFrom: 'Payé depuis',
      receivedInto: 'Reçu dans',
      paidTo: 'Payé à',
      verifyTitle: 'Vérifiez ce paiement sur la blockchain',
      verifyBody: 'Chacun peut le vérifier dans le registre public. Aucun compte nécessaire.',
      madeOn: 'Établi sur ce téléphone par BSV Wallet le {{date}}, à partir de l’historique propre à ce portefeuille.',
      balanceFee:
        'Le montant est la variation du solde de ce portefeuille ; les frais de réseau à côté sont ce que le réseau a facturé pour acheminer le paiement.',
      balance: 'Le montant est la variation du solde de ce portefeuille.',
      rateMoneyLeads:
        'Le montant en monnaie est une conversion au taux indiqué plus haut ; le montant en bitcoin à côté est celui, exact, que la blockchain enregistre.',
      rateCoinLeads:
        'Les montants en bitcoin sont exacts ; le montant en monnaie est une conversion au taux indiqué plus haut.',
      proof:
        'Aucune signature n’est nécessaire : la transaction indiquée plus haut fait foi, et chacun peut la vérifier.'
    },
    days: {
      today: "Aujourd'hui",
      yesterday: 'Hier',
      earlier: 'Plus tôt',
      when: '{{date}} à {{time}}'
    },
    items: {
      saysFrom: 'Indique qu’il provient de {{address}}'
    }
  },
  pay: {
    amount: {
      switchTo: 'Passer le montant en {{unit}}',
      currency: 'Monnaie : {{unit}}'
    },
    send: {
      title: 'Payer',
      about:
        'Choisissez quelqu’un, saisissez un montant, et c’est parti. L’argent arrive en *quelques secondes* et les frais sont *inférieurs à un centime*.',
      scanHint: 'Ouvre la caméra pour scanner son code',
      searchPlaceholder: 'Nom, @pseudo ou adresse',
      whoToPay: 'Qui payer',
      pasteLabel: 'Coller ce que vous avez copié',
      paste: 'Coller',
      payThisAddress: 'Payer cette adresse',
      contacts: 'CONTACTS',
      yourPeople: 'VOS PROCHES',
      onWallet: 'SUR BSV WALLET',
      onNetwork: 'SUR LE RÉSEAU',
      checking: 'Vérification de cette adresse…',
      noOne: 'Personne avec ce nom ou ce pseudo.',
      hint: 'Saisissez le @pseudo de quelqu’un, ou collez son lien de paiement ou son adresse.',
      identityKey: 'Clé d’identité · {{key}}',
      addressDetail: 'Adresse · {{address}}',
      badgeKey: '{{badge}} · {{key}}',
      otherNetwork: 'Une adresse {{theirs}}. Ce portefeuille est sur {{ours}}.',
      badAddress: 'Cette adresse n’est pas valide. Vérifiez-la et réessayez.',
      badLink: 'Ce n’est pas un lien que BSV Wallet peut payer.',
      keyUnverified: 'La clé enregistrée de cette personne n’a pas pu être vérifiée. Réessayez.',
      notSaved: 'Cela n’a pas pu être enregistré. Réessayez.',
      payName: 'Payer {{name}}',
      amountIn: 'Montant en {{unit}}',
      payAmount: 'Payer {{amount}}',
      available: 'Disponible : {{available}}',
      sendAllLabel: 'Disponible : {{available}}. Tout envoyer',
      chooseCurrency: 'Choisir la monnaie',
      wrongCoin: 'Pas la monnaie demandée',
      tokenNotHeld:
        'Cette demande concerne un jeton que ce portefeuille ne détient pas. Vous pouvez toujours les payer en BSV.',
      from: 'De : <b>{{name}}</b>',
      fromLabel: 'De {{name}}. Changer de portefeuille',
      enterAmount: 'Saisissez un montant',
      notEnough: 'Solde insuffisant',
      review: 'Vérifier le paiement',
      payFrom: 'Payer depuis',
      payFromLead: 'Le portefeuille d’où sort ce paiement.',
      payingFrom: 'Paiement depuis {{name}}',
      confirmTitle: 'Envoyer un paiement',
      send: 'Envoyer un paiement',
      you: 'Vous',
      everything: 'Tout',
      aboutLessFee: 'Environ {{amount}}, moins les frais de réseau',
      paidFrom: 'Payé depuis votre solde de {{ticker}}',
      descriptionPlaceholder: 'Description :',
      description: 'Description',
      fee: 'Frais du portefeuille',
      feeValue: '< 1 centime',
      total: 'Total',
      wholeBalance: 'Tout votre solde',
      arrives: 'Arrive',
      arrivesLive: 'En direct, s’ils ont ouvert Recevoir',
      arrivesSeconds: 'En quelques secondes',
      arrivesAccepted: 'Dès que son portefeuille l’accepte',
      arrivesNetwork: 'Dès que le réseau l’a reçu',
      deliveredTo: 'Livré à',
      differentNetwork: 'Réseau différent',
      mayBeSent: 'A peut-être été envoyé',
      notSent: 'Non envoyé',
      notSentYet: 'Pas encore envoyé',
      payment: 'Paiement',
      sentTo: 'Envoyé à {{name}}',
      sentToLine: 'Envoyé à {{name}}.',
      payAgain: 'Payer à nouveau',
      downloadReceipt: 'Télécharger le reçu',
      receiptFailed: 'Le reçu n’a pas pu être créé. Réessayez.',
      pendingRow:
        'Un paiement vers cette adresse est peut-être déjà en route. Ouvrez-le dans Activité pour réessayer ou annuler. Ne payez pas à nouveau.',
      noTokensToAddress: 'Les jetons ne peuvent pas être envoyés à cette adresse. Envoyez plutôt des BSV.',
      earlierPaymentsCheck: 'Impossible de vérifier vos paiements précédents. Rien n’a été envoyé. Réessayez.',
      sentToWallet: 'Envoyé à son portefeuille. Il est à lui en quelques secondes.',
      sentWaitsNamed: 'Envoyé. {{name}} le recevra à sa prochaine ouverture du portefeuille.',
      sentWaits: 'Envoyé. Il le recevra à sa prochaine ouverture du portefeuille.'
    },
    paymail: {
      unreachableAddress: 'Impossible de joindre cette adresse. Vérifiez votre connexion.',
      unsecured: 'Cette adresse n’est pas sur un domaine sécurisé : le portefeuille ne peut donc pas la payer.',
      noCapabilities: 'Cette adresse ne peut pas recevoir depuis ce portefeuille.',
      notSentFallback: 'Non envoyé. Réessayez.',
      maybeSentGeneric:
        'Ce paiement a peut-être été envoyé. Ouvrez-le dans Activité pour vérifier. Ne payez pas à nouveau.',
      maybeSentUnclear:
        'Son portefeuille n’a pas répondu clairement : le paiement a peut-être été envoyé. Le portefeuille continue d’essayer. Ouvrez-le dans Activité pour réessayer ou annuler. Ne payez pas à nouveau.',
      notSent: {
        sendAllUnsupported: 'Choisissez un montant. Cette adresse n’accepte pas « tout envoyer ».',
        invalidPaymail: 'Cette adresse n’est pas valide. Vérifiez-la et réessayez.',
        unreachable: 'Impossible de joindre son portefeuille. Rien n’a été envoyé.',
        refused: 'Son portefeuille a rejeté le paiement. Rien n’a été envoyé.',
        invalidDestination: 'Son portefeuille a fourni des informations de paiement incorrectes. Rien n’a été envoyé.',
        mintFailed: 'Le paiement n’a pas pu être effectué. Rien n’a été envoyé.',
        invalidAmount: 'Saisissez un montant valide.',
        recipientRefused: 'Son portefeuille a refusé le paiement. Votre argent est déverrouillé.'
      },
      maybeSent: {
        alreadyDelivered:
          'Son portefeuille a déjà ce paiement : il ne peut donc pas être annulé. Le portefeuille est en train de le finaliser.',
        abortFailed:
          'Son portefeuille a refusé le paiement, mais votre argent n’est pas encore déverrouillé. Le portefeuille continue d’essayer. Ouvrez-le dans Activité pour réessayer ou annuler.'
      },
      sentNote: 'Envoyé à son portefeuille. Il l’a maintenant.',
      broadcastPendingNote: 'Son portefeuille l’a reçu. Le portefeuille informe encore le réseau.'
    },
    paymailRow: {
      cancelled: 'Paiement annulé. L’argent est de retour dans votre portefeuille.',
      alreadySent: 'Il a déjà été envoyé, il ne peut donc pas être annulé.',
      statusUnavailable:
        'Impossible de vérifier le réseau : le paiement a donc été conservé. Réessayez dans un instant.',
      abortFailed:
        'L’annulation n’a pas encore fonctionné : le paiement a donc été conservé. Le portefeuille continue d’essayer.',
      cancelGeneric: 'Le paiement n’a pas pu être annulé. Réessayez dans un instant.',
      retried: 'Nouvelle tentative effectuée. Le statut sera mis à jour dans un instant.',
      refused:
        'Son portefeuille a refusé ce paiement : réessayer ne servira à rien. Annulez-le pour récupérer l’argent.',
      rowGone: 'Ce paiement a déjà changé. Consultez son statut dans Activité.',
      retryGeneric: 'Le paiement n’a pas pu être relancé. Réessayez dans un instant.'
    },
    scan: {
      title: 'Scanner et payer',
      hint: 'Visez le code sur son écran ou à la caisse',
      cantPay: 'Ce code n’est pas un code que BSV Wallet peut payer.',
      badRequest: 'Demande de paiement marchand invalide ou expirée.'
    },
    explainer: {
      titlePay: 'Payer en approchant votre téléphone',
      titleReceive: 'Être payé en approchant votre téléphone',
      lead: 'Votre téléphone va demander deux types d’accès. Voici à quoi sert chacun.',
      bluetooth: {
        name: 'Connectivité Bluetooth',
        why: 'Achemine le paiement jusqu’au téléphone à côté de vous.'
      },
      wifi: {
        name: 'Connectivité Wi-Fi',
        why: 'L’achemine sur le réseau local, pas sur internet.'
      },
      notePay: 'Utilisé uniquement pendant que Scanner et payer est ouvert. Rien n’est payé sans votre confirmation.',
      noteReceive:
        'Utilisé uniquement pendant que À proximité est ouvert, et seulement pour joindre le téléphone devant vous.'
    },
    nearby: {
      title: 'Payer à proximité',
      amountIn: 'Montant en {{unit}}',
      sendAllLabel: 'Disponible : {{available}}. Tout envoyer',
      paidFromAll: 'Payé depuis votre solde BSV · <u>{{available}} disponible</u>',
      paidFrom: 'Payé depuis votre solde de {{ticker}} · {{available}} disponible',
      descriptionPlaceholder: 'Description :',
      description: 'Description',
      fee: 'Frais du portefeuille',
      feeValue: '< 1 centime',
      total: 'Total',
      arrives: 'Arrive',
      arrivesValue: 'En quelques secondes, de téléphone à téléphone',
      send: 'Envoyer un paiement',
      sending: 'Envoi',
      sendingToPhone: 'Envoi vers son téléphone…',
      showCode: 'Afficher ce code',
      letThemScan: 'Laissez {{name}} le scanner pour recevoir <b>{{amount}}</b>',
      holdSteady: 'Tenez-le bien stable : le code défile sur quelques images.',
      theyScanned: 'Terminé, il a été scanné',
      payment: 'Paiement',
      toName: 'à {{name}}',
      toThem: 'à cette personne',
      figureTo: '{{figure}} à {{name}}',
      trySaving: 'Réessayer d’enregistrer',
      showCodeInstead: 'Afficher plutôt un code',
      checkWallet: 'Vérifiez votre portefeuille',
      received: 'Paiement reçu',
      fromName: 'de {{name}}',
      notCredited: 'Pas encore dans votre portefeuille. Consultez Activité avant de remettre quoi que ce soit.',
      creditedOffline: 'Dans votre portefeuille. Reçu hors ligne : il part sur le réseau dès que vous êtes en ligne.',
      credited: 'Dans votre portefeuille.',
      crediting: 'Ajout à votre portefeuille…'
    },
    flipCard: {
      hint: 'Retourner la carte'
    },
    receive: {
      title: 'Recevoir',
      nearby: 'À proximité',
      nearbyHint: 'De téléphone à téléphone, sans Internet',
      remoteTitle: 'Demander par code ou lien',
      remote: 'Partager le code ou le lien de paiement',
      remoteHint: 'N’importe qui peut le payer, à tout moment',
      remoteOffline: 'Nécessite une connexion Internet',
      about:
        'Définissez un montant si vous le souhaitez, puis choisissez comment : *à proximité* pour quelqu’un à côté de vous, un *lien* pour n’importe qui n’importe où, ou une simple *adresse BSV* pour un autre portefeuille.',
      more: 'Plus',
      amountOptional: 'Montant demandé en {{unit}} (facultatif)',
      amountIn: 'Montant demandé en {{unit}}',
      chooseCurrency: 'Choisir la monnaie',
      notePlaceholder: 'Ajouter une note (facultatif)',
      note: 'Note (facultatif)',
      atZero: 'À 0, la personne choisit le montant',
      cantReceive: 'Les {{ticker}} ne peuvent pas encore être reçus ici. {{why}}',
      details: 'VOS INFORMATIONS',
      detailName: 'Nom',
      detailHandle: 'Pseudo',
      notClaimed: 'Pas encore réclamé',
      detailCurrency: 'Monnaie',
      copyHandle: 'Copier votre pseudo, {{handle}}',
      doneAmount: 'Modification du montant terminée',
      changeAmount: '{{summary}}. Modifier le montant',
      tellAmount: 'Indiquez-lui le montant : {{amount}}. Une adresse ne peut pas le contenir.',
      requesting: 'Demande de {{amount}}',
      anyAmount: 'Montant libre',
      handleCopied: '{{handle}} copié',
      payLinkCopied: 'Lien de paiement copié',
      linkCopied: 'Lien copié',
      qrCopyHandle: 'Code QR. Touchez pour copier {{handle}}',
      qrCopyLink: 'Code QR. Touchez pour copier votre lien de paiement',
      linkOne: 'Lien pour un seul paiement',
      linkAny: 'Lien pour vous payer n’importe quel montant',
      copyLink: 'Copier votre lien de paiement',
      copyLinkHint: 'Appui long pour le partager',
      sendRequest: 'Envoyer cette demande aux personnes',
      sendLink: 'Envoyer votre lien aux personnes',
      send: 'Envoyer',
      shareOther: 'Partager le lien autrement',
      foot: 'Les paiements arrivent en quelques secondes et coûtent moins d’un centime à l’expéditeur.',
      menuTitle: 'Être payé',
      sticker: 'Imprimer un autocollant « Accepté ici »',
      stickerHint: 'Pour le comptoir d’une boutique, sur une imprimante d’étiquettes'
    },
    avatar: {
      notImage: 'Ce fichier n’est pas une image',
      upload: 'Importer une image',
      choose: 'Choisir {{name}}',
      background: 'ARRIÈRE-PLAN'
    },
    newWallet: {
      title: 'Nouveau portefeuille',
      image: 'IMAGE',
      creating: 'Création…',
      create: 'Créer le portefeuille',
      continueToSubscribe: 'Continuer pour s’abonner'
    },
    checkout: {
      title: 'Obtenir @{{handle}}',
      length_one: '{{count}} caractère · à vous tant que vous le gardez',
      length_many: '{{count}} de caractères · à vous tant que vous le gardez',
      length_other: '{{count}} caractères · à vous tant que vous le gardez',
      handleTerms: 'Conditions des pseudos',
      shortVersion: 'La version courte.',
      terms: {
        store: 'Payé via {{store}}, au mois ou à l’année. Une année coûte environ dix mois.',
        renews:
          'Se renouvelle automatiquement jusqu’à résiliation, au moins 24 heures avant la fin de la période, dans les réglages de votre {{account}}. Le pseudo reste à vous jusqu’à la fin de la période payée.',
        lapse:
          'Si un paiement échoue ou si vous résiliez, vous avez 14 jours pour renouveler. Ensuite, @{{handle}} est libéré et ce portefeuille devient @{{fallback}}.',
        buyBack: 'Pendant 14 jours encore, vous seul pouvez racheter @{{handle}}. Ensuite, tout le monde le peut.',
        released: 'Les paiements envoyés à un pseudo libéré ne vous parviennent plus.',
        move: 'Déplacez un pseudo entre vos portefeuilles, ou libérez-le, dans Paramètres → Pseudos.',
        withdrawn:
          'Les pseudos qui usurpent l’identité de quelqu’un ou enfreignent la loi peuvent être retirés. Les remboursements relèvent de {{store}}.'
      },
      owned:
        'Votre {{account}} paie déjà <b>@{{handle}}</b>, donc rien de plus n’est facturé. Utilisez cet abonnement pour ce portefeuille.',
      useMine: 'Utiliser mon abonnement @{{handle}}',
      useFree: 'Utiliser @{{fallback}} gratuitement',
      allInUse:
        'Votre {{account}} paie déjà autant de pseudos qu’il le peut en même temps, donc rien n’a été facturé. Annulez-en un dans Gérer les abonnements quand il est terminé, ou commencez avec votre pseudo gratuit, <b>@{{fallback}}</b>, et prenez @{{handle}} plus tard.',
      notSelling:
        '{{store}} ne vend pas encore de pseudos ici, donc rien n’a été facturé. Vous pouvez commencer avec votre pseudo gratuit, <b>@{{fallback}}</b>, et prendre @{{handle}} plus tard.',
      createAs: 'Créer le portefeuille en tant que @{{fallback}}',
      billing: 'Facturation',
      monthly: 'Mensuel',
      yearly: 'Annuel',
      priceMonth: '{{price}} par mois',
      priceYear: '{{price}} par an',
      perMonthBilledYearly: '{{price}} par mois, facturé annuellement',
      perMo: 'mois',
      perYr: 'an',
      maybeOwned:
        'Votre {{account}} a un ancien abonnement de pseudo. S’il concerne @{{handle}}, touchez Restaurer les achats au lieu de vous réabonner.',
      waiting: 'En attente de {{store}}…',
      settingUp: 'Configuration de @{{handle}}…',
      checking: 'Vérification de {{store}}…',
      granting: 'Configuration de @{{handle}} en cours. Gardez cet écran ouvert, cela prend quelques secondes.',
      grantingBought:
        'Abonnement reçu. Configuration de @{{handle}} en cours. Gardez cet écran ouvert, cela prend quelques secondes.',
      subscribe: 'S’abonner',
      subscribeMonth: 'S’abonner pour {{price}} par mois',
      subscribeYear: 'S’abonner pour {{price}} par an',
      renews:
        'Se renouvelle automatiquement jusqu’à résiliation. Résiliez au moins 24 heures avant le renouvellement, dans <a>Gérer les abonnements</a>.',
      renewsMonth:
        'Se renouvelle automatiquement : {{price}} chaque mois, facturé à votre {{account}}, jusqu’à résiliation. Résiliez au moins 24 heures avant le renouvellement, dans <a>Gérer les abonnements</a>.',
      renewsYear:
        'Se renouvelle automatiquement : {{price}} chaque année, facturé à votre {{account}}, jusqu’à résiliation. Résiliez au moins 24 heures avant le renouvellement, dans <a>Gérer les abonnements</a>.',
      termsOfUse: 'Conditions d’utilisation',
      privacyPolicy: 'Politique de confidentialité',
      restore: 'Restaurer les achats',
      purchaseFailed: 'L’achat n’a pas abouti. Vous n’avez pas été débité.',
      setupFailed: 'Impossible de configurer le pseudo. Vous n’avez pas été débité une nouvelle fois.',
      storeUnreachable: '{{store}} est injoignable. Réessayez.',
      noSubscription: 'Aucun abonnement pour @{{handle}} dans {{store}}'
    },
    firstWallet: {
      isYours: '@{{handle}} est à vous',
      notClaimed: '@{{handle}} n’a pas pu être réclamé : {{reason}}',
      stillConfirming: 'confirmation en cours',
      noHandlesYet: 'les pseudos ne sont pas encore disponibles dans cette version'
    },
    assets: {
      pegMarket: 'Le prix suit le marché',
      pegDollar: '1 {{ticker}} = 1,00 $',
      pegIssuedBy: 'Émis par {{issuer}}',
      pegIssuedByAnon: 'Émis par son émetteur'
    },
    backup: {
      showPhrase: 'Afficher votre phrase de récupération',
      printSlices: 'Imprimer vos parts de clé',
      deleteCopy: 'Supprimer votre copie synchronisée'
    }
  }
} as const
