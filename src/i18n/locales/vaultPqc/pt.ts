// Português: cofre pós-quântico (src/vaultPqc, app/vault/pq*.tsx), montado em `vaultPqc.`.
export const vaultPqc = {
  title: 'Cofre pós-quântico',

  card: {
    holds: '{{amount}} BSV dentro',
    hidden: 'Valor oculto',
    problem: 'Precisa da sua atenção'
  },

  page: {
    info: 'Economias separadas dos gastos do dia a dia. O dinheiro só sai com este telefone e uma das YubiKeys do cofre.',
    protectedBy: 'Protegido pelas suas YubiKeys, pós-quântico',
    keys: 'YUBIKEYS',
    oneKeyOnly:
      'Este telefone só conhece a chave com a qual você restaurou. Para usar outra chave, esqueça este cofre aqui e depois restaure-o com essa chave.',
    fixedKeys:
      'Estas chaves foram escolhidas na configuração. Este tipo de cofre não permite adicionar nem substituir uma chave depois.',
    forget: 'Esquecer neste telefone',
    forgetTitle: 'Esquecer este cofre neste telefone?',
    forgetBody:
      'O dinheiro continua na blockchain. Para recuperá-lo aqui, você precisa da sua frase de recuperação e de uma das chaves deste cofre.',
    forgetDone: 'Cofre esquecido neste telefone',
    switchedOff: 'Esta versão não pode adicionar dinheiro aqui. Você pode retirar tudo.',
    damagedTitle: 'O registro deste cofre não pode ser lido',
    damagedBody:
      'Esqueça-o neste telefone e depois restaure-o com uma das chaves dele. O dinheiro continua na blockchain.'
  },

  setup: {
    title: 'Configurar',
    beforeTitle: 'Antes de começar',
    replaces:
      'A configuração substitui o que há nos dois slots de toque de cada chave. Depois, a chave deixa de digitar códigos Yubico para outros serviços.',
    lostKeys:
      'O segredo está só nestas chaves. Se você perder todas, o dinheiro deste cofre é perdido para sempre. Não dá para adicionar uma chave depois.',
    accept: 'Eu entendo',
    start: 'Escolher chaves',
    keysTitle: 'Adicione de duas a cinco chaves',
    keysBody: 'Encoste cada chave no telefone uma vez, para o app lê-la. Nada é gravado ainda.',
    readFirst: 'Ler uma chave',
    readNext: 'Ler outra chave',
    keyName: 'Chave {{number}}',
    alreadyListed: 'Essa chave já está na lista.',
    inUse: 'Essa chave já pertence a um cofre pós-quântico. Use outra chave.',
    slotTitle: 'Substituir o que há nesta chave?',
    slotBody:
      'O segundo slot de toque desta chave está em uso, por exemplo para uma senha ou um login de computador. A configuração o apaga para sempre. Se esta chave abre um cofre pós-quântico em outra carteira ou em outro celular, ela nunca mais poderá abri-lo.',
    slotReplace: 'Substituir',
    checkNote: 'Antes de gravar, o app procura um cofre anterior na blockchain. Isso pode levar alguns minutos.',
    writeTitle: 'Chave {{number}} de {{total}}',
    writeBody: 'Encoste uma destas chaves no telefone: {{names}}. Mantenha-a parada até terminar.',
    writeButton: 'Estou pronto',
    saving: 'Finalizando o seu cofre. Mantenha o app aberto…',
    done: 'O seu cofre pós-quântico está pronto',
    leaveTitle: 'Parar a configuração?',
    leaveBody: 'Nenhum cofre é criado. As chaves que já foram gravadas mantêm o novo conteúdo.',
    leaveStop: 'Parar',
    riskTitle: 'Um cofre anterior pode ter dinheiro',
    riskBody:
      'A blockchain mostra um cofre pós-quântico anterior desta carteira, ou a verificação não pôde terminar. Uma nova configuração pode apagar a única forma de abri-lo.',
    riskRestore: 'Restaurá-lo',
    riskAnyway: 'Configurar mesmo assim',
    riskSureTitle: 'Abrir mão do cofre anterior?',
    riskSureBody: 'O dinheiro que houver nele pode ser perdido para sempre. Isto não pode ser desfeito.',
    riskSureGo: 'Abrir mão'
  },

  tap: {
    hold: 'Encoste a chave no telefone ou conecte-a…',
    reasonWithdraw: 'Encoste a chave para retirar dinheiro',
    reasonRefill: 'Encoste a chave para se preparar para depósitos',
    reasonRestore: 'Encoste a chave para restaurar o seu cofre'
  },

  move: {
    balance: 'Neste cofre: {{amount}}',
    signing: 'Trabalhando. Mantenha a chave encostada no telefone até terminar…',
    sending: 'Movendo o seu dinheiro…',
    refillBody: 'Este cofre precisa de um toque de uma chave antes do próximo depósito.',
    refill: 'Tocar uma chave e seguir',
    finishBody: 'Uma movimentação anterior não terminou. Termine-a primeiro.',
    finish: 'Terminar',
    finished: 'A movimentação anterior terminou',
    restTitle: 'Retirar tudo?',
    restBody: 'Ficariam só {{amount}} BSV. É pouco demais para travar de novo, então também sai.',
    firstTitle: 'Primeiro depósito',
    firstBody: 'Só estas chaves abrem este cofre: {{names}}. Se você perder todas, o dinheiro é perdido para sempre.',
    moreLeft_one: 'Ainda há {{count}} depósito no cofre. Retire dinheiro de novo para movê-lo.',
    moreLeft_many: 'Ainda há {{count}} de depósitos no cofre. Retire dinheiro de novo para movê-los.',
    moreLeft_other: 'Ainda há {{count}} depósitos no cofre. Retire dinheiro de novo para movê-los.',
    apart: '{{amount}} BSV não puderam ser abertos com as chaves deste cofre. Ficam onde estão.'
  },

  restore: {
    title: 'Restaurar',
    intro: 'A sua frase de recuperação encontra o cofre na blockchain. Uma das YubiKeys dele o restaura.',
    look: 'Procurar o meu cofre',
    looking: 'Verificando a blockchain. Pode levar alguns minutos. Mantenha o app aberto…',
    none: 'Nenhum cofre pós-quântico com dinheiro foi encontrado para esta carteira.',
    found_one: '{{count}} depósito encontrado, {{amount}} BSV. Nenhuma chave o confirmou ainda.',
    found_many: '{{count}} de depósitos encontrados, {{amount}} BSV. Nenhuma chave os confirmou ainda.',
    found_other: '{{count}} depósitos encontrados, {{amount}} BSV. Nenhuma chave os confirmou ainda.',
    unclear_one: '{{count}} lugar não pôde ser verificado. Procure de novo para ter certeza.',
    unclear_many: '{{count}} de lugares não puderam ser verificados. Procure de novo para ter certeza.',
    unclear_other: '{{count}} lugares não puderam ser verificados. Procure de novo para ter certeza.',
    withKey: 'Restaurar com uma chave',
    working: 'Verificando a blockchain de novo. Depois encoste a chave no telefone…',
    done_one: '{{count}} depósito restaurado',
    done_many: '{{count}} de depósitos restaurados',
    done_other: '{{count}} depósitos restaurados',
    excluded_one: '{{count}} depósito não pertence ao cofre desta chave. Foi deixado de fora.',
    excluded_many: '{{count}} de depósitos não pertencem ao cofre desta chave. Foram deixados de fora.',
    excluded_other: '{{count}} depósitos não pertencem ao cofre desta chave. Foram deixados de fora.'
  }
} as const
