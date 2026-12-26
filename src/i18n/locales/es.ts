// es: the app's own words. Same keys as src/i18n/en.ts, with this
// language's own plural forms. __tests__/i18nCatalog.test.ts checks it.
import { vaultPqc } from './vaultPqc/es'

export const es = {
  common: {
    continue: 'Continuar',
    notNow: 'Ahora no',
    cancel: 'Cancelar',
    done: 'Hecho',
    close: 'Cerrar',
    save: 'Guardar',
    back: 'Atrás',
    next: 'Siguiente',
    ok: 'Aceptar',
    tryAgain: 'Reintentar',
    copy: 'Copiar',
    copied: 'Copiado',
    share: 'Compartir',
    edit: 'Editar',
    remove: 'Quitar',
    delete: 'Eliminar',
    retry: 'Reintentar',
    learnMore: 'Saber más',
    settings: 'Configuración',
    openSettings: 'Abrir Configuración',
    yes: 'Sí',
    no: 'No'
  },
  failure: {
    funds: {
      title: 'No tienes suficientes {{asset}}',
      shortfall: 'Te faltan {{amount}} {{asset}}, con la comisión de red incluida. No salió nada de tu billetera.',
      balance: 'Tu saldo de {{asset}} no cubre este pago y su comisión. No salió nada de tu billetera.'
    },
    networkPermission: {
      title: 'La red local está desactivada',
      body: 'BSV Wallet la necesita para conectar con su teléfono. No salió nada de tu billetera.'
    },
    wrongNetwork: {
      title: 'Red distinta'
    },
    declined: {
      title: 'No lo aceptaron'
    },
    unsaved: {
      title: 'Aún sin guardar',
      body: 'El pago llegó a este teléfono, pero no está en la billetera. Guárdalo antes de entregar nada.'
    },
    unverified: {
      title: 'No pudieron verificarlo',
      body: 'Su teléfono necesita internet para comprobarlo. Cuando tengan conexión, escanea su código de nuevo. No salió nada de tu billetera.'
    },
    tooLarge: {
      title: 'Demasiado grande para un código'
    },
    unknown: {
      title: 'El pago falló',
      body: 'No se completó. Revisa Actividad antes de intentarlo de nuevo.'
    }
  },
  resend: {
    noRecord: 'Este pago no se puede enviar de nuevo: esta billetera no tiene registro de cómo se hizo.',
    noRecipient: 'Este pago no se puede enviar de nuevo: no indica para quién era.',
    noTransaction: 'No se encontró la transacción para enviarla de nuevo. Inténtalo cuando tengas conexión.',
    noMessageBox: 'Para reenviarlo hay que terminar la configuración en Configuración › Avanzado.',
    notReady: 'Tu billetera aún no está lista. Inténtalo de nuevo en un momento.'
  },
  stuck: {
    what: {
      undelivered: 'Nunca se entregó',
      refused: 'La red no lo aceptó',
      inFlight: 'Aún de camino a la red',
      held: 'En espera hasta que lo revises'
    },
    fix: {
      resend: 'Enviarlo de nuevo',
      check: 'Revisarlo'
    },
    title: {
      one: 'Un pago te necesita',
      many_one: '{{count}} pago te necesita',
      many_other: '{{count}} pagos te necesitan',
      many_many: '{{count}} pagos te necesitan'
    },
    body: {
      mixed: 'No se completaron. Ábrelos para ver qué necesita cada uno.',
      undeliveredOne: 'Nunca le llegó. No se ha gastado nada.',
      undeliveredMany: 'Nunca llegaron a nadie. No se ha gastado nada.',
      refusedOne: 'La red no lo aceptó.',
      refusedMany: 'La red no los aceptó.',
      inFlightOne: 'Aún no ha llegado a la red.',
      inFlightMany: 'Aún no han llegado a la red.',
      heldOne: 'Espera a que lo revises.',
      heldMany: 'Esperan a que los revises.'
    },
    sheet: {
      title: 'Te necesita',
      lead: 'Cada uno se abre donde puedes resolverlo.'
    }
  },
  settings: {
    searchAtBottom: {
      label: 'Búsqueda abajo',
      description: 'Acerca la barra de inicio al pulgar'
    },
    panes: {
      profile: 'Tu perfil',
      handles: 'Alias',
      signIns: 'Inicios de sesión',
      connectedSites: 'Sitios conectados',
      appIcon: 'Icono de la app'
    },
    quick: {
      heading: 'Ajustes rápidos',
      backUp: {
        title: 'Hacer copia de esta billetera',
        body: 'Doce palabras que pueden recuperarlo todo.'
      },
      backedUp: {
        title: 'Tu copia',
        body: 'Revisa las palabras o haz una copia nueva.'
      },
      currency: {
        title: 'Moneda de visualización',
        body: 'La moneda en la que se cuenta tu saldo.'
      },
      theme: {
        title: 'Modo oscuro',
        body: 'Sigue al teléfono, o elige claro u oscuro.'
      },
      export: {
        title: 'Exportar para contabilidad',
        body: 'Tus pagos en CSV o PDF.'
      }
    }
  },
  receive: {
    nearbyHint: 'Escanean este código y pagan de teléfono a teléfono, por Wi-Fi o Bluetooth. Sin internet.',
    legacy: {
      label: 'Dirección clásica',
      helpLabel: 'Sobre las direcciones clásicas',
      lead: 'Una dirección BSV sencilla, la que todas las billeteras entienden desde el principio.',
      offLabel: 'No disponible ahora. {{why}}',
      offToken: 'Una dirección admite solo BSV, no {{ticker}}.',
      offNetwork: 'Esta red no tiene canal de direcciones, así que no se podría traspasar nada desde una.',
      reasonsLabel: 'POR QUÉ NO ES LA PRIMERA OPCIÓN',
      reasons: {
        chain:
          'Una dirección es un script en la cadena. Todo lo que se le paga puede leerse junto, mientras que un enlace termina en un sitio nuevo cada vez.',
        amount: 'No puede llevar un importe, así que tienes que indicarlo tú.',
        sweep: 'Lo que llega a ella entra por traspaso y no directo a tu saldo, así que aparece un poco más tarde.'
      },
      kept: 'Sigue aquí porque una billetera antigua o un exchange puede que no entienda otra cosa. Cuando te paguen desde uno, es el camino.'
    }
  },
  radio: {
    helpLabel: 'Por qué no está disponible',
    title: '{{radio}} no se está usando',
    wifi: 'Wi-Fi',
    bluetooth: 'Bluetooth',
    lead: 'Es el salto directo entre los dos teléfonos, no tu conexión a internet. Un pago cercano nunca necesita una.',
    outcome:
      'No se pierde nada. El código en pantalla lleva todo el pago por sí solo. El pagador lo escanea con la cámara y tarda unos segundos más.',
    reasonsLabel: 'SUELE SER UNA DE ESTAS',
    wifiReasons: {
      off: 'El Wi-Fi está apagado, o el teléfono está en modo avión.',
      denied: 'Este teléfono no tiene permiso para llegar a los dispositivos cercanos.',
      range: 'Los dos teléfonos no se ven por Wi-Fi donde estás.'
    },
    bluetoothReasons: {
      off: 'El Bluetooth está apagado.',
      denied: 'Este teléfono no tiene permiso para usarlo.',
      busy: 'El Bluetooth del teléfono está ocupado o no disponible ahora.'
    }
  },
  firstWallet: {
    creating: 'Creando billetera',
    offlineTitle: 'Conéctate a internet',
    why: 'Tu billetera necesita conectarse una vez para comprobar que los pagos son reales.',
    blocked: 'Podrás crear tu billetera en cuanto tengas conexión.',
    homeBlocked: 'Conéctate a internet para terminar la configuración. Pagar y Cobrar funcionarán en cuanto lo hagas.'
  },
  addContact: {
    scan: 'Escanea su código',
    show: 'Mostrar mi código',
    scanHint: 'Apunta a su código de contacto',
    mine: {
      title: 'Tu código de contacto',
      lead: 'Lo escanean para añadirte. También te paga, así que el mismo código sirve en un mostrador.',
      noHandle: 'Aún no has reclamado un alias, así que te pondrán nombre ellos.',
      copy: 'Copiar enlace',
      copied: 'Tu enlace de contacto está en el portapapeles'
    },
    wrongTill: 'Eso es una solicitud de pago, no una persona.',
    wrongNearby: 'Ese es un código de pago cercano, no una persona.',
    wrongSignIn: 'Ese es un código de inicio de sesión web, no una persona.',
    wrongAddress: 'Esa es una dirección de Bitcoin. Una dirección es un lugar al que enviar monedas, no alguien.',
    wrongUnknown: 'Esta billetera no puede leer ese código.',
    already: '{{name}} ya está en tus contactos',
    open: 'Abrir',
    searching: 'Buscando…'
  },
  contact: {
    gone: 'Este contacto ya no está en tus contactos.',
    noPayments: 'Aún no hay pagos entre vosotros.'
  },
  screens: {
    settings: {
      title: 'Configuración',
      info: 'Tu *alias* y tus *copias de seguridad* están arriba; después, cómo se ve, suena y te avisa la app. Más abajo: una exportación en CSV o PDF para tu contador, ayuda y, al final, *Avanzado*: en qué red estás y las herramientas para desarrolladores.',
      yourWallet: 'Tu billetera',
      testnetNoPrice: 'Las monedas de testnet no tienen precio, así que los totales se quedan en BSV',
      saveFailed: 'No se guardó. Inténtalo de nuevo.',
      sections: {
        account: 'Cuenta',
        backups: 'Copias de seguridad',
        appearance: 'Apariencia',
        notifications: 'Notificaciones y sonidos',
        data: 'Datos',
        support: 'Soporte',
        advanced: 'Avanzado'
      },
      rows: {
        handlesValue: '{{count}} en uso',
        connectedSitesValue: 'Sitios que usan tu billetera',
        backups: 'Copias de seguridad',
        backupsSummary: '{{sync}} · {{backup}}',
        syncOff: 'Sync desactivado',
        syncOn: 'Sync activado',
        syncNoSeed: 'Sync no disponible',
        backedUp: 'Con copia',
        notBackedUp: 'Sin copia',
        sweep: 'Traspasar dinero de una billetera antigua',
        darkMode: 'Modo oscuro',
        displayCurrency: 'Moneda de visualización',
        testnetValue: 'BSV (testnet)',
        denomination: 'Denominación',
        hideBalances: 'Ocultar saldos',
        hideBalancesHint: 'Mostrar •••• en lugar de importes',
        vaultButton: 'Botón de la caja fuerte',
        vaultButtonHint: 'Mostrar la caja fuerte en tus acciones rápidas',
        paymentAlerts: 'Avisos de pago',
        paymentAlertsHint: 'Cuando entra o sale dinero',
        sounds: 'Sonidos',
        soundsHint: 'Reproducir un sonido cuando entra o sale dinero',
        phoneNotifications: 'Notificaciones del teléfono',
        notifyOn: 'Activadas',
        notifyOff: 'Desactivadas',
        notifyNotSet: 'Sin definir',
        livePayments: 'Pagos en directo',
        livePaymentsHint: 'Cobra directamente mientras Recibir está abierto',
        export: 'Exportar para contabilidad',
        exportValue: 'CSV o PDF',
        help: 'Ayuda y soporte',
        why: 'Por qué BSV Wallet',
        tour: 'Haz el recorrido'
      },
      theme: {
        system: 'Automático',
        light: 'Claro',
        dark: 'Oscuro'
      },
      toast: {
        balancesHidden: 'Saldos ocultos',
        balancesHiddenBody: 'Los importes se muestran como •••• hasta que vuelvas a mirar.',
        balancesVisible: 'Saldos visibles',
        balancesVisibleBody: 'Los importes se muestran en toda la app.',
        alertsOn: 'Avisos de pago activados',
        alertsOnBody: 'Sabrás en el momento en que llegue dinero.',
        alertsOff: 'Avisos de pago desactivados',
        alertsOffBody: 'No se te avisará cuando lleguen pagos.',
        liveOn: 'Pagos en directo activados',
        liveOnBody: 'Pueden pagarte directamente mientras Recibir está abierto.',
        liveOff: 'Pagos en directo desactivados',
        liveOffBody: 'Los pagos te siguen llegando. Llegan cuando abras la app de nuevo.',
        amountsIn: 'Importes ahora en {{unit}}'
      },
      denomination: {
        description:
          'Si los importes de bitcoin se escriben en BSV o en satoshis. Un BSV son 100 millones de ellos, así que solo cambian las cifras, nunca el dinero.'
      },
      signIns: {
        count_one: '{{count}} sitio web',
        count_other: '{{count}} sitios web',
        count_many: '{{count}} sitios web',
        none: 'Ninguno'
      }
    },
    welcome: {
      skip: 'Omitir',
      screenDot: 'Pantalla {{n}}',
      settingUp: 'Configurando tu billetera',
      gotIt: 'Entendido',
      signInPrompt: '¿Ya usaste BSV Wallet? <b>Iniciar sesión</b>',
      why: {
        easy: {
          title: 'Sin saber de cripto',
          body: 'Funciona como cualquier app de pagos. Toca, paga, listo.'
        },
        fees: {
          title: 'Más por tu dinero',
          body: 'Bitcoin SV cuesta menos de un centavo, envíes lo que envíes. Las tarjetas cobran cerca de un 3 % + 30 ¢.'
        },
        data: {
          title: 'No queremos tus datos',
          body: 'Sin correo, número de teléfono ni ID. Nada que filtrar ni vender, y solo tú puedes abrir tu billetera.'
        }
      },
      fees: {
        heading: 'COMISIONES EN UNA CAJA DE HUEVOS DE 6 US$',
        card: 'Tarjeta',
        bsv: 'Bitcoin SV',
        cardFee: '47 ¢',
        bsvFee: 'menos de 1 ¢'
      },
      error: {
        refused: 'Este teléfono no quiso guardar la clave de la billetera. Inténtalo de nuevo.',
        failed: 'No se pudo crear la billetera. Inténtalo de nuevo.',
        notPurchased: 'No se pudo crear tu billetera, así que tu suscripción no se confirmó. Inténtalo de nuevo.'
      },
      claim: {
        pending: 'Tu billetera está lista. @{{handle}} aún no está confirmado ({{reason}}); se volverá a intentar.',
        refused: 'Tu billetera está lista, pero no se pudo reclamar @{{handle}}: {{reason}}.'
      }
    },
    home: {
      pay: 'Pagar',
      getPaid: 'Cobrar',
      vault: 'Caja fuerte',
      backUp: 'Hacer copia de esta billetera',
      tour: 'Haz el recorrido',
      recentActivity: 'Actividad reciente',
      contacts: 'Contactos',
      seeAll: 'Ver toda la actividad',
      openFailed: {
        title: 'No se pudo abrir tu billetera',
        body: 'Sigue en este teléfono. Desbloquéala para continuar.',
        historyPending: 'Tu historial aún no volvió desde Sync.',
        withoutHistory: 'Continuar sin historial'
      }
    },
    profile: {
      info: 'Así te ven tus amigos. Tu *foto* y tu *@alias*. Que quede bonito.',
      editPicture: 'Editar imagen',
      copied: '{{handle}} copiado',
      copyHandle: 'Copiar {{handle}}',
      pending: 'Aún se está confirmando. Se vuelve a intentar al abrir la app.',
      changeHandle: 'Cambiar alias',
      getHandle: 'Consigue un alias',
      handleValue: 'Gratis, o el tuyo',
      payCode: 'Tu código de pago',
      payCodeValue: 'Cobrar',
      security: 'Seguridad',
      backupPhrase: 'Frase de respaldo',
      backedUp: 'Con copia',
      notBackedUp: 'Sin copia',
      vault: 'Caja fuerte',
      yourData: 'Tus datos',
      export: 'Exportar transacciones',
      exportValue: 'CSV o PDF',
      forgetThis: 'Olvidar esta billetera',
      forget: 'Olvidar billetera',
      photoTitle: 'Foto de perfil',
      imageUpdated: 'Imagen actualizada',
      avatarUpdated: 'Avatar actualizado',
      walletN: 'Billetera {{n}}'
    },
    signIn: {
      title: 'Iniciar sesión',
      scanTitle: 'Escanea para iniciar sesión',
      scanInfo:
        '¿Inicias sesión en un sitio web? Escanea el código QR que muestra y tu billetera demuestra que eres tú. *Sin contraseña* y *sin acceso a tu dinero*.',
      scanHeading: 'Escanea el código de inicio de sesión de un sitio web',
      scanBody:
        'Los sitios web compatibles con billeteras BSV muestran un código para iniciar sesión. No hace falta contraseña.',
      whatIs: '¿Qué es Iniciar sesión con Web3?',
      openCamera: 'Abrir cámara',
      cameraHint: 'Apunta al código de inicio de sesión del sitio web',
      signedIn: 'Sesión iniciada en {{domain}}',
      youAre: 'Has entrado como <b>{{name}}</b>.\nYa puedes volver al sitio web.',
      you: 'tú',
      scanAnother: 'Escanear otro código',
      notSignedIn: 'Sesión no iniciada',
      scanAgain: 'Escanear de nuevo',
      wantsIn: '{{domain}} quiere que inicies sesión',
      signingInAs: 'INICIANDO SESIÓN COMO',
      thisWallet: 'Esta billetera',
      willGet: '{{domain}} RECIBIRÁ',
      getsIdentity: 'Tu identidad pública, y solo lo que decidas compartir',
      getsProof: 'Prueba de que eres tú, firmada por tu billetera',
      getsSpend:
        'Puede gastar hasta {{amount}} BSV por vez ({{daily}} al día) sin preguntar; más siempre te lo pregunta',
      getsNothing: 'Ningún pago sin preguntarte antes',
      signing: 'Firmando…',
      noAnswer: 'El sitio web no respondió. Prueba con un código nuevo.',
      didntWork: 'No funcionó el inicio de sesión.',
      aboutTitle: 'Iniciar sesión con Web3',
      aboutLead: 'Como “Iniciar sesión con Google”, pero la clave es tuya.',
      about: {
        noPassword: {
          h: 'Sin contraseña, solo tu billetera',
          p: 'En lugar de crear otra cuenta más con contraseña, demuestras quién eres con tu billetera. Es la misma idea que “Iniciar sesión con Google”, pero sin una gran empresa en medio. La clave es tuya.'
        },
        how: {
          h: 'Cómo funciona',
          p: 'El sitio web muestra un código QR con un acertijo de un solo uso. Tu billetera lo resuelve firmándolo con tu clave de identidad, un secreto que nunca sale de tu teléfono. El sitio comprueba la firma con tu clave pública. Si coincide, sabe que eres tú.'
        },
        brc: {
          h: '¿Y qué es BRC-100?',
          p: 'Es el reglamento abierto que permite que cualquier app BSV hable con cualquier billetera BSV de la misma forma: preguntar quién eres, pedir una firma y recibir solo lo que tú aceptes. Piensa en ello como el USB-C, pero para billeteras y apps.'
        },
        gets: {
          h: 'Qué recibe el sitio y qué no',
          p: 'Recibe tu identidad pública y lo que decidas compartir. Nunca recibe tu frase de recuperación y solo puede gastar lo que permitas: la pantalla de inicio de sesión indica cuánto, si es que algo, puede sin preguntarte.'
        },
        safer: {
          h: 'Por qué es más seguro',
          p: 'No hay contraseña que filtrar, adivinar o reutilizar. Los sitios falsos no tienen nada que robar y ves exactamente quién pide algo cada vez. Además, una identidad funciona en todas las apps compatibles.'
        }
      }
    },
    signIns: {
      signedOut: 'Sesión cerrada en {{site}}',
      signedOutBody: 'Ya no pueden ver tu billetera.',
      signedOutAll_one: 'Sesión cerrada en {{count}} sitio web',
      signedOutAll_other: 'Sesión cerrada en {{count}} sitios web',
      signedOutAll_many: 'Sesión cerrada en {{count}} sitios web',
      signedOutAllBody_one: 'Ya no puede ver tu billetera.',
      signedOutAllBody_other: 'Ya no pueden ver tu billetera.',
      signedOutAllBody_many: 'Ya no pueden ver tu billetera.',
      emptyTitle: 'Aún no hay inicios de sesión',
      emptyBody:
        'Los sitios web en los que inicias sesión con tu billetera aparecen aquí, para que puedas cerrar sesión.',
      connectedNow: 'Conectado ahora',
      signedInWhen: 'Sesión iniciada {{when}}',
      signOutOf: 'Cerrar sesión en {{site}}',
      signOut: 'Cerrar sesión',
      signOutAll: 'Cerrar sesión en todos los sitios web',
      signInToSite: 'Iniciar sesión en un sitio web'
    },
    connectedSites: {
      emptyTitle: 'Sin sitios conectados',
      emptyBody:
        'Aquí aparecen los sitios a los que dejas usar o gastar de tu billetera. Puedes quitarles el acceso cuando quieras.',
      error: 'No se pudieron cargar los sitios conectados.',
      notVerified: 'Sin verificar',
      monthly: 'Hasta {{amount}} BSV al mes, hasta que lo quites',
      spent: '{{amount}} BSV gastados este mes',
      noSpending: 'Puede usar tu billetera. Sin límite de gasto.',
      count_one: '{{count}} permiso',
      count_other: '{{count}} permisos',
      count_many: '{{count}} permisos',
      removeLabel: 'Quitar {{site}}',
      confirmTitle: '¿Quitar {{site}}?',
      confirmBody: 'Pierde todo acceso a tu billetera, incluido su gasto mensual. Puede volver a pedirlo.',
      removed: '{{site}} quitado',
      partial: 'Aún queda parte del acceso de {{site}}. Inténtalo de nuevo.',
      failed: 'No se pudo quitar {{site}}. Inténtalo de nuevo.'
    },
    handles: {
      infoPaid: 'Cada billetera tiene un *alias* gratuito: con él te pagan. Toca uno para copiarlo.',
      info: 'Cada billetera tiene un *alias*: con él te pagan. Toca uno para copiarlo.',
      inUse: 'EN USO',
      copied: '{{handle}} copiado',
      thisWallet: 'esta billetera',
      copyThisWallet: '{{handle}}, esta billetera. Copiar',
      copyHandle: '{{handle}}. Copiar',
      noHandleLabel: 'Billetera {{n}}, aún sin alias',
      noHandle: 'Aún sin alias',
      free: 'Gratis',
      paid: 'Pagado',
      owned: 'TUYO',
      oneEach: 'Un alias por billetera',
      ownedBody:
        'Cada alias comprado tiene su propia suscripción. Pasar un alias comprado a otra billetera aún no está disponible.'
    },
    appIcon: {
      refused: 'Este teléfono no permitió cambiar el icono',
      unsupported: 'Esta compilación de la app no puede cambiar su icono de la pantalla de inicio.',
      devKeeps:
        'Tu pantalla de inicio conserva el icono que tiene: una compilación de desarrollo lo necesita para iniciar la app.',
      shown: 'Tu pantalla de inicio también lo muestra.'
    }
  },
  print: {
    recoveryPhrase: 'Frase de recuperación',
    sliceTitle: 'Fragmento de clave {{n}} de {{total}}',
    printId: 'ID de impresión {{id}}',
    defaultWalletName: 'Billetera {{n}}',
    designs: {
      minimal: {
        name: 'Minimalista',
        blurb: 'Blanco y limpio, ahorra tinta'
      },
      satoshi: {
        name: 'Satoshi',
        blurb: 'La moneda de oro original sobre un sol radiante'
      },
      classic: {
        name: 'Clásico',
        blurb: 'La billetera de papel en tres partes, en amarillo cálido'
      },
      banknote: {
        name: 'Billete',
        blurb: 'Bandas entretejidas y una roseta, como un billete'
      },
      dragon: {
        name: 'Dragón',
        blurb: 'Un gran dragón grabado de fondo'
      },
      certificate: {
        name: 'Certificado',
        blurb: 'Un certificado enmarcado con un medallón'
      },
      plain: {
        name: 'Página completa',
        blurb: 'Una página entera cada uno, con más que leer'
      }
    },
    note: {
      walletId: 'ID DE BILLETERA',
      payInCheck: 'Pagar y comprobar',
      sliceSafe: 'Se puede mostrar sin riesgo. Escanearlo paga a esta\nbilletera; no puede gastar de ella.',
      seedSafe: 'Se puede mostrar sin riesgo. No puede gastar.',
      derivation: 'DERIVACIÓN · BIP39, SIN FRASE DE CONTRASEÑA',
      wallet: 'Billetera',
      keys: 'Claves',
      privileged: 'Privilegiada',
      moreWallets: "+{{rest}} más: m/0'/n' y m/1'/n', n = 0–{{last}}",
      phraseEyebrow: 'FRASE DE RECUPERACIÓN · {{n}} PALABRAS',
      scanOrType: 'Escanea\npara restaurar,\no escribe\nlas {{n}} palabras.',
      keepFolded: 'Mantener\ndoblado.',
      neverPhotograph: 'Nunca\nfotografiar.',
      sliceEyebrow: 'FRAGMENTO DE CLAVE {{n}} DE {{total}}',
      scanThisAndOne: 'Escanea este y otro fragmento para restaurar.',
      sliceWord: 'Fragmento de clave',
      ofTotal: 'de {{total}}',
      sliceSub: 'Dos cualesquiera de tres recuperan tu billetera',
      seedSub: 'Todas las billeteras de tu teléfono, dobladas dentro',
      label: 'ETIQUETA',
      toRestore: 'Para restaurar',
      restoreSlice: 'Abre BSV Wallet, toca Iniciar sesión y\nEscanear fragmentos de clave, y escanea dos cualesquiera.',
      restoreSeed: 'Abre BSV Wallet, toca Iniciar sesión y\nescribe o escanea tus {{n}} palabras.',
      private: 'PRIVADO',
      footSlice: 'Fragmento {{n}} de {{total}}',
      footSeed: 'Copia de la frase semilla'
    },
    page: {
      foldCover: 'Portada',
      foldPublic: 'Público',
      foldPrivate: 'Privado',
      foldPrivateSmall: 'privado',
      foldInside: 'dentro',
      foldLabelIt: 'Etiquétalo',
      foldAndKeep: 'y guárdalo',
      foldItSafe: 'bien',
      cutHeading: 'Recórtalo, dóblalo, etiquétalo',
      cut1: 'Corta por las líneas continuas, hasta los bordes del papel.',
      cut2: 'Dobla el tercio <b>derecho</b> hacia dentro, sobre el centro, por las marcas discontinuas: la parte privada queda dentro.',
      cut3: 'Dobla el tercio <b>izquierdo</b> hacia atrás, detrás del centro, para que la portada quede por fuera.',
      cut4Slice: 'Escribe una etiqueta en la portada con palabras sencillas y guárdala lejos de tus otros fragmentos.',
      cut4Seed: 'Escribe una etiqueta en la portada con palabras sencillas y guárdala donde solo tú llegues.',
      keepSlice:
        'Esta página contiene tu fragmento de clave {{n}} de {{total}}. Quien tenga dos fragmentos puede quedarse con tu dinero: guárdalo como si fuera efectivo y nunca lo fotografíes ni lo subas. Tira los recortes.',
      keepSeed:
        'Esta página contiene tu frase de recuperación. Quien la tenga puede quedarse con tu dinero: guárdala como si fuera efectivo y nunca la fotografíes ni la subas. Tira los recortes.',
      printed: 'Impreso el {{date}}',
      kindSlice: 'Copia de fragmentos de clave · bsvwallet.app',
      kindSeed: 'Copia de la frase de recuperación · bsvwallet.app',
      ledeSlice: 'Cualesquiera {{needed}} de tus {{total}} fragmentos recuperan tu billetera. Uno solo no puede.',
      ledePrintId: '<b>ID de impresión {{id}}</b>. Solo los fragmentos con el mismo ID de impresión funcionan juntos.',
      scanToRestore: 'Escanea para restaurar',
      scanThisCode: 'Escanea este código, y otro fragmento, en BSV Wallet.',
      sliceCode: 'Código del fragmento',
      walletIdTitle: 'ID de billetera',
      walletNoteSlice:
        'Igual en cada impresión de esta billetera. No puede gastar: escanearlo paga a esta billetera. Para emparejar fragmentos, usa el ID de impresión.',
      walletNoteSeed: 'Se puede mostrar sin riesgo: escanearlo paga a esta billetera. No puede gastar.',
      bringSlice: 'Recupera tu billetera',
      bringSeed: 'Recupera tus billeteras',
      getApp: 'Instala BSV Wallet en cualquier teléfono y ábrela.',
      stepSignInSlice: 'Toca <b>Iniciar sesión</b> y luego <b>Escanear fragmentos de clave</b>.',
      stepScanSlices: 'Escanea cualesquiera {{needed}} de tus {{total}} fragmentos.',
      comesBackLegacy:
        'Tu saldo diario vuelve. Estos son fragmentos antiguos. Con dos de ellos, una de las YubiKeys de tu caja fuerte y su PIN, también se puede abrir tu caja fuerte, así que guárdalos bien.',
      comesBack: 'Tu billetera vuelve, con su saldo y su historial.',
      stepSignInSeed: 'Toca <b>Iniciar sesión</b> y luego escribe las {{n}} palabras o escanea el código.',
      walletsComeBack: 'Tus billeteras vuelven, con sus saldos y su historial.',
      keepSafe: 'Guárdalo bien',
      keepSlice1: 'Guarda cada fragmento en un lugar distinto.',
      keepSlice2: 'Dos fragmentos juntos pueden gastar tu dinero: guarda esta página tan a salvo como el efectivo.',
      keepSlice3: 'Nunca la fotografíes, escanees ni subas.',
      keepSlice4: 'Entrega uno a alguien de confianza y explícale para qué sirve.',
      keepSlice5: 'Una vez al año, comprueba que aún puedes encontrar dos.',
      ledeSeed:
        'Estas {{n}} palabras son todas las billeteras de tu teléfono. Quien las tenga puede llevarse tu dinero.',
      codeTitle: 'Las mismas palabras, como código',
      codeNote: 'Escanéalo en BSV Wallet en lugar de escribir las palabras. Es tan privado como las propias palabras.',
      derivationTitle: 'Derivación · semilla BIP39, sin frase de contraseña · rutas reforzadas BIP32',
      colWallet: 'Billetera',
      colKeys: 'Claves',
      colPrivileged: 'Clave privilegiada',
      keepSeed1: 'Guarda esta página donde solo tú llegues, como una caja fuerte.',
      keepSeed2: 'Nunca la fotografíes, escanees ni subas, ni escribas las palabras en un sitio web.',
      keepSeed3: 'Nadie de BSV Wallet te las pedirá jamás.',
      keepSeed4: 'Una vez al año, comprueba que aún puedes encontrarla.',
      footSeed: 'Frase de recuperación · {{n}} palabras',
      labelName: 'Etiqueta',
      labelHint:
        'Dónde está o quién lo tiene, con palabras sencillas: “Cajón del escritorio”, “Sam”. Nada que diga cripto o billetera.',
      numberWords: {
        zero: 'cero',
        one: 'una',
        two: 'dos',
        three: 'tres'
      }
    },
    labels: {
      neverPhotograph: 'Nunca fotografiar',
      wordsRange: 'Palabras {{from}}–{{to}}',
      theWords: 'Las {{n}} palabras',
      phraseQrTitle: 'La frase como código QR',
      phraseQrSub: 'Escanea para restaurar las {{n}} palabras',
      acceptedTitle: 'BitcoinSV se acepta aquí',
      walletsTitle: 'Billeteras de esta frase',
      goesWith: 'Frase de recuperación · {{part}}',
      sliceBig: 'Fragmento\n{{n}} de {{total}}',
      sliceSub: 'Dos cualesquiera recuperan tu billetera',
      wordsHead: 'PALABRAS {{from}}–{{to}} DE {{total}}',
      phraseHead: 'FRASE DE RECUPERACIÓN',
      set: 'JUEGO {{set}}',
      setPart: 'JUEGO {{set}} · {{part}}',
      orPay: 'o paga a <b>{{handle}}</b>',
      walletsNote: 'La frase ({{goesWith}}) restaura todas · Se puede compartir sin riesgo: aquí no hay claves',
      colWallet: 'BILLETERA',
      colKeys: 'CLAVES',
      colPrivileged: 'PRIVILEGIADA',
      moreWallets: "+{{rest}} más: m/0'/n' y m/1'/n'",
      seedNote: 'Semilla BIP39, sin frase de contraseña',
      seedNoteTag: 'Semilla BIP39, sin frase de contraseña · “{{tag}}”',
      size62: 'Rollo de 62 mm'
    },
    sheet: {
      chooseDesign: 'Elige un diseño',
      labelPrinter: 'Imprimir en impresora de etiquetas',
      descLabelsSlice: 'Una etiqueta de 50 × 30 mm para cada fragmento, en blanco y negro.',
      descLabelsSeed: 'Dos etiquetas de 50 × 30 mm para tu frase, en blanco y negro, y las pegatinas que añadas.',
      descDesignsSlice:
        'Cada fragmento se imprime en su propia página, para recortar y doblar. Todos los diseños se ven bien solo con tinta negra.',
      descDesignsSeed:
        'Tu frase se imprime en una página, para recortar y doblar. Todos los diseños se ven bien solo con tinta negra.',
      advanced: 'Opciones avanzadas',
      advancedInfo:
        'Añadir etiquetas: un nombre para cada página, impreso donde lo escribirías a mano. Imprimir en impresora de etiquetas: imágenes en blanco y negro de 50 × 30 mm para impresoras térmicas como Niimbot.',
      addCustomLabel: 'Añadir etiqueta personalizada',
      addLabels: 'Añadir etiquetas',
      customBlurb: 'Tu propio texto, como “hucha”',
      labelsBlurbSlice: 'Impresa en cada fragmento, donde la escribirías a mano',
      labelsBlurbSeed: 'Impresa en la página, donde la escribirías a mano',
      labelsHint: 'Palabras sencillas, como “Cajón del escritorio” o “Sam”: nada que diga cripto o billetera.',
      labelPrinterBlurb: 'Etiquetas de 50 × 30 mm en blanco y negro, para impresoras térmicas como Niimbot',
      acceptedSticker: 'Pegatina “Se acepta aquí”',
      acceptedBlurb: 'Un código QR que cualquiera puede escanear para pagarte. Seguro de compartir.',
      shopName: 'Nombre de la tienda (opcional)',
      walletsSticker: 'Pegatina de billeteras',
      walletsBlurb: 'Todas las billeteras que restaura esta frase, con sus rutas. Se puede compartir sin riesgo.',
      introSlice:
        'Una etiqueta por fragmento, como imagen para imprimir en <site>labelprint.bsvb.net</site> o desde la app de tu impresora de etiquetas.',
      introSeed:
        'Las palabras y luego el código QR, como imágenes para imprimir en <site>labelprint.bsvb.net</site> o desde la app de tu impresora de etiquetas.',
      printSlices: 'Imprimir mis 3 fragmentos',
      printPhrase: 'Imprimir mi frase',
      labelFor: 'Etiqueta',
      labelForSlice: 'Etiqueta del fragmento {{n}}',
      yourLabels: 'Tus etiquetas',
      makeLabels: 'Crear etiquetas',
      labelsFailed: 'No se pudieron crear las etiquetas. Inténtalo de nuevo.',
      printThem: 'Imprímelas en <site>labelprint.bsvb.net</site> o desde la app de tu impresora de etiquetas.',
      printIt: 'Imprímela en <site>labelprint.bsvb.net</site> o desde la app de tu impresora de etiquetas.',
      labelsSecret:
        'Todas las etiquetas muestran el mismo ID de impresión. Solo las etiquetas con el mismo ID de impresión funcionan juntas. Las imágenes se borran de este teléfono al cerrar esto.',
      sizeHeading: 'TAMAÑO',
      moreSizes: 'Más tamaños',
      yourSticker: 'Tu pegatina',
      makeSticker: 'Crear pegatina',
      stickerIntro: 'Imprímela en <site>labelprint.bsvb.net</site>'
    },
    slice: {
      printAgainTitle: '¿Imprimir un conjunto nuevo?',
      printAgainBody:
        'Una nueva impresión crea un conjunto nuevo con un ID de impresión nuevo. Las páginas de la impresión anterior no funcionarán con las nuevas. Destruye las páginas antiguas cuando las nuevas estén a salvo.',
      printAgainGo: 'Imprimir un conjunto nuevo',
      scanHint: 'Usa fragmentos con el mismo ID de impresión.',
      walletHere:
        'Eso es un fragmento de clave, y este teléfono ya tiene una billetera. Un fragmento nunca la reemplaza. Para restaurar con tus fragmentos, haz una copia de esta billetera y luego olvídala en Configuración › Olvidar billetera.',
      mixedSet:
        'Esos fragmentos no forman una billetera juntos. Probablemente son de impresiones distintas. Comprueba que todos muestren el mismo ID de impresión.',
      duplicate: 'Ya escaneaste ese fragmento. Escanea otro.',
      printMismatch:
        'Estos fragmentos son de impresiones distintas y no se combinan. Usa fragmentos con el mismo ID de impresión.',
      differentWallet: 'Ese fragmento es de otra billetera.'
    },
    art: {
      backedUp: 'Con copia',
      email: 'Correo',
      ads: 'Anuncios',
      phoneNumber: 'Número de teléfono',
      tracking: 'Rastreo',
      idScan: 'Escaneo de ID',
      onlyYouHold: 'Solo tú\ntienes la clave',
      yourMoney: 'Tu dinero',
      yourData: 'Tus datos',
      nothingShared: 'Nada compartido',
      tapAndPay: 'Toca y paga',
      underOneCent: 'Comisiones de menos de 1 ¢',
      safeForSavings: 'Seguro para ahorrar',
      paid: 'Pagado',
      savings: 'Ahorros',
      storedSafely: 'Guardado de forma segura',
      onlyYouCanOpen: 'Solo tú puedes abrirlo',
      unlocked: 'Desbloqueado',
      unlocking: 'Desbloqueando…',
      getPaid: 'Cobrar',
      paidByCard: 'Pagado con tarjeta',
      paidWithBsv: 'Pagado con Bitcoin SV',
      connectWallet: 'Conectar billetera',
      tapHere: 'Toca aquí',
      slicesJoined: 'Fragmentos unidos en tu clave',
      slicesScanned: '{{n}} de {{total}} fragmentos de clave escaneados',
      keyWhole: 'Tu clave vuelve a estar completa'
    },
    tour: {
      yourWallets: 'Tus billeteras',
      signIn: 'Iniciar sesión',
      findAnything: 'Encuentra cualquier cosa',
      getHelp: 'Obtener ayuda',
      payAndGetPaid: 'Pagar y cobrar',
      searchFilter: 'Busca y filtra\npagos',
      yourPeople: 'Tus contactos',
      addWallet: 'Añadir billetera',
      homeTour: 'Recorrido por la pantalla de inicio',
      skip: 'Omitir',
      stepOf: 'Paso {{n}} de {{total}}',
      video: 'Vídeo del recorrido',
      loadingVideo: 'Cargando el vídeo',
      expandVideo: 'Ampliar vídeo del recorrido',
      closeVideo: 'Cerrar vídeo del recorrido',
      hideSubtitles: 'Ocultar subtítulos',
      showSubtitles: 'Mostrar subtítulos',
      minimise: 'Minimizar a imagen en imagen',
      reviewsLater: 'Las reseñas se abren cuando BSV Wallet esté en la tienda',
      enjoying: '¿Te gusta BSV Wallet?',
      rate: 'Valora BSV Wallet',
      reviewBody: 'Una reseña ayuda a otras personas a encontrarla y nos dice qué mejorar.',
      fiveStars: 'Cinco estrellas',
      leaveReview: 'Dejar una reseña',
      watchAgain: 'Ver de nuevo'
    }
  },
  backup: {
    explainer: {
      title: '¿Frase o fragmentos?',
      description: 'Dos formas de guardar tu clave. Cualquiera abre tu billetera; guardar ambas es más seguro.',
      good: 'Buena',
      watchOut: 'Ojo',
      pickIf: 'Elígela si ',
      seed: {
        tab: 'Frase',
        what: '12 palabras en un orden fijo. Escríbelas en BSV Wallet en un teléfono nuevo y abren tu billetera; los datos de tu billetera vuelven con ellas.',
        pro1: 'Una sola cosa que proteger, nada que repartir',
        pro2: 'Rápida de escribir en un teléfono nuevo',
        pro3: 'Es el estándar: otras billeteras también la entienden',
        con1: 'Quien encuentre el papel puede llevárselo todo',
        con2: 'Si la pierdes junto con tu teléfono, el dinero se pierde',
        best: 'tienes un lugar seguro para una hoja de papel, como una caja fuerte en casa.'
      },
      slices: {
        tab: 'Fragmentos',
        what: 'Tu clave cortada en tres fragmentos. Dos cualesquiera abren tu billetera; uno solo no sirve de nada.',
        pro1: 'Ningún lugar guarda todo',
        pro2: 'Perder un fragmento no es grave',
        pro3: 'Un ladrón que encuentre un fragmento no consigue nada',
        con1: 'Tres cosas que guardar, en tres lugares',
        con2: 'Para restaurar necesitas dos a mano',
        best: 'prefieres no confiar en un solo lugar, o quieres que alguien de confianza te ayude a recuperarla.'
      }
    },
    briefing: {
      understand: 'Entendido',
      availableSoon: '{{label}} (disponible en un momento)',
      progress: '{{n}} de {{total}}',
      revealPhrase: 'Mostrar tu frase de recuperación',
      revealSlices: 'Mostrar tus fragmentos de clave',
      hold: 'Mantén pulsado para mostrar',
      private: {
        title: '¿Es privada tu pantalla?',
        body: 'Busca un lugar privado, con tu propio teléfono. Sin cámaras, sin pantalla compartida y sin nadie que te ayude.',
        button: 'Mi pantalla es privada',
        promise: 'Mantén tu pantalla privada'
      },
      what: {
        titlePhrase: '¿Qué es una frase de recuperación?',
        titleSlices: '¿Qué son los fragmentos de clave?',
        bodyPhrase:
          '12 palabras que son tu billetera. Quien las tenga puede abrirla y todo lo que hay dentro. Protégelas como si fueran dinero.',
        bodySlices:
          'La clave de tu billetera, dividida en tres. Dos cualesquiera abren tu billetera y todo lo que hay dentro. Protégelos como si fueran dinero.',
        promisePhrase: 'Protege tu frase',
        promiseSlices: 'Protege tus fragmentos'
      },
      take: {
        title: 'Quien la tenga puede quedarse con tu dinero',
        bodyPhrase:
          'Si alguien consigue tu frase de recuperación, puede sacar todo de tu billetera. Nadie puede detenerlo ni deshacerlo.',
        bodySlices:
          'Si alguien consigue tus fragmentos de clave, puede sacar todo de tu billetera. Nadie puede detenerlo ni deshacerlo.'
      },
      share: {
        title: 'Nunca la compartas',
        bodyPhrase:
          'Ni con amigos, ni con familia, ni con quien diga ser de soporte. BSV Wallet nunca te pedirá tu frase de recuperación.',
        bodySlices:
          'Ni con amigos, ni con familia, ni con quien diga ser de soporte. BSV Wallet nunca te pedirá tus fragmentos de clave.',
        promise: 'Nunca la compartas'
      },
      write: {
        title: 'Anótala',
        bodyPhrase: 'En papel. No hagas una captura de pantalla ni la guardes en tu teléfono o computadora.',
        bodySlices:
          'Cada fragmento en su propio papel, guardados en lugares distintos. No hagas capturas ni los guardes de forma digital.',
        promise: 'Anótala, no la guardes en digital'
      },
      lose: {
        title: 'No la pierdas',
        bodyPhrase:
          'Tu frase de recuperación es el camino de vuelta si pierdes este teléfono. Si pierdes ambos, tu dinero se pierde para siempre: nadie puede recuperarlo. Cambiar tu Face ID o huella también borra la clave de la billetera de este teléfono. Entonces solo tu frase de recuperación devuelve la billetera.',
        bodySlices:
          'Tus fragmentos de clave son el camino de vuelta si pierdes este teléfono. Si pierdes ambos, tu dinero se pierde para siempre: nadie puede recuperarlo. Cambiar tu Face ID o huella también borra la clave de la billetera de este teléfono. Entonces solo tus fragmentos de clave devuelven la billetera.',
        promise: 'No la pierdas'
      },
      ready: {
        title: '¿Listo?',
        bodyPhrase: 'Sabes qué es tu frase de recuperación, los riesgos y cómo protegerla.',
        bodySlices: 'Sabes qué son tus fragmentos de clave, los riesgos y cómo protegerlos.',
        button: 'Vamos'
      }
    },
    art: {
      recoveryPhrase: 'Frase de recuperación',
      cameras: 'Cámaras',
      screenSharing: 'Pantalla compartida',
      someoneHelping: 'Alguien que ayuda',
      totalBalance: 'Saldo total',
      sentToSomeone: 'Enviada a otra persona',
      someoneElse: 'Otra persona',
      support: '“Soporte”',
      scamMessage: '¡Hola! Para revisar tu billetera, envíame tus 12 palabras.',
      scam: 'ESTAFA',
      friends: 'Amigos',
      family: 'Familia',
      screenshot: 'Captura de pantalla',
      notesApp: 'App de notas',
      cloud: 'Nube',
      wallet: 'Billetera',
      walletBack: 'Billetera recuperada',
      private: 'Privado',
      writtenDown: 'Anotada',
      neverShared: 'Nunca se comparte'
    },
    phraseParts: {
      say: 'Di “{{word}}”',
      writingLabel: 'Modo de escritura, palabras {{from}} a {{to}}',
      writingWords: 'Palabras {{from}}–{{to}} de 12',
      closeWriting: 'Cerrar modo de escritura',
      wroteAll: 'Listo, anoté las 12',
      nextFour: 'Siguientes 4 palabras',
      largeLabel: 'Frase de recuperación, en grande',
      yourPhrase: 'Tu frase de recuperación',
      prevTip: 'Consejo anterior',
      nextTip: 'Siguiente consejo',
      tipOf: 'Consejo {{n}} de {{total}}'
    },
    encrypt: {
      title: 'Cifrar y sincronizar',
      pm: 'Gestor de contraseñas',
      cloud: 'Almacenamiento en la nube',
      protect: 'Proteger la copia',
      connect: 'Conectar',
      connectTo: 'Conectar {{name}}',
      connecting: 'Conectando…',
      connectingTo: 'Conectando con {{name}}…',
      intro: 'Bloqueamos tu copia con una contraseña y la guardamos en una app que ya usas. No pueden leerla. Solo tú.',
      savedPm: 'Guardado como nota segura, junto a tus contraseñas.',
      savedCloud: 'Guardado como un pequeño archivo cifrado en tu unidad.',
      pickPassword:
        'Elige una contraseña para bloquear tu copia, para que {{name}} no pueda leerla. No la pierdas: no podemos restablecerla.',
      pickPasswordAnon:
        'Elige una contraseña para bloquear tu copia y que no puedan leerla. No la pierdas: no podemos restablecerla.',
      password: 'Contraseña',
      repeatPassword: 'Repetir contraseña',
      hidePassword: 'Ocultar contraseña',
      showPassword: 'Mostrar contraseña',
      passwordHint: 'Al menos 8 caracteres. Cuanto más larga, más segura.',
      strength1: 'Muy corta',
      strength2: 'Aceptable',
      strength3: 'Buena',
      strength4: 'Segura',
      mismatch: 'Las contraseñas no coinciden.',
      unavailable: 'Aún no disponible',
      unavailableBody:
        'Guardar en {{name}} llegará en una próxima actualización. No se guardó nada. Hoy tu frase o tus fragmentos de clave respaldan esta billetera.',
      approve: 'Aprobarás el acceso en {{name}}. Se abre en un momento.',
      pointScope: 'BSV Wallet solo puede añadir y leer su propia copia en {{name}}, nada más.',
      pointPassword: 'La contraseña de tu copia nunca sale de este teléfono.',
      syncNotice: 'BSV Wallet Sync ya guarda por ti una copia cifrada de tus pagos y contactos.',
      otherWay: 'Hacer copia de otra forma',
      info: {
        pm: {
          title: '¿Qué es un gestor de contraseñas?',
          description: 'Una caja fuerte para todas tus contraseñas.',
          h1: 'Una app, todas tus contraseñas',
          p1: 'Recuerda todas las contraseñas por ti y las rellena, así que solo tienes que recordar una: la que la abre.',
          h2: 'Bien cerrado',
          p2: 'Todo lo que hay dentro se bloquea antes de salir de tu teléfono. Ni siquiera la empresa que lo fabrica puede mirar dentro.',
          h3: 'Por qué es bueno para tu copia',
          p3: 'Tu copia queda junto a tus contraseñas, en cada dispositivo que uses. Si tienes un teléfono nuevo, inicia sesión y ahí está.'
        },
        cloud: {
          title: '¿Qué es el almacenamiento en la nube?',
          description: 'Tus archivos, guardados en línea.',
          h1: 'Archivos que te acompañan',
          p1: 'Guarda tus archivos en internet y no solo en tu teléfono, así siguen ahí si lo pierdes o se rompe.',
          h2: 'Probablemente ya lo tienes',
          p2: 'Los iPhone incluyen iCloud Drive y los teléfonos Android, Google Drive. Dropbox funciona en ambos.',
          h3: 'Por qué es bueno para tu copia',
          p3: 'Primero bloqueamos tu copia con tu contraseña, así que el archivo de tu unidad no sirve a nadie más. Solo tú puedes abrirlo.'
        }
      }
    },
    sync: {
      title: 'BSV Wallet Sync',
      justNow: 'justo ahora',
      minAgo: 'hace {{n}} min',
      hourAgo: 'hace {{n}} h',
      dayAgo: 'hace {{n}} d',
      line: {
        unavailable: 'No disponible en esta versión',
        noSeed: 'No disponible: esta billetera no tiene frase de recuperación',
        off: 'Desactivado. Los pagos nuevos no se están guardando.',
        syncing: 'Sincronizando…',
        offline: 'Esperando conexión',
        failed: 'No se pudo sincronizar. Se reintentará pronto.',
        syncedAt: 'Al día, {{ago}}',
        synced: 'Al día',
        waiting: 'Iniciando…'
      },
      on: 'Sync está activado',
      off: 'Sync está desactivado',
      offDetail: 'Los pagos nuevos no se guardan ahora. Tu copia sincronizada permanece hasta que la elimines.',
      turnOffTitle: '¿Desactivar Sync?',
      turnOffBody:
        'Tu frase de recuperación te devuelve el dinero, pero no todo: sin Sync, parte del historial de esta billetera y los datos que necesita para gastar el cambio no se pueden restaurar en un teléfono nuevo.',
      turnOff: 'Desactivar',
      keysUnreadable: 'No se pudieron leer las claves de tu billetera. Desbloquéala e inténtalo de nuevo.',
      deleted: 'Se eliminó tu copia sincronizada.',
      nothingToDelete: 'No había nada que eliminar.',
      deleteFailed: 'No se pudo eliminar tu copia sincronizada. Revisa tu conexión e inténtalo de nuevo.',
      deleteTitle: '¿Eliminar tu copia sincronizada?',
      deleteBody:
        'Esto elimina todo lo que Sync ha guardado de esta billetera y desactiva Sync. Tu dinero sigue en tu billetera.',
      heroTitle: 'Nunca pierdas tu historial',
      heroBody:
        'Sync guarda una copia cifrada de los pagos, notas y contactos de esta billetera. Si cambias de teléfono o reinstalas, restaura con tu frase de recuperación o tus fragmentos y todo vuelve.',
      pointEncrypted:
        'Cifrado de extremo a extremo con la propia clave de tu billetera. Solo tu frase o tus fragmentos lo abren.',
      pointFree: 'Gratis, y activado salvo que lo desactives',
      pointDelete: 'Desactívalo y elimínalo cuando quieras',
      thisWallet: 'Sincronizar esta billetera',
      now: 'Sincronizar ahora',
      planLabel: 'Plan: Gratis.',
      plan: 'Plan',
      free: 'Gratis',
      deleting: 'Eliminando…',
      deleteCopy: 'Eliminar copia sincronizada'
    },
    sweep: {
      failed:
        'Un paso falló a medias. Revisa primero Actividad y luego busca de nuevo: todo lo que siga en la clave antigua se vuelve a encontrar.',
      none: 'No se movió nada. Las monedas siguen en la clave antigua, así que puedes intentarlo de nuevo.',
      partial:
        'Solo se movió una parte. El resto sigue en la clave antigua: busca de nuevo para incorporar lo que queda.',
      busy: 'La red estaba ocupada. Espera un minuto antes de buscar de nuevo.',
      tokens_one:
        '{{count}} salida de un satoshi parece un token y se quedó donde estaba. Conserva la clave antigua para acceder a ella.',
      tokens_other:
        '{{count}} salidas de un satoshi parecen tokens y se quedaron donde estaban. Conserva la clave antigua para acceder a ellas.',
      tokens_many:
        '{{count}} salidas de un satoshi parecen tokens y se quedaron donde estaban. Conserva la clave antigua para acceder a ellas.',
      dust_one: '{{count}} moneda valía menos que la comisión para moverla, y se quedó.',
      dust_other: '{{count}} monedas valían menos que la comisión para moverlas, y se quedaron.',
      dust_many: '{{count}} monedas valían menos que la comisión para moverlas, y se quedaron.',
      other_one: '{{count}} salida no es un pago simple y se quedó. Conserva la clave antigua.',
      other_other: '{{count}} salidas no son un pago simple y se quedaron. Conserva la clave antigua.',
      other_many: '{{count}} salidas no son un pago simple y se quedaron. Conserva la clave antigua.'
    },
    history: {
      failedTitle: 'Historial no restaurado',
      failedBody:
        'Sync no pudo recuperar los pagos y el saldo de tu billetera. Inténtalo de nuevo o abre la billetera sin ellos. Sin ellos, la billetera puede verse vacía aquí, pero tu dinero sigue en la blockchain.',
      skip: 'Continuar sin historial',
      stillFailed: 'Sync sigue sin responder. Inténtalo de nuevo en un minuto.',
      skipped:
        'Tu billetera está abierta, sin su historial. Puede que falten aquí tu saldo y tus pagos anteriores. Tu dinero sigue en la blockchain.',
      restored: 'Tus pagos y contactos volvieron desde Sync.',
      restoredUnchecked:
        'Tu historial volvió desde Sync, aunque no se pudo comprobar su parte más reciente. Se pondrá al día.',
      noBackup: 'No había historial en Sync para esta billetera, así que empieza de cero.',
      noSeed: 'Esta billetera no tiene frase de recuperación, así que no tiene historial en Sync. Empieza de cero.',
      pending: 'Puede que su historial aún esté de camino. Revisa tu saldo y tus pagos en un momento.'
    },
    sheet: {
      titleAck: 'Copia',
      titleSlices: 'Fragmentos de clave',
      titlePhrase: 'Frase de recuperación',
      titleVerify: 'Comprueba tu copia',
      titleYourSlices: 'Tus fragmentos de clave',
      titleCheckSlices: 'Revisa tus fragmentos',
      titleDone: 'Copia de seguridad',
      cantConfirm: 'No se pudo confirmar que eres tú. Inténtalo de nuevo cuando estés listo.',
      notRecorded: 'No se pudo registrar tu copia. Revisa tu conexión e inténtalo de nuevo.',
      printCancelled: 'Se canceló la impresión. No se guardó nada.',
      cantSplit:
        'La frase de 24 palabras de esta billetera no se puede dividir en fragmentos. Haz la copia con la frase.',
      twoThings: 'Haz copia de dos cosas',
      needsBoth: 'Un teléfono nuevo necesita ambas.',
      partKey: '1 · TU CLAVE',
      keyLine: 'Abre tu billetera. Guarda una, o ambas para mayor seguridad. Solo tú puedes.',
      showPhrase: 'Mostrar mi frase',
      showSlices: 'Mostrar mis fragmentos',
      partData: '2 · LOS DATOS DE TU BILLETERA',
      dataLine: 'Tus pagos y contactos, que tu clave por sí sola no puede recuperar.',
      onByDefault: 'Activada por defecto',
      syncOff: 'Desactivada: actívala o guarda tu propia copia abajo',
      exporting: 'Exportando…',
      export: 'Exportar una copia',
      exportNote: 'No está cifrada, así que guárdala en un lugar privado. Ajustes › Avanzado la restaura.',
      confirming: 'Confirmando que eres tú…',
      hexIntro:
        'Esta billetera se restauró a partir de una clave, así que lo que debes anotar es esa clave. Cópiala con cuidado, de cuatro en cuatro caracteres.',
      wordsIntro: 'Anótalas de cuatro en cuatro. Toca las palabras para verlas en grande.',
      showLarge: 'Mostrar todas las palabras en grande',
      hideAgain: 'Ocultar de nuevo',
      copyPhrase: 'Copiar frase de recuperación',
      printPhrase: 'Imprimir frase de recuperación',
      print: 'Imprimir',
      keepingSafe: 'Cómo mantenerla segura',
      writtenIt: 'Ya la anoté',
      writeFour: 'Anótalas, de 4 en 4',
      pickWords: 'Elige las palabras correctas para demostrar que guardaste tu frase de forma segura.',
      wordNum: 'Palabra n.º {{n}}',
      notWord: 'Esa no es la palabra n.º {{n}}. Revisa tu papel.',
      saving: 'Guardando…',
      confirm: 'Confirmar copia',
      slicesIntro:
        'Tu clave, dividida en tres. Dos cualesquiera recuperan esta billetera.\nCada fragmento se imprime como un código QR en su propia página.',
      sliceOf: 'Fragmento {{n}} de 3',
      keepingThemSafe: 'Cómo mantenerlos seguros',
      printSlices: 'Imprimir mis 3 fragmentos',
      checkPages:
        'Revisa las páginas antes de seguir: tres fragmentos, cada uno con su código QR. Escanear dos cualesquiera recupera esta billetera.',
      allPrinted: 'Los 3 fragmentos están impresos. Los guardaré en lugares distintos.',
      printAgain: 'Imprimir de nuevo',
      backedUp: 'Copia de la billetera hecha',
      doneSlices: 'Guarda cada fragmento en un lugar distinto. Dos cualesquiera recuperan la billetera.',
      donePhrase: 'Guarda tu papel en un lugar seguro. Puedes volver a ver las palabras aquí cuando quieras.',
      thisWallet: 'Esta billetera',
      whereToKeep: 'Dónde guardarla',
      keepSafe1: 'Comprueba que nadie vea tu pantalla, ni por encima del hombro ni con una cámara detrás de ti.',
      keepSafe2: 'Nunca las escribas en un sitio web o app, ni las compartas.',
      keepSafe3: 'Nadie de BSV Wallet te las pedirá jamás.',
      keepSafe4: 'No hagas una captura de pantalla. Las fotos pueden compartirse por accidente.',
      keepSafe5:
        'Las palabras copiadas quedan en el portapapeles, donde otras apps pueden leerlas. El papel es más seguro.',
      slicePlace1: 'Guarda este: papel, en casa',
      slicePlace2: 'Guarda este: un gestor de contraseñas',
      slicePlace3: 'Guarda este: alguien de confianza',
      sliceHint1: 'Entrega uno a alguien de confianza y explícale para qué sirve.',
      sliceHint2: 'No guardes un fragmento junto al teléfono, ni en tu cartera o bolso.',
      sliceHint3: 'Solo etiquetas neutras: nada que diga “cripto” o “billetera”.',
      sliceHint4: 'Una vez al año, comprueba que aún puedes encontrar al menos dos.',
      storeHint1: 'Guarda el papel donde solo tú llegues, como un cajón con llave o una caja fuerte.',
      storeHint2: 'No lo guardes junto al teléfono, ni en tu cartera o bolso.',
      storeHint3: 'Haz una segunda copia y guárdala en otro sitio, por si hay un incendio o una inundación.',
      storeHint4: 'No lo etiquetes como “cripto” o “billetera”. Un papel normal llama menos la atención.',
      storeHint5: 'Nunca lo escribas en tu teléfono o computadora, ni siquiera en notas.',
      storeHint6: 'Dile a alguien de confianza dónde está, pero no qué dice.'
    },
    import: {
      title: 'Importar billetera',
      titleDone: 'Billetera importada',
      titleOld: 'Dinero de una billetera antigua',
      ownBackup:
        'Es una copia de BSV Wallet y este teléfono ya tiene una billetera. Importar nunca reemplaza una billetera. Para restaurar esa copia, haz copia de esta billetera y luego olvídala en Ajustes › Olvidar billetera.',
      electrumSeed:
        'Estas palabras están en el formato propio de ElectrumSV, que BSV Wallet no puede leer. En esa billetera, envía las monedas a la dirección de tu BSV Wallet, o exporta una clave privada e impórtala aquí.',
      unrecognised:
        'Eso no es una frase de recuperación ni una clave privada que BSV Wallet reconozca. Revisa las palabras y su orden.',
      looksKey: 'Una clave privada',
      looksPhrase: 'Una frase de {{n}} palabras',
      looksSlice: 'Un fragmento de clave',
      looksSlices: '{{n}} fragmentos de clave',
      kind: {
        w12: 'Frase de 12 palabras',
        w24: 'Frase de 24 palabras',
        key: 'Clave privada',
        slices: 'Fragmentos de clave'
      },
      example: {
        w12: 'Mostrar un ejemplo de frase de 12 palabras',
        w24: 'Mostrar un ejemplo de frase de 24 palabras',
        key: 'Mostrar un ejemplo de clave privada'
      },
      scanYourSlices: 'Escanea tus fragmentos de clave',
      tapToTry: '{{label}} · toca para probar',
      watermarkW12: 'Pega tus 12 palabras…',
      watermarkW24: '…o tus 24 palabras…',
      watermarkKey: '…o una clave privada…',
      watermarkSlices: '…o escanea dos fragmentos de clave',
      watermarkSlicesEg: 'dos cualesquiera de tus tres códigos QR',
      placeholder: '{{what}}\n\nEj.: {{typed}}',
      headHere: 'Incorpora tus monedas',
      head: 'Recupera tu billetera',
      introHere:
        'Pega la frase de recuperación o la clave privada de otra billetera BSV, o escanea el código QR de una clave privada. Sus monedas pasan a la billetera de este teléfono. No se reemplaza nada.',
      intro:
        'Pega tu frase de recuperación o clave privada, o escanea dos de tus tres fragmentos de clave o el código QR de una clave privada. Las palabras o la clave de otra billetera BSV también sirven: sus monedas pasan a esta.',
      whatHave: '¿Qué tienes?',
      kindOfBackup: 'Tipo de copia',
      fieldLabel: 'Frase de recuperación o clave privada',
      hideKey: 'Ocultar la clave',
      showKey: 'Mostrar la clave',
      keepGoingHex: 'Sigue… una clave privada tiene 64 caracteres',
      keepGoingKey: 'Sigue… esto parece una clave privada',
      restoreAnyway: 'Estas son mis palabras de BSV Wallet: restaurar esa billetera de todos modos',
      scanSlices: 'Escanear fragmentos de clave',
      scanQr: 'Escanear un código QR',
      scanKeyHere: 'Escanea el código QR de una clave privada de otra billetera.',
      biometricRefused: 'Tu teléfono no permitió guardar la billetera. Inténtalo de nuevo y confirma que eres tú.',
      importFailed: 'No se pudo importar la billetera. Revisa lo que introdujiste e inténtalo de nuevo.',
      openFailed: 'No se pudo abrir la billetera. Inténtalo de nuevo.',
      needWallet:
        'Crea primero una billetera. Después importa esta clave desde Tus billeteras › Importar billetera, y sus monedas pasarán a ella.',
      noNetwork: 'No se puede incorporar una clave privada en esta red.',
      wrongNetwork:
        'Esa clave es de {{key}}, y esta billetera está en {{wallet}}. Primero cambia la red en Configuración › Avanzado.',
      keyOnlyUnmovable:
        'Esa clave solo tiene monedas que no se pueden mover: tokens o importes menores que la comisión.',
      keyNoCoins: 'Esa clave no tiene monedas que incorporar.',
      keyCheckFailed:
        'No se pudo comprobar esa clave ahora. No se cambió nada. Revisa tu conexión e inténtalo de nuevo.',
      wordsCheckFailed:
        'No se pudieron comprobar esas palabras ahora. No se cambió nada. Revisa tu conexión e inténtalo de nuevo.',
      recheckFailed: 'No se pudo comprobar ahora. Inténtalo de nuevo en un minuto.',
      notSlice: 'Eso no es un fragmento de clave.',
      sliceScanned: 'Fragmento {{n}} de {{total}} escaneado. Escanea otro. {{hint}}',
      scanOne: 'Escanea un fragmento de clave o el código QR de una clave privada. {{hint}}',
      nothingLeft: 'No queda nada por incorporar',
      noCoinsFound: 'No se encontraron monedas',
      wordsOnlyUnmovable:
        'Estas palabras solo guardan tokens o importes menores que la comisión para moverlos. No se cambió nada.',
      wordsNoCoins: 'Ninguna billetera anterior guarda monedas bajo estas palabras. No se cambió nada.',
      nowhere: 'No hay dónde buscar',
      oldFromKey:
        'Esta billetera se creó a partir de una clave privada, no de palabras, así que ninguna billetera anterior guardó monedas bajo ella.',
      oldNoNetwork: 'No se pueden buscar monedas antiguas en esta red.',
      nothingFound: 'No se encontró nada',
      oldOnlyUnmovable:
        'Bajo estas palabras, en una billetera anterior, solo hay tokens o importes menores que la comisión para moverlos.',
      oldNoCoins: 'Ninguna billetera anterior guarda monedas bajo las palabras de esta billetera.',
      didntFinish: 'No terminó',
      lookFailed: 'No se pudo terminar la búsqueda ahora. No se cambió nada. Inténtalo de nuevo en un minuto.',
      looking: 'Buscando tus monedas',
      checkingOld: 'Comprobando billeteras antiguas que tu frase puede abrir.',
      foundSoFar: 'Se han encontrado {{amount}} hasta ahora',
      takesMinute:
        'Esto puede tardar un minuto. Las billeteras antiguas guardan monedas en muchos lugares y se comprueba cada uno. Todavía no se cambia nada.',
      found: 'Se encontraron {{amount}}',
      yourWallet: 'tu billetera',
      previewRestore:
        'Estas palabras son de otra billetera. Pasan a ser tu billetera en este teléfono, y las monedas que contienen se mueven a ella.',
      previewKey: 'Esta clave es de otra billetera. Sus monedas pasan a {{name}} y la clave en sí no se guarda.',
      previewOld: 'Una billetera anterior guardó estas monedas bajo las palabras de esta billetera. Pasan a {{name}}.',
      previewWords:
        'Estas palabras son de otra billetera. Sus monedas pasan a {{name}}. No se reemplaza nada en este teléfono.',
      from: 'Desde {{name}}',
      coinsFound: 'Monedas encontradas',
      feeAbout: 'Comisión de red, aprox.',
      into: 'En',
      yourPhoneWallet: 'Tu billetera en este teléfono',
      youGet: 'Recibes aprox.',
      staysKey_one:
        '{{count}} salida se queda donde está: tokens o importes menores que la comisión. Conserva la clave antigua para acceder a ellas.',
      staysKey_other:
        '{{count}} salidas se quedan donde están: tokens o importes menores que la comisión. Conserva la clave antigua para acceder a ellas.',
      staysKey_many:
        '{{count}} salidas se quedan donde están: tokens o importes menores que la comisión. Conserva la clave antigua para acceder a ellas.',
      staysWords_one:
        '{{count}} salida se queda donde está: tokens o importes menores que la comisión. Conserva las palabras antiguas para acceder a ellas.',
      staysWords_other:
        '{{count}} salidas se quedan donde están: tokens o importes menores que la comisión. Conserva las palabras antiguas para acceder a ellas.',
      staysWords_many:
        '{{count}} salidas se quedan donde están: tokens o importes menores que la comisión. Conserva las palabras antiguas para acceder a ellas.',
      spendsKey:
        'Esto gasta todas las monedas de esta clave. No vuelvas a usar la clave después: un pago enviado a ella más tarde no llega a esta billetera.',
      spendsWords:
        'Esto gasta todas las monedas de estas palabras. No vuelvas a usar estas palabras, ni la billetera de la que vienen, después: un pago enviado allí más tarde no llega a esta billetera.',
      bringIn: 'Incorporarlo',
      oneDevice: 'Usa esta billetera en un solo dispositivo',
      stopPhrase:
        'Deja de usar esta frase de recuperación en cualquier otro dispositivo antes de continuar. Una vez restaurada, úsala solo en este teléfono.',
      stopWallet:
        'Deja de usar esta billetera en cualquier otro dispositivo antes de continuar. Una vez restaurada, úsala solo en este teléfono, tanto si la restauras con palabras como con una clave privada o con fragmentos.',
      multiDevice:
        'Usar la misma billetera en varios dispositivos puede hacer que los pagos y los saldos dejen de funcionar bien. Guarda tu copia de recuperación en un lugar seguro.',
      promisePhrase: 'No seguiré usando esta frase de recuperación en ningún otro dispositivo.',
      promiseWallet: 'No seguiré usando esta billetera en ningún otro dispositivo.',
      restore: 'Restaurar billetera',
      moving: 'Moviendo tus monedas',
      keepOpen: 'Mantén BSV Wallet abierta hasta que termine.',
      movedSoFar: '{{amount}} movidos hasta ahora',
      onItsWay: '{{amount}} está en camino',
      sweptNote: 'A {{name}}. Comisión de red: {{fee}}. Aparece en Actividad y se confirma como cualquier pago.',
      lookAgain: 'Buscar de nuevo',
      restoring: 'Restaurando tu billetera',
      stepSlices: 'Uniendo tus fragmentos de clave',
      stepWords: 'Comprobando tus {{n}} palabras',
      stepKey: 'Comprobando tu clave privada',
      stepFinding: 'Buscando tu billetera',
      stepHistory: 'Restaurando saldo e historial',
      stepReady: 'Billetera lista',
      historyOf: 'Historial {{n}} de {{total}}',
      isBack: '{{name}} ha vuelto',
      yourWalletCap: 'Tu billetera',
      syncBackup: 'Copia de Sync',
      syncBackupState: 'Copia de Sync: {{state}}',
      notBackup: 'No es una copia',
      checking: 'Comprobando',
      nothing: 'Nada',
      state: {
        notBackup: 'no es una copia',
        checking: 'comprobando',
        waiting: 'en espera'
      },
      rowState: '{{name}}, ruta {{path}}: {{value}}',
      foundCoins_one: 'Se encontró {{count}} moneda · {{amount}}',
      foundCoins_other: 'Se encontraron {{count}} monedas · {{amount}}',
      foundCoins_many: 'Se encontraron {{count}} monedas · {{amount}}',
      sweeping: 'Transfiriendo',
      sent: 'Enviado',
      failed: 'Fallido',
      nothingToMove: 'Nada que mover',
      transaction: 'Transacción',
      transactionOf: 'Transacción {{n}} de {{total}}',
      coinCount_one: '{{count}} moneda',
      coinCount_other: '{{count}} monedas',
      coinCount_many: '{{count}} monedas',
      lineLabel: '{{label}}: {{value}}'
    }
  },
  prefs: {
    paidToast: {
      named: '{{name}} te pagó',
      anon: 'Te pagaron',
      justNow: 'Llegó hace un momento',
      withNote: '“{{note}}” · Llegó hace un momento',
      inActivity: 'Ya está en tu actividad'
    },
    notifyPrompt: {
      title: 'Notificaciones',
      heading: 'Recibe un aviso cuando te paguen',
      body: 'A continuación, tu teléfono te pedirá permiso para enviar notificaciones. Así BSV Wallet puede avisarte en el instante en que llegue un pago, incluso con la app cerrada.'
    },
    about: {
      title: 'Por qué BSV Wallet',
      heading: 'Dinero que se mueve como un mensaje.',
      sub: 'Más rápido y barato que pagar con tarjeta de crédito, y solo tú lo tienes.',
      foundOdd: '¿Has visto algo raro?',
      versus: {
        cost: {
          value: '<1 ¢',
          label: 'por pago',
          rival: 'Tarjetas de crédito:',
          rivalValue: '3 % + 30 ¢'
        },
        speed: {
          value: 'Segundos',
          label: 'en liquidarse',
          rival: 'Tarjetas de crédito:',
          rivalValue: 'días'
        },
        details: {
          value: '0',
          label: 'datos personales',
          rival: 'Otros:',
          rivalValue: 'correo, ID'
        }
      },
      reasons: {
        instant: {
          title: 'Instantáneo, como el efectivo',
          body: 'El dinero llega en segundos, a cualquier hora y en cualquier lugar.'
        },
        cheap: {
          title: 'Conserva más de tu dinero',
          body: 'Menos de un centavo por pago, no el 3 % + 30 ¢ de una tarjeta de crédito.'
        },
        handle: {
          title: 'Sin saber de cripto',
          body: 'Paga a un alias como @juan, no a una dirección larga.'
        },
        yours: {
          title: 'Tuyo, y solo tuyo',
          body: 'Sin correo, teléfono ni ID. Solo tú tienes las claves.'
        },
        locked: {
          title: 'Bloqueado para ti',
          body: 'El Face ID o el código de tu teléfono protege las claves.'
        },
        alerts: {
          title: 'Siempre al tanto',
          body: 'Un aviso por cada pago, en el momento en que llega.'
        }
      }
    },
    help: {
      title: 'Ayuda y soporte',
      description: 'Respuestas a lo que más se pregunta.',
      quickHeading: 'RESPUESTAS RÁPIDAS',
      feedbackTitle: 'Enviar comentarios',
      feedbackBody: 'Cuéntale al equipo qué funciona y qué no',
      foundOdd: '¿Has visto algo raro?',
      payments: {
        q: '¿Cuánto tardan los pagos?',
        a: 'Los pagos entre usuarios de BSV Wallet llegan en segundos, a cualquier hora. Actividad muestra el estado real de cada uno hasta que se liquida.'
      },
      fees: {
        q: '¿Cuáles son las comisiones?',
        a: 'BSV Wallet no te cobra por enviar ni recibir. Cada pago lleva una pequeña comisión de red, normalmente muy por debajo de un centavo.'
      },
      safe: {
        q: '¿Está seguro mi dinero?',
        a: 'Solo tú tienes las claves de tu billetera. Están en este teléfono, tras su Face ID o código, y tu frase de recuperación o tus fragmentos de clave las recuperan en otro. BSV Wallet no puede ver ni mover tu dinero.'
      },
      newPhone: {
        q: '¿Cómo paso a un teléfono nuevo?',
        a: 'En el teléfono nuevo, toca “¿Ya usaste BSV Wallet? Iniciar sesión” y luego introduce tu frase de recuperación o escanea dos de tus fragmentos de clave. Sync recupera tus pagos y contactos.'
      },
      wrongPerson: {
        q: 'Envié dinero a la persona equivocada',
        a: 'Los pagos no se pueden revertir una vez enviados, así que pide a la persona que te lo devuelva. Un pago que aún espera para enviarse se puede cancelar desde sus detalles en Actividad.'
      },
      yubikey: {
        q: '¿Qué YubiKeys funcionan con mi caja fuerte?',
        a: 'Usa YubiKeys que funcionen por NFC, que se acercan a la parte trasera del teléfono. Un iPhone solo puede leer una YubiKey por NFC. Una llave que solo se conecta por USB-C funciona en Android, pero no puede abrir tu caja fuerte en un iPhone. Si alguna vez podrías usar un iPhone, configura al menos una llave NFC.'
      }
    },
    forget: {
      title: '¿Seguro?',
      questionAll: '¿Olvidar las {{total}} billeteras de este dispositivo?',
      questionOne: '¿Olvidar esta billetera en este dispositivo?',
      points: {
        safe: {
          title: 'Tu dinero sigue a salvo.',
          body: 'Está en la blockchain, no en este teléfono.'
        },
        phrase: {
          title: 'La frase de recuperación es el único camino de vuelta.',
          body: 'Sus 12 palabras (o dos de sus fragmentos de clave) la restauran en cualquier teléfono, con todas las billeteras creadas a partir de ella.'
        },
        startOver: {
          title: 'Empezarás de cero.',
          body: 'La app vuelve a la pantalla de bienvenida.'
        }
      },
      notBackedUp: 'Esta billetera no tiene copia de seguridad.',
      notBackedUpBody: 'Sin su frase de recuperación, el dinero se pierde.',
      backUpNow: 'Hacer copia ahora',
      confirmAll: 'He guardado la frase de recuperación que comparten estas billeteras',
      confirmOne: 'He guardado la frase de recuperación de esta billetera',
      buttonAll: 'Olvidar todas las billeteras',
      buttonOne: 'Olvidar billetera',
      toastAll: 'Todas las billeteras olvidadas en este dispositivo',
      toastAllBody: 'Recupéralas cuando quieras con la frase de recuperación.',
      toastOne: 'Billetera olvidada en este dispositivo',
      toastOneBody: 'Recupérala cuando quieras con la frase de recuperación.',
      failed: 'No se pudo eliminar por completo la billetera de este teléfono. Inténtalo de nuevo.'
    },
    remove: {
      titleBlocked: '{{name}} aún no se puede olvidar',
      titleAsk: '¿Olvidar {{name}}?',
      body: '{{name}} se quitará de este teléfono y tus otras billeteras se quedan. No tiene nada y tu frase de recuperación puede recuperarla.',
      handleNote:
        'Su alias {{handle}} se liberará. Nadie más podrá reclamarlo durante 30 días; después, cualquiera podrá.',
      button: 'Olvidar {{name}}',
      toast: '{{name}} olvidada en este dispositivo',
      toastBody: 'Tu frase de recuperación puede recuperarla.',
      problem: {
        funds: 'Aún tiene dinero o stablecoins. Envíalos primero a otra billetera.',
        pending:
          'Un pago sigue en curso o esperando a enviarse o acreditarse. Inténtalo de nuevo cuando todo se haya resuelto.',
        network:
          'También tiene dinero o pagos sin terminar en otra red. Cámbiala a esa red, vacíala allí e inténtalo de nuevo.',
        check: 'No se pudo comprobar esta billetera, así que no se eliminó nada. Inténtalo de nuevo.',
        offline: 'Conéctate a internet para olvidar una billetera.',
        handle:
          'No se pudo liberar su alias, o un cambio en él aún se está terminando. Revisa tu conexión e inténtalo de nuevo. No se eliminó nada.',
        failed: 'No se pudo olvidar esta billetera. Inténtalo de nuevo.'
      }
    },
    currency: {
      titleAsking: '¿Qué moneda?',
      descriptionAsking:
        'Los recibos y extractos convierten bitcoin al cambio del día. Elige la moneda en la que llevas tus cuentas. Luego puedes cambiarla en Configuración.',
      title: 'Moneda de visualización',
      description: 'Tu saldo total y las conversiones se muestran en esta moneda.',
      toast: 'Los totales ahora se muestran en {{code}}',
      rowLabel: '{{name}}, {{code}}',
      thisPhone: 'Este teléfono · {{code}}'
    },
    export: {
      title: 'Exportar para contabilidad',
      description: 'Los pagos de esta billetera, como archivo para compartir.',
      headingPeriod: 'PERIODO',
      headingPayments: 'PAGOS',
      headingAmounts: 'IMPORTES',
      headingFormat: 'FORMATO',
      headingRecent: 'RECIENTES',
      periods: {
        last30: 'Últimos 30 días',
        thisYear: 'Este año',
        allTime: 'Todo el tiempo',
        custom: 'Intervalo personalizado'
      },
      types: {
        all: 'Todos los pagos',
        received: 'Recibido',
        sent: 'Enviado'
      },
      formats: {
        csv: {
          label: 'Hoja de cálculo (CSV)',
          hint: 'Se abre en Excel, Numbers o Google Sheets'
        },
        pdf: {
          label: 'Extracto (PDF)',
          hint: 'Para leer, imprimir o enviar'
        }
      },
      inCurrency: 'En {{code}}',
      inMoney: 'En dinero',
      inBsv: 'En BSV',
      preparing: 'Preparando…',
      counting: 'Contando…',
      nothing: 'Nada que exportar',
      exportCount_one: 'Exportar {{count}} pago',
      exportCount_other: 'Exportar {{count}} pagos',
      exportCount_many: 'Exportar {{count}} pagos',
      ready: 'Exportación lista',
      saved_one: '{{count}} pago guardado como {{format}}.',
      saved_other: '{{count}} pagos guardados como {{format}}.',
      saved_many: '{{count}} pagos guardados como {{format}}.',
      setsAgain: 'Los vuelve a fijar',
      showBitcoinOnly: 'Mostrar solo bitcoin',
      range: '{{from}} – {{to}}',
      start: 'Inicio',
      today: 'hoy',
      recentLine_one: '{{wallet}} · {{count}} pago · {{when}}',
      recentLine_other: '{{wallet}} · {{count}} pagos · {{when}}',
      recentLine_many: '{{wallet}} · {{count}} pagos · {{when}}',
      none: 'No hay pagos que exportar',
      failed: 'No se pudo crear la exportación. Inténtalo de nuevo.'
    },
    statement: {
      documentTitle: 'Extracto de BSV Wallet',
      kind: 'Extracto de cuenta',
      wallet: 'Billetera',
      period: 'Periodo',
      network: 'Red',
      networkMain: 'Red principal de Bitcoin SV',
      networkTest: 'Testnet de Bitcoin SV',
      made: 'Creado el {{date}}',
      received: 'Recibido',
      sent: 'Enviado',
      net: 'Neto',
      balanceToday: 'Saldo de hoy',
      running: 'Extracto de cuenta · {{wallet}} · {{period}}',
      thisWallet: 'Esta billetera',
      columnDate: 'Fecha',
      columnPayment: 'Pago',
      columnCounterparty: 'Contraparte',
      columnStatus: 'Estado',
      fee: 'comisión {{amount}}',
      netForPeriod: 'Neto del periodo',
      paymentCount_one: '{{count}} pago',
      paymentCount_other: '{{count}} pagos',
      paymentCount_many: '{{count}} pagos',
      theStart: 'el inicio',
      today: 'hoy',
      range: '{{from}} – {{to}}',
      paymentSent: 'Pago enviado',
      paymentReceived: 'Pago recibido',
      footMade: 'Creado en este teléfono por BSV Wallet el {{date}} a partir del registro propio de esta billetera.',
      footPublic:
        'Cada pago de aquí está en la blockchain pública: el identificador bajo cada uno es su transacción, que cualquiera puede consultar.',
      footRateToday:
        'Las cifras en {{currency}} usan el cambio que este teléfono registró al hacerse un pago, y el de hoy donde no guardó ninguno.',
      footRateEach:
        'Las cifras en {{currency}} se convierten al cambio que este teléfono registró al hacerse cada pago.',
      footBitcoin: 'La cifra en bitcoin junto a cada importe es la exacta que registra la blockchain.',
      footPending: 'Los pagos aún en camino se incluyen y se marcan.',
      csv: {
        date: 'Fecha',
        direction: 'Dirección',
        description: 'Descripción',
        counterparty: 'Contraparte',
        counterpartyId: 'ID de contraparte',
        feeSatoshis: 'Comisión (satoshis)',
        status: 'Estado',
        transactionId: 'ID de transacción',
        received: 'Recibido',
        sent: 'Enviado'
      }
    },
    advanced: {
      title: 'Avanzado',
      description: 'Red, difusión y herramientas para desarrolladores',
      network: 'Red',
      switching: 'Cambiando…',
      arc: 'Endpoint ARC',
      messageBox: 'Servidor de buzón de mensajes',
      off: 'Desactivadas',
      configured: 'Configurado',
      autoSpend: 'Límite de gasto automático',
      trust: 'Red de confianza',
      check: 'Comprobar billetera',
      storage: 'Almacenamiento',
      checking: 'Comprobando…',
      importData: 'Importar datos de la billetera',
      importing: 'Importando…',
      fromExport: 'Desde una exportación',
      debugging: 'Depuración',
      debuggingValue: 'Registros y tareas',
      onNetwork: 'Ahora en {{network}}',
      switchFailed: 'La red no cambió. Inténtalo de nuevo.',
      importFailed: 'Ese archivo no se importó.',
      networkDescription: 'Las monedas de testnet y teratest no tienen valor: sirven para probar pagos.',
      arcDescription: 'Dónde se difunden las transacciones de {{network}}.',
      needsToken: 'Necesita un token',
      customUrl: 'URL personalizada',
      apiToken: 'Token de API',
      optional: 'Opcional',
      apply: 'Aplicar',
      resetDefault: 'Restablecer valores predeterminados',
      tokenAgain: 'Introduce de nuevo el token de API para el nuevo endpoint',
      saveFailed: 'No se guardó. Inténtalo de nuevo.',
      resetFailed: 'No se restableció. Inténtalo de nuevo.',
      boxDescription: 'Necesario para enviar y recibir pagos a un alias.',
      serverUrl: 'URL del servidor',
      useDefault: 'Usar el predeterminado',
      useNone: 'No usar ningún servidor',
      spendDescription:
        'Un sitio conectado puede gastar hasta esta cantidad de una vez sin preguntarte. 0 lo desactiva.',
      amount: 'Importe ({{unit}})',
      zeroAmount: '0 {{unit}}'
    },
    appIcons: {
      dragon: 'Dragón'
    },
    feedback: {
      topics: {
        payments: 'Pagos',
        speed: 'Velocidad',
        design: 'Diseño',
        missing: 'Falta algo',
        other: 'Otro'
      },
      thanks: '¡Gracias!',
      ratingsLater: 'Las valoraciones se abren cuando BSV Wallet esté en la tienda.',
      enjoying: '¿Te gusta BSV Wallet?',
      askBody: 'Cuéntanos qué piensas. Tus comentarios mejoran BSV Wallet.',
      love: 'Me encanta',
      dislike: 'No me gusta',
      thanksNote: 'Gracias por tus comentarios',
      thanksNoteBody: 'Llega directamente a nuestro equipo.',
      saveFailed: 'No se pudo guardar',
      saveFailedBody: 'Inténtalo de nuevo en un momento.',
      titleHelp: 'Enviar comentarios',
      titlePrompt: 'Lamentamos oír eso',
      bodyHelp: '¿Qué funciona y qué no? Llega directamente a nuestro equipo.',
      bodyPrompt: '¿Qué no te funciona? Llega directamente a nuestro equipo.',
      placeholder: 'Cuéntanos más (opcional)',
      moreLabel: 'Cuéntanos más',
      send: 'Enviar comentarios'
    },
    signin: {
      notCode: 'Eso no es un código de inicio de sesión.',
      expired: 'Este código ha caducado. Pide uno nuevo al sitio web.',
      cantUseWhy: 'Este código no se puede usar: {{reason}}',
      cantUse: 'Este código no se puede usar.'
    },
    address: {
      title: 'Tu dirección BSV',
      description: 'Para una billetera o servicio que no puede usar tu enlace de pago.',
      makeFailed: 'No se pudo crear tu dirección. Inténtalo de nuevo.',
      testnetWarn: 'Dirección de testnet: no envíes aquí monedas de la red principal',
      brought: '{{amount}} incorporados a tu billetera',
      nothingNew: 'Aún no hay nada nuevo en esta dirección',
      checkFailed: 'No se pudo comprobar la dirección ahora. Inténtalo de nuevo en un momento.',
      copiedTest: 'Dirección copiada. Solo testnet, sin monedas de la red principal',
      copied: 'Dirección copiada',
      qrLabel: 'Código QR. Toca para copiar tu dirección, {{address}}',
      copyLabel: 'Copiar tu dirección, {{address}}',
      note: 'Solo BSV. Los pagos llegan solos. Esta dirección no cambia, así que puedes compartirla una vez y volver a usarla. Las anteriores siguen funcionando.',
      noteTest:
        'Una dirección de testnet. Solo BSV. Los pagos llegan solos. Esta dirección no cambia, así que puedes compartirla una vez y volver a usarla. Las anteriores siguen funcionando.',
      receivedHere: '{{amount}} recibidos aquí',
      checking: 'Comprobando…',
      checkNow: 'Buscar pagos ahora'
    },
    setupClip: {
      ios: 'Una grabación del recorrido por Ajustes, Apps, Safari y Extensiones, con cada fila resaltada al tocarla',
      android:
        'Una grabación de una página en Chrome que se paga desde esta billetera: la página pide, la billetera muestra lo que se solicita, tú apruebas y el navegador vuelve'
    }
  },
  vaultPqc,
  vault: {
    title: 'Caja fuerte',
    firstWalletOnly: 'La caja fuerte solo está en la primera billetera de este teléfono.',
    page: {
      setupInfo:
        'Tu caja fuerte guarda ahorros tras tus YubiKeys. No sale nada sin que acerques una de ellas a tu teléfono y toques su contacto.',
      overviewInfo: 'Ahorros separados del gasto diario. Mover dinero dentro o fuera necesita una de tus YubiKeys.',
      backUpFirst: 'Primero haz copia de esta billetera. Su frase de recuperación es lo que devuelve una caja fuerte.',
      connectTitle: 'Conecta tus YubiKeys',
      connectBody:
        'Tu caja fuerte se abre con una YubiKey. Configuras dos, una para usar y otra de repuesto, así que guárdalas en un lugar seguro.',
      whatsAYubiKey: '¿Qué es una YubiKey?',
      aboutKeyDescription: 'Una pequeña llave de hardware que demuestra que eres tú.',
      seeYubikeys: 'Ver YubiKeys en yubico.com',
      setUp: 'Configura tu caja fuerte',
      restoreExisting: 'Restaura una caja fuerte que ya tienes',
      inYourVault: 'EN TU CAJA FUERTE',
      inYourVaultHidden: 'En tu caja fuerte, oculto',
      inYourVaultAmount: 'En tu caja fuerte, {{amount}} BSV',
      protectedBy: 'Protegido por tus YubiKeys',
      recentMoves: 'MOVIMIENTOS RECIENTES',
      keysAndRecovery: 'Llaves y recuperación',
      moveIn: 'Mover dinero dentro',
      takeOut: 'Sacar dinero',
      movedToVault: 'Movido a la caja fuerte',
      movedToSpending: 'Movido a gastos'
    },
    choose: {
      terms: 'Una bóveda bloquea dinero con tus propias YubiKeys. Cualquiera de ellas la abre.',
      title: 'Elige tu protección',
      body: 'Esta elección se hace una sola vez para esta bóveda.',
      how: 'Cómo te protege',
      limit: 'Qué debes saber',
      use: 'Cómo se usa',
      pick: 'Elígela si',
      ecdsa: {
        name: 'ECDSA con una YubiKey',
        line: 'La clave nunca sale de tu YubiKey.',
        what: '¿Qué es ECDSA?',
        how: 'ECDSA es el tipo de firma que protege hoy la mayor parte del dinero digital. Tu YubiKey guarda la clave y nunca la entrega. Tu teléfono le envía el pago y la YubiKey devuelve una firma. Un programa malicioso en tu teléfono no tiene ninguna clave que robar.',
        limit:
          'Un ordenador cuántico lo bastante potente, o un fallo que nadie ha hecho público, podría romper ECDSA algún día. No se conoce a nadie que pueda hacerlo hoy.',
        use: 'Cada vez que sacas dinero, introduces el PIN de la llave y la tocas. Puedes añadir o sustituir llaves más adelante.',
        pick: 'Lo que más te importa es que la clave no esté en tu teléfono.'
      },
      pqc: {
        name: 'Poscuántica',
        line: 'Hecha para seguir a salvo de los ordenadores cuánticos.',
        what: '¿Qué es la criptografía poscuántica?',
        how: 'Es criptografía hecha para resistir a los ordenadores cuánticos. Esta bóveda añade a la firma habitual una segunda firma, basada en funciones hash. El dinero solo se mueve con las dos, así que romper solo ECDSA no abre la bóveda.',
        limit:
          'Esta firma la hace tu teléfono, no la YubiKey. Hay secretos en la memoria del teléfono por un momento, en la configuración y cada vez que sacas dinero. Un programa malicioso en tu teléfono podría copiarlos en ese momento.',
        use: 'Un solo toque con una llave saca el dinero, sin PIN. Eliges las llaves en la configuración y no puedes añadir ni sustituir ninguna después. La configuración también borra lo que haya en las ranuras táctiles de cada llave.',
        pick: 'Te preocupa más que se rompa ECDSA que un programa malicioso en tu teléfono.'
      },
      restoreTitle: '¿Qué bóveda quieres recuperar?'
    },
    aboutKey: {
      money: {
        h: 'Una llave para tu dinero',
        p: 'Una YubiKey es un pequeño dispositivo fabricado por Yubico, del tamaño de una llave de casa. Se conecta por USB-C o se acerca al teléfono (NFC). En un iPhone solo funciona acercarla, así que elige llaves con NFC si alguna vez podrías usar uno. No tiene batería ni hay que cargarla.'
      },
      opens: {
        h: 'Cómo abre tu caja fuerte',
        p: 'Acércala a la parte trasera del teléfono o conéctala, introduce su PIN y toca el contacto dorado cuando parpadee. Ese toque es la aprobación: sin la llave en tu mano, la caja fuerte permanece cerrada.'
      },
      safer: {
        h: 'Por qué es más seguro',
        p: 'El secreto de su interior no se puede copiar, suplantar con phishing ni leer desde una app. Ni siquiera quien tenga tu teléfono y tu código puede abrir la caja fuerte sin la llave.'
      },
      which: {
        h: 'Cuál conseguir',
        p: 'Elige una YubiKey 5 con NFC. Una llave que solo se conecta por USB-C no funciona en un iPhone. Configuras dos, así que perder una nunca te deja fuera: guarda la de repuesto en un lugar seguro.'
      }
    },
    eligibility: {
      noMnemonic:
        'Una caja fuerte necesita una billetera creada con una frase de recuperación. Esta billetera se restauró a partir de una clave, así que no puede tenerla.',
      unknown: 'No se pudo comprobar esta billetera. Inténtalo de nuevo.'
    },
    scan: {
      button: 'Escanear la blockchain en busca de depósitos',
      scanning: 'Escaneando la blockchain…',
      again: 'Escanear de nuevo',
      noneTitle: 'No se encontró ninguna caja fuerte',
      noneBody: 'La blockchain no muestra depósitos de caja fuerte para esta billetera.',
      apartTitle_one: 'Se encontró 1 caja fuerte, pero no se restauró',
      apartTitle_other: 'Se encontraron {{count}} cajas fuertes, pero no se restauraron',
      apartTitle_many: 'Se encontraron {{count}} cajas fuertes, pero no se restauraron',
      apartBody: 'Están apartadas abajo. No se restauró nada a partir de ellas.',
      unreachableTitle_one: 'Se encontró 1 depósito que tus llaves no pueden abrir',
      unreachableTitle_other: 'Se encontraron {{count}} depósitos que tus llaves no pueden abrir',
      unreachableTitle_many: 'Se encontraron {{count}} depósitos que tus llaves no pueden abrir',
      unreachableBody: 'Pertenecen a una configuración anterior. No se restauró nada a partir de ellos.',
      pendingTitle_one: '1 depósito está esperando confirmación',
      pendingTitle_other: '{{count}} depósitos están esperando confirmación',
      pendingTitle_many: '{{count}} depósitos están esperando confirmación',
      pendingBody: 'Escanea de nuevo en unos minutos, cuando se haya confirmado.',
      foundTitle_one: 'Se encontró 1 depósito',
      foundTitle_other: 'Se encontraron {{count}} depósitos',
      foundTitle_many: 'Se encontraron {{count}} depósitos',
      foundBody: 'Han vuelto a tu caja fuerte. Comprueba tus llaves antes de mover dinero.',
      incompleteTitle_one: 'No se pudo comprobar 1 lugar de la blockchain',
      incompleteTitle_other: 'No se pudieron comprobar {{count}} lugares de la blockchain',
      incompleteTitle_many: 'No se pudieron comprobar {{count}} lugares de la blockchain',
      incompleteBody:
        'Puede que algunos depósitos aún no aparezcan. No se cambió nada. Escanea de nuevo en un momento.',
      groupsConflict: 'Cajas fuertes que encajan con esta billetera',
      groupsApart: 'Apartadas. No se restauraron.',
      conflictTitle: 'Más de una caja fuerte encaja con esta billetera',
      conflictBody:
        'No se restauró nada. Restaura con una de tus llaves, para que la caja fuerte que abra esa llave sea la que recuperes.',
      needsKeyTitle: 'Caja fuerte encontrada',
      needsKeyBody: 'Toca una de sus llaves para restaurarla.',
      groupsNeedKey: 'Encontrada en la blockchain. Aún no se restauró nada.',
      unreachable_one:
        'Se encontró 1 depósito que ninguna de tus llaves puede abrir. Es de una configuración anterior.',
      unreachable_other:
        'Se encontraron {{count}} depósitos que ninguna de tus llaves puede abrir. Pertenecen a una configuración anterior.',
      unreachable_many:
        'Se encontraron {{count}} depósitos que ninguna de tus llaves puede abrir. Pertenecen a una configuración anterior.',
      ignoredSmall_one: 'Se ignoró 1 pago muy pequeño a la dirección de tu caja fuerte.',
      ignoredSmall_other: 'Se ignoraron {{count}} pagos muy pequeños a la dirección de tu caja fuerte.',
      ignoredSmall_many: 'Se ignoraron {{count}} pagos muy pequeños a la dirección de tu caja fuerte.',
      twoSentences: '{{first}}. {{second}}',
      threeSentences: '{{first}}. {{second}} {{third}}',
      date: '{{day}} {{month}} {{year}}',
      months: {
        jan: 'ene',
        feb: 'feb',
        mar: 'mar',
        apr: 'abr',
        may: 'may',
        jun: 'jun',
        jul: 'jul',
        aug: 'ago',
        sep: 'sep',
        oct: 'oct',
        nov: 'nov',
        dec: 'dic'
      },
      groupDeposits_one: '1 depósito, hecho {{created}}',
      groupDeposits_other: '{{count}} depósitos, hechos {{created}}',
      groupDeposits_many: '{{count}} depósitos, hechos {{created}}',
      groupKeys: 'Llaves: {{names}}'
    },
    progress: {
      checked_one: '1 lugar comprobado · {{percent}} %',
      checked_other: '{{count}} lugares comprobados · {{percent}} %',
      checked_many: '{{count}} lugares comprobados · {{percent}} %'
    },
    setupScan: {
      checking: 'Buscando tu caja fuerte en la blockchain…',
      slow: 'Un escaneo puede tardar varios minutos. Mantén la app abierta mientras corre.',
      checkingSlow:
        'Buscando tu caja fuerte en la blockchain… Un escaneo puede tardar varios minutos. Mantén la app abierta mientras corre.',
      scanningSlow:
        'Escaneando la blockchain… Un escaneo puede tardar varios minutos. Mantén la app abierta mientras corre.',
      lastScan: 'Último escaneo: {{when}}',
      restore: 'Restaura tu caja fuerte',
      setUpAnyway: 'Configurar una caja fuerte nueva de todos modos',
      anywayTitle: '¿Configurar sin una comprobación completa?',
      anywayBody:
        'No pudimos comprobar toda la blockchain. Si ya tienes una caja fuerte, restáurala primero. Una segunda caja fuerte no mueve el dinero de la primera.',
      anywayGo: 'Configurar de todos modos',
      anywayBack: 'Escanear de nuevo',
      notScannedTitle: '¿Configurar sin escanear?',
      notScannedBody:
        'No se buscó en la blockchain una caja fuerte anterior. Si ya tienes una, restáurala primero. Una segunda caja fuerte no mueve el dinero de la primera.',
      notScannedBack: 'Escanear primero',
      oldScanTitle: '¿Configurar sin un escaneo nuevo?',
      oldScanBody:
        'La blockchain se comprobó por última vez el {{when}}. Si creaste una caja fuerte después, restáurala primero. Una segunda caja fuerte no mueve el dinero de la primera.'
    },
    restore: {
      title: 'Restaura tu caja fuerte',
      intro: 'Tu frase de recuperación encuentra tu caja fuerte en la blockchain. Una de tus YubiKeys la restaura.',
      withKey: 'Restaurar con una llave',
      withKeyBody: 'Acerca una de tus llaves al teléfono. La caja fuerte que abra esa llave es la que recuperas.',
      withKeyTxids: 'Restaurar desde estos ID',
      withKeyTxidsBody: 'Acerca una de tus llaves al teléfono. Restaura los depósitos de esas transacciones.',
      pinLabel: 'PIN de la llave',
      useThisOne: 'Usar esta',
      restored_one: '1 depósito restaurado',
      restored_other: 'Restaurados {{count}} depósitos',
      restored_many: 'Restaurados {{count}} depósitos',
      keyChecked: 'Llave comprobada. Tu caja fuerte está lista.',
      forgetTitle: 'Olvidar esta configuración en este teléfono',
      forgetBody:
        'Esto quita la caja fuerte solo de este teléfono. Tus fondos siguen en la blockchain y un nuevo escaneo los encuentra.',
      forgetConfirm: 'Olvidar',
      forgetDone: 'Configuración olvidada en este teléfono',
      phaseScanning: 'Escaneando la blockchain…',
      phaseConnecting: 'Acerca tu llave al teléfono.',
      phaseCheckingPin: 'Leyendo tu llave…',
      phaseTouch: 'Toca el contacto dorado de tu llave cuando parpadee.'
    },
    txid: {
      title: 'Restaurar desde un ID de transacción',
      body: 'Si el escaneo no puede leer una dirección, búscala en un explorador de bloques. Pega el ID de cada transacción que la pagó.',
      label: 'ID de transacción',
      placeholder: 'Un ID por línea',
      explorer: 'Buscar esta dirección',
      button: 'Restaurar desde estos ID',
      none: 'Pega al menos un ID de transacción.',
      invalid_one: '1 de esos no es un ID de transacción. Un ID tiene 64 letras y números.',
      invalid_other: '{{count}} de ellos no son ID de transacción. Un ID tiene 64 letras y números.',
      invalid_many: '{{count}} de ellos no son ID de transacción. Un ID tiene 64 letras y números.',
      tooMany: 'Usa como máximo {{max}} ID a la vez.'
    },
    key: {
      checked: 'Comprobada',
      notChecked: 'Sin comprobar en este teléfono',
      checkKey: 'Comprobar llave',
      checkOneFirst: 'Comprueba primero una de tus llaves. Solo una llave comprobada puede firmar.',
      uncheckedNotice:
        'Estas llaves no se han comprobado en este teléfono: {{names}}. Comprueba cada una antes de mover dinero, o quítala.',
      discardBody: 'La llave permanece en la YubiKey. Puedes añadirla de nuevo.',
      fullBody:
        'La caja fuerte se bloquea con cinco llaves como máximo. Quita una llave que ya no uses. La nueva llave se activa al mismo tiempo.',
      stagedStatus: 'Aún no activa',
      activateRelock: 'Activar (requiere volver a bloquear)',
      activateEmpty: 'Confirma con una de tus llaves',
      discardStaged: 'Quitar esta llave',
      activatedToast: 'La nueva llave está activa.',
      activateBody: 'La nueva llave solo puede abrir esta caja fuerte después de este paso.',
      activateWait: 'Comprobando lo que contiene la caja fuerte…',
      dropTitle: '¿Dejar fuera las llaves sin comprobar?',
      dropBody:
        'Estas llaves no se han comprobado en este teléfono: {{names}}. El dinero que quede en la caja fuerte ya no se abrirá con ellas.',
      dropCheckFirst: 'Comprobar llaves primero',
      blockedBody: 'Un nuevo bloqueo necesita dos llaves comprobadas. Retira todo o añade una llave nueva.',
      depositBody: 'Comprueba estas llaves antes de mover dinero: {{names}}.',
      continueWithout: 'Continuar sin ellas',
      checkAnother: 'Comprobar otra llave',
      addKey: 'Añadir una llave',
      withdrawAll: 'Retirar todo',
      removeBalanceUnknown: 'Aún no se conoce el saldo de la caja fuerte. Inténtalo de nuevo en un momento.',
      removeNeedsChecked:
        'Quitar esta llave dejaría menos de dos llaves comprobadas en este teléfono. Comprueba antes otra llave y luego quita esta.'
    },
    reset: {
      affirm: 'Si la restableces, cualquier fondo de una caja fuerte que use esta llave se perderá para siempre.',
      checking: 'Buscando en la blockchain una caja fuerte que abra esta llave…',
      fundsTitle: 'Esta llave abre una caja fuerte',
      fundsBody_one:
        'Esta llave puede abrir 1 depósito ({{amount}}). Restaura la caja fuerte en lugar de restablecer la llave.',
      fundsBody_other:
        'Esta llave puede abrir {{count}} depósitos ({{amount}}). Restaura la caja fuerte en lugar de restablecer la llave.',
      fundsBody_many:
        'Esta llave puede abrir {{count}} depósitos ({{amount}}). Restaura la caja fuerte en lugar de restablecer la llave.',
      restore: 'Restaurar esta caja fuerte',
      unknownTitle: 'No se pudo consultar la blockchain',
      unknownBody:
        'La llave no se modificó. Inténtalo de nuevo. Si la restableces sin comprobarlo, cualquier caja fuerte que abra se perderá para siempre.',
      resetAnyway: 'Restablecer de todos modos'
    },
    keys: {
      info: 'Las *YubiKeys* que abren tu caja fuerte. Conserva al menos *dos*, para que perder una nunca te deje fuera. Tu frase de recuperación devuelve la caja fuerte a un teléfono nuevo, pero solo estas llaves la abren.',
      addKey: 'Añadir una llave',
      tapToForget: 'Toca para olvidarlas',
      tapToRelock: 'Toca para volver a bloquear',
      rowAdded: '{{status}} · añadida el {{date}}',
      rowTap: '{{status}} · toca para ver opciones',
      exportData: 'Exportar datos de la billetera',
      disableTitle: 'Desactivar caja fuerte',
      disableSub: 'Cuando esté vacía. Olvida estas llaves en este teléfono.',
      renameTitle: 'Renombrar llave',
      keyName: 'Nombre de la llave',
      proveTitle: 'Verificar esta llave',
      recovery: 'Recuperación',
      relockTitle: 'Vuelve a bloquear tu caja fuerte',
      activateTitle: 'Activar la nueva llave',
      activateNow: 'Activar ahora',
      relockNow: 'Volver a bloquear ahora'
    },
    move: {
      title: 'Mover dinero',
      intoVault: 'A la caja fuerte',
      outOfVault: 'De la caja fuerte',
      spending: 'GASTOS',
      vault: 'CAJA FUERTE',
      amountLabel: 'Importe en BSV',
      spendingBalance: 'Gastos: {{amount}}',
      vaultBalance: 'En tu caja fuerte: {{amount}}',
      all: 'Todo',
      limits: 'Al menos {{min}} BSV. La comisión de red es de unos {{fee}} BSV.',
      keyToTap: 'LLAVE QUE TOCARÁS',
      keyBeingRemoved: 'Se está quitando una llave. Termina eso primero en Llaves y recuperación.',
      mainnetOnly: 'El dinero solo entra en la caja fuerte en la red principal.',
      waiting: 'Esperando tu llave…',
      moveIn: 'Mover {{amount}} BSV a la caja fuerte',
      enterAmount: 'Introduce un importe',
      takeAllOut: 'Sacar todo',
      takeOut: 'Sacar {{amount}} BSV',
      movedIn: 'Se movieron {{amount}} BSV a tu caja fuerte',
      movedOut: 'Se movieron {{amount}} BSV a gastos'
    },
    browser: {
      title: 'Usa esta billetera en {{browser}}',
      blurbIos:
        'Dos interruptores, una sola vez. Después, cualquier página en Safari puede pedir a esta billetera que pague.',
      blurbAndroid:
        'Nada que configurar. Una página en Chrome puede pedir a esta billetera que pague, y tú respondes aquí.',
      safariStep1:
        'Sigue el clip hasta <ui>Configuración › Apps › Safari › Extensiones</ui> y activa <ui>BSV Wallet</ui>.',
      safariStep2:
        'Ábrela y pon <ui>Permitir acceso</ui> en <ui>Permitir siempre</ui>. Hasta que lo hagas, Safari mantiene la billetera oculta en todas las páginas.',
      chromeFlow:
        'En un sitio que acepte BSV, elige pagar con esta billetera. Chrome se la pasa, tú apruebas la solicitud aquí y vuelves enseguida.',
      chromeNotify:
        'La primera vez, Android pregunta si esta billetera puede enviarte notificaciones. Así te avisa de que una página espera mientras estás en Chrome. Si lo rechazas, la solicitud simplemente espera hasta que abras la billetera.',
      chromeVersion:
        'Requiere Chrome 142 o posterior. Android no puede garantizar en qué sitio estás realmente, así que cada solicitud aparece como no verificada, como en el clip. Léela antes de aprobar.',
      assure: 'Una página solo puede pedir. Tú lo apruebas aquí.'
    },
    requests: {
      callsThemselves: 'Se hace llamar “{{name}}”',
      notInContacts: '{{name}} · no está en tus contactos',
      failed: 'No se completó. Inténtalo de nuevo en un momento.',
      youRequested: 'Solicitaste a {{who}}',
      requestsYou: '{{who}} solicita',
      rowLabel: '{{title}}, {{amount}}, {{subtitle}}',
      rowStatus: {
        pending: 'En espera',
        paid: 'Pagado',
        declined: 'Rechazada',
        cancelled: 'Cancelada'
      },
      header: 'Solicitud',
      pill: {
        pending: 'Pendiente de pago',
        paid: 'Pagado',
        declined: 'Rechazada',
        cancelled: 'Cancelada'
      },
      state: {
        pendingOut: 'Esperando a que paguen',
        pendingIn: 'Esperando a que pagues',
        paidOut: 'Pagado',
        paidIn: 'La pagaste',
        declinedOut: 'La rechazaron',
        declinedIn: 'La rechazaste',
        cancelledOut: 'La cancelaste',
        cancelledIn: 'La cancelaron'
      },
      amountStatus: '{{amount}}, {{status}}',
      claimedPaid: 'Dicen que han pagado: aún no ha llegado',
      factStatus: 'Estado',
      factAsked: 'Solicitada',
      factPaid: 'Pagado',
      factClosed: 'Cerrada',
      factNote: 'Nota',
      pay: 'Pagar {{amount}}',
      decline: 'Rechazar',
      remind: 'Recordar a {{name}}',
      cancelRequest: 'Cancelar solicitud',
      declinedToast: '{{name}} verá que la rechazaste',
      remindedToast: '{{name}} recibió un recordatorio',
      cancelledToast: 'Solicitud cancelada',
      sentPayLink: '{{who}} envió su enlace de pago',
      tapToPay: 'Toca para pagarle',
      requestsAmount: '{{who}} solicita {{amount}}',
      tapToPayOrDecline: 'Toca para pagar o rechazar'
    },
    share: {
      titleRequest: 'Enviar solicitud',
      titleLink: 'Enviar tu enlace',
      description: 'Lo recibirán en su BSV Wallet.',
      onePaymentOf: 'Un pago de',
      anyAmount: 'Págame cualquier importe',
      searchPlaceholder: 'Nombre o @alias',
      searchLabel: 'Buscar contactos',
      noMatch: 'Nadie coincide con “{{query}}”.',
      noContacts: 'Aún no hay contactos. Añade a alguien por su @alias en Contactos.',
      them: 'esa persona',
      pickPeople: 'Elige personas',
      sendToOne: 'Enviar a {{name}}',
      sendToMany: 'Enviar a {{count}} personas',
      sentRequest: 'Solicitud enviada a {{who}}',
      sentLink: 'Enlace enviado a {{who}}',
      andOthers_one: '{{first}} y {{count}} más',
      andOthers_other: '{{first}} y {{count}} más',
      andOthers_many: '{{first}} y {{count}} más',
      missed: '{{missed}} no se completaron. Inténtalo de nuevo con ellos.',
      findInActivity: 'La verás en tu actividad hasta que se pague.'
    }
  },
  home: {
    cards: {
      tour: {
        title: 'Haz el recorrido',
        body: 'Un vistazo rápido a lo que hace cada cosa de esta pantalla. Dura veinte segundos.',
        cta: 'Muéstrame'
      },
      seed: {
        title: 'Guarda tu frase',
        body: 'Si pierdes tu teléfono, una copia es la única forma de recuperar tu dinero. Lleva un minuto.',
        cta: 'Hacer copia ahora'
      },
      sync: {
        title: 'Tu historial, en cualquier lugar',
        body: 'BSV Wallet Sync guarda una copia cifrada de todas tus billeteras y pagos. Sync está desactivado, así que los pagos nuevos no se están guardando. Vuelve a activarlo para proteger tu historial.',
        cta: 'Activa Sync'
      },
      browser: {
        title: 'Usa esta billetera en {{browser}}',
        bodyIos:
          'Activa la extensión de Safari y una página podrá pedir a esta billetera que pague. Siempre te pregunta antes.',
        bodyAndroid:
          'Una página en Chrome puede pedir a esta billetera que pague. Nada que activar, y siempre te pregunta antes.',
        ctaIos: 'Muéstrame cómo',
        ctaAndroid: 'Cómo funciona'
      }
    },
    smallCards: {
      spoken: '{{title}}. {{body}}. {{action}}',
      hide: 'Ocultar {{title}}',
      tour: {
        title: 'Haz el recorrido',
        body: 'Qué hace cada cosa aquí',
        action: 'Inicio'
      },
      seed: {
        title: 'Guarda tu frase',
        body: 'Tu única forma de volver a entrar',
        action: 'Copia'
      },
      sync: {
        title: 'Activa Sync',
        body: 'Tu historial en cualquier teléfono',
        action: 'Activar'
      },
      browser: {
        title: 'Úsala en {{browser}}',
        bodyIos: 'Activa la extensión',
        bodyAndroid: 'Paga en la web',
        actionIos: 'Configurar',
        actionAndroid: 'Ver cómo'
      }
    },
    stack: {
      showCard: 'Mostrar tarjeta {{n}} de {{total}}',
      previous: 'Tarjeta anterior',
      next: 'Tarjeta siguiente',
      position: 'Tarjeta {{n}} de {{total}}'
    },
    backupNudge: {
      title: 'Haz copia de tus claves',
      body: 'Ya hay dinero en tu billetera. Anota tu frase de recuperación para poder recuperarlo si pierdes este teléfono.',
      cta: 'Hacer copia ahora'
    },
    checklist: {
      title: 'Configúrate',
      progress: '{{done}} de {{total}}',
      hide: 'Ocultar la lista',
      again: 'Otra vez'
    },
    keyLost: {
      title: 'Tu teléfono eliminó la clave de la billetera',
      body: 'Cambió tu Face ID o huella, así que este teléfono descartó la clave que protege tu billetera. Tu dinero está a salvo. Para volver a abrir la billetera, restáurala con tu frase de recuperación o dos fragmentos de clave. Los ahorros de la caja fuerte necesitan además una de tus YubiKeys.',
      button: 'Restaurar mi billetera',
      confirmTitle: '¿Restaurar esta billetera?',
      confirmBody:
        'Esto borra la billetera de este teléfono. Después necesitarás tu frase de recuperación o dos fragmentos de clave. Sin ellos, la billetera no se puede recuperar.',
      confirmGo: 'Borrar y restaurar',
      failed: 'No se pudo borrar la billetera de este teléfono. Inténtalo de nuevo.'
    },
    coinRow: {
      loading: 'Cargando',
      loadingLabel: '{{name}}, cargando',
      hiddenLabel: '{{name}}, saldo oculto',
      label: '{{name}}, {{own}}',
      labelWorth: '{{name}}, {{own}}, {{worth}}'
    },
    balance: {
      label: 'SALDO TOTAL',
      spokenHidden: 'Saldo total, oculto',
      spoken: 'Saldo total, {{amount}}',
      hint: 'Lo muestra en {{unit}}',
      show: 'Mostrar saldos',
      hide: 'Ocultar saldos',
      usDollars: 'dólares estadounidenses'
    },
    topBar: {
      wallets: 'Tus billeteras',
      scan: 'Escanea para iniciar sesión',
      searchLabel: 'Buscar contactos, transacciones y más',
      search: 'Buscar cualquier cosa',
      help: 'Ayuda y soporte'
    },
    wallets: {
      subscriptionNotMade:
        'No se pudo crear la billetera nueva, así que tu suscripción no se confirmó. Inténtalo de nuevo.',
      numbered: 'Billetera {{n}}',
      switched: 'Cambiado a {{name}}',
      open: '{{name}}, abrir',
      tapToOpen: 'Toca para abrir',
      edit: 'Editar {{name}}',
      import: 'Importar billetera',
      create: 'Crear billetera nueva',
      ready: 'Tu nueva billetera está lista. Se está reclamando @{{handle}}.',
      notMade: 'No se pudo crear la nueva billetera. Inténtalo de nuevo.'
    },
    handles: {
      notGranted: '@{{handle}} no se asignó, así que tu suscripción no se confirmó. {{why}}',
      notGrantedRetry: '@{{handle}} no se asignó, así que tu suscripción no se confirmó. Inténtalo de nuevo.',
      lapseCard: {
        noHandle: {
          title: 'Tu suscripción no paga ningún alias',
          bodyOld:
            '@{{old}} se liberó, y {{store}} ya cobró un pago por él. Puedes reclamarlo de nuevo mientras siga reservado.',
          bodyNone:
            'Tu suscripción de {{store}} está pagada, pero esta billetera no tiene ningún alias asociado. Ábrela en {{store}} para finalizarla o cambiarla.',
          claimAgain: 'Reclamar @{{old}} de nuevo',
          manage: 'Gestionar suscripción'
        },
        problem: {
          title: '@{{handle}} necesita un pago',
          bodyDateFallback:
            'Actualiza tus datos de pago en {{store}} antes del {{date}} para conservarlo. Después se libera y esta billetera pasa a ser @{{fallback}}.',
          bodyDate:
            'Actualiza tus datos de pago en {{store}} antes del {{date}} para conservarlo. Después se libera y esta billetera pasa a tener un alias gratuito.',
          bodyFallback:
            'Actualiza tus datos de pago en {{store}} para conservarlo. Después se libera y esta billetera pasa a ser @{{fallback}}.',
          body: 'Actualiza tus datos de pago en {{store}} para conservarlo. Después se libera y esta billetera pasa a tener un alias gratuito.',
          action: 'Actualizar pago'
        },
        ending: {
          titleDate: '@{{handle}} termina el {{date}}',
          titleSoon: '@{{handle}} termina pronto',
          bodyFallback:
            'Es tuyo hasta entonces. Renuévalo en {{store}} para conservarlo; después, esta billetera pasará a ser @{{fallback}}.',
          body: 'Es tuyo hasta entonces. Renuévalo en {{store}} para conservarlo; después, esta billetera pasará a tener un alias gratuito.',
          action: 'Renovar suscripción'
        }
      },
      released: {
        title: '@{{handle}} se liberó',
        bodyNowUntil:
          'Su suscripción terminó. Esta billetera ahora es @{{now}}. Hasta el {{until}} solo tú puedes recomprar @{{handle}}.',
        bodyNow:
          'Su suscripción terminó. Esta billetera ahora es @{{now}}. Por ahora solo tú puedes recomprar @{{handle}}.',
        bodyUntil: 'Su suscripción terminó. Hasta el {{until}} solo tú puedes recomprar @{{handle}}.',
        body: 'Su suscripción terminó. Por ahora solo tú puedes recomprar @{{handle}}.',
        buyBack: 'Recomprar @{{handle}}',
        gotIt: 'Entendido'
      },
      lapse: {
        soon: 'pronto',
        renew: '{{handle}} es tuyo hasta el {{date}}. Renuévalo en {{store}} para conservarlo.',
        payment:
          '{{handle}} necesita un pago. Actualiza tus datos de pago en {{store}} antes del {{date}} para conservarlo.',
        reminder: '{{handle}} se libera el {{date}}.',
        releasedFallback:
          '{{handle}} se liberó. Esta billetera ahora es @{{fallback}}. Puedes recomprar {{handle}} hasta el {{date}}.',
        released: '{{handle}} se liberó. Puedes recomprar {{handle}} hasta el {{date}}.'
      },
      pill: {
        free: 'Gratis',
        paidRenews: 'De pago, se renueva el {{date}}',
        paid: 'Pagado',
        endsOn: 'Termina el {{date}}',
        ending: 'Terminando',
        problem: 'Problema de pago'
      },
      deal: {
        monthsFree: '{{months}} meses gratis',
        save: 'Ahorra un {{percent}} %'
      },
      rules: {
        typeHandle: 'Escribe un alias',
        atMost: 'Máximo {{max}} caracteres',
        characters: 'Solo letras, números, . _ y -',
        edges: 'Empieza y termina con una letra o un número',
        needsLetter: 'Necesita al menos una letra',
        notAllowed: 'Ese alias no está permitido',
        reserved: 'Ese alias está reservado',
        looksFree: 'Parece un alias gratuito. Vuelve a tirar para conseguir uno, o elige otro nombre.'
      },
      field: {
        label: 'ALIAS',
        input: 'Alias',
        taken: 'Ya está en uso',
        tooSimilar: 'Demasiado parecido a un alias existente',
        cooldown: 'Liberado hace poco; inténtalo más tarde',
        notAvailable: 'No disponible',
        suggest: 'Prueba @{{suggestion}}',
        current: 'Ese es tu alias ahora',
        checking: 'Comprobando…',
        freeOrOwn: 'Alias gratuito · o escribe el tuyo',
        freeOrOwnNoRerolls: 'Alias gratuito · o escribe el tuyo · sin más tiradas',
        noRerolls: 'No quedan más tiradas',
        tapDice: 'Toca los dados para otro',
        paid: '<b>Alias de pago</b> · mensual o anual con {{store}}, 2 meses gratis al año',
        rerollFree: 'Nuevo alias gratuito (quedan {{left}})',
        reroll: 'Nuevo alias (quedan {{left}})'
      },
      sheet: {
        changeTo: '¿Cambiar a @{{handle}}?',
        change: 'Cambiar alias',
        get: 'Consigue un alias',
        nowChange: 'Ahora eres @{{was}}. La gente te paga con tu alias.',
        nowPaid: 'Con lo que la gente te paga. Uno gratuito o el tuyo.',
        now: 'Con lo que la gente te paga.',
        letGo:
          '<b>@{{was}}</b> deja de ser tuyo, y los pagos a él no te llegarán. Durante {{days}} días nadie más puede tomarlo, así que puedes volver; después, cualquiera puede.',
        renewing:
          'Su suscripción de {{store}} se sigue renovando hasta que la canceles en <link>Gestionar suscripciones</link>.',
        continueSubscribe: 'Continuar para suscribirte',
        changeButton: 'Cambiar a @{{handle}}',
        getButton: 'Conseguir @{{handle}}',
        claiming: 'Reclamando…',
        changeInstead: 'Cambiar a @{{handle}} en su lugar',
        getInstead: 'Conseguir @{{handle}} en su lugar',
        nowYours: 'Ahora eres @{{name}}',
        yours: '@{{name}} es tuyo',
        beingClaimed: 'Se está reclamando @{{name}}',
        letGoToast: 'Se soltó el alias de esta billetera. Elige uno nuevo.'
      },
      claimAgain: {
        checking: 'Comprobando tu suscripción en {{store}}',
        yoursAgain: '@{{handle}} vuelve a ser tuyo',
        storeUnreachable: 'No se pudo contactar con {{store}}. Inténtalo de nuevo.',
        notClaimed: 'No se pudo reclamar @{{handle}}'
      },
      claim: {
        keptNamed: '@{{lost}} fue para otra persona antes, así que sigues siendo @{{current}}.',
        keptUnnamed: 'El alias nuevo fue para otra persona antes, así que sigues siendo @{{current}}.',
        pending: 'El registro aún no respondió. Se vuelve a intentar al abrir la app.',
        notRestored:
          '@{{lost}} no se restauró. Se soltó para el cambio y el registro no lo devolvió, así que esta billetera se queda sin alias. No pierdes nada de lo que pagaste: inténtalo de nuevo.',
        unavailable: 'Los alias aún no están disponibles en esta versión.',
        clockAhead: 'El reloj de este teléfono está adelantado. Revisa la fecha y la hora e inténtalo de nuevo.',
        sameHandle: 'Ese ya es tu alias.',
        invalidHandle: 'Ese alias no está permitido.',
        failed: 'No se pudo reclamar el alias. Revisa tu conexión e inténtalo de nuevo.',
        idle: 'No se envió nada. Inténtalo de nuevo.'
      },
      refused: {
        taken: 'Otra persona tiene ese alias.',
        tooSimilar: 'Es demasiado parecido a un alias que ya existe.',
        cooldown: 'Ese alias se soltó hace poco y está reservado {{days}} días.',
        reserved: 'Ese alias está reservado.',
        keyHasHandle: 'Esta billetera ya tiene un alias.',
        purchaseRequired: 'Ese alias necesita una suscripción.',
        purchaseInactive: 'Esa suscripción no está activa: terminó, está en pausa o aún se está confirmando.',
        purchaseInvalid: 'La tienda no pudo confirmar esa suscripción.',
        tierMismatch: 'Esa suscripción es para un alias de otra longitud.',
        purchaseUsed: 'Esa suscripción ya paga otro alias.',
        fallbackUnavailable: 'No se pudo reservar un alias gratuito de respaldo. Inténtalo de nuevo.',
        storeUnavailable:
          'No se pudo contactar con la tienda para confirmar la suscripción. Inténtalo de nuevo en un momento.',
        said: 'El registro dijo que no: {{description}}',
        other: 'El registro rechazó ese alias.'
      }
    },
    ui: {
      offline: {
        title: 'Sin conexión',
        note: 'Los pagos que hagas ahora se enviarán cuando vuelvas a tener conexión'
      },
      undo: 'Deshacer',
      about: 'Acerca de {{about}}',
      calendar: {
        from: 'Desde',
        to: 'Para',
        pickDay: 'Elige un día',
        thenLast: 'Luego los últimos',
        previousMonth: 'Mes anterior',
        nextMonth: 'Mes siguiente',
        weekdays: {
          mon: 'L',
          tue: 'M',
          wed: 'X',
          thu: 'M',
          fri: 'V',
          sat: 'D',
          sun: 'D'
        }
      }
    }
  },
  activity: {
    getPaid: 'Cobrar',
    contactsList: {
      title: 'Contactos',
      info: 'Tu gente, en un solo lugar. Toca a alguien para pagarle o ver vuestro historial. *Destaca* a tus favoritos para tenerlos a mano.',
      add: 'Añadir contacto',
      select: 'Seleccionar contactos',
      searchPlaceholder: 'Buscar contactos o @alias',
      search: 'Buscar contactos',
      tabFavourites: 'Favoritos',
      tabAll: 'Todos los contactos',
      deleted: '{{name}} eliminado',
      deletedMany: '{{count}} contactos eliminados',
      starredBatch_one: '{{count}} contacto añadido a favoritos',
      starredBatch_other: '{{count}} contactos añadidos a favoritos',
      starredBatch_many: '{{count}} contactos añadidos a favoritos',
      unstarredBatch_one: '{{count}} contacto quitado de favoritos',
      unstarredBatch_other: '{{count}} contactos quitados de favoritos',
      unstarredBatch_many: '{{count}} contactos quitados de favoritos',
      tapToSelect: 'Toca contactos para seleccionarlos',
      selected: '{{count}} seleccionados',
      selectNone: 'No seleccionar nada',
      selectAll: 'Seleccionar todo',
      unstar: 'Quitar destacado',
      favourite: 'Favorito',
      deleteCount: '¿Eliminar {{count}}?',
      identityKey: 'Clave de identidad · {{key}}',
      addedToFavourites: '{{name}} añadido a favoritos',
      removedFromFavourites: '{{name}} quitado de favoritos',
      keep: 'Conservar contacto',
      pay: 'Pagar a {{name}}',
      rename: 'Renombrar a {{name}}',
      addToFavourites: 'Añadir a {{name}} a favoritos',
      removeFromFavourites: 'Quitar a {{name}} de favoritos',
      deleteNamed: 'Eliminar a {{name}}',
      renamed: 'Contacto renombrado',
      renamedNow: 'Ahora se muestra como {{name}}.',
      nameReset: 'Nombre restablecido a {{name}}',
      renameTitle: 'Renombrar contacto',
      renameHint: 'Solo tú ves este nombre.',
      nameLabel: 'Nombre',
      reset: 'Restablecer a {{name}}'
    },
    contactPage: {
      title: 'Contacto',
      newKey: '{{handle}} tiene una clave nueva',
      newKeyBodyOwner:
        '{{name}} ahora usa {{owner}}. Confirma el cambio con {{first}} antes de pagar. Enviar te preguntará qué hacer.',
      newKeyBody: 'Confirma el cambio con {{first}} antes de pagar. Enviar te preguntará qué hacer.',
      send: 'Enviar',
      request: 'Solicitud',
      youSent: 'Enviaste',
      youReceived: 'Recibiste',
      shareRequest: 'Págame {{amount}} BSV con BSV Wallet, por favor: {{link}}',
      requestFailed: 'No se pudo enviar la solicitud. Inténtalo de nuevo en un momento.',
      sentTitle: 'Solicitud enviada',
      sentBody: '{{name}} acaba de recibir una notificación. Verás la solicitud en tu actividad hasta que se pague.',
      requestFrom: 'Solicitud de {{name}}',
      getsItInWallet: '{{name}} lo recibe en su BSV Wallet.',
      getsALink: 'Recibirá un enlace que te paga este importe.',
      amountLabel: 'Importe a solicitar en BSV',
      notePlaceholder: '¿Para qué es? (opcional)',
      noteLabel: 'Nota',
      sending: 'Enviando…',
      requestAmount: 'Solicitar {{amount}} BSV',
      enterAmount: 'Introduce un importe'
    },
    addPage: {
      title: 'Añadir contacto',
      submit: 'Añadir contacto',
      addHandle: 'Añadir {{handle}}',
      noHandle: 'Nadie tiene ese alias.',
      noHandles: 'Los alias aún no están disponibles en esta versión.',
      directoryDown: 'No se pudo acceder al directorio de alias. Revisa tu conexión.',
      keyNotAccepted: 'No se pudo aceptar la nueva clave. Inténtalo de nuevo en un momento.',
      added: '{{name}} añadido a contactos',
      addFailed: 'No se pudo añadir a la persona. Inténtalo de nuevo en un momento.',
      namePlaceholder: 'Nombre',
      labelPlaceholder: 'Etiqueta (opcional)',
      newKeyNotice: 'Este alias tiene una clave nueva. Confírmala con la persona antes de añadirla.',
      adding: 'Añadiendo…',
      addWithNewKey: 'Añadir con la nueva clave',
      handlePlaceholder: '@alias',
      searchLabel: 'Buscar alias',
      inContacts: '{{handle}} · en tus contactos'
    },
    contactsEmpty: {
      addFailed: 'No se pudo añadir ese contacto',
      starFailed: 'No se pudo destacar ese contacto',
      noMatch: 'Ningún contacto coincide con “{{query}}”',
      noFavourites: 'Aún no hay favoritos. Destaca un contacto para fijarlo aquí.',
      noneWithLast: 'Aún no hay contactos. Añade a quien te pagó por última vez, o busca a alguien por su @alias.',
      none: 'Aún no hay contactos. Añade a alguien por su @alias.',
      star: 'Destacar a {{name}}',
      starRecent: 'Destacar a {{name}}, que te pagó hace poco',
      seeAll: 'Ver todos los contactos',
      addLast: 'Añadir a {{name}}, quien envió tu último pago recibido',
      addAContact: 'Añade un contacto'
    },
    keyChanged: {
      title: '{{name}} tiene una clave nueva',
      goesBy: '{{name}} ahora usa {{owner}}',
      bodySaved:
        '{{handle}} ahora pertenece a una clave distinta de la que guardaste. Puede ser una billetera nueva, o alguien que se quedó con el alias. Confirma el cambio con {{name}} antes de pagar.',
      bodySeen:
        '{{handle}} ahora pertenece a una clave distinta de la que este teléfono vio por última vez. Puede ser una billetera nueva, o alguien que se quedó con el alias. Confirma el cambio con {{name}} antes de pagar.',
      cancel: 'Cancelar el pago',
      payOwner: 'Pagar a {{name}} en {{owner}}',
      useAndUpdate: 'Usar la clave nueva y actualizar el contacto',
      use: 'Usar la clave nueva'
    },
    coin: {
      switchLabel: '{{name}}. Cambiar moneda',
      balanceHidden: '{{name}}, saldo oculto',
      balance: '{{name}}, {{amount}}',
      dockedSwitch: '{{name}}, {{amount}}. Cambiar moneda',
      switchTitle: 'Cambiar moneda',
      about: 'Acerca de {{ticker}}',
      issuedBy: 'Emitido por',
      ticker: 'Símbolo',
      idCopied: 'ID del activo copiado',
      copyId: 'Copiar ID del activo',
      assetId: 'ID del activo',
      seeOnChain: 'Verlo en WhatsOnChain',
      pausedBy: '{{issuer}} emite {{ticker}} y puede pausarlo. Tu BSV nunca se ve afectado.',
      pausedByIssuer: 'Su emisor emite {{ticker}} y puede pausarlo. Tu BSV nunca se ve afectado.',
      emptyTitle: 'Aún no hay actividad en {{ticker}}',
      emptyBody: 'Cobra en {{coin}}. Cada movimiento aparece aquí.'
    },
    list: {
      title: 'Actividad',
      info: 'Todos los pagos, entrantes y salientes, en una línea de tiempo ordenada. *Busca* lo que recuerdes a medias: un nombre, una nota, incluso “café”. Toca cualquier pago para ver todo el detalle.',
      menu: 'Ajustes de actividad',
      searchPlaceholder: 'Buscar pagos, personas, ajustes',
      search: 'Buscar pagos',
      filters: 'Filtros',
      filtersOn: 'Filtros, {{count}} activos',
      all: 'Todo',
      received: 'Recibido',
      sent: 'Enviado',
      pending: 'Pendiente',
      requested: 'Solicitados',
      openRequests: 'Solicitudes abiertas',
      noMatch: 'Ningún pago coincide con “{{query}}”.',
      theseFilters: 'estos filtros',
      errorTitle: 'No se pudo leer tu actividad',
      errorBody: 'Revisa tu conexión e inténtalo de nuevo en un momento.',
      noneTitle: 'Aún no hay actividad',
      noneBody: 'Los pagos aparecerán aquí, los más recientes primero.',
      searchTitle: 'Sin resultados para “{{query}}”',
      searchBody: 'Prueba con un nombre, una nota, un importe o parte de una dirección.',
      filterTitle: 'Aún no hay nada en {{filter}}',
      filterBody: 'Prueba con otro filtro o mira todo.',
      clearSearch: 'Borrar búsqueda',
      showAll: 'Mostrar todo',
      loading: 'Cargando actividad'
    },
    payment: {
      gone: 'Este pago ya no está en tu actividad.',
      more: 'Más',
      menuTitle: 'Pago',
      txid: 'ID de transacción',
      txidCopied: 'ID de transacción copiado',
      copyTxid: 'Copiar ID de transacción',
      viewExplorer: 'Ver en WhatsOnChain',
      viewExplorerLabel: 'Ver esta transacción en WhatsOnChain',
      share: 'Compartir este pago',
      makingPicture: 'Creando la imagen…',
      downloadReceipt: 'Descargar recibo (PDF)',
      receiptFailed: 'No se pudo crear el recibo. Inténtalo de nuevo.',
      checkStatus: 'Comprobar estado del pago',
      checking: 'Comprobando…',
      confirmed: 'Confirmado en la red.',
      networkPending: 'La red lo tiene, aún sin confirmar.',
      networkMissing: 'La red no tiene este pago. Envíaselo de nuevo o cancélalo.',
      checkFailed: 'No se pudo comprobar su estado. Inténtalo de nuevo cuando tengas conexión.',
      showCodeAgain: 'Mostrar de nuevo el código de pago',
      codeTitle: 'Mostrar el código de pago',
      codeHint: 'Lo escanean en la solicitud que te mostraron, si sigue abierta en su teléfono.',
      codeClosed:
        'Si cerraron esa solicitud, el código ya no se puede leer. Envíaselo de nuevo: llega a su billetera por internet.',
      sendAgain: 'Enviárselo de nuevo',
      sending: 'Enviando…',
      sentAgain: 'Enviado de nuevo',
      sentAgainNote: 'Si ya lo tenía, no cambia nada.',
      sendAgainFailed: 'No se pudo enviar de nuevo. Inténtalo de nuevo en un momento.',
      removeFromContacts: 'Eliminar de contactos',
      removedFromContacts: '{{name}} eliminado de contactos',
      addToContacts: 'Añadir a contactos',
      labelHint: 'Añade una etiqueta si quieres, para reconocerlos la próxima vez.',
      labelPlaceholder: 'Etiqueta (opcional)',
      identifier: 'Identificador · {{key}}',
      cancelPayment: 'Cancelar el pago',
      cancelling: 'Cancelando…',
      keepIt: 'Conservarlo',
      working: 'Procesando…',
      retrySending: 'Reintentar envío',
      cancelUncheckedTitle: '¿Cancelar sin comprobar?',
      cancelUncheckedBody:
        'Estás sin conexión, así que no se puede comprobar si la otra persona ya envió este pago. Si lo hizo, cancelar no lo detendrá.',
      cancelled: 'Pago cancelado. El dinero ha vuelto a tu billetera.',
      alreadySent: 'Ya se envió, así que no se puede cancelar.',
      notFound: 'No se encontró este pago para cancelarlo.',
      keptOffline: 'Conservado. Inténtalo de nuevo cuando tengas conexión.',
      cancelFailed: 'No se pudo cancelar el pago. Inténtalo de nuevo en un momento.',
      cancelThisTitle: '¿Cancelar este pago?',
      cancelThisBody: 'La billetera comprueba primero la red. Si el pago ya se realizó, no se puede cancelar.',
      category: 'Categoría',
      received: 'Pago recibido',
      sent: 'Pago enviado',
      receivedSeeAll: 'Pago recibido. Ver todos',
      sentSeeAll: 'Pago enviado. Ver todos',
      from: 'Desde',
      to: 'Para',
      fromIdentifier: 'Del identificador',
      toIdentifier: 'Al identificador',
      fromAddress: 'De la dirección',
      toAddress: 'A la dirección',
      senderSays: 'El remitente dice',
      paidWith: 'Pagado con',
      note: 'Nota',
      openTheirPage: '{{name}}, abrir su página',
      addHandleToContacts: 'Añadir {{handle}} a contactos',
      bitcoinOnly: 'Mostrar solo bitcoin',
      identifierCopied: 'Identificador copiado',
      addressCopied: 'Dirección copiada',
      addIdentifier: 'Añadir este identificador a contactos',
      addAddress: 'Añadir esta dirección a contactos',
      copyIdentifier: 'Copiar identificador',
      copyAddress: 'Copiar dirección'
    },
    filters: {
      noMatch: 'Ningún pago coincide',
      show_one: 'Mostrar {{count}} pago',
      show_other: 'Mostrar {{count}} pagos',
      show_many: 'Mostrar {{count}} pagos',
      reset: 'Restablecer filtros',
      when: 'Cuándo',
      timeRange: 'Intervalo de tiempo',
      rangeAll: 'Todo el tiempo',
      rangeToday: 'Hoy',
      range7d: 'Últimos 7 días',
      range30d: 'Últimos 30 días',
      rangeYear: 'Este año',
      rangeCustom: 'Intervalo personalizado',
      currency: 'Moneda',
      showHeading: 'Mostrar',
      stateCompleted: 'Completados',
      stateCompletedHint: 'Pagos ya liquidados',
      statePending: 'Pendiente',
      statePendingHint: 'Aún sin liquidar',
      stateUnpaid: 'Solicitudes sin pagar',
      stateUnpaidHint: 'Dinero que pediste y aún no ha llegado',
      statePaid: 'Solicitudes pagadas',
      statePaidHint: 'Solicitudes que se pagaron',
      people: 'Personas',
      yourWallets: 'Tus billeteras',
      payments: 'Pagos',
      thisWallet: 'esta billetera'
    },
    menu: {
      export: 'Exportar para contabilidad',
      help: 'Ayuda y soporte'
    },
    card: {
      from: 'de',
      to: 'a',
      note: '“{{note}}”',
      failed: 'No se pudo crear la imagen. Inténtalo de nuevo.'
    },
    receipt: {
      title: 'Recibo',
      pageTitle: 'Recibo {{number}}',
      address: 'Dirección',
      identityKey: 'Clave de identidad',
      fromKey: 'De la clave de identidad',
      toKey: 'A la clave de identidad',
      rateToday: '1 BSV = {{rate}} al cambio de hoy',
      rateOn: '1 BSV = {{rate}} el {{date}}',
      date: 'Fecha',
      reference: 'Referencia',
      network: 'Red',
      networkFee: 'Comisión de red',
      status: 'Estado',
      receivedFrom: 'Recibido de',
      paidFrom: 'Pagado desde',
      receivedInto: 'Recibido en',
      paidTo: 'Pagado a',
      verifyTitle: 'Verifica este pago en la blockchain',
      verifyBody: 'Cualquiera puede comprobarlo en el registro público. No hace falta cuenta.',
      madeOn:
        'Creado en este teléfono por BSV Wallet el {{date}}, a partir del registro propio de esta billetera sobre el pago.',
      balanceFee:
        'El importe es el cambio en el saldo de esta billetera; la comisión de red junto a él es lo que cobró la red por llevar el pago.',
      balance: 'El importe es el cambio en el saldo de esta billetera.',
      rateMoneyLeads:
        'La cifra en dinero es una conversión al cambio indicado arriba; el importe en bitcoin a su lado es el exacto que registra la blockchain.',
      rateCoinLeads:
        'Las cifras en bitcoin son exactas; la cifra en dinero es una conversión al cambio indicado arriba.',
      proof: 'No hace falta firma: la transacción indicada arriba es la prueba, y cualquiera puede comprobarla.'
    },
    days: {
      today: 'Hoy',
      yesterday: 'Ayer',
      earlier: 'Anteriores',
      when: '{{date}} a las {{time}}'
    },
    items: {
      saysFrom: 'Dice que es de {{address}}'
    }
  },
  pay: {
    amount: {
      switchTo: 'Cambiar el importe a {{unit}}',
      currency: 'Moneda: {{unit}}'
    },
    send: {
      title: 'Pagar',
      about:
        'Elige a alguien, toca un importe y listo. El dinero llega en *segundos* y la comisión es de *menos de un centavo*.',
      scanHint: 'Abre la cámara para escanear su código',
      searchPlaceholder: 'Nombre, @alias o dirección',
      whoToPay: 'A quién pagar',
      pasteLabel: 'Pegar lo que copiaste',
      paste: 'Pegar',
      payThisAddress: 'Pagar a esta dirección',
      contacts: 'CONTACTOS',
      yourPeople: 'TUS CONTACTOS',
      onWallet: 'EN BSV WALLET',
      onNetwork: 'EN LA RED',
      checking: 'Comprobando esta dirección…',
      noOne: 'Nadie con ese nombre o alias.',
      hint: 'Escribe el @alias de alguien, o pega su enlace de pago o dirección.',
      identityKey: 'Clave de identidad · {{key}}',
      addressDetail: 'Dirección · {{address}}',
      badgeKey: '{{badge}} · {{key}}',
      otherNetwork: 'Una dirección de {{theirs}}. Esta billetera está en {{ours}}.',
      badAddress: 'Esa dirección no es válida. Revísala e inténtalo de nuevo.',
      badLink: 'BSV Wallet no puede pagar ese enlace.',
      keyUnverified: 'No se pudo comprobar la clave guardada de esta persona. Inténtalo de nuevo.',
      notSaved: 'No se pudo guardar. Inténtalo de nuevo.',
      payName: 'Pagar a {{name}}',
      amountIn: 'Importe en {{unit}}',
      payAmount: 'Pagar {{amount}}',
      available: 'Disponible: {{available}}',
      sendAllLabel: 'Disponible: {{available}}. Enviar todo',
      chooseCurrency: 'Elegir moneda',
      wrongCoin: 'No es la moneda que pidieron',
      tokenNotHeld: 'Esta solicitud es de un token que esta billetera no tiene. Aún puedes pagarles en BSV.',
      from: 'Desde: <b>{{name}}</b>',
      fromLabel: 'De {{name}}. Cambiar billetera',
      enterAmount: 'Introduce un importe',
      notEnough: 'Saldo insuficiente',
      review: 'Revisar pago',
      payFrom: 'Pagar desde',
      payFromLead: 'La billetera de la que sale este pago.',
      payingFrom: 'Pagando desde {{name}}',
      confirmTitle: 'Enviar pago',
      send: 'Enviar pago',
      you: 'Tú',
      everything: 'Todo',
      aboutLessFee: 'Unos {{amount}}, menos la comisión de red',
      paidFrom: 'Se paga con tu saldo de {{ticker}}',
      descriptionPlaceholder: 'Descripción:',
      description: 'Descripción',
      fee: 'Comisión de la billetera',
      feeValue: '< 1 centavo',
      total: 'Total',
      wholeBalance: 'Todo tu saldo',
      arrives: 'Llega',
      arrivesLive: 'En directo, si tiene Recibir abierto',
      arrivesSeconds: 'En segundos',
      arrivesAccepted: 'En cuanto su billetera lo acepte',
      arrivesNetwork: 'Cuando la red lo tenga',
      deliveredTo: 'Entregado a',
      differentNetwork: 'Red distinta',
      mayBeSent: 'Puede que se haya enviado',
      notSent: 'No enviado',
      notSentYet: 'Aún no enviado',
      payment: 'Pago',
      sentTo: 'Enviado a {{name}}',
      sentToLine: 'Enviado a {{name}}.',
      payAgain: 'Pagar de nuevo',
      downloadReceipt: 'Descargar recibo',
      receiptFailed: 'No se pudo crear el recibo. Inténtalo de nuevo.',
      pendingRow:
        'Es posible que ya haya un pago a esta dirección en camino. Ábrelo en Actividad para reintentar o cancelar. No vuelvas a pagar.',
      noTokensToAddress: 'No se pueden enviar tokens a esta dirección. Envía BSV.',
      earlierPaymentsCheck: 'No se pudieron comprobar tus pagos anteriores. No se envió nada. Inténtalo de nuevo.',
      sentToWallet: 'Enviado a su billetera. Es suyo en segundos.',
      sentWaitsNamed: 'Enviado. {{name}} lo recibirá cuando abra su billetera.',
      sentWaits: 'Enviado. Lo recibirá cuando abra su billetera.'
    },
    paymail: {
      unreachableAddress: 'No se pudo contactar con esta dirección. Revisa tu conexión.',
      unsecured: 'Esta dirección no está en un dominio seguro, así que la billetera no puede pagarla.',
      noCapabilities: 'Esta dirección no puede recibir de esta billetera.',
      notSentFallback: 'No se envió. Inténtalo de nuevo.',
      maybeSentGeneric:
        'Es posible que este pago se haya enviado. Ábrelo en Actividad para comprobarlo. No vuelvas a pagar.',
      maybeSentUnclear:
        'Su billetera no respondió con claridad, así que puede que se haya enviado. La billetera sigue intentándolo. Ábrelo en Actividad para reintentar o cancelar. No vuelvas a pagar.',
      notSent: {
        sendAllUnsupported: 'Elige un importe. Esta dirección no admite “enviar todo”.',
        invalidPaymail: 'Esa dirección no es válida. Revísala e inténtalo de nuevo.',
        unreachable: 'No se pudo contactar con su billetera. No se envió nada.',
        refused: 'Su billetera rechazó el pago. No se envió nada.',
        invalidDestination: 'Su billetera dio datos de pago incorrectos. No se envió nada.',
        mintFailed: 'No se pudo crear el pago. No se envió nada.',
        invalidAmount: 'Introduce un importe válido.',
        recipientRefused: 'Su billetera rechazó el pago. Tu dinero está desbloqueado.'
      },
      maybeSent: {
        alreadyDelivered:
          'Su billetera ya tiene este pago, así que no se puede cancelar. La billetera lo está terminando.',
        abortFailed:
          'Su billetera rechazó el pago, pero tu dinero aún no está desbloqueado. La billetera sigue intentándolo. Ábrelo en Actividad para reintentar o cancelar.'
      },
      sentNote: 'Enviado a su billetera. Ya lo tiene.',
      broadcastPendingNote: 'Su billetera lo tiene. La billetera aún lo está comunicando a la red.'
    },
    paymailRow: {
      cancelled: 'Pago cancelado. El dinero ha vuelto a tu billetera.',
      alreadySent: 'Ya se envió, así que no se puede cancelar.',
      statusUnavailable: 'No se pudo consultar la red, así que se conservó el pago. Inténtalo de nuevo en un momento.',
      abortFailed: 'La cancelación aún no funcionó, así que se conservó el pago. La billetera sigue intentándolo.',
      cancelGeneric: 'No se pudo cancelar el pago. Inténtalo de nuevo en un momento.',
      retried: 'Se reintentó. El estado se actualiza en un momento.',
      refused: 'Su billetera rechazó este pago, así que reintentar no servirá. Cancélalo para recuperar el dinero.',
      rowGone: 'Este pago ya cambió. Comprueba su estado en Actividad.',
      retryGeneric: 'No se pudo reintentar el pago. Inténtalo de nuevo en un momento.'
    },
    scan: {
      title: 'Escanear y pagar',
      hint: 'Apunta al código de su pantalla o de la caja',
      cantPay: 'BSV Wallet no puede pagar ese código.',
      badRequest: 'Solicitud de pago del comercio no válida o caducada.'
    },
    explainer: {
      titlePay: 'Paga acercando tu teléfono',
      titleReceive: 'Cobra acercando tu teléfono',
      lead: 'A continuación, tu teléfono pedirá dos tipos de acceso. Esto es para lo que sirve cada uno.',
      bluetooth: {
        name: 'Conexión Bluetooth',
        why: 'Lleva el pago al teléfono que tienes al lado.'
      },
      wifi: {
        name: 'Conexión Wi-Fi',
        why: 'Lo lleva por la red local, no por internet.'
      },
      notePay: 'Solo se usa mientras Escanear y pagar está abierto. No se paga nada sin que lo confirmes.',
      noteReceive: 'Solo se usa mientras Cercano está abierto, y solo para llegar al teléfono que tienes delante.'
    },
    nearby: {
      title: 'Pagar cerca',
      amountIn: 'Importe en {{unit}}',
      sendAllLabel: 'Disponible: {{available}}. Enviar todo',
      paidFromAll: 'Pagado de tu saldo BSV · <u>{{available}} disponibles</u>',
      paidFrom: 'Se paga con tu saldo de {{ticker}} · {{available}} disponibles',
      descriptionPlaceholder: 'Descripción:',
      description: 'Descripción',
      fee: 'Comisión de la billetera',
      feeValue: '< 1 centavo',
      total: 'Total',
      arrives: 'Llega',
      arrivesValue: 'En segundos, de teléfono a teléfono',
      send: 'Enviar pago',
      sending: 'Enviando',
      sendingToPhone: 'Enviando a su teléfono…',
      showCode: 'Mostrar este código',
      letThemScan: 'Deja que {{name}} lo escanee para recibir <b>{{amount}}</b>',
      holdSteady: 'Mantenlo firme: el código se reproduce en unos cuantos fotogramas.',
      theyScanned: 'Listo, lo han escaneado',
      payment: 'Pago',
      toName: 'a {{name}}',
      toThem: 'a esa persona',
      figureTo: '{{figure}} a {{name}}',
      trySaving: 'Intentar guardar de nuevo',
      showCodeInstead: 'Mostrar un código',
      checkWallet: 'Revisa tu billetera',
      received: 'Pago recibido',
      fromName: 'de {{name}}',
      notCredited: 'Aún no está en tu billetera. Revisa Actividad antes de entregar nada.',
      creditedOffline: 'En tu billetera. Se recibió sin conexión, así que irá a la red cuando te conectes.',
      credited: 'En tu billetera.',
      crediting: 'Añadiéndolo a tu billetera…'
    },
    flipCard: {
      hint: 'Dar la vuelta a la tarjeta'
    },
    receive: {
      title: 'Recibir',
      nearby: 'Cerca',
      nearbyHint: 'De teléfono a teléfono, sin internet',
      remoteTitle: 'Solicitar por código o enlace',
      remote: 'Compartir código o enlace de pago',
      remoteHint: 'Cualquiera puede pagarlo, en cualquier momento',
      remoteOffline: 'Necesita conexión a internet',
      about:
        'Fija un importe si quieres, y elige cómo: *cercano* para alguien a tu lado, un *enlace* para cualquiera en cualquier lugar, o una simple *dirección BSV* para otra billetera.',
      more: 'Más',
      amountOptional: 'Importe solicitado en {{unit}} (opcional)',
      amountIn: 'Importe solicitado en {{unit}}',
      chooseCurrency: 'Elegir moneda',
      notePlaceholder: 'Añade una nota (opcional)',
      note: 'Nota (opcional)',
      atZero: 'Con 0, ellos eligen cuánto',
      cantReceive: 'Aún no se puede recibir {{ticker}} aquí. {{why}}',
      details: 'TUS DATOS',
      detailName: 'Nombre',
      detailHandle: 'Alias',
      notClaimed: 'Aún sin reclamar',
      detailCurrency: 'Moneda',
      copyHandle: 'Copiar tu alias, {{handle}}',
      doneAmount: 'Terminar de cambiar el importe',
      changeAmount: '{{summary}}. Cambiar el importe',
      tellAmount: 'Dile el importe: {{amount}}. Una dirección no puede llevarlo.',
      requesting: 'Solicitando {{amount}}',
      anyAmount: 'Cualquier importe',
      handleCopied: '{{handle}} copiado',
      payLinkCopied: 'Enlace de pago copiado',
      linkCopied: 'Enlace copiado',
      qrCopyHandle: 'Código QR. Toca para copiar {{handle}}',
      qrCopyLink: 'Código QR. Toca para copiar tu enlace de pago',
      linkOne: 'Enlace para un solo pago',
      linkAny: 'Enlace para pagarte cualquier importe',
      copyLink: 'Copiar tu enlace de pago',
      copyLinkHint: 'Mantén pulsado para compartirlo',
      sendRequest: 'Envía esta solicitud a otras personas',
      sendLink: 'Envía tu enlace a otras personas',
      send: 'Enviar',
      shareOther: 'Compartir el enlace de otra forma',
      foot: 'Los pagos llegan en segundos y le cuestan al remitente menos de un centavo.',
      menuTitle: 'Cobrar',
      sticker: 'Imprimir una pegatina “Se acepta aquí”',
      stickerHint: 'Para el mostrador de una tienda, en una impresora de etiquetas'
    },
    avatar: {
      notImage: 'Ese archivo no es una imagen',
      upload: 'Subir imagen',
      choose: 'Elegir {{name}}',
      background: 'FONDO'
    },
    newWallet: {
      title: 'Billetera nueva',
      image: 'IMAGEN',
      creating: 'Creando…',
      create: 'Crear billetera',
      continueToSubscribe: 'Continuar para suscribirte'
    },
    checkout: {
      title: 'Conseguir @{{handle}}',
      length_one: '{{count}} carácter · tuyo mientras lo conserves',
      length_other: '{{count}} caracteres · tuyo mientras lo conserves',
      length_many: '{{count}} caracteres · tuyo mientras lo conserves',
      handleTerms: 'Condiciones del alias',
      shortVersion: 'La versión corta.',
      terms: {
        store: 'Se paga a través de {{store}}, mensual o anualmente. Un año cuesta unos diez meses.',
        renews:
          'Se renueva automáticamente hasta que lo canceles, al menos 24 horas antes de que termine el periodo, en los ajustes de tu {{account}}. El alias sigue siendo tuyo hasta que termine el periodo pagado.',
        lapse:
          'Si un pago falla o cancelas, tienes 14 días para renovar. Después @{{handle}} se libera y esta billetera pasa a ser @{{fallback}}.',
        buyBack: 'Durante 14 días más solo tú puedes recomprar @{{handle}}. Después, cualquiera podrá.',
        released: 'Los pagos a un alias liberado ya no te llegan.',
        move: 'Mueve un alias entre tus billeteras, o libéralo, en Ajustes → Alias.',
        withdrawn:
          'Los alias que suplanten a alguien o infrinjan la ley pueden retirarse. Los reembolsos los concede {{store}}.'
      },
      owned:
        'Tu {{account}} ya paga <b>@{{handle}}</b>, así que no se cobra nada más. Usa esa suscripción para esta billetera.',
      useMine: 'Usar mi suscripción de @{{handle}}',
      useFree: 'Usar @{{fallback}} gratis',
      allInUse:
        'Tu {{account}} ya paga todos los alias que admite a la vez, así que no se cobró nada. Cancela uno en Gestionar suscripciones cuando termine, o empieza con tu alias gratuito, <b>@{{fallback}}</b>, y consigue @{{handle}} más tarde.',
      notSelling:
        '{{store}} aún no vende alias aquí, así que no se cobró nada. Puedes empezar con tu alias gratuito, <b>@{{fallback}}</b>, y conseguir @{{handle}} más tarde.',
      createAs: 'Crear billetera como @{{fallback}}',
      billing: 'Facturación',
      monthly: 'Mensual',
      yearly: 'Anual',
      priceMonth: '{{price}} al mes',
      priceYear: '{{price}} al año',
      perMonthBilledYearly: '{{price}} al mes, facturado anualmente',
      perMo: 'mes',
      perYr: 'año',
      maybeOwned:
        'Tu {{account}} tiene una suscripción de alias anterior. Si es de @{{handle}}, toca Restaurar compras en lugar de suscribirte de nuevo.',
      waiting: 'Esperando a {{store}}…',
      settingUp: 'Configurando @{{handle}}…',
      checking: 'Comprobando {{store}}…',
      granting: 'Configurando @{{handle}} ahora. Mantén esto abierto, tarda unos segundos.',
      grantingBought: 'Suscripción recibida. Configurando @{{handle}} ahora. Mantén esto abierto, tarda unos segundos.',
      subscribe: 'Suscribirse',
      subscribeMonth: 'Suscribirse por {{price}} al mes',
      subscribeYear: 'Suscribirse por {{price}} al año',
      renews:
        'Se renueva automáticamente hasta que canceles. Cancela al menos 24 horas antes de la renovación, en <a>Gestionar suscripciones</a>.',
      renewsMonth:
        'Se renueva automáticamente: {{price}} cada mes, cargado a tu {{account}}, hasta que canceles. Cancela al menos 24 horas antes de la renovación, en <a>Gestionar suscripciones</a>.',
      renewsYear:
        'Se renueva automáticamente: {{price}} cada año, cargado a tu {{account}}, hasta que canceles. Cancela al menos 24 horas antes de la renovación, en <a>Gestionar suscripciones</a>.',
      termsOfUse: 'Términos de uso',
      privacyPolicy: 'Política de privacidad',
      restore: 'Restaurar compras',
      purchaseFailed: 'La compra no se completó. No se te ha cobrado.',
      setupFailed: 'No se pudo configurar el alias. No se te ha cobrado de nuevo.',
      storeUnreachable: 'No se pudo contactar con {{store}}. Inténtalo de nuevo.',
      noSubscription: 'Sin suscripción de @{{handle}} en {{store}}'
    },
    firstWallet: {
      isYours: '@{{handle}} es tuyo',
      notClaimed: 'No se pudo reclamar @{{handle}}: {{reason}}',
      stillConfirming: 'aún confirmando',
      noHandlesYet: 'los alias aún no están disponibles en esta versión'
    },
    assets: {
      pegMarket: 'El precio se mueve con el mercado',
      pegDollar: '1 {{ticker}} = 1,00 US$',
      pegIssuedBy: 'Emitido por {{issuer}}',
      pegIssuedByAnon: 'Emitido por su emisor'
    },
    backup: {
      showPhrase: 'Mostrar tu frase de recuperación',
      printSlices: 'Imprimir tus fragmentos de clave',
      deleteCopy: 'Eliminar tu copia sincronizada'
    }
  }
} as const
