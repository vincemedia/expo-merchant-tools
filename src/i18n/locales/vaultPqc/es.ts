// Español: caja fuerte poscuántica (src/vaultPqc, app/vault/pq*.tsx), montada en `vaultPqc.`.
export const vaultPqc = {
  title: 'Caja fuerte poscuántica',

  card: {
    holds: '{{amount}} BSV dentro',
    hidden: 'Importe oculto',
    problem: 'Necesita tu atención'
  },

  page: {
    info: 'Ahorros separados del gasto diario. El dinero solo sale con este teléfono y una de las YubiKeys de la bóveda.',
    protectedBy: 'Protegida por tus YubiKeys, poscuántica',
    keys: 'YUBIKEYS',
    oneKeyOnly:
      'Este teléfono solo conoce la llave con la que restauraste. Para usar otra llave, olvida esta caja fuerte aquí y luego restáurala con esa llave.',
    fixedKeys:
      'Estas llaves se eligieron en la configuración. En este tipo de bóveda no se puede añadir ni sustituir una llave después.',
    forget: 'Olvidar en este teléfono',
    forgetTitle: '¿Olvidar esta caja fuerte en este teléfono?',
    forgetBody:
      'El dinero sigue en la blockchain. Para recuperarlo aquí, necesitas tu frase de recuperación y una de las llaves de esta caja fuerte.',
    forgetDone: 'Caja fuerte olvidada en este teléfono',
    switchedOff: 'Esta versión no puede añadir dinero aquí. Puedes sacarlo todo.',
    damagedTitle: 'No se puede leer el registro de esta caja fuerte',
    damagedBody: 'Olvídala en este teléfono y luego restáurala con una de sus llaves. El dinero sigue en la blockchain.'
  },

  setup: {
    title: 'Configurar',
    beforeTitle: 'Antes de empezar',
    replaces:
      'La configuración reemplaza lo que hay en las dos ranuras táctiles de cada llave. Después, la llave ya no escribe códigos de Yubico para otros servicios.',
    lostKeys:
      'El secreto solo está en estas llaves. Si pierdes todas, el dinero de esta caja fuerte se pierde para siempre. No puedes añadir una llave después.',
    accept: 'Lo entiendo',
    start: 'Elegir llaves',
    keysTitle: 'Añade de dos a cinco llaves',
    keysBody: 'Acerca cada llave al teléfono una vez, para que la app la lea. Todavía no se escribe nada.',
    readFirst: 'Leer una llave',
    readNext: 'Leer otra llave',
    keyName: 'Llave {{number}}',
    alreadyListed: 'Esa llave ya está en la lista.',
    inUse: 'Esa llave ya pertenece a una caja fuerte poscuántica. Usa otra llave.',
    slotTitle: '¿Reemplazar lo que hay en esta llave?',
    slotBody:
      'La segunda ranura táctil de esta llave está en uso, por ejemplo para una contraseña o un inicio de sesión en un ordenador. La configuración la borra para siempre. Si esta llave abre una caja fuerte poscuántica en otra billetera o en otro teléfono, no podrá volver a abrirla nunca.',
    slotReplace: 'Reemplazarla',
    checkNote: 'Antes de escribir, la app busca una caja fuerte anterior en la blockchain. Puede tardar unos minutos.',
    writeTitle: 'Llave {{number}} de {{total}}',
    writeBody: 'Acerca una de estas llaves al teléfono: {{names}}. Mantenla quieta hasta que termine.',
    writeButton: 'Estoy listo',
    saving: 'Terminando tu caja fuerte. Mantén la app abierta…',
    done: 'Tu caja fuerte poscuántica está lista',
    leaveTitle: '¿Detener la configuración?',
    leaveBody: 'No se crea ninguna caja fuerte. Las llaves que ya se escribieron conservan su nuevo contenido.',
    leaveStop: 'Detener',
    riskTitle: 'Una caja fuerte anterior puede tener dinero',
    riskBody:
      'La blockchain muestra una caja fuerte poscuántica anterior de esta billetera, o la comprobación no pudo terminar. Una nueva configuración puede borrar la única forma de abrirla.',
    riskRestore: 'Restaurarla',
    riskAnyway: 'Configurar de todos modos',
    riskSureTitle: '¿Renunciar a la caja fuerte anterior?',
    riskSureBody: 'El dinero que haya en ella puede perderse para siempre. Esto no se puede deshacer.',
    riskSureGo: 'Renunciar'
  },

  tap: {
    hold: 'Acerca tu llave al teléfono o conéctala…',
    reasonWithdraw: 'Acerca tu llave para sacar dinero',
    reasonRefill: 'Acerca tu llave para prepararte para los depósitos',
    reasonRestore: 'Acerca tu llave para restaurar tu caja fuerte'
  },

  move: {
    balance: 'En esta caja fuerte: {{amount}}',
    signing: 'Trabajando. Mantén tu llave junto al teléfono hasta que termine…',
    sending: 'Moviendo tu dinero…',
    refillBody: 'Esta caja fuerte necesita un toque de una llave antes del próximo depósito.',
    refill: 'Tocar una llave y seguir',
    finishBody: 'Un movimiento anterior no terminó. Termínalo primero.',
    finish: 'Terminarlo',
    finished: 'El movimiento anterior ha terminado',
    restTitle: '¿Sacar todo?',
    restBody: 'Solo quedarían {{amount}} BSV. Es muy poco para bloquearlo de nuevo, así que también sale.',
    firstTitle: 'Primer depósito',
    firstBody:
      'Solo estas llaves abren esta caja fuerte: {{names}}. Si pierdes todas, el dinero se pierde para siempre.',
    moreLeft_one: 'Aún queda {{count}} depósito en la caja fuerte. Saca dinero otra vez para moverlo.',
    moreLeft_many: 'Aún quedan {{count}} de depósitos en la caja fuerte. Saca dinero otra vez para moverlos.',
    moreLeft_other: 'Aún quedan {{count}} depósitos en la caja fuerte. Saca dinero otra vez para moverlos.',
    apart: 'No se pudieron abrir {{amount}} BSV con las llaves de esta caja fuerte. Se quedan donde están.'
  },

  restore: {
    title: 'Restaurar',
    intro: 'Tu frase de recuperación encuentra la caja fuerte en la blockchain. Una de sus YubiKeys la restaura.',
    look: 'Buscar mi caja fuerte',
    looking: 'Comprobando la blockchain. Puede tardar unos minutos. Mantén la app abierta…',
    none: 'No se encontró ninguna caja fuerte poscuántica con dinero para esta billetera.',
    found_one: 'Se encontró {{count}} depósito, {{amount}} BSV. Ninguna llave lo ha confirmado todavía.',
    found_many: 'Se encontraron {{count}} de depósitos, {{amount}} BSV. Ninguna llave los ha confirmado todavía.',
    found_other: 'Se encontraron {{count}} depósitos, {{amount}} BSV. Ninguna llave los ha confirmado todavía.',
    unclear_one: 'No se pudo comprobar {{count}} lugar. Busca otra vez para estar seguro.',
    unclear_many: 'No se pudieron comprobar {{count}} de lugares. Busca otra vez para estar seguro.',
    unclear_other: 'No se pudieron comprobar {{count}} lugares. Busca otra vez para estar seguro.',
    withKey: 'Restaurar con una llave',
    working: 'Comprobando la blockchain otra vez. Después acerca tu llave al teléfono…',
    done_one: '{{count}} depósito restaurado',
    done_many: '{{count}} de depósitos restaurados',
    done_other: '{{count}} depósitos restaurados',
    excluded_one: '{{count}} depósito no pertenece a la caja fuerte de esta llave. Se dejó fuera.',
    excluded_many: '{{count}} de depósitos no pertenecen a la caja fuerte de esta llave. Se dejaron fuera.',
    excluded_other: '{{count}} depósitos no pertenecen a la caja fuerte de esta llave. Se dejaron fuera.'
  }
} as const
