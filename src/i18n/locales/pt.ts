// pt: the app's own words. Same keys as src/i18n/en.ts, with this
// language's own plural forms. __tests__/i18nCatalog.test.ts checks it.
import { vaultPqc } from './vaultPqc/pt'

export const pt = {
  common: {
    continue: 'Continuar',
    notNow: 'Agora não',
    cancel: 'Cancelar',
    done: 'Concluído',
    close: 'Fechar',
    save: 'Salvar',
    back: 'Voltar',
    next: 'Próximo',
    ok: 'OK',
    tryAgain: 'Tentar novamente',
    copy: 'Copiar',
    copied: 'Copiado',
    share: 'Compartilhar',
    edit: 'Editar',
    remove: 'Remover',
    delete: 'Excluir',
    retry: 'Tentar novamente',
    learnMore: 'Saiba mais',
    settings: 'Configurações',
    openSettings: 'Abrir Ajustes',
    yes: 'Sim',
    no: 'Não'
  },
  failure: {
    funds: {
      title: '{{asset}} insuficiente',
      shortfall: 'Faltam {{amount}} {{asset}}, com a taxa de rede incluída. Nada saiu da sua carteira.',
      balance: 'Seu saldo em {{asset}} não cobre este pagamento e a taxa. Nada saiu da sua carteira.'
    },
    networkPermission: {
      title: 'Rede local desativada',
      body: 'A BSV Wallet precisa dela para chegar ao celular da outra pessoa. Nada saiu da sua carteira.'
    },
    wrongNetwork: {
      title: 'Rede diferente'
    },
    declined: {
      title: 'A pessoa não aceitou'
    },
    unsaved: {
      title: 'Ainda não salvo',
      body: 'O pagamento chegou a este celular, mas não está na carteira. Salve-o antes de entregar qualquer coisa.'
    },
    unverified: {
      title: 'Não foi possível verificar',
      body: 'O celular da pessoa precisa de internet para conferir. Quando ela estiver online, escaneie o código de novo. Nada saiu da sua carteira.'
    },
    tooLarge: {
      title: 'Grande demais para um código'
    },
    unknown: {
      title: 'Falha no pagamento',
      body: 'Não foi concluído. Confira a Atividade antes de tentar de novo.'
    }
  },
  resend: {
    noRecord: 'Este pagamento não pode ser reenviado: esta carteira não tem registro de como ele foi feito.',
    noRecipient: 'Este pagamento não pode ser reenviado: ele não diz para quem era.',
    noTransaction: 'Não foi possível encontrar a transação para reenviar. Tente quando estiver online.',
    noMessageBox: 'Para reenviar, conclua a configuração em Configurações › Avançado.',
    notReady: 'Sua carteira ainda não está pronta. Tente de novo em instantes.'
  },
  stuck: {
    what: {
      undelivered: 'Nunca entregue',
      refused: 'A rede não aceitou',
      inFlight: 'Ainda a caminho da rede',
      held: 'Retido até você conferir'
    },
    fix: {
      resend: 'Enviar de novo',
      check: 'Conferir'
    },
    title: {
      one: 'Um pagamento precisa de você',
      many_one: '{{count}} pagamento precisa de você',
      many_many: '{{count}} pagamentos precisam de você',
      many_other: '{{count}} pagamentos precisam de você'
    },
    body: {
      mixed: 'Eles não foram concluídos. Abra para ver o que cada um precisa.',
      undeliveredOne: 'Ele não chegou à pessoa. Nada foi gasto.',
      undeliveredMany: 'Eles não chegaram a ninguém. Nada foi gasto.',
      refusedOne: 'A rede não o aceitou.',
      refusedMany: 'A rede não os aceitou.',
      inFlightOne: 'Ele ainda não chegou à rede.',
      inFlightMany: 'Eles ainda não chegaram à rede.',
      heldOne: 'Ele espera que você o confira.',
      heldMany: 'Eles esperam que você os confira.'
    },
    sheet: {
      title: 'Precisa de você',
      lead: 'Cada um abre onde você pode resolver.'
    }
  },
  settings: {
    searchAtBottom: {
      label: 'Busca embaixo',
      description: 'Leve a barra do Início ao alcance do polegar'
    },
    panes: {
      profile: 'Seu perfil',
      handles: 'Apelidos',
      signIns: 'Logins',
      connectedSites: 'Sites conectados',
      appIcon: 'Ícone do app'
    },
    quick: {
      heading: 'Ajustes rápidos',
      backUp: {
        title: 'Fazer backup desta carteira',
        body: 'Doze palavras que podem trazer tudo de volta.'
      },
      backedUp: {
        title: 'Seu backup',
        body: 'Confira as palavras ou faça um novo backup.'
      },
      currency: {
        title: 'Moeda de exibição',
        body: 'A moeda em que seu saldo é contado.'
      },
      theme: {
        title: 'Modo escuro',
        body: 'Siga o celular ou escolha claro ou escuro.'
      },
      export: {
        title: 'Exportar para contabilidade',
        body: 'Seus pagamentos em CSV ou PDF.'
      }
    }
  },
  receive: {
    nearbyHint: 'A pessoa escaneia este código e paga de celular para celular, por Wi-Fi ou Bluetooth. Sem internet.',
    legacy: {
      label: 'Endereço clássico',
      helpLabel: 'Sobre endereços clássicos',
      lead: 'Um endereço BSV simples, o tipo que toda carteira entende desde o início.',
      offLabel: 'Indisponível agora. {{why}}',
      offToken: 'Um endereço aceita só BSV, não {{ticker}}.',
      offNetwork: 'Esta rede não tem via de endereço, então nada poderia ser varrido de um.',
      reasonsLabel: 'POR QUE NÃO É A 1ª ESCOLHA',
      reasons: {
        chain:
          'Um endereço é um script na blockchain. Tudo o que é pago a ele pode ser lido em conjunto, enquanto um link se fixa num lugar novo a cada vez.',
        amount: 'Ele não leva um valor, então você mesmo precisa dizer quanto.',
        sweep: 'O que chega nele entra por varredura, não direto no saldo, então aparece um pouco depois.'
      },
      kept: 'Ele continua aqui porque uma carteira antiga ou uma corretora pode não entender mais nada. Quando é de lá que você vai receber, este é o caminho.'
    }
  },
  radio: {
    helpLabel: 'Por que isto não está disponível',
    title: '{{radio}} não está em uso',
    wifi: 'Wi-Fi',
    bluetooth: 'Bluetooth',
    lead: 'Este é o salto direto entre os dois celulares, não a sua conexão com a internet. Um pagamento por perto nunca precisa dela.',
    outcome:
      'Nada se perde. O código na tela leva o pagamento inteiro sozinho. Quem paga o escaneia com a câmera, e leva alguns segundos a mais.',
    reasonsLabel: 'GERALMENTE É UM DESTES',
    wifiReasons: {
      off: 'O Wi-Fi está desligado, ou o celular está no modo avião.',
      denied: 'Este celular não recebeu permissão para alcançar aparelhos ao redor.',
      range: 'Os dois celulares não se enxergam por Wi-Fi onde vocês estão.'
    },
    bluetoothReasons: {
      off: 'O Bluetooth está desligado.',
      denied: 'Este celular não recebeu permissão para usá-lo.',
      busy: 'O Bluetooth do celular está ocupado ou indisponível agora.'
    }
  },
  firstWallet: {
    creating: 'Criando a carteira',
    offlineTitle: 'Conecte-se à internet',
    why: 'Sua carteira precisa se conectar uma vez, para conferir que os pagamentos são reais.',
    blocked: 'Você poderá criar sua carteira assim que estiver online.',
    homeBlocked:
      'Conecte-se à internet para concluir a configuração. Pagar e Receber funcionam assim que você se conectar.'
  },
  addContact: {
    scan: 'Escaneie o código da pessoa',
    show: 'Mostrar meu código',
    scanHint: 'Aponte para o código de contato',
    mine: {
      title: 'Seu código de contato',
      lead: 'A pessoa o escaneia para adicionar você. Ele também paga você, então o mesmo código serve num balcão.',
      noHandle: 'Você ainda não reivindicou um apelido, então a pessoa vai dar um nome a você.',
      copy: 'Copiar link',
      copied: 'Seu link de contato está na área de transferência'
    },
    wrongTill: 'Isto é um pedido de pagamento, não uma pessoa.',
    wrongNearby: 'Isto é um código de pagamento por perto, não uma pessoa.',
    wrongSignIn: 'Isto é um código de login de site, não uma pessoa.',
    wrongAddress: 'Isto é um endereço Bitcoin. Um endereço é um lugar para enviar moedas, não alguém.',
    wrongUnknown: 'Esta carteira não consegue ler esse código.',
    already: '{{name}} já está nos seus contatos',
    open: 'Abrir',
    searching: 'Procurando…'
  },
  contact: {
    gone: 'Este contato não está mais nos seus contatos.',
    noPayments: 'Ainda não há pagamentos entre vocês.'
  },
  screens: {
    settings: {
      title: 'Configurações',
      info: 'Seu *apelido* e seus *backups* ficam no topo, depois como o app parece, soa e avisa você. Mais abaixo: uma exportação em CSV ou PDF para o seu contador, ajuda e, por último, *Avançado*: em qual rede você está e as ferramentas para desenvolvedores.',
      yourWallet: 'Sua carteira',
      testnetNoPrice: 'As moedas da rede de teste não têm preço, então os totais ficam em BSV',
      saveFailed: 'Não foi salvo. Tente de novo.',
      sections: {
        account: 'Conta',
        backups: 'Backups',
        appearance: 'Aparência',
        notifications: 'Notificações e sons',
        data: 'Dados',
        support: 'Suporte',
        advanced: 'Avançado'
      },
      rows: {
        handlesValue: '{{count}} em uso',
        connectedSitesValue: 'Sites que usam a sua carteira',
        backups: 'Backups',
        backupsSummary: '{{sync}} · {{backup}}',
        syncOff: 'Sincronização desativada',
        syncOn: 'Sincronização ativada',
        syncNoSeed: 'Sincronização indisponível',
        backedUp: 'Com backup',
        notBackedUp: 'Sem backup',
        sweep: 'Varrer o dinheiro de uma carteira antiga',
        darkMode: 'Modo escuro',
        displayCurrency: 'Moeda de exibição',
        testnetValue: 'BSV (rede de teste)',
        denomination: 'Denominação',
        hideBalances: 'Ocultar saldos',
        hideBalancesHint: 'Mostrar •••• em vez dos valores',
        vaultButton: 'Botão do cofre',
        vaultButtonHint: 'Mostrar o Cofre nas suas ações rápidas',
        paymentAlerts: 'Alertas de pagamento',
        paymentAlertsHint: 'Quando o dinheiro chega ou sai',
        sounds: 'Sons',
        soundsHint: 'Tocar um som quando o dinheiro entra ou sai',
        phoneNotifications: 'Notificações do telefone',
        notifyOn: 'Ativadas',
        notifyOff: 'Desativadas',
        notifyNotSet: 'Não definido',
        livePayments: 'Pagamentos ao vivo',
        livePaymentsHint: 'Receba direto enquanto Receber estiver aberto',
        export: 'Exportar para contabilidade',
        exportValue: 'CSV ou PDF',
        help: 'Ajuda e suporte',
        why: 'Por que a BSV Wallet',
        tour: 'Fazer o tour'
      },
      theme: {
        system: 'Automático',
        light: 'Claro',
        dark: 'Escuro'
      },
      toast: {
        balancesHidden: 'Saldos ocultos',
        balancesHiddenBody: 'Os valores aparecem como •••• até você olhar de novo.',
        balancesVisible: 'Saldos visíveis',
        balancesVisibleBody: 'Os valores são mostrados em todo o app.',
        alertsOn: 'Alertas de pagamento ativados',
        alertsOnBody: 'Você saberá no instante em que o dinheiro chegar.',
        alertsOff: 'Alertas de pagamento desativados',
        alertsOffBody: 'Você não será avisado quando os pagamentos chegarem.',
        liveOn: 'Pagamentos ao vivo ativados',
        liveOnBody: 'As pessoas podem pagar você direto enquanto Receber estiver aberto.',
        liveOff: 'Pagamentos ao vivo desativados',
        liveOffBody: 'Os pagamentos ainda chegam a você. Eles entram quando você abrir o app de novo.',
        amountsIn: 'Valores agora em {{unit}}'
      },
      denomination: {
        description:
          'Se os valores em bitcoin são escritos em BSV ou em satoshis. Um BSV são 100 milhões deles, então só os números mudam, nunca o dinheiro.'
      },
      signIns: {
        count_one: '{{count}} site',
        count_many: '{{count}} sites',
        count_other: '{{count}} sites',
        none: 'Nenhum'
      }
    },
    welcome: {
      skip: 'Pular',
      screenDot: 'Tela {{n}}',
      settingUp: 'Configurando a sua carteira',
      gotIt: 'Entendi',
      signInPrompt: 'Já usou a BSV Wallet? <b>Entrar</b>',
      why: {
        easy: {
          title: 'Sem conhecimentos de cripto',
          body: 'Funciona como qualquer app de pagamento. Toque, pague, pronto.'
        },
        fees: {
          title: 'Mais valor pelo seu dinheiro',
          body: 'O Bitcoin SV custa menos de um centavo, não importa quanto você envie. Os cartões cobram cerca de 3% + 30¢.'
        },
        data: {
          title: 'Não queremos os seus dados',
          body: 'Sem e-mail, número de telefone nem documento. Nada para vazar ou vender, e só você abre a sua carteira.'
        }
      },
      fees: {
        heading: 'TAXAS EM UMA CAIXA DE OVOS DE US$ 6',
        card: 'Cartão',
        bsv: 'Bitcoin SV',
        cardFee: '47¢',
        bsvFee: 'menos de 1¢'
      },
      error: {
        refused: 'Este telefone não quis guardar a chave da carteira. Tente de novo.',
        failed: 'Não foi possível criar a carteira. Tente de novo.',
        notPurchased: 'Não foi possível criar a sua carteira, então a sua assinatura não foi confirmada. Tente de novo.'
      },
      claim: {
        pending: 'Sua carteira está pronta. @{{handle}} ainda não foi confirmado ({{reason}}); será tentado de novo.',
        refused: 'Sua carteira está pronta, mas não foi possível reivindicar @{{handle}}: {{reason}}.'
      }
    },
    home: {
      pay: 'Pagar',
      getPaid: 'Receber',
      vault: 'Cofre',
      backUp: 'Fazer backup desta carteira',
      tour: 'Fazer o tour',
      recentActivity: 'Atividade recente',
      contacts: 'Contatos',
      seeAll: 'Ver toda a atividade',
      openFailed: {
        title: 'Não foi possível abrir a sua carteira',
        body: 'Ela continua neste telefone. Desbloqueie-a para continuar.',
        historyPending: 'Seu histórico ainda não voltou da sincronização.',
        withoutHistory: 'Continuar sem histórico'
      }
    },
    profile: {
      info: 'Este é você, como os seus amigos veem. Sua *foto* e seu *@apelido*. Capriche.',
      editPicture: 'Editar foto',
      copied: '{{handle}} copiado',
      copyHandle: 'Copiar {{handle}}',
      pending: 'Ainda sendo confirmado. Ele tenta de novo quando você abre o app.',
      changeHandle: 'Alterar apelido',
      getHandle: 'Obter um apelido',
      handleValue: 'Gratuito ou o seu próprio',
      payCode: 'Seu código de pagamento',
      payCodeValue: 'Receber',
      security: 'Segurança',
      backupPhrase: 'Frase de backup',
      backedUp: 'Com backup',
      notBackedUp: 'Sem backup',
      vault: 'Cofre',
      yourData: 'Seus dados',
      export: 'Exportar transações',
      exportValue: 'CSV ou PDF',
      forgetThis: 'Esquecer esta carteira',
      forget: 'Esquecer carteira',
      photoTitle: 'Foto do perfil',
      imageUpdated: 'Imagem atualizada',
      avatarUpdated: 'Avatar atualizado',
      walletN: 'Carteira {{n}}'
    },
    signIn: {
      title: 'Entrar',
      scanTitle: 'Escanear para entrar',
      scanInfo:
        'Entrando em um site? Escaneie o código QR que ele mostra e a sua carteira prova que é você. *Sem senha* e *sem acesso ao seu dinheiro*.',
      scanHeading: 'Escaneie o código de login de um site',
      scanBody: 'Sites compatíveis com carteiras BSV mostram um código para entrar. Sem precisar de senha.',
      whatIs: 'O que é Entrar com Web3?',
      openCamera: 'Abrir câmera',
      cameraHint: 'Aponte para o código de login no site',
      signedIn: 'Login feito em {{domain}}',
      youAre: 'Você entrou como <b>{{name}}</b>.\nAgora pode voltar ao site.',
      you: 'você',
      scanAnother: 'Escanear outro código',
      notSignedIn: 'Sem login',
      scanAgain: 'Analisar de novo',
      wantsIn: '{{domain}} quer que você entre',
      signingInAs: 'ENTRANDO COMO',
      thisWallet: 'Esta carteira',
      willGet: '{{domain}} VAI RECEBER',
      getsIdentity: 'Sua identidade pública e só o que você escolher compartilhar',
      getsProof: 'Prova de que é mesmo você, assinada pela sua carteira',
      getsSpend:
        'Ele pode gastar até {{amount}} BSV por vez ({{daily}} por dia) sem perguntar; mais que isso sempre pergunta a você',
      getsNothing: 'Nenhum pagamento sem perguntar a você primeiro',
      signing: 'Assinando…',
      noAnswer: 'O site não respondeu. Tente um código novo.',
      didntWork: 'Não foi possível entrar.',
      aboutTitle: 'Entrar com Web3',
      aboutLead: 'Como o “Entrar com o Google”, só que a chave é sua.',
      about: {
        noPassword: {
          h: 'Sem senha, só a sua carteira',
          p: 'Em vez de criar mais uma conta com senha, você prova quem é com a sua carteira. É a mesma ideia do “Entrar com o Google”, mas sem nenhuma grande empresa no meio. A chave é sua.'
        },
        how: {
          h: 'Como funciona',
          p: 'O site mostra um código QR com um enigma de uso único. Sua carteira o resolve assinando-o com o seu identificador, um segredo que nunca sai do telefone. O site confere a assinatura com a sua chave pública. Se bater, ele sabe que é você.'
        },
        brc: {
          h: 'E o que é o BRC-100?',
          p: 'É o livro de regras aberto que permite que qualquer app BSV converse com qualquer carteira BSV da mesma forma: perguntando quem você é, pedindo uma assinatura e recebendo apenas o que você autoriza. Pense como o USB-C, mas para carteiras e apps.'
        },
        gets: {
          h: 'O que o site recebe e o que não recebe',
          p: 'Ele recebe a sua identidade pública e o que você escolher compartilhar. Nunca recebe a sua frase de recuperação e só pode gastar o que você permitir: a tela de login diz quanto, se for o caso, ele pode gastar sem perguntar.'
        },
        safer: {
          h: 'Por que é mais seguro',
          p: 'Não há senha para vazar, adivinhar ou reutilizar. Sites falsos não têm nada para roubar, e você vê exatamente quem está pedindo, toda vez. Além disso, uma só identidade funciona em todos os apps compatíveis.'
        }
      }
    },
    signIns: {
      signedOut: 'Você saiu de {{site}}',
      signedOutBody: 'Eles não conseguem mais ver a sua carteira.',
      signedOutAll_one: 'Saiu de {{count}} site',
      signedOutAll_many: 'Saiu de {{count}} sites',
      signedOutAll_other: 'Saiu de {{count}} sites',
      signedOutAllBody_one: 'Ele não consegue mais ver a sua carteira.',
      signedOutAllBody_many: 'Eles não conseguem mais ver a sua carteira.',
      signedOutAllBody_other: 'Eles não conseguem mais ver a sua carteira.',
      emptyTitle: 'Ainda sem logins',
      emptyBody: 'Os sites em que você entra com a sua carteira aparecem aqui, para que você possa sair deles.',
      connectedNow: 'Conectado agora',
      signedInWhen: 'Entrou {{when}}',
      signOutOf: 'Sair de {{site}}',
      signOut: 'Sair',
      signOutAll: 'Sair de todos os sites',
      signInToSite: 'Entrar em um site'
    },
    connectedSites: {
      emptyTitle: 'Nenhum site conectado',
      emptyBody:
        'Os sites que você deixa usar ou gastar da sua carteira aparecem aqui. Você pode remover o acesso deles a qualquer momento.',
      error: 'Não foi possível carregar os sites conectados.',
      notVerified: 'Não verificado',
      monthly: 'Até {{amount}} BSV por mês, até você remover',
      spent: '{{amount}} BSV gastos neste mês',
      noSpending: 'Pode usar a sua carteira. Sem limite de gastos.',
      count_one: '{{count}} permissão',
      count_many: '{{count}} permissões',
      count_other: '{{count}} permissões',
      removeLabel: 'Remover {{site}}',
      confirmTitle: 'Remover {{site}}?',
      confirmBody: 'Ele perde todo o acesso à sua carteira, inclusive o gasto mensal. Ele pode pedir de novo.',
      removed: '{{site}} removido',
      partial: 'Parte do acesso de {{site}} ainda existe. Tente de novo.',
      failed: 'Não foi possível remover {{site}}. Tente de novo.'
    },
    handles: {
      infoPaid:
        'Toda carteira tem um *apelido* gratuito: é com ele que as pessoas pagam você. Toque em um para copiá-lo.',
      info: 'Toda carteira tem um *apelido*: é com ele que as pessoas pagam você. Toque em um para copiá-lo.',
      inUse: 'EM USO',
      copied: '{{handle}} copiado',
      thisWallet: 'esta carteira',
      copyThisWallet: '{{handle}}, esta carteira. Copiar',
      copyHandle: '{{handle}}. Copiar',
      noHandleLabel: 'Carteira {{n}}, ainda sem apelido',
      noHandle: 'Ainda sem apelido',
      free: 'Grátis',
      paid: 'Pago',
      owned: 'SEU',
      oneEach: 'Um apelido para cada carteira',
      ownedBody:
        'Cada apelido comprado tem a sua própria assinatura. Mover um apelido comprado para outra carteira ainda não é possível.'
    },
    appIcon: {
      refused: 'Este telefone não permitiu a troca do ícone',
      unsupported: 'Esta versão do app não pode trocar o ícone da tela inicial.',
      devKeeps: 'A tela inicial mantém o ícone atual: uma versão de desenvolvimento precisa dele para iniciar o app.',
      shown: 'Sua tela inicial também o mostra.'
    }
  },
  print: {
    recoveryPhrase: 'Frase de recuperação',
    sliceTitle: 'Parte {{n}} de {{total}} da chave',
    printId: 'ID de impressão {{id}}',
    defaultWalletName: 'Carteira {{n}}',
    designs: {
      minimal: {
        name: 'Minimalista',
        blurb: 'Branco e limpo, econômico em tinta'
      },
      satoshi: {
        name: 'Satoshi',
        blurb: 'A moeda de ouro original sobre raios de sol'
      },
      classic: {
        name: 'Clássico',
        blurb: 'A carteira de papel dobrável em três, em amarelo quente'
      },
      banknote: {
        name: 'Cédula',
        blurb: 'Faixas trançadas e uma roseta, como uma cédula'
      },
      dragon: {
        name: 'Dragão',
        blurb: 'Um grande dragão gravado ao fundo'
      },
      certificate: {
        name: 'Certificado',
        blurb: 'Um certificado emoldurado com um medalhão'
      },
      plain: {
        name: 'Página inteira',
        blurb: 'Uma página inteira para cada, com mais para ler'
      }
    },
    note: {
      walletId: 'ID DA CARTEIRA',
      payInCheck: 'Pague e confira',
      sliceSafe: 'Seguro para mostrar. Escaneá-lo paga a esta\ncarteira; não gasta dela.',
      seedSafe: 'Seguro para mostrar. Não gasta.',
      derivation: 'DERIVAÇÃO · BIP39, SEM SENHA ADICIONAL',
      wallet: 'Carteira',
      keys: 'Chaves',
      privileged: 'Privilegiada',
      moreWallets: "+{{rest}} a mais: m/0'/n' e m/1'/n', n = 0–{{last}}",
      phraseEyebrow: 'FRASE DE RECUPERAÇÃO · {{n}} PALAVRAS',
      scanOrType: 'Escaneie para\nrestaurar, ou\ndigite as\n{{n}} palavras.',
      keepFolded: 'Mantenha\ndobrado.',
      neverPhotograph: 'Nunca\nfotografe.',
      sliceEyebrow: 'PARTE {{n}} DE {{total}} DA CHAVE',
      scanThisAndOne: 'Escaneie esta e mais uma parte para restaurar.',
      sliceWord: 'Parte da chave',
      ofTotal: 'de {{total}}',
      sliceSub: 'Quaisquer duas de três trazem a sua carteira de volta',
      seedSub: 'Todas as carteiras do seu telefone, dobradas por dentro',
      label: 'RÓTULO',
      toRestore: 'Para restaurar',
      restoreSlice:
        'Abra a BSV Wallet, toque em Entrar,\ndepois em Escanear partes da chave, e escaneie quaisquer duas.',
      restoreSeed: 'Abra a BSV Wallet, toque em Entrar e\ndigite ou escaneie as suas {{n}} palavras.',
      private: 'PRIVADA',
      footSlice: 'Parte {{n}} de {{total}}',
      footSeed: 'Backup da frase semente'
    },
    page: {
      foldCover: 'Capa',
      foldPublic: 'Pública',
      foldPrivate: 'Privada',
      foldPrivateSmall: 'privado',
      foldInside: 'dentro',
      foldLabelIt: 'Etiquete',
      foldAndKeep: 'e guarde',
      foldItSafe: 'em segurança',
      cutHeading: 'Recorte, dobre, rotule',
      cut1: 'Corte ao longo das linhas contínuas, até as bordas do papel.',
      cut2: 'Dobre o terço da <b>direita</b> para dentro, sobre o do meio, nas marcas tracejadas: a parte privada fica por dentro.',
      cut3: 'Dobre o terço da <b>esquerda</b> para trás, atrás do do meio, para que a capa fique para fora.',
      cut4Slice: 'Escreva um rótulo na capa com palavras simples e guarde longe das suas outras partes.',
      cut4Seed: 'Escreva um rótulo na capa com palavras simples e guarde em um lugar que só você alcance.',
      keepSlice:
        'Esta página contém a sua parte {{n}} de {{total}} da chave. Quem tiver duas partes pode levar o seu dinheiro: guarde-a como dinheiro vivo e nunca a fotografe nem a envie. Jogue fora as sobras.',
      keepSeed:
        'Esta página contém a sua frase de recuperação. Quem a tiver pode levar o seu dinheiro: guarde-a como dinheiro vivo e nunca a fotografe nem a envie. Jogue fora as sobras.',
      printed: 'Impresso em {{date}}',
      kindSlice: 'Backup das partes da chave · bsvwallet.app',
      kindSeed: 'Backup da frase de recuperação · bsvwallet.app',
      ledeSlice: 'Quaisquer {{needed}} das suas {{total}} partes trazem a sua carteira de volta. Uma sozinha não.',
      ledePrintId: '<b>ID de impressão {{id}}</b>. Só partes com o mesmo ID de impressão funcionam juntas.',
      scanToRestore: 'Escaneie para restaurar',
      scanThisCode: 'Escaneie este código, e mais uma parte, na BSV Wallet.',
      sliceCode: 'Código da parte',
      walletIdTitle: 'ID da carteira',
      walletNoteSlice:
        'O mesmo em toda impressão desta carteira. Não gasta: escaneá-lo paga a esta carteira. Para combinar as partes, use o ID de impressão.',
      walletNoteSeed: 'Seguro para mostrar: escaneá-lo paga a esta carteira. Não gasta.',
      bringSlice: 'Traga a sua carteira de volta',
      bringSeed: 'Traga as suas carteiras de volta',
      getApp: 'Instale a BSV Wallet em qualquer telefone e abra-a.',
      stepSignInSlice: 'Toque em <b>Entrar</b> e depois em <b>Escanear partes da chave</b>.',
      stepScanSlices: 'Escaneie quaisquer {{needed}} das suas {{total}} partes.',
      comesBackLegacy:
        'Seu saldo do dia a dia volta. Estas são partes antigas. Com duas delas, uma das YubiKeys do seu cofre e o PIN, o cofre também pode ser aberto, então guarde-as bem.',
      comesBack: 'Sua carteira volta, com o saldo e o histórico.',
      stepSignInSeed: 'Toque em <b>Entrar</b> e digite as {{n}} palavras ou escaneie o código.',
      walletsComeBack: 'Suas carteiras voltam, com os saldos e o histórico.',
      keepSafe: 'Guarde em segurança',
      keepSlice1: 'Guarde cada parte em um lugar diferente.',
      keepSlice2:
        'Duas partes juntas podem gastar o seu dinheiro: guarde esta página com a segurança de dinheiro vivo.',
      keepSlice3: 'Nunca a fotografe, escaneie ou envie.',
      keepSlice4: 'Dê uma a alguém de confiança e diga para que serve.',
      keepSlice5: 'Uma vez por ano, confira se ainda consegue encontrar duas.',
      ledeSeed: 'Estas {{n}} palavras são todas as carteiras do seu celular. Quem as tiver pode levar o seu dinheiro.',
      codeTitle: 'As mesmas palavras, em código',
      codeNote: 'Escaneie na BSV Wallet em vez de digitar as palavras. É tão privado quanto as próprias palavras.',
      derivationTitle: 'Derivação · semente BIP39, sem senha adicional · caminhos BIP32 reforçados',
      colWallet: 'Carteira',
      colKeys: 'Chaves',
      colPrivileged: 'Chave privilegiada',
      keepSeed1: 'Guarde esta página em um lugar que só você alcance, como um cofre.',
      keepSeed2: 'Nunca a fotografe, escaneie ou envie, nem digite as palavras em um site.',
      keepSeed3: 'Ninguém da BSV Wallet jamais vai pedi-las.',
      keepSeed4: 'Uma vez por ano, confira se ainda consegue encontrá-la.',
      footSeed: 'Frase de recuperação · {{n}} palavras',
      labelName: 'Rótulo',
      labelHint:
        'Onde está ou com quem está, em palavras simples: “Gaveta da mesa”, “Sam”. Nada que diga cripto ou carteira.',
      numberWords: {
        zero: 'zero',
        one: 'uma',
        two: 'duas',
        three: 'três'
      }
    },
    labels: {
      neverPhotograph: 'Nunca fotografe',
      wordsRange: 'Palavras {{from}}–{{to}}',
      theWords: 'As {{n}} palavras',
      phraseQrTitle: 'A frase como código QR',
      phraseQrSub: 'Escaneie para restaurar as {{n}} palavras',
      acceptedTitle: 'BitcoinSV Aceito Aqui',
      walletsTitle: 'Carteiras nesta frase',
      goesWith: 'Frase de recuperação · {{part}}',
      sliceBig: 'Parte\n{{n}} de {{total}}',
      sliceSub: 'Quaisquer duas trazem a sua carteira de volta',
      wordsHead: 'PALAVRAS {{from}}–{{to}} DE {{total}}',
      phraseHead: 'FRASE DE RECUPERAÇÃO',
      set: 'CONJUNTO {{set}}',
      setPart: 'CONJUNTO {{set}} · {{part}}',
      orPay: 'ou pague <b>{{handle}}</b>',
      walletsNote: 'A frase ({{goesWith}}) restaura todas · Seguro para compartilhar: sem chaves aqui',
      colWallet: 'CARTEIRA',
      colKeys: 'CHAVES',
      colPrivileged: 'PRIVILEGIADA',
      moreWallets: "+{{rest}} mais: m/0'/n' e m/1'/n'",
      seedNote: 'Semente BIP39, sem senha adicional',
      seedNoteTag: 'Semente BIP39, sem senha adicional · “{{tag}}”',
      size62: 'Rolo de 62 mm'
    },
    sheet: {
      chooseDesign: 'Escolha um design',
      labelPrinter: 'Imprimir em impressora de etiquetas',
      descLabelsSlice: 'Uma etiqueta de 50 × 30 mm para cada parte, em preto e branco.',
      descLabelsSeed:
        'Duas etiquetas de 50 × 30 mm para a sua frase, em preto e branco, e os adesivos que você adicionar.',
      descDesignsSlice:
        'Cada parte é impressa em uma página própria, para recortar e dobrar. Todos os designs ficam bons só com tinta preta.',
      descDesignsSeed:
        'Sua frase é impressa em uma página, para recortar e dobrar. Todos os designs ficam bons só com tinta preta.',
      advanced: 'Opções avançadas',
      advancedInfo:
        'Adicionar rótulos: um nome para cada página, impresso onde você escreveria à mão. Imprimir em impressora de etiquetas: imagens em preto e branco de 50 × 30 mm para impressoras térmicas como a Niimbot.',
      addCustomLabel: 'Adicionar rótulo personalizado',
      addLabels: 'Adicionar rótulos',
      customBlurb: 'Seu próprio texto, como “cofrinho”',
      labelsBlurbSlice: 'Impresso em cada parte, onde você escreveria à mão',
      labelsBlurbSeed: 'Impresso na página, onde você escreveria à mão',
      labelsHint: 'Palavras simples, como “Gaveta da mesa” ou “Sam”: nada que diga cripto ou carteira.',
      labelPrinterBlurb: 'Etiquetas de 50 × 30 mm em preto e branco, para impressoras térmicas como a Niimbot',
      acceptedSticker: 'Adesivo “Aceito aqui”',
      acceptedBlurb: 'Um código QR que qualquer pessoa pode escanear para pagar você. Seguro para compartilhar.',
      shopName: 'Nome da loja (opcional)',
      walletsSticker: 'Adesivo das carteiras',
      walletsBlurb: 'Todas as carteiras que esta frase restaura, com os caminhos. Seguro para compartilhar.',
      introSlice:
        'Uma etiqueta para cada parte, como imagem para imprimir em <site>labelprint.bsvb.net</site> ou no app da sua impressora de etiquetas.',
      introSeed:
        'As palavras, depois o código QR, como imagens para imprimir em <site>labelprint.bsvb.net</site> ou no app da sua impressora de etiquetas.',
      printSlices: 'Imprimir minhas 3 partes',
      printPhrase: 'Imprimir minha frase',
      labelFor: 'Rótulo',
      labelForSlice: 'Rótulo da parte {{n}}',
      yourLabels: 'Seus rótulos',
      makeLabels: 'Criar rótulos',
      labelsFailed: 'Não foi possível criar as etiquetas. Tente de novo.',
      printThem: 'Imprima-as em <site>labelprint.bsvb.net</site> ou no app da sua impressora de etiquetas.',
      printIt: 'Imprima-a em <site>labelprint.bsvb.net</site> ou no app da sua impressora de etiquetas.',
      labelsSecret:
        'Todo rótulo mostra o mesmo ID de impressão. Só rótulos com o mesmo ID de impressão funcionam juntos. As imagens são apagadas deste telefone quando você fechar isto.',
      sizeHeading: 'TAMANHO',
      moreSizes: 'Mais tamanhos',
      yourSticker: 'Seu adesivo',
      makeSticker: 'Criar adesivo',
      stickerIntro: 'Imprima-a em <site>labelprint.bsvb.net</site>'
    },
    slice: {
      printAgainTitle: 'Imprimir um novo conjunto?',
      printAgainBody:
        'Uma nova impressão cria um novo conjunto com um novo ID de impressão. As páginas da impressão antiga não funcionam com as novas. Destrua as páginas antigas quando as novas estiverem seguras.',
      printAgainGo: 'Imprimir um novo conjunto',
      scanHint: 'Use partes com o mesmo ID de impressão.',
      walletHere:
        'Isto é uma parte da chave, e este celular já tem uma carteira. Uma parte nunca a substitui. Para restaurar a partir das suas partes, faça o backup desta carteira e depois esqueça-a em Configurações › Esquecer carteira.',
      mixedSet:
        'Essas partes não formam uma carteira juntas. Provavelmente são de impressões diferentes. Confira se todas mostram o mesmo ID de impressão.',
      duplicate: 'Você já escaneou essa parte. Escaneie outra.',
      printMismatch:
        'Estas partes são de impressões diferentes e não se combinam. Use partes com o mesmo ID de impressão.',
      differentWallet: 'Essa parte é de outra carteira.'
    },
    art: {
      backedUp: 'Com backup',
      email: 'E-mail',
      ads: 'Anúncios',
      phoneNumber: 'Número de telefone',
      tracking: 'Rastreamento',
      idScan: 'Leitura de documento',
      onlyYouHold: 'Só você\nguarda a chave',
      yourMoney: 'Seu dinheiro',
      yourData: 'Seus dados',
      nothingShared: 'Nada compartilhado',
      tapAndPay: 'Toque e pague',
      underOneCent: 'Taxas abaixo de 1¢',
      safeForSavings: 'Seguro para economias',
      paid: 'Pago',
      savings: 'Economias',
      storedSafely: 'Guardado com segurança',
      onlyYouCanOpen: 'Só você pode abrir',
      unlocked: 'Desbloqueado',
      unlocking: 'Desbloqueando…',
      getPaid: 'Receber',
      paidByCard: 'Pago com cartão',
      paidWithBsv: 'Pago com Bitcoin SV',
      connectWallet: 'Conectar carteira',
      tapHere: 'Toque aqui',
      slicesJoined: 'Partes unidas na sua chave',
      slicesScanned: '{{n}} de {{total}} partes da chave escaneadas',
      keyWhole: 'Sua chave está inteira de novo'
    },
    tour: {
      yourWallets: 'Suas carteiras',
      signIn: 'Entrar',
      findAnything: 'Encontre qualquer coisa',
      getHelp: 'Peça ajuda',
      payAndGetPaid: 'Pague e receba',
      searchFilter: 'Pesquise e filtre\npagamentos',
      yourPeople: 'Suas pessoas',
      addWallet: 'Adicione uma carteira',
      homeTour: 'Tour da tela inicial',
      skip: 'Pular',
      stepOf: 'Passo {{n}} de {{total}}',
      video: 'Vídeo do tour',
      loadingVideo: 'Carregando o vídeo',
      expandVideo: 'Expandir vídeo do tour',
      closeVideo: 'Fechar vídeo do tour',
      hideSubtitles: 'Ocultar legendas',
      showSubtitles: 'Mostrar legendas',
      minimise: 'Minimizar para imagem em imagem',
      reviewsLater: 'As avaliações abrem quando a BSV Wallet estiver na loja',
      enjoying: 'Gostando da BSV Wallet?',
      rate: 'Avalie a BSV Wallet',
      reviewBody: 'Uma avaliação ajuda outras pessoas a encontrar o app e nos mostra o que melhorar.',
      fiveStars: 'Cinco estrelas',
      leaveReview: 'Deixar uma avaliação',
      watchAgain: 'Assistir de novo'
    }
  },
  backup: {
    explainer: {
      title: 'Frase ou partes?',
      description: 'Duas formas de guardar a sua chave. Qualquer uma abre a carteira; guardar as duas é mais seguro.',
      good: 'Boa',
      watchOut: 'Atenção',
      pickIf: 'Escolha esta se ',
      seed: {
        tab: 'Frase',
        what: '12 palavras em uma ordem definida. Digite-as na BSV Wallet em um telefone novo e elas abrem a sua carteira; os dados da carteira voltam junto.',
        pro1: 'Uma só coisa para guardar, nada para entregar',
        pro2: 'Rápida de digitar em um telefone novo',
        pro3: 'O padrão: outras carteiras também a entendem',
        con1: 'Quem achar o papel pode levar tudo',
        con2: 'Se perder junto com o telefone, o dinheiro some',
        best: 'você tem um lugar seguro para um papel, como um cofre em casa.'
      },
      slices: {
        tab: 'Partes',
        what: 'Sua chave cortada em três partes. Quaisquer duas abrem a carteira; uma sozinha não serve para nada.',
        pro1: 'Nenhum lugar guarda tudo',
        pro2: 'Perder uma parte não é problema',
        pro3: 'Um ladrão que ache uma parte não leva nada',
        con1: 'Três coisas para guardar, em três lugares',
        con2: 'Para restaurar, são necessárias duas delas à mão',
        best: 'você prefere não confiar em um só lugar, ou quer que alguém de confiança ajude a recuperar.'
      }
    },
    briefing: {
      understand: 'Compreendo',
      availableSoon: '{{label}} (disponível em instantes)',
      progress: '{{n}} de {{total}}',
      revealPhrase: 'Revelar sua frase de recuperação',
      revealSlices: 'Revelar suas partes da chave',
      hold: 'Mantenha pressionado para revelar',
      private: {
        title: 'Sua tela está privada?',
        body: 'Fique em um lugar privado, no seu próprio telefone. Sem câmeras, sem compartilhamento de tela e sem ninguém ajudando.',
        button: 'Minha tela está privada',
        promise: 'Mantenha sua tela privada'
      },
      what: {
        titlePhrase: 'O que é uma frase de recuperação?',
        titleSlices: 'O que são partes da chave?',
        bodyPhrase:
          '12 palavras que são a sua carteira. Quem as tiver pode abri-la e acessar tudo o que há nela. Proteja-as como dinheiro.',
        bodySlices:
          'A chave da sua carteira, dividida em três. Quaisquer duas abrem a carteira e tudo o que há nela. Proteja-as como dinheiro.',
        promisePhrase: 'Proteja a sua frase',
        promiseSlices: 'Proteja as suas partes'
      },
      take: {
        title: 'Quem a tiver pode levar o seu dinheiro',
        bodyPhrase:
          'Se alguém obtiver a sua frase de recuperação, poderá tirar tudo da sua carteira. Ninguém pode impedir nem desfazer.',
        bodySlices:
          'Se alguém obtiver as suas partes da chave, poderá tirar tudo da sua carteira. Ninguém pode impedir nem desfazer.'
      },
      share: {
        title: 'Nunca a compartilhe',
        bodyPhrase:
          'Nem com amigos, família ou alguém que diga ser do suporte. A BSV Wallet nunca vai pedir a sua frase de recuperação.',
        bodySlices:
          'Nem com amigos, família ou alguém que diga ser do suporte. A BSV Wallet nunca vai pedir as suas partes da chave.',
        promise: 'Nunca a compartilhe'
      },
      write: {
        title: 'Anote',
        bodyPhrase: 'No papel. Não tire captura de tela e não salve no telefone nem no computador.',
        bodySlices:
          'Cada parte em um papel próprio, guardadas em lugares diferentes. Não tire capturas de tela nem salve digitalmente.',
        promise: 'Anote, não digitalmente'
      },
      lose: {
        title: 'Não a perca',
        bodyPhrase:
          'Sua frase de recuperação é o caminho de volta se você perder este telefone. Perca os dois e o seu dinheiro some para sempre: ninguém consegue recuperá-lo. Mudar o Face ID ou a impressão digital também remove a chave da carteira deste telefone. Então só a frase de recuperação traz a carteira de volta.',
        bodySlices:
          'Suas partes da chave são o caminho de volta se você perder este telefone. Perca os dois e o seu dinheiro some para sempre: ninguém consegue recuperá-lo. Mudar o Face ID ou a impressão digital também remove a chave da carteira deste telefone. Então só as partes da chave trazem a carteira de volta.',
        promise: 'Não a perca'
      },
      ready: {
        title: 'Pronto?',
        bodyPhrase: 'Você sabe o que é a sua frase de recuperação, os riscos e como mantê-la segura.',
        bodySlices: 'Você sabe o que são as suas partes da chave, os riscos e como mantê-las seguras.',
        button: 'Vamos lá'
      }
    },
    art: {
      recoveryPhrase: 'Frase de recuperação',
      cameras: 'Câmeras',
      screenSharing: 'Compartilhamento de tela',
      someoneHelping: 'Alguém ajudando',
      totalBalance: 'Saldo total',
      sentToSomeone: 'Enviada a outra pessoa',
      someoneElse: 'Outra pessoa',
      support: '“Suporte”',
      scamMessage: 'Oi! Para verificar sua carteira, me envie suas 12 palavras.',
      scam: 'GOLPE',
      friends: 'Amigos',
      family: 'Família',
      screenshot: 'Captura de tela',
      notesApp: 'App de notas',
      cloud: 'Nuvem',
      wallet: 'Carteira',
      walletBack: 'Carteira de volta',
      private: 'Privada',
      writtenDown: 'Anotada',
      neverShared: 'Nunca compartilhada'
    },
    phraseParts: {
      say: 'Diga "{{word}}"',
      writingLabel: 'Modo de escrita, palavras {{from}} a {{to}}',
      writingWords: 'Palavras {{from}}–{{to}} de 12',
      closeWriting: 'Fechar modo de escrita',
      wroteAll: 'Pronto, anotei as 12',
      nextFour: 'Próximas 4 palavras',
      largeLabel: 'Frase de recuperação, em tamanho grande',
      yourPhrase: 'Sua frase de recuperação',
      prevTip: 'Dica anterior',
      nextTip: 'Próxima dica',
      tipOf: 'Dica {{n}} de {{total}}'
    },
    encrypt: {
      title: 'Criptografar e sincronizar',
      pm: 'Gerenciador de senhas',
      cloud: 'Armazenamento na nuvem',
      protect: 'Proteger o backup',
      connect: 'Conectar',
      connectTo: 'Conectar {{name}}',
      connecting: 'Conectando…',
      connectingTo: 'Conectando a {{name}}…',
      intro:
        'Cole sua frase de recuperação ou chave privada, ou escaneie duas das suas três partes da chave ou o código QR de uma chave privada. Palavras ou chave de outra carteira BSV também funcionam: as moedas delas entram.',
      savedPm: 'Salvo como uma nota segura, junto das suas senhas.',
      savedCloud: 'Salvo como um pequeno arquivo criptografado no seu drive.',
      pickPassword:
        'Escolha uma senha para trancar o seu backup, para que {{name}} não consiga lê-lo. Não a perca: não podemos redefini-la.',
      pickPasswordAnon:
        'Escolha uma senha para proteger o seu backup, para que não consigam lê-lo. Não a perca: não podemos redefini-la.',
      password: 'Senha',
      repeatPassword: 'Repita a senha',
      hidePassword: 'Ocultar senha',
      showPassword: 'Mostrar senha',
      passwordHint: 'Pelo menos 8 caracteres. Quanto mais longa, mais forte.',
      strength1: 'Curta demais',
      strength2: 'Razoável',
      strength3: 'Boa',
      strength4: 'Forte',
      mismatch: 'As senhas não coincidem.',
      unavailable: 'Ainda não disponível',
      unavailableBody:
        'Salvar em {{name}} chega numa próxima atualização. Nada foi salvo. Hoje, sua frase ou as partes da chave fazem o backup desta carteira.',
      approve: 'Você vai aprovar o acesso em {{name}}. Ele abre em instantes.',
      pointScope: 'A BSV Wallet só pode adicionar e ler o próprio backup em {{name}}, mais nada.',
      pointPassword: 'A senha do seu backup nunca sai deste telefone.',
      syncNotice:
        'A Sincronização da BSV Wallet já guarda para você uma cópia criptografada dos seus pagamentos e contatos.',
      otherWay: 'Fazer backup de outra forma',
      info: {
        pm: {
          title: 'O que é um gerenciador de senhas?',
          description: 'Um cofre para todas as suas senhas.',
          h1: 'Um app, todas as suas senhas',
          p1: 'Ele lembra de cada senha por você e as preenche, então você só precisa lembrar de uma: a que o abre.',
          h2: 'Bem trancado',
          p2: 'Tudo lá dentro é trancado antes de sair do seu telefone. Nem a empresa que o faz consegue olhar.',
          h3: 'Por que é bom para o seu backup',
          p3: 'Seu backup fica junto das suas senhas, em todos os dispositivos que você usa. Com um telefone novo, é só entrar e ele está lá.'
        },
        cloud: {
          title: 'O que é o armazenamento na nuvem?',
          description: 'Seus arquivos, guardados online.',
          h1: 'Arquivos que acompanham você',
          p1: 'Ele guarda seus arquivos na internet, e não só no telefone, para que continuem lá se o telefone for perdido ou quebrar.',
          h2: 'Você provavelmente já tem',
          p2: 'Os iPhones vêm com o iCloud Drive e os telefones Android com o Google Drive. O Dropbox funciona nos dois.',
          h3: 'Por que é bom para o seu backup',
          p3: 'Primeiro protegemos o seu backup com a sua senha, então o arquivo no seu drive não serve para mais ninguém. Só você pode abri-lo.'
        }
      }
    },
    sync: {
      title: 'Sincronização da BSV Wallet',
      justNow: 'agora mesmo',
      minAgo: 'há {{n}} min',
      hourAgo: 'há {{n}} h',
      dayAgo: 'há {{n}} d',
      line: {
        unavailable: 'Indisponível nesta versão',
        noSeed: 'Indisponível: esta carteira não tem frase de recuperação',
        off: 'Desativada. Os novos pagamentos não estão sendo salvos.',
        syncing: 'Sincronizando…',
        offline: 'Aguardando conexão',
        failed: 'Não foi possível sincronizar. Tentando de novo em breve.',
        syncedAt: 'Atualizada, {{ago}}',
        synced: 'Atualizada',
        waiting: 'Iniciando…'
      },
      on: 'A sincronização está ativada',
      off: 'A sincronização está desativada',
      offDetail: 'Os novos pagamentos não são salvos agora. Sua cópia sincronizada permanece até você excluí-la.',
      turnOffTitle: 'Desativar a sincronização?',
      turnOffBody:
        'Sua frase de recuperação traz o seu dinheiro de volta, mas não tudo: sem a sincronização, parte do histórico desta carteira e os detalhes de que ela precisa para gastar o troco não podem ser restaurados em um telefone novo.',
      turnOff: 'Desativar',
      keysUnreadable: 'Não foi possível ler as chaves da sua carteira. Desbloqueie a carteira e tente de novo.',
      deleted: 'Sua cópia sincronizada foi excluída.',
      nothingToDelete: 'Não havia nada para excluir.',
      deleteFailed: 'Não foi possível excluir a sua cópia sincronizada. Verifique sua conexão e tente de novo.',
      deleteTitle: 'Excluir a sua cópia sincronizada?',
      deleteBody:
        'Isto exclui tudo o que a sincronização salvou desta carteira e a desativa. Seu dinheiro continua na sua carteira.',
      heroTitle: 'Nunca perca o seu histórico',
      heroBody:
        'A sincronização guarda uma cópia criptografada dos pagamentos, notas e contatos desta carteira. Com um telefone novo ou após reinstalar, restaure com a sua frase de recuperação ou as partes da chave, e tudo volta.',
      pointEncrypted:
        'Criptografada de ponta a ponta com a chave da sua própria carteira. Só a sua frase ou as partes a abrem.',
      pointFree: 'Grátis e ativada, a menos que você a desative',
      pointDelete: 'Desative e exclua quando quiser',
      thisWallet: 'Sincronizar esta carteira',
      now: 'Sincronizar agora',
      planLabel: 'Plano: Grátis.',
      plan: 'Plano',
      free: 'Grátis',
      deleting: 'Excluindo…',
      deleteCopy: 'Excluir a cópia sincronizada'
    },
    sweep: {
      failed:
        'Uma etapa falhou no meio. Confira a Atividade primeiro e depois procure de novo: o que ainda estiver na chave antiga é encontrado outra vez.',
      none: 'Nada foi movido. As moedas ainda estão na chave antiga, então você pode tentar de novo.',
      partial: 'Só parte foi movida. O resto ainda está na chave antiga: procure de novo para trazer o que sobrou.',
      busy: 'A rede estava ocupada. Espere um minuto antes de procurar de novo.',
      tokens_one:
        '{{count}} saída de um satoshi parece um token e ficou onde estava. Guarde a chave antiga para alcançá-la.',
      tokens_many:
        '{{count}} saídas de um satoshi parecem tokens e ficaram onde estavam. Guarde a chave antiga para alcançá-las.',
      tokens_other:
        '{{count}} saídas de um satoshi parecem tokens e ficaram onde estavam. Guarde a chave antiga para alcançá-las.',
      dust_one: '{{count}} moeda valia menos que a taxa para movê-la e ficou.',
      dust_many: '{{count}} moedas valiam menos que a taxa para movê-las e ficaram.',
      dust_other: '{{count}} moedas valiam menos que a taxa para movê-las e ficaram.',
      other_one: '{{count}} saída não é um pagamento simples e ficou. Guarde a chave antiga.',
      other_many: '{{count}} saídas não são um pagamento simples e ficaram. Guarde a chave antiga.',
      other_other: '{{count}} saídas não são um pagamento simples e ficaram. Guarde a chave antiga.'
    },
    history: {
      failedTitle: 'Histórico não restaurado',
      failedBody:
        'A sincronização não conseguiu trazer de volta os pagamentos e o saldo da sua carteira. Tente de novo ou abra a carteira sem eles. Sem eles, a carteira pode parecer vazia aqui, mas o seu dinheiro continua na blockchain.',
      skip: 'Continuar sem histórico',
      stillFailed: 'A sincronização ainda não responde. Tente de novo em um minuto.',
      skipped:
        'Sua carteira está aberta, sem o histórico. O saldo e os pagamentos anteriores podem não aparecer aqui. Seu dinheiro continua na blockchain.',
      restored: 'Seus pagamentos e contatos voltaram da sincronização.',
      restoredUnchecked:
        'Seu histórico voltou da sincronização, embora a parte mais recente não tenha podido ser verificada. Ele vai se atualizar.',
      noBackup: 'Não havia histórico de sincronização para esta carteira, então ela começa do zero.',
      noSeed:
        'Esta carteira não tem frase de recuperação, então não tem histórico de sincronização. Ela começa do zero.',
      pending: 'O histórico dela ainda pode estar a caminho. Confira o saldo e os pagamentos em instantes.'
    },
    sheet: {
      titleAck: 'Backup',
      titleSlices: 'Partes da chave',
      titlePhrase: 'Frase de recuperação',
      titleVerify: 'Confira seu backup',
      titleYourSlices: 'Suas partes da chave',
      titleCheckSlices: 'Confira suas partes',
      titleDone: 'Backup',
      cantConfirm: 'Não foi possível confirmar que é você. Tente de novo quando estiver pronto.',
      notRecorded: 'Não foi possível registrar o seu backup. Verifique sua conexão e tente de novo.',
      printCancelled: 'A impressão foi cancelada. Nada foi salvo.',
      cantSplit: 'A frase de 24 palavras desta carteira não pode ser dividida em partes. Faça o backup com a frase.',
      twoThings: 'Faça backup de duas coisas',
      needsBoth: 'Um telefone novo precisa das duas.',
      partKey: '1 · SUA CHAVE',
      keyLine: 'Abre a sua carteira. Guarde uma, ou as duas para mais segurança. Só você pode.',
      showPhrase: 'Mostrar minha frase',
      showSlices: 'Mostrar minhas partes',
      partData: '2 · DADOS DA CARTEIRA',
      dataLine: 'Seus pagamentos e contatos, que a chave sozinha não consegue trazer de volta.',
      onByDefault: 'Ativado por padrão',
      syncOff: 'Desativado: ative ou guarde a sua própria cópia abaixo',
      exporting: 'Exportando…',
      export: 'Exportar uma cópia',
      exportNote: 'Sem criptografia, então guarde em um lugar privado. Configurações › Avançado a restaura.',
      confirming: 'Confirmando que é você…',
      hexIntro:
        'Esta carteira foi restaurada a partir de uma chave, então é a chave que você deve anotar. Copie-a com cuidado, quatro caracteres por vez.',
      wordsIntro: 'Anote quatro por vez. Toque nas palavras para vê-las em tamanho grande.',
      showLarge: 'Mostrar todas as palavras em tamanho grande',
      hideAgain: 'Ocultar de novo',
      copyPhrase: 'Copiar frase de recuperação',
      printPhrase: 'Imprimir frase de recuperação',
      print: 'Imprimir',
      keepingSafe: 'Como mantê-la segura',
      writtenIt: 'Já anotei',
      writeFour: 'Anote 4 por vez',
      pickWords: 'Escolha as palavras certas para provar que você guardou a sua frase com segurança.',
      wordNum: 'Palavra nº {{n}}',
      notWord: 'Essa não é a palavra nº {{n}}. Confira o seu papel.',
      saving: 'Salvando…',
      confirm: 'Confirmar backup',
      slicesIntro:
        'Sua chave, dividida em três. Quaisquer duas trazem esta carteira de volta.\nCada parte é impressa como um código QR em uma página própria.',
      sliceOf: 'Parte {{n}} de 3',
      keepingThemSafe: 'Como mantê-las seguras',
      printSlices: 'Imprimir minhas 3 partes',
      checkPages:
        'Confira as páginas antes de continuar: três partes, cada uma com o seu código QR. Escanear quaisquer duas traz esta carteira de volta.',
      allPrinted: 'As 3 partes foram impressas. Vou guardá-las em lugares diferentes.',
      printAgain: 'Imprimir de novo',
      backedUp: 'Backup da carteira feito',
      doneSlices: 'Guarde cada parte em um lugar diferente. Quaisquer duas trazem a carteira de volta.',
      donePhrase: 'Guarde o papel em um lugar seguro. Você pode ver as palavras de novo aqui, quando quiser.',
      thisWallet: 'Esta carteira',
      whereToKeep: 'Onde guardá-la',
      keepSafe1:
        'Verifique se ninguém consegue ver a sua tela, nem por cima do ombro nem por uma câmera atrás de você.',
      keepSafe2: 'Nunca as digite em um site ou app, nem as compartilhe.',
      keepSafe3: 'Ninguém da BSV Wallet jamais vai pedi-las.',
      keepSafe4: 'Não tire captura de tela. Fotos podem ser compartilhadas por engano.',
      keepSafe5:
        'Palavras copiadas ficam na área de transferência, onde outros apps podem lê-las. O papel é mais seguro.',
      slicePlace1: 'Guarde esta: papel, em casa',
      slicePlace2: 'Guarde esta: gerenciador de senhas',
      slicePlace3: 'Guarde esta: alguém de confiança',
      sliceHint1: 'Dê uma a alguém de confiança e diga para que serve.',
      sliceHint2: 'Não guarde uma parte junto do telefone, da carteira ou da bolsa.',
      sliceHint3: 'Só rótulos simples: nada que diga "cripto" ou "carteira".',
      sliceHint4: 'Confira uma vez por ano se ainda consegue achar pelo menos duas.',
      storeHint1: 'Guarde o papel em um lugar que só você alcance, como uma gaveta trancada ou um cofre.',
      storeHint2: 'Não o guarde junto do telefone, da carteira ou da bolsa.',
      storeHint3: 'Faça uma segunda cópia e guarde em outro lugar, caso haja incêndio ou inundação.',
      storeHint4: 'Não escreva "cripto" nem "carteira" nele. Um papel comum chama menos atenção.',
      storeHint5: 'Nunca o digite no telefone nem no computador, nem mesmo nas notas.',
      storeHint6: 'Diga a alguém de confiança onde ele está, mas não o que está escrito.'
    },
    import: {
      title: 'Importar carteira',
      titleDone: 'Carteira importada',
      titleOld: 'Dinheiro de uma carteira antiga',
      ownBackup:
        'Esse é um backup da BSV Wallet, e este telefone já tem uma carteira. A importação nunca substitui uma carteira. Para restaurar esse backup, faça o backup desta carteira e depois esqueça-a em Configurações › Esquecer carteira.',
      electrumSeed:
        'Estas palavras estão no formato próprio do ElectrumSV, que a BSV Wallet não consegue ler. Nessa carteira, envie as moedas para o seu endereço da BSV Wallet ou exporte uma chave privada e importe a chave aqui.',
      unrecognised:
        'Isso não é uma frase de recuperação nem uma chave privada que a BSV Wallet reconheça. Confira as palavras e a ordem.',
      looksKey: 'Uma chave privada',
      looksPhrase: 'Uma frase de {{n}} palavras',
      looksSlice: 'Uma parte da chave',
      looksSlices: '{{n}} partes da chave',
      kind: {
        w12: 'Frase de 12 palavras',
        w24: 'Frase de 24 palavras',
        key: 'Chave privada',
        slices: 'Partes da chave'
      },
      example: {
        w12: 'Mostrar um exemplo de frase de 12 palavras',
        w24: 'Mostrar um exemplo de frase de 24 palavras',
        key: 'Mostrar um exemplo de chave privada'
      },
      scanYourSlices: 'Escaneie as suas partes da chave',
      tapToTry: '{{label}} · toque para tentar',
      watermarkW12: 'Cole as suas 12 palavras…',
      watermarkW24: '…ou as suas 24 palavras…',
      watermarkKey: '…ou uma chave privada…',
      watermarkSlices: '…ou escaneie duas partes da chave',
      watermarkSlicesEg: 'quaisquer dois dos seus três códigos QR',
      placeholder: '{{what}}\n\nEx.: {{typed}}',
      headHere: 'Traga as suas moedas',
      head: 'Traga a sua carteira de volta',
      introHere:
        'Cole a frase de recuperação ou a chave privada de outra carteira BSV, ou escaneie o código QR de uma chave privada. As moedas dela passam para a carteira deste telefone. Nada aqui é substituído.',
      intro:
        'Cole a sua frase de recuperação ou chave privada, ou escaneie duas das suas três partes da chave ou o código QR de uma chave privada. Palavras ou uma chave de outra carteira BSV também servem: as moedas delas passam para cá.',
      whatHave: 'O que você tem?',
      kindOfBackup: 'Tipo de backup',
      fieldLabel: 'Frase de recuperação ou chave privada',
      hideKey: 'Ocultar a chave',
      showKey: 'Mostrar a chave',
      keepGoingHex: 'Continue… uma chave privada tem 64 caracteres',
      keepGoingKey: 'Continue… isto parece uma chave privada',
      restoreAnyway: 'Estas são as minhas palavras da BSV Wallet: restaurar essa carteira mesmo assim',
      scanSlices: 'Escanear partes da chave',
      scanQr: 'Escanear um código QR',
      scanKeyHere: 'Escaneie o código QR de uma chave privada de outra carteira.',
      biometricRefused: 'O telefone não permitiu salvar a carteira. Tente de novo e confirme que é você.',
      importFailed: 'Não foi possível importar a carteira. Confira o que você digitou e tente de novo.',
      openFailed: 'Não foi possível abrir a carteira. Tente de novo.',
      needWallet:
        'Crie uma carteira primeiro. Depois importe esta chave em Suas carteiras › Importar carteira, e as moedas dela passam para cá.',
      noNetwork: 'Não é possível trazer uma chave privada nesta rede.',
      wrongNetwork:
        'Essa chave é de {{key}}, e esta carteira está em {{wallet}}. Antes, mude a rede em Configurações › Avançado.',
      keyOnlyUnmovable: 'Essa chave só tem moedas que não podem ser movidas: tokens ou valores menores que a taxa.',
      keyNoCoins: 'Essa chave não tem moedas para trazer.',
      keyCheckFailed:
        'Não foi possível verificar essa chave agora. Nada foi alterado. Verifique sua conexão e tente de novo.',
      wordsCheckFailed:
        'Não foi possível verificar essas palavras agora. Nada foi alterado. Verifique sua conexão e tente de novo.',
      recheckFailed: 'Não foi possível verificar isso agora. Tente de novo em um minuto.',
      notSlice: 'Isso não é uma parte da chave.',
      sliceScanned: 'Parte {{n}} de {{total}} escaneada. Escaneie outra. {{hint}}',
      scanOne: 'Escaneie uma parte da chave ou o código QR de uma chave privada. {{hint}}',
      nothingLeft: 'Não resta nada para trazer',
      noCoinsFound: 'Nenhuma moeda encontrada',
      wordsOnlyUnmovable:
        'Estas palavras só têm tokens, ou valores menores que a taxa para movê-los. Nada foi alterado.',
      wordsNoCoins: 'Nenhuma carteira antiga guarda moedas sob estas palavras. Nada foi alterado.',
      nowhere: 'Nenhum lugar para procurar',
      oldFromKey:
        'Esta carteira foi criada a partir de uma chave privada, e não de palavras, então nenhuma carteira antiga guardou moedas sob ela.',
      oldNoNetwork: 'Não é possível procurar moedas antigas nesta rede.',
      nothingFound: 'Nada encontrado',
      oldOnlyUnmovable:
        'Em uma carteira antiga, só há tokens, ou valores menores que a taxa para movê-los, sob estas palavras.',
      oldNoCoins: 'Nenhuma carteira antiga guarda moedas sob as palavras desta carteira.',
      didntFinish: 'Não terminou',
      lookFailed: 'Não foi possível concluir a busca agora. Nada foi alterado. Tente de novo em um minuto.',
      looking: 'Procurando as suas moedas',
      checkingOld: 'Verificando carteiras antigas que a sua frase pode abrir.',
      foundSoFar: 'Encontrados {{amount}} até agora',
      takesMinute:
        'Isto pode levar um minuto. As carteiras antigas guardam moedas em muitos lugares, e cada um é verificado. Nada foi alterado ainda.',
      found: 'Encontrados {{amount}}',
      yourWallet: 'sua carteira',
      previewRestore:
        'Estas palavras são de outra carteira. Elas viram a sua carteira neste telefone, e as moedas que guardam passam para ela.',
      previewKey: 'Esta chave é de outra carteira. As moedas dela vão para {{name}}, e a chave em si não é guardada.',
      previewOld: 'Uma carteira antiga guardou estas moedas sob as palavras desta carteira. Elas vão para {{name}}.',
      previewWords:
        'Estas palavras são de outra carteira. As moedas dela vão para {{name}}. Nada neste celular é substituído.',
      from: 'De {{name}}',
      coinsFound: 'Moedas encontradas',
      feeAbout: 'Taxa de rede, cerca de',
      into: 'Para',
      yourPhoneWallet: 'Sua carteira neste telefone',
      youGet: 'Você recebe cerca de',
      staysKey_one:
        '{{count}} saída fica onde está: tokens ou valores menores que a taxa. Guarde a chave antiga para alcançá-la.',
      staysKey_many:
        '{{count}} saídas ficam onde estão: tokens ou valores menores que a taxa. Guarde a chave antiga para alcançá-las.',
      staysKey_other:
        '{{count}} saídas ficam onde estão: tokens ou valores menores que a taxa. Guarde a chave antiga para alcançá-las.',
      staysWords_one:
        '{{count}} saída fica onde está: tokens ou valores menores que a taxa. Guarde as palavras antigas para alcançá-la.',
      staysWords_many:
        '{{count}} saídas ficam onde estão: tokens ou valores menores que a taxa. Guarde as palavras antigas para alcançá-las.',
      staysWords_other:
        '{{count}} saídas ficam onde estão: tokens ou valores menores que a taxa. Guarde as palavras antigas para alcançá-las.',
      spendsKey:
        'Isto gasta todas as moedas desta chave. Não use a chave de novo depois disso: um pagamento enviado a ela mais tarde não chega a esta carteira.',
      spendsWords:
        'Isto gasta todas as moedas destas palavras. Não use estas palavras, nem a carteira de onde vieram, de novo depois disso: um pagamento enviado para lá mais tarde não chega a esta carteira.',
      bringIn: 'Trazer para cá',
      oneDevice: 'Use esta carteira em um só dispositivo',
      stopPhrase:
        'Antes de continuar, pare de usar esta frase de recuperação em todos os outros dispositivos. Depois de restaurada, use-a só neste celular.',
      stopWallet:
        'Antes de continuar, pare de usar esta carteira em todos os outros dispositivos. Depois de restaurada, use-a só neste celular, seja qual for a forma de restauração: palavras, chave privada ou partes da chave.',
      multiDevice:
        'Usar a mesma carteira em vários dispositivos pode fazer com que pagamentos e saldos deixem de funcionar corretamente. Guarde seu backup de recuperação em segurança.',
      promisePhrase: 'Não vou continuar usando esta frase de recuperação em nenhum outro dispositivo.',
      promiseWallet: 'Não vou continuar usando esta carteira em nenhum outro dispositivo.',
      restore: 'Restaurar carteira',
      moving: 'Movendo as suas moedas',
      keepOpen: 'Mantenha a BSV Wallet aberta até isto terminar.',
      movedSoFar: '{{amount}} movidos até agora',
      onItsWay: '{{amount}} estão a caminho',
      sweptNote: 'Para {{name}}. Taxa de rede: {{fee}}. Aparece na Atividade e se conclui como qualquer pagamento.',
      lookAgain: 'Procurar de novo',
      restoring: 'Restaurando a sua carteira',
      stepSlices: 'Unindo as suas partes da chave',
      stepWords: 'Conferindo as suas {{n}} palavras',
      stepKey: 'Verificando a sua chave privada',
      stepFinding: 'Procurando a sua carteira',
      stepHistory: 'Restaurando o saldo e o histórico',
      stepReady: 'Carteira pronta',
      historyOf: 'Histórico {{n}} de {{total}}',
      isBack: '{{name}} voltou',
      yourWalletCap: 'Sua carteira',
      syncBackup: 'Backup da sincronização',
      syncBackupState: 'Backup do Sync: {{state}}',
      notBackup: 'Não é um backup',
      checking: 'Verificando',
      nothing: 'Nada',
      state: {
        notBackup: 'não é um backup',
        checking: 'conferindo',
        waiting: 'aguardando'
      },
      rowState: '{{name}}, caminho {{path}}: {{value}}',
      foundCoins_one: 'Encontrada {{count}} moeda · {{amount}}',
      foundCoins_many: 'Encontradas {{count}} moedas · {{amount}}',
      foundCoins_other: 'Encontradas {{count}} moedas · {{amount}}',
      sweeping: 'Varrendo',
      sent: 'Enviado',
      failed: 'Falhou',
      nothingToMove: 'Nada para mover',
      transaction: 'Transação',
      transactionOf: 'Transação {{n}} de {{total}}',
      coinCount_one: '{{count}} moeda',
      coinCount_many: '{{count}} moedas',
      coinCount_other: '{{count}} moedas',
      lineLabel: '{{label}}: {{value}}'
    }
  },
  prefs: {
    paidToast: {
      named: '{{name}} pagou você',
      anon: 'Você recebeu um pagamento',
      justNow: 'Chegou agora mesmo',
      withNote: '“{{note}}” · Chegou agora mesmo',
      inActivity: 'Já está na sua atividade'
    },
    notifyPrompt: {
      title: 'Notificações',
      heading: 'Seja avisado quando receber',
      body: 'Em seguida, o telefone vai pedir permissão para notificações. Assim a BSV Wallet avisa no momento em que um pagamento chega, mesmo com o app fechado.'
    },
    about: {
      title: 'Por que a BSV Wallet',
      heading: 'Dinheiro que viaja como uma mensagem.',
      sub: 'Mais rápido e mais barato que pagar com cartão de crédito, e só você o controla.',
      foundOdd: 'Encontrou algo estranho?',
      versus: {
        cost: {
          value: '<1¢',
          label: 'por pagamento',
          rival: 'Cartões de crédito:',
          rivalValue: '3% + 30¢'
        },
        speed: {
          value: 'Segundos',
          label: 'para liquidar',
          rival: 'Cartões de crédito:',
          rivalValue: 'dias'
        },
        details: {
          value: '0',
          label: 'dados pessoais',
          rival: 'Outros:',
          rivalValue: 'e-mail, documento'
        }
      },
      reasons: {
        instant: {
          title: 'Instantâneo, como dinheiro vivo',
          body: 'O dinheiro chega em segundos, a qualquer hora, em qualquer lugar.'
        },
        cheap: {
          title: 'Fique com mais do seu dinheiro',
          body: 'Menos de um centavo por pagamento, e não os 3% + 30¢ do cartão de crédito.'
        },
        handle: {
          title: 'Sem conhecimentos de cripto',
          body: 'Pague um apelido como @joao, e não um endereço longo.'
        },
        yours: {
          title: 'Seu, e somente seu',
          body: 'Sem e-mail, telefone nem documento. Só você tem as chaves.'
        },
        locked: {
          title: 'Trancado para você',
          body: 'O Face ID ou o código do seu telefone protege as chaves.'
        },
        alerts: {
          title: 'Sempre informado',
          body: 'Um alerta para cada pagamento, no instante em que chega.'
        }
      }
    },
    help: {
      title: 'Ajuda e suporte',
      description: 'Respostas ao que as pessoas mais perguntam.',
      quickHeading: 'RESPOSTAS RÁPIDAS',
      feedbackTitle: 'Enviar feedback',
      feedbackBody: 'Conte à equipe o que está funcionando e o que não está',
      foundOdd: 'Encontrou algo estranho?',
      payments: {
        q: 'Quanto tempo levam os pagamentos?',
        a: 'Os pagamentos entre usuários da BSV Wallet chegam em segundos, a qualquer hora do dia. A Atividade mostra o estado real de cada um até ele ser liquidado.'
      },
      fees: {
        q: 'Quais são as taxas?',
        a: 'A BSV Wallet não cobra para enviar ou receber. Cada pagamento tem uma pequena taxa de rede, normalmente bem menos de um centavo.'
      },
      safe: {
        q: 'Meu dinheiro está seguro?',
        a: 'Só você tem as chaves da sua carteira. Elas ficam neste telefone, protegidas pelo Face ID ou pelo código, e a sua frase de recuperação ou as partes da chave as trazem de volta em outro. A BSV Wallet não consegue ver nem mover o seu dinheiro.'
      },
      newPhone: {
        q: 'Como mudo para um telefone novo?',
        a: 'No telefone novo, toque em “Já usou a BSV Wallet? Entrar”, depois digite a sua frase de recuperação ou escaneie duas das suas partes da chave. A sincronização traz de volta seus pagamentos e contatos.'
      },
      wrongPerson: {
        q: 'Enviei dinheiro para a pessoa errada',
        a: 'Os pagamentos não podem ser revertidos depois de enviados, então peça à pessoa que devolva. Um pagamento que ainda aguarda envio pode ser cancelado nos detalhes dele, na Atividade.'
      },
      yubikey: {
        q: 'Quais YubiKeys funcionam com o meu cofre?',
        a: 'Use YubiKeys que funcionem por NFC, aproximadas da parte de trás do telefone. Um iPhone só consegue ler uma YubiKey por NFC. Uma chave que só se conecta por USB-C funciona no Android, mas não consegue abrir o seu cofre em um iPhone. Se um dia você puder usar um iPhone, configure pelo menos uma chave NFC.'
      }
    },
    forget: {
      title: 'Tem certeza?',
      questionAll: 'Esquecer todas as {{total}} carteiras deste aparelho?',
      questionOne: 'Esquecer esta carteira neste dispositivo?',
      points: {
        safe: {
          title: 'Seu dinheiro continua seguro.',
          body: 'Ele está na blockchain, não neste telefone.'
        },
        phrase: {
          title: 'A frase de recuperação é o único caminho de volta.',
          body: 'As 12 palavras dela (ou duas das partes da chave) a restauram em qualquer telefone, junto com todas as carteiras criadas a partir dela.'
        },
        startOver: {
          title: 'Você vai recomeçar.',
          body: 'O app volta para a tela de boas-vindas.'
        }
      },
      notBackedUp: 'Esta carteira não tem backup.',
      notBackedUpBody: 'Sem a frase de recuperação, o dinheiro se perde.',
      backUpNow: 'Fazer backup agora',
      confirmAll: 'Fiz o backup da frase de recuperação que estas carteiras compartilham',
      confirmOne: 'Fiz o backup da frase de recuperação desta carteira',
      buttonAll: 'Esquecer todas as carteiras',
      buttonOne: 'Esquecer carteira',
      toastAll: 'Todas as carteiras esquecidas neste dispositivo',
      toastAllBody: 'Traga-as de volta quando quiser com a frase de recuperação.',
      toastOne: 'Carteira esquecida neste dispositivo',
      toastOneBody: 'Traga-a de volta quando quiser com a frase de recuperação.',
      failed: 'Não foi possível remover totalmente a carteira deste telefone. Tente de novo.'
    },
    remove: {
      titleBlocked: '{{name}} ainda não pode ser esquecida',
      titleAsk: 'Esquecer {{name}}?',
      body: '{{name}} será removida deste telefone, e as suas outras carteiras continuam. Ela não tem nada, e a sua frase de recuperação pode trazê-la de volta.',
      handleNote:
        'O apelido dela, {{handle}}, será liberado. Ninguém mais poderá reivindicá-lo por 30 dias; depois disso, qualquer pessoa pode.',
      button: 'Esquecer {{name}}',
      toast: '{{name}} esquecida neste dispositivo',
      toastBody: 'Sua frase de recuperação pode trazê-la de volta.',
      problem: {
        funds: 'Ela ainda tem dinheiro ou stablecoins. Envie-os primeiro para outra carteira.',
        pending:
          'Um pagamento ainda está em andamento ou esperando para ser enviado ou creditado. Tente de novo quando tudo estiver concluído.',
        network:
          'Ela também tem dinheiro ou pagamentos inacabados em outra rede. Mude para essa rede, esvazie-a lá e tente de novo.',
        check: 'Não foi possível verificar esta carteira, então nada foi removido. Tente de novo.',
        offline: 'Conecte-se à internet para esquecer uma carteira.',
        handle:
          'Não foi possível liberar o apelido dela, ou uma alteração nele ainda está sendo concluída. Verifique sua conexão e tente de novo. Nada foi removido.',
        failed: 'Não foi possível esquecer esta carteira. Tente de novo.'
      }
    },
    currency: {
      titleAsking: 'Qual moeda?',
      descriptionAsking:
        'Recibos e extratos convertem o bitcoin pela cotação do dia. Escolha a moeda em que você faz a sua contabilidade. Dá para mudar depois em Configurações.',
      title: 'Moeda de exibição',
      description: 'Seu saldo total e as conversões são mostrados nesta moeda.',
      toast: 'Totais agora mostrados em {{code}}',
      rowLabel: '{{name}}, {{code}}',
      thisPhone: 'Este celular · {{code}}'
    },
    export: {
      title: 'Exportar para contabilidade',
      description: 'Os pagamentos desta carteira, como um arquivo para compartilhar.',
      headingPeriod: 'PERÍODO',
      headingPayments: 'PAGAMENTOS',
      headingAmounts: 'VALORES',
      headingFormat: 'FORMATO',
      headingRecent: 'RECENTES',
      periods: {
        last30: 'Últimos 30 dias',
        thisYear: 'Este ano',
        allTime: 'Todo o período',
        custom: 'Período personalizado'
      },
      types: {
        all: 'Todos os pagamentos',
        received: 'Recebido',
        sent: 'Enviado'
      },
      formats: {
        csv: {
          label: 'Planilha (CSV)',
          hint: 'Abre no Excel, Numbers ou Google Planilhas'
        },
        pdf: {
          label: 'Extrato (PDF)',
          hint: 'Para ler, imprimir ou encaminhar'
        }
      },
      inCurrency: 'Em {{code}}',
      inMoney: 'Em dinheiro',
      inBsv: 'Em BSV',
      preparing: 'Preparando…',
      counting: 'Contando…',
      nothing: 'Nada para exportar',
      exportCount_one: 'Exportar {{count}} pagamento',
      exportCount_many: 'Exportar {{count}} pagamentos',
      exportCount_other: 'Exportar {{count}} pagamentos',
      ready: 'Exportação pronta',
      saved_one: '{{count}} pagamento salvo como {{format}}.',
      saved_many: '{{count}} pagamentos salvos como {{format}}.',
      saved_other: '{{count}} pagamentos salvos como {{format}}.',
      setsAgain: 'Define estes de novo',
      showBitcoinOnly: 'Mostrar só bitcoin',
      range: '{{from}} – {{to}}',
      start: 'Início',
      today: 'hoje',
      recentLine_one: '{{wallet}} · {{count}} pagamento · {{when}}',
      recentLine_many: '{{wallet}} · {{count}} pagamentos · {{when}}',
      recentLine_other: '{{wallet}} · {{count}} pagamentos · {{when}}',
      none: 'Não há pagamentos para exportar',
      failed: 'Não foi possível criar a exportação. Tente de novo.'
    },
    statement: {
      documentTitle: 'Extrato da BSV Wallet',
      kind: 'Extrato da conta',
      wallet: 'Carteira',
      period: 'Período',
      network: 'Rede',
      networkMain: 'Rede principal do Bitcoin SV',
      networkTest: 'Rede de teste do Bitcoin SV',
      made: 'Gerado em {{date}}',
      received: 'Recebido',
      sent: 'Enviado',
      net: 'Líquido',
      balanceToday: 'Saldo hoje',
      running: 'Extrato da conta · {{wallet}} · {{period}}',
      thisWallet: 'Esta carteira',
      columnDate: 'Data',
      columnPayment: 'Pagamento',
      columnCounterparty: 'Contraparte',
      columnStatus: 'Estado',
      fee: 'taxa {{amount}}',
      netForPeriod: 'Líquido do período',
      paymentCount_one: '{{count}} pagamento',
      paymentCount_many: '{{count}} pagamentos',
      paymentCount_other: '{{count}} pagamentos',
      theStart: 'o início',
      today: 'hoje',
      range: '{{from}} – {{to}}',
      paymentSent: 'Pagamento enviado',
      paymentReceived: 'Pagamento recebido',
      footMade: 'Gerado neste celular pela BSV Wallet em {{date}}, a partir do registro próprio desta carteira.',
      footPublic:
        'Todo pagamento aqui está na blockchain pública: o identificador sob cada um é a sua transação, que qualquer pessoa pode consultar.',
      footRateToday:
        'Os valores em {{currency}} usam a cotação que este celular registrou quando o pagamento foi feito e, onde não guardou nenhuma, a de hoje.',
      footRateEach:
        'Os valores em {{currency}} são convertidos pela cotação que este celular registrou quando cada pagamento foi feito.',
      footBitcoin: 'O valor em bitcoin ao lado de cada quantia é o exato, como a blockchain o registra.',
      footPending: 'Pagamentos ainda a caminho estão incluídos e marcados.',
      csv: {
        date: 'Data',
        direction: 'Direção',
        description: 'Descrição',
        counterparty: 'Contraparte',
        counterpartyId: 'ID da contraparte',
        feeSatoshis: 'Taxa (satoshis)',
        status: 'Estado',
        transactionId: 'ID da transação',
        received: 'Recebido',
        sent: 'Enviado'
      }
    },
    advanced: {
      title: 'Avançado',
      description: 'Rede, transmissão e ferramentas para desenvolvedores',
      network: 'Rede',
      switching: 'Alterando…',
      arc: 'Endpoint ARC',
      messageBox: 'Servidor de caixa de mensagens',
      off: 'Desativadas',
      configured: 'Configurado',
      autoSpend: 'Limite de gasto automático',
      trust: 'Rede de confiança',
      check: 'Verificar carteira',
      storage: 'Armazenamento',
      checking: 'Verificando…',
      importData: 'Importar dados da carteira',
      importing: 'Importando…',
      fromExport: 'De uma exportação',
      debugging: 'Depuração',
      debuggingValue: 'Registros e tarefas',
      onNetwork: 'Agora na {{network}}',
      switchFailed: 'A rede não mudou. Tente de novo.',
      importFailed: 'Esse arquivo não foi importado.',
      networkDescription: 'As moedas da rede de teste e da Teratest não têm valor: servem para testar pagamentos.',
      arcDescription: 'Onde as transações da {{network}} são transmitidas.',
      needsToken: 'Precisa de um token',
      customUrl: 'URL personalizado',
      apiToken: 'Token de API',
      optional: 'Opcional',
      apply: 'Aplicar',
      resetDefault: 'Repor o padrão',
      tokenAgain: 'Digite o token de API de novo para o novo endpoint',
      saveFailed: 'Não foi salvo. Tente de novo.',
      resetFailed: 'Não foi redefinido. Tente de novo.',
      boxDescription: 'Necessário para enviar e receber pagamentos por apelido.',
      serverUrl: 'URL do servidor',
      useDefault: 'Usar o padrão',
      useNone: 'Não usar servidor',
      spendDescription: 'Um site conectado pode gastar até este valor por vez sem perguntar a você. 0 desativa.',
      amount: 'Valor ({{unit}})',
      zeroAmount: '0 {{unit}}'
    },
    appIcons: {
      dragon: 'Dragão'
    },
    feedback: {
      topics: {
        payments: 'Pagamentos',
        speed: 'Velocidade',
        design: 'Design',
        missing: 'Algo está faltando',
        other: 'Outro'
      },
      thanks: 'Obrigado!',
      ratingsLater: 'As avaliações abrem quando a BSV Wallet estiver na loja.',
      enjoying: 'Gostando da BSV Wallet?',
      askBody: 'Conte o que você acha. Seu feedback melhora a BSV Wallet.',
      love: 'Adorei',
      dislike: 'Não gostei',
      thanksNote: 'Obrigado pelo seu feedback',
      thanksNoteBody: 'Vai direto para a nossa equipe.',
      saveFailed: 'Não foi possível salvar',
      saveFailedBody: 'Tente de novo em instantes.',
      titleHelp: 'Enviar feedback',
      titlePrompt: 'Lamentamos saber disso',
      bodyHelp: 'O que está funcionando e o que não está? Vai direto para a nossa equipe.',
      bodyPrompt: 'O que não está funcionando para você? Vai direto para a nossa equipe.',
      placeholder: 'Conte mais (opcional)',
      moreLabel: 'Conte mais',
      send: 'Enviar feedback'
    },
    signin: {
      notCode: 'Isso não é um código de login.',
      expired: 'Este código expirou. Peça um novo ao site.',
      cantUseWhy: 'Este código não pode ser usado: {{reason}}',
      cantUse: 'Este código não pode ser usado.'
    },
    address: {
      title: 'Seu endereço BSV',
      description: 'Para uma carteira ou serviço que não pode usar o seu link de pagamento.',
      makeFailed: 'Não foi possível criar o seu endereço. Tente de novo.',
      testnetWarn: 'Endereço da rede de teste: não envie moedas da rede principal para cá',
      brought: '{{amount}} trazidos para a sua carteira',
      nothingNew: 'Nada de novo neste endereço ainda',
      checkFailed: 'Não foi possível verificar o endereço agora. Tente de novo em instantes.',
      copiedTest: 'Endereço copiado. Só rede de teste, sem moedas da rede principal',
      copied: 'Endereço copiado',
      qrLabel: 'Código QR. Toque para copiar o seu endereço, {{address}}',
      copyLabel: 'Copiar o seu endereço, {{address}}',
      note: 'Só BSV. Os pagamentos chegam sozinhos. Este endereço não muda, então você pode compartilhá-lo uma vez e usá-lo de novo. Os antigos continuam funcionando.',
      noteTest:
        'Um endereço da rede de teste. Só BSV. Os pagamentos chegam sozinhos. Este endereço não muda, então você pode compartilhá-lo uma vez e usá-lo de novo. Os antigos continuam funcionando.',
      receivedHere: '{{amount}} recebidos aqui',
      checking: 'Verificando…',
      checkNow: 'Verificar pagamentos agora'
    },
    setupClip: {
      ios: 'Uma gravação do caminho por Ajustes, Apps, Safari e Extensões, com cada linha destacada ao ser tocada',
      android:
        'Uma gravação de uma página no Chrome sendo paga por esta carteira: a página pede, a carteira mostra o que está sendo solicitado, você aprova e o navegador volta'
    }
  },
  vaultPqc,
  vault: {
    title: 'Cofre',
    firstWalletOnly: 'O cofre fica só na primeira carteira deste telefone.',
    page: {
      setupInfo:
        'Seu cofre guarda economias atrás das suas YubiKeys. Nada sai sem que uma delas seja encostada no telefone e o contato dela seja tocado.',
      overviewInfo:
        'Economias guardadas à parte dos gastos do dia a dia. Colocar ou retirar dinheiro exige uma das suas YubiKeys.',
      backUpFirst: 'Faça backup desta carteira primeiro. A frase de recuperação dela é o que traz um cofre de volta.',
      connectTitle: 'Conecte as suas YubiKeys',
      connectBody:
        'Seu cofre abre com uma YubiKey. Você configura duas, uma para usar e uma reserva, então guarde-as em um lugar seguro.',
      whatsAYubiKey: 'O que é uma YubiKey?',
      aboutKeyDescription: 'Uma pequena chave física que prova que é mesmo você.',
      seeYubikeys: 'Veja as YubiKeys em yubico.com',
      setUp: 'Configure o seu cofre',
      restoreExisting: 'Restaurar um cofre que você já tem',
      inYourVault: 'NO SEU COFRE',
      inYourVaultHidden: 'No seu cofre, oculto',
      inYourVaultAmount: 'No seu cofre, {{amount}} BSV',
      protectedBy: 'Protegido pelas suas YubiKeys',
      recentMoves: 'MOVIMENTAÇÕES RECENTES',
      keysAndRecovery: 'Chaves e recuperação',
      moveIn: 'Colocar dinheiro',
      takeOut: 'Retirar dinheiro',
      movedToVault: 'Movido para o Cofre',
      movedToSpending: 'Movido para gastos'
    },
    choose: {
      terms: 'Um cofre bloqueia dinheiro com as suas próprias YubiKeys. Qualquer uma delas o abre.',
      title: 'Escolha a sua proteção',
      body: 'Você faz esta escolha uma única vez para este cofre.',
      how: 'Como ele protege você',
      limit: 'O que saber',
      use: 'Como usar',
      pick: 'Escolha se',
      ecdsa: {
        name: 'ECDSA com uma YubiKey',
        line: 'A chave nunca sai da sua YubiKey.',
        what: 'O que é ECDSA?',
        how: 'ECDSA é o tipo de assinatura que protege a maior parte do dinheiro digital hoje. A sua YubiKey guarda a chave e nunca a entrega. O seu telefone envia o pagamento e a YubiKey devolve uma assinatura. Um programa malicioso no seu telefone não tem chave para roubar.',
        limit:
          'Um computador quântico potente o bastante, ou uma falha que ninguém tornou pública, poderia um dia quebrar o ECDSA. Não se conhece ninguém capaz de fazer isso hoje.',
        use: 'Você digita o PIN da chave e toca nela sempre que retira dinheiro. Pode adicionar ou substituir chaves depois.',
        pick: 'O mais importante para você é que a chave fique fora do telefone.'
      },
      pqc: {
        name: 'Pós-quântico',
        line: 'Feito para continuar seguro contra computadores quânticos.',
        what: 'O que é criptografia pós-quântica?',
        how: 'É criptografia feita para resistir a computadores quânticos. Este cofre acrescenta à assinatura comum uma segunda assinatura, baseada em hash. O dinheiro só se move com as duas, por isso quebrar só o ECDSA não abre o cofre.',
        limit:
          'Quem faz esta assinatura é o seu telefone, não a YubiKey. Há segredos na memória do telefone por um momento, na configuração e sempre que você retira dinheiro. Um programa malicioso no seu telefone poderia copiá-los nesse momento.',
        use: 'Um toque de uma chave retira o dinheiro, sem PIN. Você escolhe as chaves na configuração e não pode adicionar nem substituir nenhuma depois. A configuração também apaga o que estiver nos slots de toque de cada chave.',
        pick: 'Você se preocupa mais com a quebra do ECDSA do que com programas maliciosos no telefone.'
      },
      restoreTitle: 'Qual cofre você quer de volta?'
    },
    aboutKey: {
      money: {
        h: 'Uma chave para o seu dinheiro',
        p: 'A YubiKey é um pequeno dispositivo feito pela Yubico, do tamanho de uma chave de casa. Ela se conecta ao USB-C ou encosta no telefone (NFC). No iPhone só funciona encostando, então escolha chaves com NFC se um dia puder usar um. Não tem bateria nem nada para carregar.'
      },
      opens: {
        h: 'Como ela abre o seu cofre',
        p: 'Encoste-a na parte de trás do telefone ou conecte-a, digite o PIN e toque no contato dourado quando ela piscar. Esse toque é a aprovação: sem a chave na mão, o cofre continua fechado.'
      },
      safer: {
        h: 'Por que é mais seguro',
        p: 'O segredo lá dentro não pode ser copiado, obtido por phishing nem lido por um app. Mesmo quem tiver o seu telefone e o código não consegue abrir o cofre sem a chave.'
      },
      which: {
        h: 'Qual escolher',
        p: 'Escolha uma YubiKey 5 com NFC. Uma chave que só se conecta por USB-C não funciona em um iPhone. Você configura duas, para que perder uma nunca o deixe sem acesso: guarde a reserva em um lugar seguro.'
      }
    },
    eligibility: {
      noMnemonic:
        'Um cofre precisa de uma carteira criada a partir de uma frase de recuperação. Esta carteira foi restaurada a partir de uma chave, então não pode ter uma.',
      unknown: 'Não foi possível verificar esta carteira. Tente de novo.'
    },
    scan: {
      button: 'Analisar a blockchain em busca de depósitos',
      scanning: 'Analisando a blockchain…',
      again: 'Analisar de novo',
      noneTitle: 'Nenhum cofre encontrado',
      noneBody: 'A blockchain não mostra depósitos de cofre para esta carteira.',
      apartTitle_one: '1 cofre foi encontrado, mas não restaurado',
      apartTitle_many: '{{count}} cofres foram encontrados, mas não restaurados',
      apartTitle_other: '{{count}} cofres foram encontrados, mas não restaurados',
      apartBody: 'Eles ficam separados abaixo. Nada foi restaurado a partir deles.',
      unreachableTitle_one: '1 depósito foi encontrado e suas chaves não o abrem',
      unreachableTitle_many: 'Foram encontrados {{count}} depósitos que as suas chaves não conseguem abrir',
      unreachableTitle_other: 'Foram encontrados {{count}} depósitos que as suas chaves não conseguem abrir',
      unreachableBody: 'Eles pertencem a uma configuração anterior. Nada foi restaurado a partir deles.',
      pendingTitle_one: '1 depósito aguarda confirmação',
      pendingTitle_many: '{{count}} depósitos aguardam confirmação',
      pendingTitle_other: '{{count}} depósitos aguardam confirmação',
      pendingBody: 'Analise de novo em alguns minutos, depois que ele for confirmado.',
      foundTitle_one: '1 depósito encontrado',
      foundTitle_many: 'Encontrados {{count}} depósitos',
      foundTitle_other: 'Encontrados {{count}} depósitos',
      foundBody: 'Eles voltaram para o seu cofre. Verifique as suas chaves antes de colocar dinheiro.',
      incompleteTitle_one: 'Não foi possível checar 1 lugar na blockchain',
      incompleteTitle_many: 'Não foi possível verificar {{count}} lugares na blockchain',
      incompleteTitle_other: 'Não foi possível verificar {{count}} lugares na blockchain',
      incompleteBody: 'Alguns depósitos podem ainda não aparecer. Nada foi alterado. Analise de novo em instantes.',
      groupsConflict: 'Cofres que correspondem a esta carteira',
      groupsApart: 'Separados. Estes não foram restaurados.',
      conflictTitle: 'Mais de um cofre corresponde a esta carteira',
      conflictBody:
        'Nada foi restaurado. Restaure com uma das suas chaves, para que o cofre que essa chave abre seja o que você recupera.',
      needsKeyTitle: 'Cofre encontrado',
      needsKeyBody: 'Toque em uma das chaves dele para restaurá-lo.',
      groupsNeedKey: 'Encontrado na blockchain. Nada foi restaurado ainda.',
      unreachable_one:
        '1 depósito foi encontrado e nenhuma das suas chaves o abre. Ele pertence a uma configuração anterior.',
      unreachable_many:
        'Foram encontrados {{count}} depósitos que nenhuma das suas chaves consegue abrir. Eles pertencem a uma configuração anterior.',
      unreachable_other:
        'Foram encontrados {{count}} depósitos que nenhuma das suas chaves consegue abrir. Eles pertencem a uma configuração anterior.',
      ignoredSmall_one: '1 pagamento muito pequeno para o endereço do seu cofre foi ignorado.',
      ignoredSmall_many: '{{count}} pagamentos muito pequenos para o endereço do seu cofre foram ignorados.',
      ignoredSmall_other: '{{count}} pagamentos muito pequenos para o endereço do seu cofre foram ignorados.',
      twoSentences: '{{first}}. {{second}}',
      threeSentences: '{{first}}. {{second}} {{third}}',
      date: '{{day}} {{month}} {{year}}',
      months: {
        jan: 'jan',
        feb: 'fev',
        mar: 'mar',
        apr: 'abr',
        may: 'mai',
        jun: 'jun',
        jul: 'jul',
        aug: 'ago',
        sep: 'set',
        oct: 'out',
        nov: 'nov',
        dec: 'dez'
      },
      groupDeposits_one: '1 depósito, feito {{created}}',
      groupDeposits_many: '{{count}} depósitos, feitos {{created}}',
      groupDeposits_other: '{{count}} depósitos, feitos {{created}}',
      groupKeys: 'Chaves: {{names}}'
    },
    progress: {
      checked_one: '1 lugar checado · {{percent}}%',
      checked_many: '{{count}} lugares checados · {{percent}}%',
      checked_other: '{{count}} lugares checados · {{percent}}%'
    },
    setupScan: {
      checking: 'Verificando na blockchain o seu cofre…',
      slow: 'Uma análise pode levar vários minutos. Mantenha o app aberto enquanto ela roda.',
      checkingSlow:
        'Verificando na blockchain o seu cofre… Uma análise pode levar vários minutos. Mantenha o app aberto enquanto ela roda.',
      scanningSlow:
        'Analisando a blockchain… Uma análise pode levar vários minutos. Mantenha o app aberto enquanto ela roda.',
      lastScan: 'Última análise: {{when}}',
      restore: 'Restaure o seu cofre',
      setUpAnyway: 'Configurar um novo cofre mesmo assim',
      anywayTitle: 'Configurar sem uma verificação completa?',
      anywayBody:
        'Não foi possível verificar toda a blockchain. Se você já tem um cofre, restaure-o primeiro. Um segundo cofre não move o dinheiro do primeiro.',
      anywayGo: 'Configurar mesmo assim',
      anywayBack: 'Analisar de novo',
      notScannedTitle: 'Configurar sem analisar?',
      notScannedBody:
        'A blockchain não foi checada atrás de um cofre anterior. Se você já tem um cofre, restaure-o primeiro. Um segundo cofre não move o dinheiro do primeiro.',
      notScannedBack: 'Analisar primeiro',
      oldScanTitle: 'Configurar sem uma nova análise?',
      oldScanBody:
        'A blockchain foi checada pela última vez em {{when}}. Se você criou um cofre depois disso, restaure-o primeiro. Um segundo cofre não move o dinheiro do primeiro.'
    },
    restore: {
      title: 'Restaure o seu cofre',
      intro: 'Sua frase de recuperação encontra o seu cofre na blockchain. Uma das suas YubiKeys o restaura.',
      withKey: 'Restaurar com uma chave',
      withKeyBody: 'Encoste uma das suas chaves no telefone. O cofre que essa chave abre é o que você recupera.',
      withKeyTxids: 'Restaurar a partir destes IDs',
      withKeyTxidsBody: 'Encoste uma das suas chaves no telefone. Ela restaura os depósitos dessas transações.',
      pinLabel: 'PIN da chave',
      useThisOne: 'Usar este',
      restored_one: '1 depósito restaurado',
      restored_many: 'Restaurados {{count}} depósitos',
      restored_other: 'Restaurados {{count}} depósitos',
      keyChecked: 'Chave verificada. Seu cofre está pronto.',
      forgetTitle: 'Esquecer esta configuração neste telefone',
      forgetBody:
        'Isto remove o cofre só deste telefone. Seus fundos continuam na blockchain e uma nova busca os encontra.',
      forgetConfirm: 'Esquecer',
      forgetDone: 'Configuração esquecida neste telefone',
      phaseScanning: 'Analisando a blockchain…',
      phaseConnecting: 'Encoste a sua chave no telefone.',
      phaseCheckingPin: 'Lendo a sua chave…',
      phaseTouch: 'Toque no contato dourado da chave quando ela piscar.'
    },
    txid: {
      title: 'Restaurar a partir de um ID de transação',
      body: 'Se a análise não conseguir ler um endereço, consulte-o em um explorador de blocos. Cole o ID de cada transação que o pagou.',
      label: 'IDs de transação',
      placeholder: 'Um ID por linha',
      explorer: 'Consultar este endereço',
      button: 'Restaurar a partir destes IDs',
      none: 'Cole pelo menos um ID de transação.',
      invalid_one: '1 deles não é um ID de transação. Um ID tem 64 letras e números.',
      invalid_many: '{{count}} deles não são IDs de transação. Um ID tem 64 letras e números.',
      invalid_other: '{{count}} deles não são IDs de transação. Um ID tem 64 letras e números.',
      tooMany: 'Use no máximo {{max}} IDs por vez.'
    },
    key: {
      checked: 'Verificada',
      notChecked: 'Não verificada neste telefone',
      checkKey: 'Verificar chave',
      checkOneFirst: 'Verifique primeiro uma das suas chaves. Só uma chave verificada pode assinar.',
      uncheckedNotice:
        'Estas chaves não foram verificadas neste telefone: {{names}}. Verifique cada uma antes de colocar dinheiro ou remova-a.',
      discardBody: 'A chave continua na YubiKey. Você pode adicioná-la de novo.',
      fullBody:
        'O cofre é bloqueado com no máximo cinco chaves. Remova uma chave que você não usa mais. A nova chave é ativada ao mesmo tempo.',
      stagedStatus: 'Ainda não ativa',
      activateRelock: 'Ativar (exige retrancar)',
      activateEmpty: 'Confirme com uma das suas chaves',
      discardStaged: 'Remover esta chave',
      activatedToast: 'A nova chave está ativa.',
      activateBody: 'A nova chave só pode abrir este cofre depois desta etapa.',
      activateWait: 'Verificando o que o cofre contém…',
      dropTitle: 'Deixar de fora as chaves não verificadas?',
      dropBody:
        'Estas chaves não foram verificadas neste telefone: {{names}}. O dinheiro que ficar no cofre deixará de abrir com elas.',
      dropCheckFirst: 'Verificar as chaves primeiro',
      blockedBody: 'Um novo bloqueio precisa de duas chaves verificadas. Retire tudo ou adicione uma chave nova.',
      depositBody: 'Verifique estas chaves antes de colocar dinheiro: {{names}}.',
      continueWithout: 'Continuar sem elas',
      checkAnother: 'Verificar outra chave',
      addKey: 'Adicionar uma chave',
      withdrawAll: 'Sacar tudo',
      removeBalanceUnknown: 'O saldo do cofre ainda não é conhecido. Tente de novo em instantes.',
      removeNeedsChecked:
        'Remover esta chave deixaria menos de duas chaves verificadas neste telefone. Verifique outra chave primeiro e depois remova esta.'
    },
    reset: {
      affirm: 'Se repuser esta chave, qualquer fundo num cofre que a use será perdido para sempre.',
      checking: 'Verificando na blockchain se esta chave abre algum cofre…',
      fundsTitle: 'Esta chave abre um cofre',
      fundsBody_one: 'Esta chave pode abrir 1 depósito ({{amount}}). Restaure o cofre em vez de repor a chave.',
      fundsBody_many:
        'Esta chave pode abrir {{count}} depósitos ({{amount}}). Restaure o cofre em vez de repor a chave.',
      fundsBody_other:
        'Esta chave pode abrir {{count}} depósitos ({{amount}}). Restaure o cofre em vez de repor a chave.',
      restore: 'Restaurar este cofre',
      unknownTitle: 'Não foi possível verificar a blockchain',
      unknownBody:
        'A chave não foi alterada. Tente novamente. Se a repuser sem verificar, qualquer cofre que ela abra será perdido para sempre.',
      resetAnyway: 'Repor mesmo assim'
    },
    keys: {
      info: 'As *YubiKeys* que abrem o seu cofre. Mantenha pelo menos *duas*, para que perder uma nunca o deixe sem acesso. Sua frase de recuperação traz o cofre de volta em um telefone novo, mas só estas chaves o abrem.',
      addKey: 'Adicionar uma chave',
      tapToForget: 'Toque para esquecê-las',
      tapToRelock: 'Toque para retrancar',
      rowAdded: '{{status}} · adicionada em {{date}}',
      rowTap: '{{status}} · toque para ver opções',
      exportData: 'Exportar dados da carteira',
      disableTitle: 'Desativar cofre',
      disableSub: 'Depois que estiver vazio. Esquece estas chaves neste telefone.',
      renameTitle: 'Renomear chave',
      keyName: 'Nome da chave',
      proveTitle: 'Verificar esta chave',
      recovery: 'Recuperação',
      relockTitle: 'Retrancar o seu cofre',
      activateTitle: 'Ativar a nova chave',
      activateNow: 'Ativar agora',
      relockNow: 'Retrancar agora'
    },
    move: {
      title: 'Mover dinheiro',
      intoVault: 'Para o cofre',
      outOfVault: 'Do cofre',
      spending: 'GASTOS',
      vault: 'COFRE',
      amountLabel: 'Valor em BSV',
      spendingBalance: 'Gastos: {{amount}}',
      vaultBalance: 'No seu cofre: {{amount}}',
      all: 'Tudo',
      limits: 'No mínimo {{min}} BSV. A taxa de rede é de cerca de {{fee}} BSV.',
      keyToTap: 'CHAVE QUE VOCÊ VAI ENCOSTAR',
      keyBeingRemoved: 'Uma chave está sendo removida. Conclua isso primeiro em Chaves e recuperação.',
      mainnetOnly: 'O dinheiro só entra no cofre na rede principal.',
      waiting: 'Aguardando a sua chave…',
      moveIn: 'Mover {{amount}} BSV para o cofre',
      enterAmount: 'Digite um valor',
      takeAllOut: 'Retirar tudo',
      takeOut: 'Retirar {{amount}} BSV',
      movedIn: '{{amount}} BSV movidos para o seu cofre',
      movedOut: '{{amount}} BSV movidos para gastos'
    },
    browser: {
      title: 'Use esta carteira no {{browser}}',
      blurbIos:
        'Dois botões, uma única vez. Depois disso, qualquer página no Safari pode pedir a esta carteira que pague.',
      blurbAndroid:
        'Nada para configurar. Uma página no Chrome pode pedir a esta carteira que pague, e você responde aqui.',
      safariStep1: 'Siga o clipe até <ui>Ajustes › Apps › Safari › Extensões</ui> e ative <ui>BSV Wallet</ui>.',
      safariStep2:
        'Abra-a e defina <ui>Permitir Acesso</ui> como <ui>Sempre Permitir</ui>. Até você fazer isso, o Safari mantém a carteira oculta de todas as páginas.',
      chromeFlow:
        'Em um site que aceita BSV, escolha pagar com esta carteira. O Chrome a abre, você aprova o pedido aqui e volta direto.',
      chromeNotify:
        'Na primeira vez, o Android pergunta se esta carteira pode enviar notificações. É assim que ela avisa que uma página está esperando enquanto você está no Chrome. Se você recusar, o pedido simplesmente espera até você abrir a carteira de novo.',
      chromeVersion:
        'Precisa do Chrome 142 ou mais recente. O Android não garante em que site você realmente está, então todo pedido aparece como não verificado, como no clipe. Leia antes de aprovar.',
      assure: 'Uma página só pode pedir. Você aprova aqui.'
    },
    requests: {
      callsThemselves: 'Se chama “{{name}}”',
      notInContacts: '{{name}} · fora dos seus contatos',
      failed: 'Não foi concluído. Tente de novo em instantes.',
      youRequested: 'Você pediu a {{who}}',
      requestsYou: '{{who}} pede',
      rowLabel: '{{title}}, {{amount}}, {{subtitle}}',
      rowStatus: {
        pending: 'Aguardando',
        paid: 'Pago',
        declined: 'Recusado',
        cancelled: 'Cancelado'
      },
      header: 'Pedido',
      pill: {
        pending: 'Aguardando pagamento',
        paid: 'Pago',
        declined: 'Recusado',
        cancelled: 'Cancelado'
      },
      state: {
        pendingOut: 'Aguardando o pagamento dela',
        pendingIn: 'Aguardando o seu pagamento',
        paidOut: 'Pago',
        paidIn: 'Você pagou este pedido',
        declinedOut: 'Ela o recusou',
        declinedIn: 'Você o recusou',
        cancelledOut: 'Você o cancelou',
        cancelledIn: 'Foi cancelado por ela'
      },
      amountStatus: '{{amount}}, {{status}}',
      claimedPaid: 'Diz que pagou: ainda não chegou',
      factStatus: 'Estado',
      factAsked: 'Pedido em',
      factPaid: 'Pago',
      factClosed: 'Encerrado em',
      factNote: 'Nota',
      pay: 'Pagar {{amount}}',
      decline: 'Recusar',
      remind: 'Lembrar {{name}}',
      cancelRequest: 'Cancelar pedido',
      declinedToast: '{{name}} verá que você recusou',
      remindedToast: '{{name}} recebeu um lembrete',
      cancelledToast: 'Pedido cancelado',
      sentPayLink: '{{who}} enviou o link de pagamento',
      tapToPay: 'Toque para pagar',
      requestsAmount: '{{who}} pede {{amount}}',
      tapToPayOrDecline: 'Toque para pagar ou recusar'
    },
    share: {
      titleRequest: 'Enviar pedido',
      titleLink: 'Enviar o seu link',
      description: 'Elas o receberão na BSV Wallet.',
      onePaymentOf: 'Um pagamento de',
      anyAmount: 'Pague-me qualquer valor',
      searchPlaceholder: 'Nome ou @apelido',
      searchLabel: 'Pesquisar contatos',
      noMatch: 'Ninguém corresponde a “{{query}}”.',
      noContacts: 'Ainda sem contatos. Adicione alguém pelo @apelido em Contatos.',
      them: 'elas',
      pickPeople: 'Escolher pessoas',
      sendToOne: 'Enviar a {{name}}',
      sendToMany: 'Enviar a {{count}} pessoas',
      sentRequest: 'Pedido enviado a {{who}}',
      sentLink: 'Link enviado a {{who}}',
      andOthers_one: '{{first}} e mais {{count}}',
      andOthers_many: '{{first}} e mais {{count}}',
      andOthers_other: '{{first}} e mais {{count}}',
      missed: '{{missed}} não foram concluídos. Tente de novo.',
      findInActivity: 'Você o encontra na sua atividade até ele ser pago.'
    }
  },
  home: {
    cards: {
      tour: {
        title: 'Fazer o tour',
        body: 'Uma olhada rápida no que cada coisa desta tela faz. Leva vinte segundos.',
        cta: 'Mostre-me tudo'
      },
      seed: {
        title: 'Guarde a sua frase',
        body: 'Se perder o telefone, o backup é a única forma de recuperar o seu dinheiro. Leva um minuto.',
        cta: 'Fazer backup agora'
      },
      sync: {
        title: 'Mantenha o histórico, em qualquer lugar',
        body: 'A Sincronização da BSV Wallet guarda uma cópia criptografada de todas as suas carteiras e pagamentos. A sincronização está desativada, então os novos pagamentos não estão sendo salvos. Ative-a de novo para manter o seu histórico seguro.',
        cta: 'Ative a sincronização'
      },
      browser: {
        title: 'Use esta carteira no {{browser}}',
        bodyIos:
          'Ative a extensão do Safari e uma página poderá pedir a esta carteira que pague. Ela sempre pergunta a você primeiro.',
        bodyAndroid:
          'Uma página no Chrome pode pedir a esta carteira que pague. Nada para ativar, e ela sempre pergunta a você primeiro.',
        ctaIos: 'Mostre-me como',
        ctaAndroid: 'Como funciona'
      }
    },
    smallCards: {
      spoken: '{{title}}. {{body}}. {{action}}',
      hide: 'Ocultar {{title}}',
      tour: {
        title: 'Fazer o tour',
        body: 'O que cada coisa aqui faz',
        action: 'Início'
      },
      seed: {
        title: 'Guarde a sua frase',
        body: 'Sua única forma de voltar',
        action: 'Backup'
      },
      sync: {
        title: 'Ative a sincronização',
        body: 'Seu histórico em qualquer telefone',
        action: 'Ativar'
      },
      browser: {
        title: 'Usar no {{browser}}',
        bodyIos: 'Ative a extensão',
        bodyAndroid: 'Pague na web',
        actionIos: 'Configurar',
        actionAndroid: 'Veja como'
      }
    },
    stack: {
      showCard: 'Mostrar cartão {{n}} de {{total}}',
      previous: 'Cartão anterior',
      next: 'Próximo cartão',
      position: 'Cartão {{n}} de {{total}}'
    },
    backupNudge: {
      title: 'Faça backup das suas chaves',
      body: 'Agora há dinheiro na sua carteira. Anote a sua frase de recuperação para poder recuperá-lo se perder este telefone.',
      cta: 'Fazer backup agora'
    },
    checklist: {
      title: 'Configure',
      progress: '{{done}} de {{total}}',
      hide: 'Ocultar a lista',
      again: 'De novo'
    },
    keyLost: {
      title: 'Seu telefone removeu a chave da carteira',
      body: 'Seu Face ID ou sua impressão digital mudou, então este telefone descartou a chave que protege a sua carteira. Seu dinheiro está seguro. Para abrir a carteira de novo, restaure-a com a sua frase de recuperação ou duas partes da chave. As economias no cofre também precisam de uma das suas YubiKeys.',
      button: 'Restaurar minha carteira',
      confirmTitle: 'Restaurar esta carteira?',
      confirmBody:
        'Isso apaga a carteira deste telefone. Depois você vai precisar da sua frase de recuperação ou de duas partes da chave. Sem elas, a carteira não pode ser recuperada.',
      confirmGo: 'Apagar e restaurar',
      failed: 'Não foi possível apagar a carteira deste telefone. Tente de novo.'
    },
    coinRow: {
      loading: 'Carregando',
      loadingLabel: '{{name}}, carregando',
      hiddenLabel: '{{name}}, saldo oculto',
      label: '{{name}}, {{own}}',
      labelWorth: '{{name}}, {{own}}, {{worth}}'
    },
    balance: {
      label: 'SALDO TOTAL',
      spokenHidden: 'Saldo total, oculto',
      spoken: 'Saldo total, {{amount}}',
      hint: 'Mostra em {{unit}}',
      show: 'Mostrar saldos',
      hide: 'Ocultar saldos',
      usDollars: 'Dólares americanos'
    },
    topBar: {
      wallets: 'Suas carteiras',
      scan: 'Escanear para entrar',
      searchLabel: 'Pesquisar contatos, transações e mais',
      search: 'Pesquise qualquer coisa',
      help: 'Ajuda e suporte'
    },
    wallets: {
      subscriptionNotMade:
        'Não foi possível criar a nova carteira, então sua assinatura não foi confirmada. Tente de novo.',
      numbered: 'Carteira {{n}}',
      switched: 'Mudou para {{name}}',
      open: '{{name}}, abrir',
      tapToOpen: 'Toque para abrir',
      edit: 'Editar {{name}}',
      import: 'Importar carteira',
      create: 'Criar nova carteira',
      ready: 'Sua nova carteira está pronta. @{{handle}} está sendo reivindicado.',
      notMade: 'Não foi possível criar a nova carteira. Tente de novo.'
    },
    handles: {
      notGranted: '@{{handle}} não foi concedido, então sua assinatura não foi confirmada. {{why}}',
      notGrantedRetry: '@{{handle}} não foi concedido, então sua assinatura não foi confirmada. Tente de novo.',
      lapseCard: {
        noHandle: {
          title: 'Sua assinatura não paga nenhum apelido',
          bodyOld:
            '@{{old}} foi liberado, e a {{store}} já recebeu um pagamento por ele. Você pode reivindicá-lo de novo enquanto ele ainda estiver retido.',
          bodyNone:
            'Sua assinatura da {{store}} está paga, mas esta carteira não tem um apelido para ela. Abra-a na {{store}} para encerrá-la ou alterá-la.',
          claimAgain: 'Reivindicar @{{old}} de novo',
          manage: 'Gerenciar assinatura'
        },
        problem: {
          title: '@{{handle}} precisa de um pagamento',
          bodyDateFallback:
            'Atualize seus dados de pagamento na {{store}} até {{date}} para mantê-lo. Depois disso ele é liberado e esta carteira passa a ser @{{fallback}}.',
          bodyDate:
            'Atualize seus dados de pagamento na {{store}} até {{date}} para mantê-lo. Depois disso ele é liberado e esta carteira passa a ter um apelido gratuito.',
          bodyFallback:
            'Atualize seus dados de pagamento na {{store}} para mantê-lo. Depois disso ele é liberado e esta carteira passa a ser @{{fallback}}.',
          body: 'Atualize seus dados de pagamento na {{store}} para mantê-lo. Depois disso ele é liberado e esta carteira passa a ter um apelido gratuito.',
          action: 'Atualizar pagamento'
        },
        ending: {
          titleDate: '@{{handle}} termina em {{date}}',
          titleSoon: '@{{handle}} termina em breve',
          bodyFallback:
            'Ele é seu até lá. Renove na {{store}} para mantê-lo; depois disso, esta carteira passa a ser @{{fallback}}.',
          body: 'Ele é seu até lá. Renove na {{store}} para mantê-lo; depois disso, esta carteira passa a ter um apelido gratuito.',
          action: 'Renovar assinatura'
        }
      },
      released: {
        title: '@{{handle}} foi liberado',
        bodyNowUntil:
          'A assinatura terminou. Esta carteira agora é @{{now}}. Até {{until}}, só você pode recomprar @{{handle}}.',
        bodyNow:
          'A assinatura terminou. Esta carteira agora é @{{now}}. Por enquanto, só você pode recomprar @{{handle}}.',
        bodyUntil: 'A assinatura terminou. Até {{until}}, só você pode recomprar @{{handle}}.',
        body: 'A assinatura terminou. Por enquanto, só você pode recomprar @{{handle}}.',
        buyBack: 'Recomprar @{{handle}}',
        gotIt: 'Entendi'
      },
      lapse: {
        soon: 'em breve',
        renew: '{{handle}} é seu até {{date}}. Renove na {{store}} para mantê-lo.',
        payment:
          '{{handle}} precisa de um pagamento. Atualize seus dados de pagamento na {{store}} até {{date}} para mantê-lo.',
        reminder: '{{handle}} será liberado em {{date}}.',
        releasedFallback:
          '{{handle}} foi liberado. Esta carteira agora é @{{fallback}}. Você pode recomprar {{handle}} até {{date}}.',
        released: '{{handle}} foi liberado. Você pode recomprar {{handle}} até {{date}}.'
      },
      pill: {
        free: 'Grátis',
        paidRenews: 'Pago, renova em {{date}}',
        paid: 'Pago',
        endsOn: 'Termina em {{date}}',
        ending: 'Terminando',
        problem: 'Problema no pagamento'
      },
      deal: {
        monthsFree: '{{months}} meses grátis',
        save: 'Economize {{percent}}%'
      },
      rules: {
        typeHandle: 'Digite um apelido',
        atMost: 'No máximo {{max}} caracteres',
        characters: 'Somente letras, números, . _ e -',
        edges: 'Comece e termine com uma letra ou um número',
        needsLetter: 'Precisa de pelo menos uma letra',
        notAllowed: 'Esse apelido não é permitido',
        reserved: 'Esse apelido é reservado',
        looksFree: 'Isso parece um apelido gratuito. Sorteie um ou escolha outro nome.'
      },
      field: {
        label: 'APELIDO',
        input: 'Apelido',
        taken: 'Já está em uso',
        tooSimilar: 'Parecido demais com um apelido existente',
        cooldown: 'Liberado há pouco; tente de novo mais tarde',
        notAvailable: 'Indisponível',
        suggest: 'Experimente @{{suggestion}}',
        current: 'Esse já é o seu apelido',
        checking: 'Verificando…',
        freeOrOwn: 'Apelido gratuito · ou digite o seu',
        freeOrOwnNoRerolls: 'Apelido gratuito · ou digite o seu · sem mais sorteios',
        noRerolls: 'Sem mais sorteios',
        tapDice: 'Toque no dado para outro',
        paid: '<b>Apelido pago</b> · mensal ou anual pela {{store}}, 2 meses grátis no anual',
        rerollFree: 'Novo apelido gratuito ({{left}} restantes)',
        reroll: 'Novo apelido ({{left}} restantes)'
      },
      sheet: {
        changeTo: 'Alterar para @{{handle}}?',
        change: 'Alterar apelido',
        get: 'Obter um apelido',
        nowChange: 'Agora você é @{{was}}. As pessoas pagam você pelo seu apelido.',
        nowPaid: 'Como as pessoas pagam você. Um gratuito ou o seu próprio.',
        now: 'Como as pessoas pagam você.',
        letGo:
          '<b>@{{was}}</b> deixa de ser seu, e os pagamentos para ele não chegarão a você. Por {{days}} dias ninguém mais pode pegá-lo, então você pode voltar atrás; depois disso, qualquer pessoa pode.',
        renewing:
          'A assinatura da {{store}} continua renovando até você cancelá-la em <link>Gerenciar assinaturas</link>.',
        continueSubscribe: 'Continuar para assinar',
        changeButton: 'Alterar para @{{handle}}',
        getButton: 'Obter @{{handle}}',
        claiming: 'Reivindicando…',
        changeInstead: 'Alterar para @{{handle}}',
        getInstead: 'Obter @{{handle}} em vez disso',
        nowYours: 'Agora você é @{{name}}',
        yours: '@{{name}} é seu',
        beingClaimed: '@{{name}} está sendo reivindicado',
        letGoToast: 'O apelido desta carteira foi liberado. Escolha um novo.'
      },
      claimAgain: {
        checking: 'Verificando a sua assinatura na {{store}}',
        yoursAgain: '@{{handle}} é seu de novo',
        storeUnreachable: 'Não foi possível contatar a {{store}}. Tente de novo.',
        notClaimed: 'Não foi possível reivindicar @{{handle}}'
      },
      claim: {
        keptNamed: '@{{lost}} ficou com outra pessoa primeiro, então você continua @{{current}}.',
        keptUnnamed: 'O novo apelido ficou com outra pessoa primeiro, então você continua @{{current}}.',
        pending: 'O registro ainda não respondeu. Ele tenta de novo quando você abre o app.',
        notRestored:
          '@{{lost}} não foi restaurado. Ele foi liberado para a troca e o registro não o aceitou de volta, então esta carteira está sem apelido agora. Nada do que você pagou se perdeu: tente de novo.',
        unavailable: 'Os apelidos ainda não estão disponíveis nesta versão.',
        clockAhead: 'O relógio deste telefone está adiantado. Verifique a data e a hora e tente de novo.',
        sameHandle: 'Esse já é o seu apelido.',
        invalidHandle: 'Esse apelido não é permitido.',
        failed: 'Não foi possível reivindicar o apelido. Verifique sua conexão e tente de novo.',
        idle: 'Nada foi enviado. Tente de novo.'
      },
      refused: {
        taken: 'Outra pessoa tem esse apelido.',
        tooSimilar: 'Esse apelido é parecido demais com um que já existe.',
        cooldown: 'Esse apelido foi liberado há pouco e está retido por {{days}} dias.',
        reserved: 'Esse apelido é reservado.',
        keyHasHandle: 'Esta carteira já tem um apelido.',
        purchaseRequired: 'Esse apelido precisa de uma assinatura.',
        purchaseInactive: 'Essa assinatura não está ativa: terminou, está em espera ou ainda está sendo confirmada.',
        purchaseInvalid: 'A loja não conseguiu confirmar essa assinatura.',
        tierMismatch: 'Essa assinatura é para um apelido de outro tamanho.',
        purchaseUsed: 'Essa assinatura já paga outro apelido.',
        fallbackUnavailable: 'Não foi possível reservar um apelido gratuito como alternativa. Tente de novo.',
        storeUnavailable: 'Não foi possível contatar a loja para confirmar a assinatura. Tente de novo em instantes.',
        said: 'O registro recusou: {{description}}',
        other: 'O registro recusou esse apelido.'
      }
    },
    ui: {
      offline: {
        title: 'Sem conexão',
        note: 'Os pagamentos que você fizer agora serão enviados quando voltar'
      },
      undo: 'Desfazer',
      about: 'Sobre {{about}}',
      calendar: {
        from: 'De',
        to: 'Para',
        pickDay: 'Escolha um dia',
        thenLast: 'Depois os últimos',
        previousMonth: 'Mês anterior',
        nextMonth: 'Próximo mês',
        weekdays: {
          mon: 'S',
          tue: 'T',
          wed: 'Q',
          thu: 'T',
          fri: 'S',
          sat: 'D',
          sun: 'D'
        }
      }
    }
  },
  activity: {
    getPaid: 'Receber',
    contactsList: {
      title: 'Contatos',
      info: 'Suas pessoas, em um só lugar. Toque em alguém para pagar ou ver o histórico de vocês. Marque os favoritos com *estrela* para mantê-los por perto.',
      add: 'Adicionar contato',
      select: 'Selecionar contatos',
      searchPlaceholder: 'Pesquisar contatos ou @apelidos',
      search: 'Pesquisar contatos',
      tabFavourites: 'Favoritos',
      tabAll: 'Todos os contatos',
      deleted: '{{name}} excluído',
      deletedMany: '{{count}} contatos excluídos',
      starredBatch_one: '{{count}} contato adicionado aos favoritos',
      starredBatch_many: '{{count}} contatos adicionados aos favoritos',
      starredBatch_other: '{{count}} contatos adicionados aos favoritos',
      unstarredBatch_one: '{{count}} contato removido dos favoritos',
      unstarredBatch_many: '{{count}} contatos removidos dos favoritos',
      unstarredBatch_other: '{{count}} contatos removidos dos favoritos',
      tapToSelect: 'Toque nos contatos para selecioná-los',
      selected: '{{count}} selecionados',
      selectNone: 'Desmarcar tudo',
      selectAll: 'Selecionar tudo',
      unstar: 'Remover estrela',
      favourite: 'Favorito',
      deleteCount: 'Excluir {{count}}?',
      identityKey: 'Identificador · {{key}}',
      addedToFavourites: '{{name}} adicionado aos favoritos',
      removedFromFavourites: '{{name}} removido dos favoritos',
      keep: 'Manter contato',
      pay: 'Pagar {{name}}',
      rename: 'Renomear {{name}}',
      addToFavourites: 'Adicionar {{name}} aos favoritos',
      removeFromFavourites: 'Remover {{name}} dos favoritos',
      deleteNamed: 'Excluir {{name}}',
      renamed: 'Contato renomeado',
      renamedNow: 'Agora aparece como {{name}}.',
      nameReset: 'Nome redefinido para {{name}}',
      renameTitle: 'Renomear contato',
      renameHint: 'Só você vê este nome.',
      nameLabel: 'Nome',
      reset: 'Redefinir para {{name}}'
    },
    contactPage: {
      title: 'Contato',
      newKey: '{{handle}} tem uma nova chave',
      newKeyBodyOwner:
        '{{name}} agora se chama {{owner}}. Confirme a mudança com {{first}} antes de pagar. O Enviar vai perguntar o que fazer.',
      newKeyBody: 'Confirme a mudança com {{first}} antes de pagar. Ao enviar, será perguntado o que fazer.',
      send: 'Enviar',
      request: 'Pedido',
      youSent: 'Você enviou',
      youReceived: 'Você recebeu',
      shareRequest: 'Por favor, me pague {{amount}} BSV com a BSV Wallet: {{link}}',
      requestFailed: 'Não foi possível enviar o pedido. Tente de novo em instantes.',
      sentTitle: 'Pedido enviado',
      sentBody: '{{name}} acabou de receber uma notificação. Você encontra o pedido na sua atividade até ele ser pago.',
      requestFrom: 'Pedido a {{name}}',
      getsItInWallet: '{{name}} recebe na BSV Wallet.',
      getsALink: 'A pessoa receberá um link que paga este valor a você.',
      amountLabel: 'Valor do pedido em BSV',
      notePlaceholder: 'Para que é? (opcional)',
      noteLabel: 'Nota',
      sending: 'Enviando…',
      requestAmount: 'Pedir {{amount}} BSV',
      enterAmount: 'Digite um valor'
    },
    addPage: {
      title: 'Adicionar contato',
      submit: 'Adicionar contato',
      addHandle: 'Adicionar {{handle}}',
      noHandle: 'Ninguém tem esse apelido.',
      noHandles: 'Os apelidos ainda não estão disponíveis nesta versão.',
      directoryDown: 'Não foi possível acessar o diretório de apelidos. Verifique sua conexão.',
      keyNotAccepted: 'Não foi possível aceitar a nova chave. Tente de novo em instantes.',
      added: '{{name}} adicionado aos contatos',
      addFailed: 'Não foi possível adicionar a pessoa. Tente de novo em instantes.',
      namePlaceholder: 'Nome',
      labelPlaceholder: 'Rótulo (opcional)',
      newKeyNotice: 'Este apelido tem uma nova chave. Confirme com a pessoa antes de adicioná-la.',
      adding: 'Adicionando…',
      addWithNewKey: 'Adicionar com a nova chave',
      handlePlaceholder: '@apelido',
      searchLabel: 'Pesquisar apelidos',
      inContacts: '{{handle}} · nos seus contatos'
    },
    contactsEmpty: {
      addFailed: 'Não foi possível adicionar esse contato',
      starFailed: 'Não foi possível favoritar esse contato',
      noMatch: 'Nenhum contato corresponde a “{{query}}”',
      noFavourites: 'Ainda sem favoritos. Marque um contato com estrela para fixá-lo aqui.',
      noneWithLast: 'Ainda sem contatos. Adicione quem pagou você por último ou encontre alguém pelo @apelido.',
      none: 'Ainda sem contatos. Adicione alguém pelo @apelido.',
      star: 'Favoritar {{name}}',
      starRecent: 'Favoritar {{name}}, que pagou você há pouco',
      seeAll: 'Ver todos os contatos',
      addLast: 'Adicionar {{name}}, que enviou o seu último pagamento recebido',
      addAContact: 'Adicionar um contato'
    },
    keyChanged: {
      title: '{{name}} tem uma nova chave',
      goesBy: '{{name}} agora se chama {{owner}}',
      bodySaved:
        '{{handle}} agora pertence a uma chave diferente da que você salvou. Pode ser uma carteira nova ou outra pessoa que ficou com o apelido. Confirme a mudança com {{name}} antes de pagar.',
      bodySeen:
        '{{handle}} agora pertence a uma chave diferente da que este telefone viu por último. Pode ser uma carteira nova ou outra pessoa que ficou com o apelido. Confirme a mudança com {{name}} antes de pagar.',
      cancel: 'Cancelar pagamento',
      payOwner: 'Pagar {{name}} em {{owner}}',
      useAndUpdate: 'Usar a nova chave e atualizar o contato',
      use: 'Usar a nova chave'
    },
    coin: {
      switchLabel: '{{name}}. Trocar de moeda',
      balanceHidden: '{{name}}, saldo oculto',
      balance: '{{name}}, {{amount}}',
      dockedSwitch: '{{name}}, {{amount}}. Trocar de moeda',
      switchTitle: 'Trocar de moeda',
      about: 'Sobre {{ticker}}',
      issuedBy: 'Emitido por',
      ticker: 'Ticker',
      idCopied: 'ID do ativo copiado',
      copyId: 'Copiar ID do ativo',
      assetId: 'ID do ativo',
      seeOnChain: 'Ver no WhatsOnChain',
      pausedBy: '{{ticker}} é emitido por {{issuer}}, que pode pausá-lo. Seu BSV nunca é afetado.',
      pausedByIssuer: '{{ticker}} é emitido por um emissor que pode pausá-lo. Seu BSV nunca é afetado.',
      emptyTitle: 'Ainda sem atividade em {{ticker}}',
      emptyBody: 'Receba em {{coin}}. Cada movimentação aparece aqui.'
    },
    list: {
      title: 'Atividade',
      info: 'Todos os pagamentos recebidos e enviados, em uma linha do tempo organizada. *Pesquise* qualquer coisa de que se lembre pela metade: um nome, uma nota, até “café”. Toque em qualquer pagamento para ver a história completa.',
      menu: 'Configurações da atividade',
      searchPlaceholder: 'Pesquisar pagamentos, pessoas, configurações',
      search: 'Pesquisar pagamentos',
      filters: 'Filtros',
      filtersOn: 'Filtros, {{count}} ativos',
      all: 'Tudo',
      received: 'Recebido',
      sent: 'Enviado',
      pending: 'Pendente',
      requested: 'Solicitados',
      openRequests: 'Pedidos em aberto',
      noMatch: 'Nenhum pagamento corresponde a “{{query}}”.',
      theseFilters: 'estes filtros',
      errorTitle: 'Não foi possível ler sua atividade',
      errorBody: 'Verifique sua conexão e tente de novo em instantes.',
      noneTitle: 'Ainda sem atividade',
      noneBody: 'Os pagamentos aparecerão aqui, do mais recente ao mais antigo.',
      searchTitle: 'Nada encontrado para “{{query}}”',
      searchBody: 'Tente um nome, uma nota, um valor ou parte de um endereço.',
      filterTitle: 'Nada em {{filter}} ainda',
      filterBody: 'Tente outro filtro ou veja tudo.',
      clearSearch: 'Limpar pesquisa',
      showAll: 'Mostrar tudo',
      loading: 'Carregando atividade'
    },
    payment: {
      gone: 'Este pagamento não está mais na sua atividade.',
      more: 'Mais',
      menuTitle: 'Pagamento',
      txid: 'ID da transação',
      txidCopied: 'ID da transação copiado',
      copyTxid: 'Copiar ID da transação',
      viewExplorer: 'Ver no WhatsOnChain',
      viewExplorerLabel: 'Ver esta transação no WhatsOnChain',
      share: 'Compartilhar este pagamento',
      makingPicture: 'Criando a imagem…',
      downloadReceipt: 'Baixar recibo (PDF)',
      receiptFailed: 'Não foi possível criar o recibo. Tente de novo.',
      checkStatus: 'Verificar o estado do pagamento',
      checking: 'Verificando…',
      confirmed: 'Confirmado na rede.',
      networkPending: 'A rede o recebeu, mas ainda não foi confirmado.',
      networkMissing: 'A rede não tem este pagamento. Envie-o a ela de novo ou cancele.',
      checkFailed: 'Não foi possível verificar o estado. Tente de novo quando estiver online.',
      showCodeAgain: 'Mostrar o código de pagamento de novo',
      codeTitle: 'Mostrar o código de pagamento',
      codeHint: 'Ela o escaneia no pedido que mostrou a você, se ainda estiver aberto no telefone dela.',
      codeClosed:
        'Se a pessoa fechou esse pedido, o código não pode mais ser lido. Envie-o a ela de novo: ele vai para a carteira dela pela internet.',
      sendAgain: 'Enviar a ela de novo',
      sending: 'Enviando…',
      sentAgain: 'Enviado a ela de novo',
      sentAgainNote: 'Se ela já tinha recebido, nada muda.',
      sendAgainFailed: 'Não foi possível enviar de novo. Tente de novo em instantes.',
      removeFromContacts: 'Remover dos contatos',
      removedFromContacts: '{{name}} removido dos contatos',
      addToContacts: 'Adicionar aos contatos',
      labelHint: 'Adicione um rótulo, se quiser, para reconhecer a pessoa da próxima vez.',
      labelPlaceholder: 'Rótulo (opcional)',
      identifier: 'Identificador · {{key}}',
      cancelPayment: 'Cancelar pagamento',
      cancelling: 'Cancelando…',
      keepIt: 'Manter',
      working: 'Trabalhando…',
      retrySending: 'Tentar enviar de novo',
      cancelUncheckedTitle: 'Cancelar sem verificar?',
      cancelUncheckedBody:
        'Você está offline, então não dá para verificar se a outra pessoa já enviou este pagamento. Se ela enviou, cancelar não vai impedi-lo.',
      cancelled: 'Pagamento cancelado. O dinheiro voltou para a sua carteira.',
      alreadySent: 'Já foi enviado, então não pode ser cancelado.',
      notFound: 'Não foi possível encontrar este pagamento para cancelar.',
      keptOffline: 'Mantido. Tente de novo quando estiver online.',
      cancelFailed: 'Não foi possível cancelar o pagamento. Tente de novo em instantes.',
      cancelThisTitle: 'Cancelar este pagamento?',
      cancelThisBody:
        'A carteira consulta a rede primeiro. Se o pagamento já foi concluído, ele não pode ser cancelado.',
      category: 'Categoria',
      received: 'Pagamento recebido',
      sent: 'Pagamento enviado',
      receivedSeeAll: 'Pagamento recebido. Ver todos',
      sentSeeAll: 'Pagamento enviado. Ver todos',
      from: 'De',
      to: 'Para',
      fromIdentifier: 'Do identificador',
      toIdentifier: 'Para o identificador',
      fromAddress: 'Do endereço',
      toAddress: 'Para o endereço',
      senderSays: 'O remetente diz',
      paidWith: 'Pago com',
      note: 'Nota',
      openTheirPage: '{{name}}, abrir a página',
      addHandleToContacts: 'Adicionar {{handle}} aos contatos',
      bitcoinOnly: 'Mostrar só bitcoin',
      identifierCopied: 'Identificador copiado',
      addressCopied: 'Endereço copiado',
      addIdentifier: 'Adicionar este identificador aos contatos',
      addAddress: 'Adicionar este endereço aos contatos',
      copyIdentifier: 'Copiar identificador',
      copyAddress: 'Copiar endereço'
    },
    filters: {
      noMatch: 'Nenhum pagamento corresponde',
      show_one: 'Mostrar {{count}} pagamento',
      show_many: 'Mostrar {{count}} pagamentos',
      show_other: 'Mostrar {{count}} pagamentos',
      reset: 'Redefinir filtros',
      when: 'Quando',
      timeRange: 'Período',
      rangeAll: 'Todo o período',
      rangeToday: 'Hoje',
      range7d: 'Últimos 7 dias',
      range30d: 'Últimos 30 dias',
      rangeYear: 'Este ano',
      rangeCustom: 'Período personalizado',
      currency: 'Moeda',
      showHeading: 'Mostrar',
      stateCompleted: 'Concluídos',
      stateCompletedHint: 'Pagamentos já liquidados',
      statePending: 'Pendente',
      statePendingHint: 'Ainda não liquidados',
      stateUnpaid: 'Pedidos não pagos',
      stateUnpaidHint: 'Dinheiro que você pediu e ainda não chegou',
      statePaid: 'Pedidos pagos',
      statePaidHint: 'Pedidos que foram pagos',
      people: 'Pessoas',
      yourWallets: 'Suas carteiras',
      payments: 'Pagamentos',
      thisWallet: 'esta carteira'
    },
    menu: {
      export: 'Exportar para contabilidade',
      help: 'Ajuda e suporte'
    },
    card: {
      from: 'de',
      to: 'para',
      note: '“{{note}}”',
      failed: 'Não foi possível criar a imagem. Tente de novo.'
    },
    receipt: {
      title: 'Recibo',
      pageTitle: 'Recibo {{number}}',
      address: 'Endereço',
      identityKey: 'Chave de identidade',
      fromKey: 'Do identificador',
      toKey: 'Para o identificador',
      rateToday: '1 BSV = {{rate}} na cotação de hoje',
      rateOn: '1 BSV = {{rate}} em {{date}}',
      date: 'Data',
      reference: 'Referência',
      network: 'Rede',
      networkFee: 'Taxa de rede',
      status: 'Estado',
      receivedFrom: 'Recebido de',
      paidFrom: 'Pago de',
      receivedInto: 'Recebido em',
      paidTo: 'Pago a',
      verifyTitle: 'Verifique este pagamento na blockchain',
      verifyBody: 'Qualquer pessoa pode conferir no registro público. Sem conta.',
      madeOn:
        'Gerado neste celular pela BSV Wallet em {{date}}, a partir do registro próprio desta carteira do pagamento.',
      balanceFee:
        'O valor é a variação no saldo desta carteira; a taxa de rede ao lado é o que a rede cobrou para levar o pagamento.',
      balance: 'O valor é a variação no saldo desta carteira.',
      rateMoneyLeads:
        'O valor em dinheiro é uma conversão pela cotação indicada acima; o valor em bitcoin ao lado é o exato, como a blockchain o registra.',
      rateCoinLeads:
        'Os valores em bitcoin são exatos; o valor em dinheiro é uma conversão pela cotação indicada acima.',
      proof: 'Não é preciso assinatura: a transação indicada acima é a prova, e qualquer pessoa pode conferi-la.'
    },
    days: {
      today: 'Hoje',
      yesterday: 'Ontem',
      earlier: 'Anteriores',
      when: '{{date}} às {{time}}'
    },
    items: {
      saysFrom: 'Diz ser de {{address}}'
    }
  },
  pay: {
    amount: {
      switchTo: 'Mudar o valor para {{unit}}',
      currency: 'Moeda: {{unit}}'
    },
    send: {
      title: 'Pagar',
      about:
        'Escolha alguém, digite um valor e pronto. O dinheiro chega em *segundos* e a taxa é *menos de um centavo*.',
      scanHint: 'Abre a câmera para escanear o código da pessoa',
      searchPlaceholder: 'Nome, @apelido ou endereço',
      whoToPay: 'Quem pagar',
      pasteLabel: 'Colar o que você copiou',
      paste: 'Colar',
      payThisAddress: 'Pagar este endereço',
      contacts: 'CONTATOS',
      yourPeople: 'SUAS PESSOAS',
      onWallet: 'NA BSV WALLET',
      onNetwork: 'NA REDE',
      checking: 'Verificando este endereço…',
      noOne: 'Ninguém com esse nome ou apelido.',
      hint: 'Digite o @apelido de alguém ou cole o link de pagamento ou o endereço.',
      identityKey: 'Identificador · {{key}}',
      addressDetail: 'Endereço · {{address}}',
      badgeKey: '{{badge}} · {{key}}',
      otherNetwork: 'Um endereço da {{theirs}}. Esta carteira está na {{ours}}.',
      badAddress: 'Esse endereço não é válido. Confira e tente de novo.',
      badLink: 'A BSV Wallet não consegue pagar esse link.',
      keyUnverified: 'Não foi possível verificar a chave salva desta pessoa. Tente de novo.',
      notSaved: 'Não foi possível salvar. Tente de novo.',
      payName: 'Pagar {{name}}',
      amountIn: 'Valor em {{unit}}',
      payAmount: 'Pagar {{amount}}',
      available: 'Disponível: {{available}}',
      sendAllLabel: 'Disponível: {{available}}. Enviar tudo',
      chooseCurrency: 'Escolher moeda',
      wrongCoin: 'Não é a moeda que a pessoa pediu',
      tokenNotHeld: 'Este pedido é de um token que esta carteira não possui. Você ainda pode pagar em BSV.',
      from: 'De: <b>{{name}}</b>',
      fromLabel: 'De {{name}}. Alterar carteira',
      enterAmount: 'Digite um valor',
      notEnough: 'Saldo insuficiente',
      review: 'Revisar pagamento',
      payFrom: 'Pagar com',
      payFromLead: 'A carteira de onde sai este pagamento.',
      payingFrom: 'Pagando com {{name}}',
      confirmTitle: 'Enviar pagamento',
      send: 'Enviar pagamento',
      you: 'Você',
      everything: 'Tudo',
      aboutLessFee: 'Cerca de {{amount}}, menos a taxa de rede',
      paidFrom: 'Pago com o seu saldo de {{ticker}}',
      descriptionPlaceholder: 'Descrição:',
      description: 'Descrição',
      fee: 'Taxa da carteira',
      feeValue: '< 1 centavo',
      total: 'Total',
      wholeBalance: 'Todo o seu saldo',
      arrives: 'Chega',
      arrivesLive: 'Na hora, se a pessoa estiver em Receber',
      arrivesSeconds: 'Em segundos',
      arrivesAccepted: 'Assim que a carteira dela o aceitar',
      arrivesNetwork: 'Assim que a rede o receber',
      deliveredTo: 'Entregue a',
      differentNetwork: 'Rede diferente',
      mayBeSent: 'Pode ter sido enviado',
      notSent: 'Não enviado',
      notSentYet: 'Ainda não enviado',
      payment: 'Pagamento',
      sentTo: 'Enviado a {{name}}',
      sentToLine: 'Enviado a {{name}}.',
      payAgain: 'Pagar de novo',
      downloadReceipt: 'Baixar recibo',
      receiptFailed: 'Não foi possível criar o recibo. Tente de novo.',
      pendingRow:
        'Um pagamento para este endereço pode já estar a caminho. Abra-o na Atividade para tentar de novo ou cancelar. Não pague de novo.',
      noTokensToAddress: 'Tokens não podem ser enviados a este endereço. Envie BSV.',
      earlierPaymentsCheck: 'Não foi possível verificar seus pagamentos anteriores. Nada foi enviado. Tente de novo.',
      sentToWallet: 'Enviado à carteira dela. Em segundos, é dela.',
      sentWaitsNamed: 'Enviado. {{name}} vai receber quando abrir a carteira de novo.',
      sentWaits: 'Enviado. A pessoa vai receber quando abrir a carteira de novo.'
    },
    paymail: {
      unreachableAddress: 'Não foi possível contatar este endereço. Verifique sua conexão.',
      unsecured: 'Este endereço não está em um domínio seguro, então a carteira não pode pagá-lo.',
      noCapabilities: 'Este endereço não pode receber desta carteira.',
      notSentFallback: 'Não enviado. Tente de novo.',
      maybeSentGeneric: 'Este pagamento pode ter sido enviado. Abra-o na Atividade para conferir. Não pague de novo.',
      maybeSentUnclear:
        'A carteira dela não respondeu com clareza, então o pagamento pode ter sido enviado. A carteira continua tentando. Abra-o na Atividade para tentar de novo ou cancelar. Não pague de novo.',
      notSent: {
        sendAllUnsupported: 'Escolha um valor. Este endereço não aceita “enviar tudo”.',
        invalidPaymail: 'Esse endereço não é válido. Confira e tente de novo.',
        unreachable: 'Não foi possível contatar a carteira dela. Nada foi enviado.',
        refused: 'A carteira dela recusou o pagamento. Nada foi enviado.',
        invalidDestination: 'A carteira dela enviou dados de pagamento inválidos. Nada foi enviado.',
        mintFailed: 'Não foi possível fazer o pagamento. Nada foi enviado.',
        invalidAmount: 'Digite um valor válido.',
        recipientRefused: 'A carteira dela recusou o pagamento. Seu dinheiro foi liberado.'
      },
      maybeSent: {
        alreadyDelivered:
          'A carteira dela já tem este pagamento, então ele não pode ser cancelado. A carteira está concluindo.',
        abortFailed:
          'A carteira dela recusou o pagamento, mas o seu dinheiro ainda não foi liberado. A carteira continua tentando. Abra-o na Atividade para tentar de novo ou cancelar.'
      },
      sentNote: 'Enviado à carteira dela. Ela já o tem.',
      broadcastPendingNote: 'A carteira dela o tem. A carteira ainda está avisando a rede.'
    },
    paymailRow: {
      cancelled: 'Pagamento cancelado. O dinheiro voltou para a sua carteira.',
      alreadySent: 'Já foi enviado, então não pode ser cancelado.',
      statusUnavailable:
        'Não foi possível consultar a rede, então o pagamento foi mantido. Tente de novo em instantes.',
      abortFailed: 'O cancelamento ainda não funcionou, então o pagamento foi mantido. A carteira continua tentando.',
      cancelGeneric: 'Não foi possível cancelar o pagamento. Tente de novo em instantes.',
      retried: 'Tentou de novo. O estado é atualizado em instantes.',
      refused:
        'A carteira dela recusou este pagamento, então tentar de novo não vai ajudar. Cancele para recuperar o dinheiro.',
      rowGone: 'Este pagamento já mudou. Confira o estado na Atividade.',
      retryGeneric: 'Não foi possível tentar o pagamento de novo. Tente de novo em instantes.'
    },
    scan: {
      title: 'Escanear e pagar',
      hint: 'Aponte para o código na tela da pessoa ou no caixa',
      cantPay: 'A BSV Wallet não consegue pagar esse código.',
      badRequest: 'Pedido de pagamento do comerciante inválido ou expirado.'
    },
    explainer: {
      titlePay: 'Pague aproximando o telefone',
      titleReceive: 'Receba aproximando o telefone',
      lead: 'Em seguida, o telefone vai pedir dois tipos de acesso. Veja para que serve cada um.',
      bluetooth: {
        name: 'Conexão Bluetooth',
        why: 'Leva o pagamento ao celular ao seu lado.'
      },
      wifi: {
        name: 'Conexão Wi-Fi',
        why: 'Leva pela rede local, não pela internet.'
      },
      notePay: 'Usado apenas enquanto Escanear e pagar estiver aberto. Nada é pago sem a sua confirmação.',
      noteReceive: 'Usado apenas enquanto Por perto estiver aberto, e só para alcançar o telefone à sua frente.'
    },
    nearby: {
      title: 'Pagar por perto',
      amountIn: 'Valor em {{unit}}',
      sendAllLabel: 'Disponível: {{available}}. Enviar tudo',
      paidFromAll: 'Pago do seu saldo em BSV · <u>{{available}} disponíveis</u>',
      paidFrom: 'Pago com o seu saldo de {{ticker}} · {{available}} disponíveis',
      descriptionPlaceholder: 'Descrição:',
      description: 'Descrição',
      fee: 'Taxa da carteira',
      feeValue: '< 1 centavo',
      total: 'Total',
      arrives: 'Chega',
      arrivesValue: 'Em segundos, de telefone para telefone',
      send: 'Enviar pagamento',
      sending: 'Enviando',
      sendingToPhone: 'Enviando para o telefone dela…',
      showCode: 'Mostrar este código',
      letThemScan: 'Deixe {{name}} escanear para receber <b>{{amount}}</b>',
      holdSteady: 'Mantenha firme: o código passa por alguns quadros.',
      theyScanned: 'Pronto, a pessoa escaneou',
      payment: 'Pagamento',
      toName: 'para {{name}}',
      toThem: 'para ela',
      figureTo: '{{figure}} para {{name}}',
      trySaving: 'Tentar salvar de novo',
      showCodeInstead: 'Mostrar um código',
      checkWallet: 'Confira a sua carteira',
      received: 'Pagamento recebido',
      fromName: 'de {{name}}',
      notCredited: 'Ainda não está na sua carteira. Confira a Atividade antes de entregar qualquer coisa.',
      creditedOffline: 'Na sua carteira. Recebido offline, então vai para a rede quando você estiver online.',
      credited: 'Na sua carteira.',
      crediting: 'Adicionando à sua carteira…'
    },
    flipCard: {
      hint: 'Virar o cartão'
    },
    receive: {
      title: 'Receber',
      nearby: 'Por perto',
      nearbyHint: 'De telefone para telefone, sem internet',
      remoteTitle: 'Pedir por código ou link',
      remote: 'Compartilhar código ou link de pagamento',
      remoteHint: 'Qualquer pessoa pode pagar, a qualquer momento',
      remoteOffline: 'Precisa de conexão com a internet',
      about:
        'Defina um valor se quiser e escolha como: *por perto* para alguém ao seu lado, um *link* para qualquer pessoa em qualquer lugar ou um simples *endereço BSV* para outra carteira.',
      more: 'Mais',
      amountOptional: 'Valor pedido em {{unit}} (opcional)',
      amountIn: 'Valor pedido em {{unit}}',
      chooseCurrency: 'Escolher moeda',
      notePlaceholder: 'Adicione uma nota (opcional)',
      note: 'Nota (opcional)',
      atZero: 'Com 0, a pessoa escolhe quanto',
      cantReceive: '{{ticker}} ainda não pode ser recebido aqui. {{why}}',
      details: 'SEUS DADOS',
      detailName: 'Nome',
      detailHandle: 'Apelido',
      notClaimed: 'Ainda não reivindicado',
      detailCurrency: 'Moeda',
      copyHandle: 'Copiar o seu apelido, {{handle}}',
      doneAmount: 'Concluir a alteração do valor',
      changeAmount: '{{summary}}. Alterar o valor',
      tellAmount: 'Diga o valor a ela: {{amount}}. Um endereço não consegue levá-lo.',
      requesting: 'Pedindo {{amount}}',
      anyAmount: 'Qualquer valor',
      handleCopied: '{{handle}} copiado',
      payLinkCopied: 'Link de pagamento copiado',
      linkCopied: 'Link copiado',
      qrCopyHandle: 'Código QR. Toque para copiar {{handle}}',
      qrCopyLink: 'Código QR. Toque para copiar o seu link de pagamento',
      linkOne: 'Link para um pagamento',
      linkAny: 'Link para pagar qualquer valor a você',
      copyLink: 'Copiar o seu link de pagamento',
      copyLinkHint: 'Mantenha pressionado para compartilhar',
      sendRequest: 'Enviar este pedido às pessoas',
      sendLink: 'Enviar o seu link às pessoas',
      send: 'Enviar',
      shareOther: 'Compartilhar o link de outra forma',
      foot: 'Os pagamentos chegam em segundos e custam ao remetente menos de um centavo.',
      menuTitle: 'Receber',
      sticker: 'Imprimir um adesivo “Aceito aqui”',
      stickerHint: 'Para o balcão de uma loja, em impressora de etiquetas'
    },
    avatar: {
      notImage: 'Esse arquivo não é uma imagem',
      upload: 'Enviar imagem',
      choose: 'Escolher {{name}}',
      background: 'FUNDO'
    },
    newWallet: {
      title: 'Nova carteira',
      image: 'IMAGEM',
      creating: 'Criando…',
      create: 'Criar carteira',
      continueToSubscribe: 'Continuar para assinar'
    },
    checkout: {
      title: 'Obter @{{handle}}',
      length_one: '{{count}} caractere · seu enquanto você o mantiver',
      length_many: '{{count}} caracteres · seu enquanto você o mantiver',
      length_other: '{{count}} caracteres · seu enquanto você o mantiver',
      handleTerms: 'Termos do apelido',
      shortVersion: 'A versão curta.',
      terms: {
        store: 'Pago pela {{store}}, mensal ou anualmente. Um ano custa cerca de dez meses.',
        renews:
          'Renova automaticamente até você cancelar, pelo menos 24 horas antes do fim do período, nas configurações da sua {{account}}. O apelido continua seu até o fim do período pago.',
        lapse:
          'Se um pagamento falhar ou você cancelar, você tem 14 dias para renovar. Depois disso, @{{handle}} é liberado e esta carteira passa a ser @{{fallback}}.',
        buyBack: 'Por mais 14 dias, só você pode recomprar @{{handle}}. Depois disso, qualquer pessoa pode.',
        released: 'Os pagamentos para um apelido liberado não chegam mais a você.',
        move: 'Mova um apelido entre as suas carteiras, ou libere-o, em Configurações → Apelidos.',
        withdrawn:
          'Apelidos que se passam por outra pessoa ou violam a lei podem ser retirados. Reembolsos cabem à {{store}}.'
      },
      owned:
        'Sua {{account}} já paga por <b>@{{handle}}</b>, então nada mais é cobrado. Use essa assinatura para esta carteira.',
      useMine: 'Usar minha assinatura de @{{handle}}',
      useFree: 'Usar @{{fallback}} de graça',
      allInUse:
        'Sua {{account}} já paga pelo máximo de apelidos que consegue ao mesmo tempo, então nada foi cobrado. Cancele um em Gerenciar assinaturas quando ele terminar, ou comece com o seu apelido gratuito, <b>@{{fallback}}</b>, e pegue @{{handle}} depois.',
      notSelling:
        'A {{store}} ainda não vende apelidos aqui, então nada foi cobrado. Você pode começar com o seu apelido gratuito, <b>@{{fallback}}</b>, e pegar @{{handle}} depois.',
      createAs: 'Criar carteira como @{{fallback}}',
      billing: 'Cobrança',
      monthly: 'Mensal',
      yearly: 'Anual',
      priceMonth: '{{price}} por mês',
      priceYear: '{{price}} por ano',
      perMonthBilledYearly: '{{price}} por mês, cobrado anualmente',
      perMo: 'mês',
      perYr: 'ano',
      maybeOwned:
        'Sua {{account}} tem uma assinatura de apelido mais antiga. Se for de @{{handle}}, toque em Restaurar compras em vez de assinar de novo.',
      waiting: 'Aguardando a {{store}}…',
      settingUp: 'Configurando @{{handle}}…',
      checking: 'Verificando a {{store}}…',
      granting: 'Configurando @{{handle}} agora. Mantenha isto aberto, leva alguns segundos.',
      grantingBought:
        'Assinatura recebida. Configurando @{{handle}} agora. Mantenha isto aberto, leva alguns segundos.',
      subscribe: 'Assinar',
      subscribeMonth: 'Assinar por {{price}} por mês',
      subscribeYear: 'Assinar por {{price}} por ano',
      renews:
        'Renova automaticamente até você cancelar. Cancele pelo menos 24 horas antes de renovar, em <a>Gerenciar assinaturas</a>.',
      renewsMonth:
        'Renova automaticamente: {{price}} por mês, cobrado na sua {{account}}, até você cancelar. Cancele pelo menos 24 horas antes de renovar, em <a>Gerenciar assinaturas</a>.',
      renewsYear:
        'Renova automaticamente: {{price}} por ano, cobrado na sua {{account}}, até você cancelar. Cancele pelo menos 24 horas antes de renovar, em <a>Gerenciar assinaturas</a>.',
      termsOfUse: 'Termos de Uso',
      privacyPolicy: 'Política de Privacidade',
      restore: 'Restaurar compras',
      purchaseFailed: 'A compra não foi concluída. Você não foi cobrado.',
      setupFailed: 'Não foi possível configurar o apelido. Você não foi cobrado de novo.',
      storeUnreachable: 'Não foi possível contatar a {{store}}. Tente de novo.',
      noSubscription: 'Nenhuma assinatura de @{{handle}} na {{store}}'
    },
    firstWallet: {
      isYours: '@{{handle}} é seu',
      notClaimed: 'Não foi possível reivindicar @{{handle}}: {{reason}}',
      stillConfirming: 'ainda confirmando',
      noHandlesYet: 'os apelidos ainda não estão disponíveis nesta versão'
    },
    assets: {
      pegMarket: 'O preço acompanha o mercado',
      pegDollar: '1 {{ticker}} = US$ 1,00',
      pegIssuedBy: 'Emitido por {{issuer}}',
      pegIssuedByAnon: 'Emitido pelo seu emissor'
    },
    backup: {
      showPhrase: 'Mostrar a sua frase de recuperação',
      printSlices: 'Imprimir as suas partes da chave',
      deleteCopy: 'Excluir a sua cópia sincronizada'
    }
  }
} as const
