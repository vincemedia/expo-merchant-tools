// Français : coffre post-quantique (src/vaultPqc, app/vault/pq*.tsx), monté sous `vaultPqc.`.
export const vaultPqc = {
  title: 'Coffre post-quantique',

  card: {
    holds: '{{amount}} BSV à l’intérieur',
    hidden: 'Montant masqué',
    problem: 'Demande votre attention'
  },

  page: {
    info: 'Une épargne séparée des dépenses courantes. L’argent ne sort qu’avec ce téléphone et l’une des YubiKeys du coffre.',
    protectedBy: 'Protégé par vos YubiKeys, post-quantique',
    keys: 'YUBIKEYS',
    oneKeyOnly:
      'Ce téléphone ne connaît que la clé avec laquelle vous avez restauré. Pour utiliser une autre clé, oubliez ce coffre ici, puis restaurez-le avec cette clé.',
    fixedKeys:
      'Ces clés ont été choisies à la configuration. Ce type de coffre ne permet pas d’ajouter ni de remplacer une clé ensuite.',
    forget: 'Oublier sur ce téléphone',
    forgetTitle: 'Oublier ce coffre sur ce téléphone ?',
    forgetBody:
      'L’argent reste sur la blockchain. Pour le récupérer ici, il vous faut votre phrase de récupération et l’une des clés de ce coffre.',
    forgetDone: 'Coffre oublié sur ce téléphone',
    switchedOff: 'Cette version ne peut pas y ajouter d’argent. Vous pouvez tout retirer.',
    damagedTitle: 'Impossible de lire l’enregistrement de ce coffre',
    damagedBody:
      'Oubliez-le sur ce téléphone, puis restaurez-le avec l’une de ses clés. L’argent reste sur la blockchain.'
  },

  setup: {
    title: 'Configurer',
    beforeTitle: 'Avant de commencer',
    replaces:
      'La configuration remplace ce qui se trouve dans les deux emplacements tactiles de chaque clé. Une clé ne saisit alors plus de codes Yubico pour d’autres services.',
    lostKeys:
      'Le secret n’existe que sur ces clés. Si vous les perdez toutes, l’argent de ce coffre est perdu à jamais. Vous ne pouvez pas ajouter de clé plus tard.',
    accept: 'Je comprends',
    start: 'Choisir les clés',
    keysTitle: 'Ajoutez de deux à cinq clés',
    keysBody: 'Approchez chaque clé du téléphone une fois, pour que l’app la lise. Rien n’est encore écrit.',
    readFirst: 'Lire une clé',
    readNext: 'Lire une autre clé',
    keyName: 'Clé {{number}}',
    alreadyListed: 'Cette clé figure déjà dans la liste.',
    inUse: 'Cette clé appartient déjà à un coffre post-quantique. Utilisez une autre clé.',
    slotTitle: 'Remplacer ce qui est sur cette clé ?',
    slotBody:
      'Le second emplacement tactile de cette clé est utilisé, par exemple pour un mot de passe ou une connexion à un ordinateur. La configuration l’efface définitivement. Si cette clé ouvre un coffre post-quantique dans un autre portefeuille ou sur un autre téléphone, elle ne pourra plus jamais l’ouvrir.',
    slotReplace: 'Le remplacer',
    checkNote: 'Avant d’écrire, l’app cherche un ancien coffre sur la blockchain. Cela peut prendre quelques minutes.',
    writeTitle: 'Clé {{number}} sur {{total}}',
    writeBody: 'Approchez l’une de ces clés du téléphone : {{names}}. Ne bougez plus jusqu’à la fin.',
    writeButton: 'Je suis prêt',
    saving: 'Finalisation de votre coffre. Gardez l’app ouverte…',
    done: 'Votre coffre post-quantique est prêt',
    leaveTitle: 'Arrêter la configuration ?',
    leaveBody: 'Aucun coffre n’est créé. Les clés déjà écrites gardent leur nouveau contenu.',
    leaveStop: 'Arrêter',
    riskTitle: 'Un coffre antérieur peut contenir de l’argent',
    riskBody:
      'La blockchain montre un coffre post-quantique antérieur de ce portefeuille, ou la vérification n’a pas pu aboutir. Une nouvelle configuration peut effacer le seul moyen de l’ouvrir.',
    riskRestore: 'Le restaurer',
    riskAnyway: 'Configurer quand même',
    riskSureTitle: 'Abandonner le coffre antérieur ?',
    riskSureBody: 'L’argent qu’il contient peut être perdu à jamais. Cette action est irréversible.',
    riskSureGo: 'L’abandonner'
  },

  tap: {
    hold: 'Approchez votre clé du téléphone, ou branchez-la…',
    reasonWithdraw: 'Approchez votre clé pour retirer de l’argent',
    reasonRefill: 'Approchez votre clé pour vous préparer aux dépôts',
    reasonRestore: 'Approchez votre clé pour restaurer votre coffre'
  },

  move: {
    balance: 'Dans ce coffre : {{amount}}',
    signing: 'En cours. Gardez votre clé contre le téléphone jusqu’à la fin…',
    sending: 'Déplacement de votre argent…',
    refillBody: 'Ce coffre a besoin d’un contact avec une clé avant le prochain dépôt.',
    refill: 'Toucher une clé et continuer',
    finishBody: 'Un déplacement précédent n’a pas abouti. Terminez-le d’abord.',
    finish: 'Le terminer',
    finished: 'Le déplacement précédent est terminé',
    restTitle: 'Tout retirer ?',
    restBody: 'Seuls {{amount}} BSV resteraient. C’est trop peu pour être verrouillé à nouveau, donc cela sort aussi.',
    firstTitle: 'Premier dépôt',
    firstBody: 'Seules ces clés ouvrent ce coffre : {{names}}. Si vous les perdez toutes, l’argent est perdu à jamais.',
    moreLeft_one: '{{count}} dépôt est encore dans le coffre. Retirez de l’argent à nouveau pour le déplacer.',
    moreLeft_many: '{{count}} de dépôts sont encore dans le coffre. Retirez de l’argent à nouveau pour les déplacer.',
    moreLeft_other: '{{count}} dépôts sont encore dans le coffre. Retirez de l’argent à nouveau pour les déplacer.',
    apart: '{{amount}} BSV n’ont pas pu être ouverts avec les clés de ce coffre. Ils restent où ils sont.'
  },

  restore: {
    title: 'Restaurer',
    intro: 'Votre phrase de récupération retrouve le coffre sur la blockchain. L’une de ses YubiKeys le restaure.',
    look: 'Chercher mon coffre',
    looking: 'Analyse de la blockchain. Cela peut prendre quelques minutes. Gardez l’app ouverte…',
    none: 'Aucun coffre post-quantique contenant de l’argent n’a été trouvé pour ce portefeuille.',
    found_one: '{{count}} dépôt trouvé, {{amount}} BSV. Aucune clé ne l’a encore confirmé.',
    found_many: '{{count}} de dépôts trouvés, {{amount}} BSV. Aucune clé ne les a encore confirmés.',
    found_other: '{{count}} dépôts trouvés, {{amount}} BSV. Aucune clé ne les a encore confirmés.',
    unclear_one: '{{count}} emplacement n’a pas pu être vérifié. Cherchez à nouveau pour en être sûr.',
    unclear_many: '{{count}} d’emplacements n’ont pas pu être vérifiés. Cherchez à nouveau pour en être sûr.',
    unclear_other: '{{count}} emplacements n’ont pas pu être vérifiés. Cherchez à nouveau pour en être sûr.',
    withKey: 'Restaurer avec une clé',
    working: 'Nouvelle analyse de la blockchain. Approchez ensuite votre clé du téléphone…',
    done_one: '{{count}} dépôt restauré',
    done_many: '{{count}} de dépôts restaurés',
    done_other: '{{count}} dépôts restaurés',
    excluded_one: '{{count}} dépôt n’appartient pas au coffre de cette clé. Il a été laissé de côté.',
    excluded_many: '{{count}} de dépôts n’appartiennent pas au coffre de cette clé. Ils ont été laissés de côté.',
    excluded_other: '{{count}} dépôts n’appartiennent pas au coffre de cette clé. Ils ont été laissés de côté.'
  }
} as const
