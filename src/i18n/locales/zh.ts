// zh: the app's own words. Same keys as src/i18n/en.ts, with this
// language's own plural forms. __tests__/i18nCatalog.test.ts checks it.
import { vaultPqc } from './vaultPqc/zh'

export const zh = {
  common: {
    continue: '继续',
    notNow: '暂不',
    cancel: '取消',
    done: '完成',
    close: '关闭',
    save: '保存',
    back: '返回',
    next: '下一步',
    ok: '确定',
    tryAgain: '重试',
    copy: '复制',
    copied: '已复制',
    share: '分享',
    edit: '编辑',
    remove: '移除',
    delete: '删除',
    retry: '重试',
    learnMore: '了解更多',
    settings: '设置',
    openSettings: '打开设置',
    yes: '是',
    no: '否'
  },
  failure: {
    funds: {
      title: '{{asset}} 不足',
      shortfall: '还需要 {{amount}} {{asset}}（含网络费用）。你的钱包没有任何支出。',
      balance: '你的 {{asset}} 余额不够支付这笔款项及其费用。你的钱包没有任何支出。'
    },
    networkPermission: {
      title: '本地网络已关闭',
      body: 'BSV Wallet 需要它来连接对方的手机。你的钱包没有任何支出。'
    },
    wrongNetwork: {
      title: '不同的网络'
    },
    declined: {
      title: '对方未接受'
    },
    unsaved: {
      title: '尚未保存',
      body: '款项已到达这部手机，但还不在钱包中。交出任何东西之前请先保存。'
    },
    unverified: {
      title: '对方无法验证',
      body: '对方的手机需要联网才能验证。等对方上线后，请再扫描一次对方的码。你的钱包没有任何支出。'
    },
    tooLarge: {
      title: '太大，二维码放不下'
    },
    unknown: {
      title: '付款失败',
      body: '未能完成。再试之前请先查看活动记录。'
    }
  },
  resend: {
    noRecord: '无法重新发送这笔付款：此钱包没有它的生成记录。',
    noRecipient: '无法重新发送这笔付款：其中没有注明收款对象。',
    noTransaction: '找不到要重新发送的交易。请联网后再试。',
    noMessageBox: '重新发送需要先在设置 › 高级中完成设置。',
    notReady: '你的钱包尚未就绪，请稍后重试。'
  },
  stuck: {
    what: {
      undelivered: '从未送达',
      refused: '网络不接受',
      inFlight: '仍在发往网络的途中',
      held: '等你检查后才会处理'
    },
    fix: {
      resend: '重新发送',
      check: '检查'
    },
    title: {
      one: '有一笔付款需要你处理',
      many_other: '有 {{count}} 笔付款需要你处理'
    },
    body: {
      mixed: '这些付款未完成。打开查看每一笔需要什么。',
      undeliveredOne: '它没有送到对方。没有任何款项被花掉。',
      undeliveredMany: '它们没有送到任何人。没有任何款项被花掉。',
      refusedOne: '网络不接受这笔付款。',
      refusedMany: '网络不接受这些付款。',
      inFlightOne: '它还没有到达网络。',
      inFlightMany: '它们还没有到达网络。',
      heldOne: '它在等你检查。',
      heldMany: '它们在等你检查。'
    },
    sheet: {
      title: '需要你处理',
      lead: '点按每一项即可处理。'
    }
  },
  settings: {
    searchAtBottom: {
      label: '搜索栏放在底部',
      description: '把首页搜索栏移到拇指够得着的位置'
    },
    panes: {
      profile: '你的个人资料',
      handles: '用户名',
      signIns: '登录记录',
      connectedSites: '已连接的网站',
      appIcon: '应用图标'
    },
    quick: {
      heading: '快速设置',
      backUp: {
        title: '备份此钱包',
        body: '十二个词，可以找回一切。'
      },
      backedUp: {
        title: '你的备份',
        body: '核对这些词，或重新备份。'
      },
      currency: {
        title: '显示币种',
        body: '用来计算余额的货币。'
      },
      theme: {
        title: '深色模式',
        body: '跟随手机，或选择浅色或深色。'
      },
      export: {
        title: '导出用于记账',
        body: '将你的付款导出为 CSV 或 PDF。'
      }
    }
  },
  receive: {
    nearbyHint: '对方扫描此码，通过 Wi-Fi 或蓝牙手机对手机付款。无需联网。',
    legacy: {
      label: '旧版地址',
      helpLabel: '关于旧版地址',
      lead: '普通的 BSV 地址，自一开始每个钱包都能识别。',
      offLabel: '暂时不可用。{{why}}',
      offToken: '地址只能收 BSV，不能收 {{ticker}}。',
      offNetwork: '此网络没有地址通道，所以无法从地址中归集。',
      reasonsLabel: '为什么它不是首选',
      reasons: {
        chain: '地址是链上的一段脚本。付到它的所有款项可以被一并读取，而链接每次都会落在新的地方。',
        amount: '它无法携带金额，所以你得自己说明金额。',
        sweep: '到账的款项要经过归集，而不是直接进入你的余额，所以会晚一点显示。'
      },
      kept: '保留它，是因为旧钱包或交易所可能只认地址。如果对方正是用这类方式付款给你，就用它。'
    }
  },
  radio: {
    helpLabel: '为什么不可用',
    title: '未使用 {{radio}}',
    wifi: 'Wi-Fi',
    bluetooth: '蓝牙',
    lead: '这是两部手机之间的直连，不是你的互联网连接。附近付款从不需要联网。',
    outcome: '没有任何损失。屏幕上的码本身就带有整笔付款。付款方用相机扫描即可，只是多花几秒。',
    reasonsLabel: '通常是以下原因之一',
    wifiReasons: {
      off: 'Wi-Fi 已关闭，或手机处于飞行模式。',
      denied: '这部手机未获准连接周围的设备。',
      range: '你所在的位置，两部手机无法通过 Wi-Fi 互相发现。'
    },
    bluetoothReasons: {
      off: '蓝牙已关闭。',
      denied: '这部手机未获准使用蓝牙。',
      busy: '手机的蓝牙正忙或暂时不可用。'
    }
  },
  firstWallet: {
    creating: '正在创建钱包',
    offlineTitle: '请连接互联网',
    why: '你的钱包需要联网一次，以便确认付款真实有效。',
    blocked: '一联网，你就可以创建钱包。',
    homeBlocked: '请连接互联网以完成设置。联网后即可使用付款和收款。'
  },
  addContact: {
    scan: '扫描对方的二维码',
    show: '显示我的码',
    scanHint: '对准对方的联系人码',
    mine: {
      title: '你的联系人码',
      lead: '对方扫描它即可添加你。它也能向你付款，所以同一个码在柜台上也能用。',
      noHandle: '你还没有申领用户名，所以对方需要自己给你起名。',
      copy: '复制链接',
      copied: '你的联系人链接已复制到剪贴板'
    },
    wrongTill: '这是付款请求，不是联系人。',
    wrongNearby: '这是附近付款码，不是联系人。',
    wrongSignIn: '这是网站登录码，不是联系人。',
    wrongAddress: '这是比特币地址。地址是用来发送币的地方，不是某个人。',
    wrongUnknown: '这个钱包无法识别该码。',
    already: '{{name}} 已在你的联系人中',
    open: '打开',
    searching: '正在查找…'
  },
  contact: {
    gone: '此联系人已不在你的联系人中。',
    noPayments: '你们之间还没有付款记录。'
  },
  screens: {
    settings: {
      title: '设置',
      info: '你的*用户名*和*备份*位于顶部，接着是应用的外观、声音和提醒。再往下：给会计的 CSV 或 PDF 导出、帮助，最后是*高级*：你所在的网络和开发者工具。',
      yourWallet: '你的钱包',
      testnetNoPrice: '测试网的币没有价格，因此总额仍以 BSV 显示',
      saveFailed: '未能保存，请重试。',
      sections: {
        account: '账户',
        backups: '备份',
        appearance: '外观',
        notifications: '通知与声音',
        data: '数据',
        support: '支持',
        advanced: '高级设置'
      },
      rows: {
        handlesValue: '使用中 {{count}} 个',
        connectedSitesValue: '使用你钱包的网站',
        backups: '备份',
        backupsSummary: '{{sync}} · {{backup}}',
        syncOff: '同步已关闭',
        syncOn: '同步已开启',
        syncNoSeed: '同步不可用',
        backedUp: '已备份',
        notBackedUp: '未备份',
        sweep: '从旧钱包清扫资金',
        darkMode: '深色模式',
        displayCurrency: '显示币种',
        testnetValue: 'BSV（测试网）',
        denomination: '单位',
        hideBalances: '隐藏余额',
        hideBalancesHint: '以 •••• 代替金额显示',
        vaultButton: '保险库按钮',
        vaultButtonHint: '在快捷操作中显示保险库',
        paymentAlerts: '付款提醒',
        paymentAlertsHint: '资金到账或转出时',
        sounds: '声音',
        soundsHint: '资金转入或转出时播放声音',
        phoneNotifications: '手机通知',
        notifyOn: '开',
        notifyOff: '关',
        notifyNotSet: '未设置',
        livePayments: '实时付款',
        livePaymentsHint: '“接收”打开期间可直接收款',
        export: '导出用于记账',
        exportValue: 'CSV 或 PDF',
        help: '帮助与支持',
        why: '为什么选择 BSV Wallet',
        tour: '开始导览'
      },
      theme: {
        system: '自动',
        light: '浅色',
        dark: '深色'
      },
      toast: {
        balancesHidden: '余额已隐藏',
        balancesHiddenBody: '金额显示为 ••••，直到你再次查看。',
        balancesVisible: '余额可见',
        balancesVisibleBody: '应用内显示金额。',
        alertsOn: '付款提醒已开启',
        alertsOnBody: '资金到账的瞬间你就会知道。',
        alertsOff: '付款提醒已关闭',
        alertsOffBody: '付款到账时不会通知你。',
        liveOn: '实时付款已开启',
        liveOnBody: '“接收”打开期间，别人可以直接向你付款。',
        liveOff: '实时付款已关闭',
        liveOffBody: '你仍能收到付款，会在你下次打开应用时到账。',
        amountsIn: '金额现以 {{unit}} 显示'
      },
      denomination: {
        description: '比特币金额以 BSV 还是聪来表示。一个 BSV 等于一亿聪，所以变化的只是数字，资金本身不变。'
      },
      signIns: {
        count_other: '{{count}} 个网站',
        none: '无'
      }
    },
    welcome: {
      skip: '跳过',
      screenDot: '第 {{n}} 屏',
      settingUp: '正在设置你的钱包',
      gotIt: '知道了',
      signInPrompt: '用过 BSV Wallet？<b>登录</b>',
      why: {
        easy: {
          title: '无需加密货币知识',
          body: '用起来就像任何支付应用。点按，付款，完成。'
        },
        fees: {
          title: '花更少，办更多',
          body: '无论发送多少，Bitcoin SV 的费用都不到一美分。银行卡约收 3% + 30 美分。'
        },
        data: {
          title: '我们不想要你的数据',
          body: '无需邮箱、手机号或证件。没有可泄露或出售的信息，只有你能打开你的钱包。'
        }
      },
      fees: {
        heading: '一盒 6 美元的鸡蛋的手续费',
        card: '银行卡',
        bsv: 'Bitcoin SV',
        cardFee: '47¢',
        bsvFee: '不到 1 美分'
      },
      error: {
        refused: '这部手机不肯保存钱包的密钥，请重试。',
        failed: '无法创建钱包，请重试。',
        notPurchased: '无法创建你的钱包，因此你的订阅未能确认。请重试。'
      },
      claim: {
        pending: '你的钱包已就绪。@{{handle}} 尚未确认（{{reason}}）；会再次尝试。',
        refused: '你的钱包已就绪，但无法申领 @{{handle}}：{{reason}}。'
      }
    },
    home: {
      pay: '付款',
      getPaid: '收款',
      vault: '保险库',
      backUp: '备份此钱包',
      tour: '开始导览',
      recentActivity: '近期活动',
      contacts: '联系人',
      seeAll: '查看全部活动',
      openFailed: {
        title: '无法打开你的钱包',
        body: '它仍在这部手机上。解锁后继续。',
        historyPending: '你的历史记录尚未从同步中恢复。',
        withoutHistory: '不恢复历史记录，继续'
      }
    },
    profile: {
      info: '这是朋友眼中的你。你的*照片*和 *@用户名*。把它们设置得漂亮些。',
      editPicture: '编辑图片',
      copied: '已复制 {{handle}}',
      copyHandle: '复制 {{handle}}',
      pending: '仍在确认中。下次打开应用时会再次尝试。',
      changeHandle: '更改用户名',
      getHandle: '获取用户名',
      handleValue: '免费，或你自己的',
      payCode: '你的付款码',
      payCodeValue: '收款',
      security: '安全',
      backupPhrase: '备份短语',
      backedUp: '已备份',
      notBackedUp: '未备份',
      vault: '保险库',
      yourData: '你的数据',
      export: '导出交易',
      exportValue: 'CSV 或 PDF',
      forgetThis: '忘记此钱包',
      forget: '忘记钱包',
      photoTitle: '个人头像',
      imageUpdated: '图片已更新',
      avatarUpdated: '头像已更新',
      walletN: '钱包 {{n}}'
    },
    signIn: {
      title: '登录',
      scanTitle: '扫码登录',
      scanInfo: '要登录网站？扫描它显示的二维码，你的钱包会证明是你本人。*无需密码*，也*无法动用你的资金*。',
      scanHeading: '扫描网站的登录二维码',
      scanBody: '支持 BSV 钱包的网站会显示登录二维码。无需密码。',
      whatIs: '什么是使用 Web3 登录？',
      openCamera: '打开相机',
      cameraHint: '对准网站上的登录二维码',
      signedIn: '已登录 {{domain}}',
      youAre: '你已以 <b>{{name}}</b> 登录。\n现在可以回到网站了。',
      you: '你',
      scanAnother: '扫描另一个二维码',
      notSignedIn: '未登录',
      scanAgain: '重新扫描',
      wantsIn: '{{domain}} 请求你登录',
      signingInAs: '登录身份',
      thisWallet: '此钱包',
      willGet: '{{domain}} 将获得',
      getsIdentity: '你的公开身份，以及你选择分享的内容',
      getsProof: '由你的钱包签名的证明，确认确实是你本人',
      getsSpend: '它每次最多可花 {{amount}} BSV（每天 {{daily}}），无需询问；超出时一定会询问你',
      getsNothing: '未经你同意，不会有任何付款',
      signing: '正在签名…',
      noAnswer: '网站没有响应。请换一个新的二维码再试。',
      didntWork: '登录未成功。',
      aboutTitle: '使用 Web3 登录',
      aboutLead: '就像“使用 Google 登录”，只是密钥归你所有。',
      about: {
        noPassword: {
          h: '无需密码，只需你的钱包',
          p: '无需再注册一个带密码的账户，你只需用钱包证明身份。这与“使用 Google 登录”的思路相同，但中间没有大公司，密钥归你所有。'
        },
        how: {
          h: '工作原理',
          p: '网站会显示一个二维码，其中包含一次性谜题。你的钱包用身份密钥对其签名来解答，这个密钥是永远不会离开手机的机密。网站用你的公钥核对签名，匹配就说明是你本人。'
        },
        brc: {
          h: '那么 BRC-100 是什么？',
          p: '这是一套开放的规则，让任何 BSV 应用都能以同样的方式与任何 BSV 钱包对话：询问你是谁、请求签名，并且只获得你同意的内容。可以把它想成钱包与应用之间的 USB-C。'
        },
        gets: {
          h: '网站能获得什么，不能获得什么',
          p: '它会获得你的公开身份和你选择分享的内容。它永远拿不到你的恢复短语，且只能花费你允许的额度：登录界面会说明它在不询问的情况下最多可以花多少（如果有的话）。'
        },
        safer: {
          h: '为什么更安全',
          p: '没有可泄露、可猜测或可重复使用的密码。假冒网站无从窃取，而且每次你都能清楚看到是谁在请求。此外，一个身份可用于所有支持它的应用。'
        }
      }
    },
    signIns: {
      signedOut: '已退出 {{site}}',
      signedOutBody: '它们不能再查看你的钱包。',
      signedOutAll_other: '已退出 {{count}} 个网站',
      signedOutAllBody_other: '它们不能再查看你的钱包。',
      emptyTitle: '暂无登录记录',
      emptyBody: '你用钱包登录过的网站会显示在这里，方便你退出登录。',
      connectedNow: '当前已连接',
      signedInWhen: '{{when}}登录',
      signOutOf: '退出 {{site}}',
      signOut: '退出登录',
      signOutAll: '退出所有网站',
      signInToSite: '登录网站'
    },
    connectedSites: {
      emptyTitle: '没有已连接的网站',
      emptyBody: '你允许使用或从钱包支出的网站会显示在这里。你可以随时移除它们的权限。',
      error: '无法加载已连接的网站。',
      notVerified: '未验证',
      monthly: '每月最多 {{amount}} BSV，直到你移除',
      spent: '本月已支出 {{amount}} BSV',
      noSpending: '可以使用你的钱包，但没有支出额度。',
      count_other: '{{count}} 项权限',
      removeLabel: '移除 {{site}}',
      confirmTitle: '移除 {{site}}？',
      confirmBody: '它将失去对你钱包的所有访问权限，包括每月的支出额度。它可以再次发出请求。',
      removed: '已移除 {{site}}',
      partial: '{{site}} 的部分权限仍然存在，请重试。',
      failed: '无法移除 {{site}}，请重试。'
    },
    handles: {
      infoPaid: '每个钱包都有一个免费的*用户名*：别人用它向你付款。点按即可复制。',
      info: '每个钱包都有一个*用户名*：别人用它向你付款。点按即可复制。',
      inUse: '使用中',
      copied: '已复制 {{handle}}',
      thisWallet: '此钱包',
      copyThisWallet: '{{handle}}，此钱包。复制',
      copyHandle: '{{handle}}。复制',
      noHandleLabel: '钱包 {{n}}，还没有用户名',
      noHandle: '尚无用户名',
      free: '免费',
      paid: '已支付',
      owned: '已拥有',
      oneEach: '每个钱包一个用户名',
      ownedBody: '每个已购买的用户名都有各自的订阅。暂不支持把已购买的用户名转到另一个钱包。'
    },
    appIcon: {
      refused: '这部手机不允许更改图标',
      unsupported: '此版本的应用无法更改主屏幕图标。',
      devKeeps: '主屏幕会保留当前图标：开发版本需要它来启动应用。',
      shown: '你的主屏幕也会显示它。'
    }
  },
  print: {
    recoveryPhrase: '恢复短语',
    sliceTitle: '密钥分片 {{n}} / {{total}}',
    printId: '打印 ID {{id}}',
    defaultWalletName: '钱包 {{n}}',
    designs: {
      minimal: {
        name: '极简',
        blurb: '白色简洁，省墨'
      },
      satoshi: {
        name: 'Satoshi',
        blurb: '放射光芒上的原版金币'
      },
      classic: {
        name: '经典',
        blurb: '暖黄色的三折纸钱包'
      },
      banknote: {
        name: '钞票',
        blurb: '交织的条纹和玫瑰花饰，像钞票一样'
      },
      dragon: {
        name: '龙',
        blurb: '整幅雕刻的巨龙作为背景'
      },
      certificate: {
        name: '证书',
        blurb: '带奖章的镶框证书'
      },
      plain: {
        name: '整页',
        blurb: '每个占一整页，可阅读的内容最多'
      }
    },
    note: {
      walletId: '钱包 ID',
      payInCheck: '存入并检查',
      sliceSafe: '可以公开展示。扫描它是向此\n钱包付款；它无法从中花费。',
      seedSafe: '可以公开展示。它无法用于花费。',
      derivation: '推导 · BIP39，无口令',
      wallet: '钱包',
      keys: '密钥',
      privileged: '特权',
      moreWallets: "另有 +{{rest}} 个：m/0'/n' 和 m/1'/n'，n = 0–{{last}}",
      phraseEyebrow: '恢复短语 · {{n}} 个单词',
      scanOrType: '扫描\n恢复，或\n输入这\n{{n}} 个单词。',
      keepFolded: '保持\n折叠。',
      neverPhotograph: '切勿\n拍照。',
      sliceEyebrow: '密钥分片 {{n}} / {{total}}',
      scanThisAndOne: '扫描此分片和另一个分片即可恢复。',
      sliceWord: '密钥分片',
      ofTotal: '共 {{total}} 个',
      sliceSub: '三份中任意两份即可找回钱包',
      seedSub: '你手机上的每个钱包，折叠在里面',
      label: '标签',
      toRestore: '恢复方法',
      restoreSlice: '打开 BSV Wallet，点按“登录”，然后\n扫描密钥分片，扫描任意两个。',
      restoreSeed: '打开 BSV Wallet，点按登录，然后\n输入或扫描你的 {{n}} 个单词。',
      private: '私密',
      footSlice: '分片 {{n}} / {{total}}',
      footSeed: '助记词备份'
    },
    page: {
      foldCover: '封面',
      foldPublic: '公开',
      foldPrivate: '私密',
      foldPrivateSmall: '私密',
      foldInside: '内含',
      foldLabelIt: '贴上标签',
      foldAndKeep: '并妥善',
      foldItSafe: '保管',
      cutHeading: '剪下、折叠、写标签',
      cut1: '沿实线剪开，一直剪到纸张边缘。',
      cut2: '沿虚线标记将<b>右侧</b>三分之一向内折，盖在中间部分上：私密部分现在在里面。',
      cut3: '将<b>左侧</b>三分之一向后折到中间部分后面，使封面朝外。',
      cut4Slice: '在封面上用普通文字写上标签，并与其他分片分开存放。',
      cut4Seed: '在封面上用普通文字写上标签，并放在只有你能拿到的地方。',
      keepSlice:
        '此页包含你的第 {{n}} 个密钥分片（共 {{total}} 个）。任何拿到两个分片的人都能取走你的资金：请像现金一样保管，切勿拍照或上传。剪下的边角料请丢弃。',
      keepSeed:
        '此页包含你的恢复短语。任何拿到它的人都能取走你的资金：请像现金一样保管，切勿拍照或上传。剪下的边角料请丢弃。',
      printed: '打印于 {{date}}',
      kindSlice: '密钥分片备份 · bsvwallet.app',
      kindSeed: '恢复短语备份 · bsvwallet.app',
      ledeSlice: '{{total}} 个分片中的任意 {{needed}} 个即可找回你的钱包。单独一个不行。',
      ledePrintId: '<b>打印 ID {{id}}</b>。只有打印 ID 相同的分片才能配合使用。',
      scanToRestore: '扫描以恢复',
      scanThisCode: '在 BSV Wallet 中扫描此二维码和另一个分片。',
      sliceCode: '分片二维码',
      walletIdTitle: '钱包 ID',
      walletNoteSlice: '此钱包的每次打印都相同。它无法用于花费：扫描它是向此钱包付款。要匹配分片，请使用打印 ID。',
      walletNoteSeed: '可以公开展示：扫描它是向此钱包付款。它无法用于花费。',
      bringSlice: '找回你的钱包',
      bringSeed: '找回你的钱包',
      getApp: '在任意手机上获取并打开 BSV Wallet。',
      stepSignInSlice: '点按<b>登录</b>，然后点按<b>扫描密钥分片</b>。',
      stepScanSlices: '扫描 {{total}} 个分片中的任意 {{needed}} 个。',
      comesBackLegacy:
        '你的日常余额会回来。这些是较旧的分片。凭其中两个，加上保险库的一把 YubiKey 及其 PIN，也能打开你的保险库，请妥善保管。',
      comesBack: '你的钱包会连同余额和历史记录一起回来。',
      stepSignInSeed: '点按<b>登录</b>，然后输入这 {{n}} 个单词或扫描二维码。',
      walletsComeBack: '你的钱包会连同余额和历史记录一起回来。',
      keepSafe: '妥善保管',
      keepSlice1: '把每个分片放在不同的地方。',
      keepSlice2: '两个分片合在一起就能花掉你的资金：请像现金一样妥善保管此页。',
      keepSlice3: '切勿拍照、扫描或上传。',
      keepSlice4: '把一个交给你信任的人，并告诉对方它的用途。',
      keepSlice5: '每年检查一次，确保你还能找到两个。',
      ledeSeed: '这 {{n}} 个单词就是你手机上的所有钱包。任何拿到它们的人都能拿走你的钱。',
      codeTitle: '同样的单词，以二维码呈现',
      codeNote: '在 BSV Wallet 中扫描它，不必输入单词。它与单词本身一样私密。',
      derivationTitle: '推导 · BIP39 助记词，无口令 · BIP32 强化路径',
      colWallet: '钱包',
      colKeys: '密钥',
      colPrivileged: '特权密钥',
      keepSeed1: '把此页放在只有你能拿到的地方，比如保险柜。',
      keepSeed2: '切勿拍照、扫描或上传，也不要把这些单词输入到网站上。',
      keepSeed3: 'BSV Wallet 的任何人都不会向你索要。',
      keepSeed4: '每年检查一次，确保你还能找到它。',
      footSeed: '恢复短语 · {{n}} 个单词',
      labelName: '标签',
      labelHint: '用普通文字写明存放位置或由谁保管，例如“书桌抽屉”“小山”。不要出现加密货币或钱包字样。',
      numberWords: {
        zero: '零',
        one: '一',
        two: '二',
        three: '三'
      }
    },
    labels: {
      neverPhotograph: '切勿拍照',
      wordsRange: '第 {{from}}–{{to}} 个单词',
      theWords: '这 {{n}} 个单词',
      phraseQrTitle: '以二维码表示的短语',
      phraseQrSub: '扫描即可恢复全部 {{n}} 个单词',
      acceptedTitle: '此处接受 BitcoinSV',
      walletsTitle: '使用此短语的钱包',
      goesWith: '恢复短语 · {{part}}',
      sliceBig: '分片\n{{n}} / {{total}}',
      sliceSub: '任意两份即可找回钱包',
      wordsHead: '第 {{from}}–{{to}} 个单词，共 {{total}} 个',
      phraseHead: '恢复短语',
      set: '第 {{set}} 套',
      setPart: '第 {{set}} 套 · {{part}}',
      orPay: '或付款给 <b>{{handle}}</b>',
      walletsNote: '该短语（{{goesWith}}）可恢复其中每一个 · 可放心分享：这里没有密钥',
      colWallet: '钱包',
      colKeys: '密钥',
      colPrivileged: '特权',
      moreWallets: "另有 {{rest}} 个：m/0'/n' 和 m/1'/n'",
      seedNote: 'BIP39 助记词，无口令',
      seedNoteTag: 'BIP39 助记词，无口令 · “{{tag}}”',
      size62: '62 毫米卷纸'
    },
    sheet: {
      chooseDesign: '选择设计',
      labelPrinter: '用标签打印机打印',
      descLabelsSlice: '每个分片一张 50 × 30 毫米黑白标签。',
      descLabelsSeed: '为你的短语准备两张 50 × 30 毫米黑白标签，以及你添加的所有贴纸。',
      descDesignsSlice: '每个分片单独打印一页，可剪下折叠。所有设计仅用黑墨水也能清晰打印。',
      descDesignsSeed: '你的短语打印在一页上，可剪下折叠。所有设计仅用黑墨水也能清晰打印。',
      advanced: '高级选项',
      advancedInfo:
        '添加标签：为每一页写上名称，印在你手写的位置。用标签打印机打印：50 × 30 毫米黑白图片，适用于 Niimbot 等热敏打印机。',
      addCustomLabel: '添加自定义标签',
      addLabels: '添加标签',
      customBlurb: '你自己的文字，比如“存钱罐”',
      labelsBlurbSlice: '印在每个分片上，即你手写的位置',
      labelsBlurbSeed: '印在页面上，即你手写的位置',
      labelsHint: '用普通文字，如“书桌抽屉”或“小山”：不要出现加密货币或钱包字样。',
      labelPrinterBlurb: '50 × 30 毫米黑白标签，适用于 Niimbot 等热敏打印机',
      acceptedSticker: '“此处接受”贴纸',
      acceptedBlurb: '任何人都能扫描的二维码，用来向你付款。可放心分享。',
      shopName: '店铺名称（可选）',
      walletsSticker: '钱包贴纸',
      walletsBlurb: '此短语可恢复的所有钱包及其路径。可放心分享。',
      introSlice: '每个分片一张标签图片，可在 <site>labelprint.bsvb.net</site> 或标签打印机的应用中打印。',
      introSeed: '先是单词，再是二维码，均为图片，可在 <site>labelprint.bsvb.net</site> 或标签打印机的应用中打印。',
      printSlices: '打印我的 3 个分片',
      printPhrase: '打印我的短语',
      labelFor: '标签',
      labelForSlice: '分片 {{n}} 的标签',
      yourLabels: '你的标签',
      makeLabels: '制作标签',
      labelsFailed: '无法生成标签。请重试。',
      printThem: '可在 <site>labelprint.bsvb.net</site> 或标签打印机的应用中打印。',
      printIt: '可在 <site>labelprint.bsvb.net</site> 或标签打印机的应用中打印。',
      labelsSecret:
        '每张标签上的打印 ID 都相同。只有打印 ID 相同的标签才能配合使用。关闭此页面后，图片会从这部手机上删除。',
      sizeHeading: '尺寸',
      moreSizes: '更多尺寸',
      yourSticker: '你的贴纸',
      makeSticker: '制作贴纸',
      stickerIntro: '在 <site>labelprint.bsvb.net</site> 打印'
    },
    slice: {
      printAgainTitle: '打印新的一套？',
      printAgainBody:
        '重新打印会生成一套新的，并带有新的打印 ID。旧打印的页面无法与新的配合使用。新的保管妥当后，请销毁旧的。',
      printAgainGo: '打印新的一套',
      scanHint: '请使用打印 ID 相同的分片。',
      walletHere:
        '这是一个密钥分片，而这部手机已有钱包。分片不会取代它。若要用分片恢复，请先备份此钱包，再在设置 › 忘记钱包中将其忘记。',
      mixedSet: '这些分片无法组合成一个钱包。它们可能来自不同的打印版本。请检查每个分片上的打印 ID 是否相同。',
      duplicate: '你已经扫描过该分片了。请扫描另一个。',
      printMismatch: '这些分片来自不同的打印版本，无法组合。请使用打印 ID 相同的分片。',
      differentWallet: '该分片来自另一个钱包。'
    },
    art: {
      backedUp: '已备份',
      email: '电子邮件',
      ads: '广告',
      phoneNumber: '手机号码',
      tracking: '追踪',
      idScan: '证件扫描',
      onlyYouHold: '只有你\n持有密钥',
      yourMoney: '你的资金',
      yourData: '你的数据',
      nothingShared: '不共享任何内容',
      tapAndPay: '轻触支付',
      underOneCent: '手续费不到 1 美分',
      safeForSavings: '适合存放储蓄',
      paid: '已支付',
      savings: '储蓄',
      storedSafely: '安全存放',
      onlyYouCanOpen: '只有你能打开',
      unlocked: '已解锁',
      unlocking: '正在解锁…',
      getPaid: '收款',
      paidByCard: '银行卡支付',
      paidWithBsv: '用 Bitcoin SV 支付',
      connectWallet: '连接钱包',
      tapHere: '点这里',
      slicesJoined: '密钥分片已合并为你的密钥',
      slicesScanned: '已扫描 {{n}} / {{total}} 个密钥分片',
      keyWhole: '你的密钥已恢复完整'
    },
    tour: {
      yourWallets: '你的钱包',
      signIn: '登录',
      findAnything: '查找任何内容',
      getHelp: '获取帮助',
      payAndGetPaid: '付款与收款',
      searchFilter: '搜索并筛选\n付款',
      yourPeople: '你的联系人',
      addWallet: '添加钱包',
      homeTour: '主屏幕导览',
      skip: '跳过',
      stepOf: '第 {{n}} 步，共 {{total}} 步',
      video: '导览视频',
      loadingVideo: '正在加载视频',
      expandVideo: '展开导览视频',
      closeVideo: '关闭导览视频',
      hideSubtitles: '隐藏字幕',
      showSubtitles: '显示字幕',
      minimise: '最小化为画中画',
      reviewsLater: 'BSV Wallet 上架应用商店后即可评价',
      enjoying: '喜欢 BSV Wallet 吗？',
      rate: '为 BSV Wallet 评分',
      reviewBody: '评价能帮助更多人发现它，也让我们知道该改进什么。',
      fiveStars: '五星',
      leaveReview: '去评价',
      watchAgain: '再看一遍'
    }
  },
  backup: {
    explainer: {
      title: '短语还是分片？',
      description: '保管密钥有两种方式。任意一种都能打开你的钱包；两种都保留更安全。',
      good: '良好',
      watchOut: '注意',
      pickIf: '适合：',
      seed: {
        tab: '短语',
        what: '按固定顺序排列的 12 个单词。在新手机的 BSV Wallet 中输入它们即可打开钱包，钱包数据也会一并恢复。',
        pro1: '只需保管好一样东西，无需交给任何人',
        pro2: '在新手机上输入很快',
        pro3: '行业标准：其他钱包也能识别',
        con1: '找到这张纸的人可以取走一切',
        con2: '纸和手机一起丢了，资金就没了',
        best: '你有一个安全的地方存放纸张，比如家里的保险柜。'
      },
      slices: {
        tab: '分片',
        what: '你的密钥被切成三个分片。任意两个能打开钱包；单独一个毫无用处。',
        pro1: '没有哪一个地方存有全部',
        pro2: '丢失一个分片也没关系',
        pro3: '小偷找到一个分片也一无所获',
        con1: '需要在三个地方保管三样东西',
        con2: '恢复时需要手边有其中两份',
        best: '你不想只信任一个地方，或希望由你信任的人帮你恢复。'
      }
    },
    briefing: {
      understand: '我知道了',
      availableSoon: '{{label}}（稍后可用）',
      progress: '{{n}} / {{total}}',
      revealPhrase: '显示你的恢复短语',
      revealSlices: '显示你的密钥分片',
      hold: '按住以显示',
      private: {
        title: '你的屏幕私密吗？',
        body: '请在私密的地方，用你自己的手机。没有摄像头，没有屏幕共享，也没有人协助你。',
        button: '我的屏幕是私密的',
        promise: '保持屏幕私密'
      },
      what: {
        titlePhrase: '什么是恢复短语？',
        titleSlices: '什么是密钥分片？',
        bodyPhrase: '12 个单词就是你的钱包。谁拥有它们，谁就能打开钱包和里面的一切。请像保护金钱一样保护它们。',
        bodySlices: '钱包密钥被拆成三份。任意两份就能打开钱包和里面的一切。请像保护金钱一样保护它们。',
        promisePhrase: '保护好你的短语',
        promiseSlices: '保护好你的分片'
      },
      take: {
        title: '任何拿到它的人都能取走你的资金',
        bodyPhrase: '如果有人拿到你的恢复短语，就能转走钱包里的一切，没有人能阻止或撤销。',
        bodySlices: '如果有人拿到你的密钥分片，就能转走钱包里的一切，没有人能阻止或撤销。'
      },
      share: {
        title: '绝不分享',
        bodyPhrase: '不要告诉朋友、家人，或任何自称客服的人。BSV Wallet 绝不会向你索要恢复短语。',
        bodySlices: '不要告诉朋友、家人，或任何自称客服的人。BSV Wallet 绝不会向你索要密钥分片。',
        promise: '绝不分享'
      },
      write: {
        title: '写下来',
        bodyPhrase: '写在纸上。不要截图，也不要保存在手机或电脑里。',
        bodySlices: '每个分片各写在一张纸上，分开存放。不要截图，也不要以电子方式保存。',
        promise: '写在纸上，不要电子保存'
      },
      lose: {
        title: '别弄丢',
        bodyPhrase:
          '如果你丢了这部手机，恢复短语就是找回钱包的途径。两样都丢了，资金就永远没了：没有人能找回。更改 Face ID 或指纹也会从这部手机上移除钱包密钥。此后只有恢复短语能找回钱包。',
        bodySlices:
          '如果你丢了这部手机，密钥分片就是找回钱包的途径。两样都丢了，资金就永远没了：没有人能找回。更改 Face ID 或指纹也会从这部手机上移除钱包密钥。此后只有密钥分片能找回钱包。',
        promise: '别弄丢'
      },
      ready: {
        title: '准备好了吗？',
        bodyPhrase: '你已了解恢复短语是什么、有哪些风险，以及如何妥善保管。',
        bodySlices: '你已了解密钥分片是什么、有哪些风险，以及如何妥善保管。',
        button: '开始吧'
      }
    },
    art: {
      recoveryPhrase: '恢复短语',
      cameras: '摄像头',
      screenSharing: '屏幕共享',
      someoneHelping: '有人协助',
      totalBalance: '总余额',
      sentToSomeone: '发给了别人',
      someoneElse: '别人',
      support: '“客服”',
      scamMessage: '你好！为了检查你的钱包，请把你的 12 个单词发给我。',
      scam: '诈骗',
      friends: '朋友',
      family: '家人',
      screenshot: '截图',
      notesApp: '备忘录应用',
      cloud: '云端',
      wallet: '钱包',
      walletBack: '钱包已找回',
      private: '私密',
      writtenDown: '已抄写',
      neverShared: '绝不分享'
    },
    phraseParts: {
      say: '说“{{word}}”',
      writingLabel: '抄写模式，第 {{from}} 至 {{to}} 个单词',
      writingWords: '第 {{from}}–{{to}} 个单词，共 12 个',
      closeWriting: '关闭抄写模式',
      wroteAll: '完成，我已写下全部 12 个',
      nextFour: '接下来 4 个单词',
      largeLabel: '恢复短语，大字显示',
      yourPhrase: '你的恢复短语',
      prevTip: '上一条提示',
      nextTip: '下一条提示',
      tipOf: '提示 {{n}} / {{total}}'
    },
    encrypt: {
      title: '加密并同步',
      pm: '密码管理器',
      cloud: '云存储',
      protect: '保护备份',
      connect: '连接',
      connectTo: '连接 {{name}}',
      connecting: '正在连接…',
      connectingTo: '正在连接 {{name}}…',
      intro: '我们会用密码锁定你的备份，再保存到你已在使用的应用中。他们无法读取，只有你能。',
      savedPm: '已作为安全笔记保存，与你的密码放在一起。',
      savedCloud: '已作为小型加密文件保存在你的网盘中。',
      pickPassword: '设置一个密码来锁定备份，这样 {{name}} 就无法读取它。请勿丢失：我们无法重置。',
      pickPasswordAnon: '设置一个密码来锁定备份，这样他们就无法读取。别忘了它：我们无法重置。',
      password: '密码',
      repeatPassword: '再次输入密码',
      hidePassword: '隐藏密码',
      showPassword: '显示密码',
      passwordHint: '至少 8 个字符。越长越安全。',
      strength1: '太短',
      strength2: '一般',
      strength3: '良好',
      strength4: '强',
      mismatch: '两次输入的密码不一致。',
      unavailable: '暂不可用',
      unavailableBody: '保存到 {{name}} 将在后续更新中推出。没有保存任何内容。目前请用恢复短语或密钥分片来备份此钱包。',
      approve: '你将在 {{name}} 中批准访问。稍后会自动打开。',
      pointScope: 'BSV Wallet 只能在 {{name}} 中添加和读取它自己的备份，不能访问其他内容。',
      pointPassword: '你的备份密码绝不会离开这部手机。',
      syncNotice: 'BSV Wallet 同步已经为你保存了一份付款和联系人的加密副本。',
      otherWay: '用其他方式备份',
      info: {
        pm: {
          title: '什么是密码管理器？',
          description: '存放所有密码的保险箱。',
          h1: '一个应用，管理所有密码',
          p1: '它会替你记住每个密码并自动填写，你只需记住一个：打开它的密码。',
          h2: '严密加锁',
          p2: '里面的一切在离开你的手机前就已加锁。就连开发它的公司也无法查看。',
          h3: '为什么适合备份',
          p3: '你的备份与密码放在一起，在你使用的每台设备上都能用。换了新手机，登录即可找回。'
        },
        cloud: {
          title: '什么是云存储？',
          description: '你的文件，保存在线上。',
          h1: '随身的文件',
          p1: '它把你的文件保存在互联网上，而不只是手机里，所以手机丢失或损坏后文件仍在。',
          h2: '你很可能已经有了',
          p2: 'iPhone 自带 iCloud Drive，Android 手机自带 Google Drive。Dropbox 两者都能用。',
          h3: '为什么适合备份',
          p3: '我们会先用你的密码锁定备份，因此网盘里的文件对其他人毫无用处。只有你能打开。'
        }
      }
    },
    sync: {
      title: 'BSV Wallet 同步',
      justNow: '刚刚',
      minAgo: '{{n}} 分钟前',
      hourAgo: '{{n}} 小时前',
      dayAgo: '{{n}} 天前',
      line: {
        unavailable: '此版本不可用',
        noSeed: '不可用：此钱包没有恢复短语',
        off: '已关闭。新的付款没有被保存。',
        syncing: '正在同步…',
        offline: '等待网络连接',
        failed: '无法同步。稍后会再次尝试。',
        syncedAt: '已是最新，{{ago}}',
        synced: '已是最新',
        waiting: '正在启动…'
      },
      on: '同步已开启',
      off: '同步已关闭',
      offDetail: '新的付款现在不会被保存。你的同步副本会保留，直到你将其删除。',
      turnOffTitle: '关闭同步？',
      turnOffBody:
        '你的恢复短语可以找回你的资金，但不是全部：没有同步，此钱包的部分历史记录以及花费找零所需的信息无法在新手机上恢复。',
      turnOff: '关闭',
      keysUnreadable: '无法读取你的钱包密钥。请解锁钱包后重试。',
      deleted: '你的同步副本已删除。',
      nothingToDelete: '没有可删除的内容。',
      deleteFailed: '无法删除你的同步副本。请检查网络连接后重试。',
      deleteTitle: '删除你的同步副本？',
      deleteBody: '这将删除同步为此钱包保存的所有内容，并关闭同步。你的资金仍留在钱包中。',
      heroTitle: '永不丢失你的历史记录',
      heroBody:
        '同步会保存此钱包的付款、备注和联系人的加密副本。换新手机或重新安装后，用恢复短语或分片恢复，一切都会回来。',
      pointEncrypted: '使用钱包自己的密钥进行端到端加密。只有你的短语或分片能打开它。',
      pointFree: '免费，且默认开启，除非你关闭',
      pointDelete: '可随时关闭并删除',
      thisWallet: '同步此钱包',
      now: '立即同步',
      planLabel: '套餐：免费。',
      plan: '套餐',
      free: '免费',
      deleting: '正在删除…',
      deleteCopy: '删除同步副本'
    },
    sweep: {
      failed: '某一步中途失败。请先查看活动，再重新查找：仍在旧密钥上的内容会被再次找到。',
      none: '没有转移任何内容。币仍在旧密钥上，因此你可以重试。',
      partial: '只转移了一部分。其余仍在旧密钥上：请重新查找以导入剩余部分。',
      busy: '网络繁忙。请等一分钟再重新查找。',
      tokens_other: '有 {{count}} 个一聪输出看起来像代币，因此留在原处。请保留旧密钥以便取用。',
      dust_other: '有 {{count}} 枚币的价值低于转移手续费，因此留在原处。',
      other_other: '有 {{count}} 个输出不是普通付款，因此留在原处。请保留旧密钥。'
    },
    history: {
      failedTitle: '历史记录未恢复',
      failedBody:
        '同步无法找回钱包的付款和余额。请重试，或不恢复历史记录直接打开钱包。没有历史记录时，钱包在这里可能显示为空，但你的资金仍在区块链上。',
      skip: '不恢复历史记录，继续',
      stillFailed: '同步仍无响应。请一分钟后重试。',
      skipped: '你的钱包已打开，但没有历史记录。你的余额和过往付款在这里可能缺失。你的资金仍在区块链上。',
      restored: '你的付款和联系人已从同步中恢复。',
      restoredUnchecked: '你的历史记录已从同步中恢复，但其中最新的部分无法检查。之后会自动补上。',
      noBackup: '此钱包没有同步历史记录，因此将从头开始。',
      noSeed: '此钱包没有恢复短语，因此没有同步历史记录。它将从头开始。',
      pending: '它的历史记录可能仍在路上。请稍后查看余额和付款。'
    },
    sheet: {
      titleAck: '备份',
      titleSlices: '密钥分片',
      titlePhrase: '恢复短语',
      titleVerify: '检查你的备份',
      titleYourSlices: '你的密钥分片',
      titleCheckSlices: '检查你的分片',
      titleDone: '备份',
      cantConfirm: '无法确认是你本人。准备好后再试。',
      notRecorded: '无法记录你的备份。请检查网络连接后重试。',
      printCancelled: '打印已取消，未保存任何内容。',
      cantSplit: '此钱包的 24 个单词的短语无法拆分成分片。请改用短语备份。',
      twoThings: '备份两样东西',
      needsBoth: '换新手机时两样都需要。',
      partKey: '1 · 你的密钥',
      keyLine: '用于打开你的钱包。保留一个，或两个都保留更稳妥。只有你能做到。',
      showPhrase: '显示我的恢复短语',
      showSlices: '显示我的分片',
      partData: '2 · 你的钱包数据',
      dataLine: '你的付款和联系人，仅凭密钥无法找回。',
      onByDefault: '默认开启',
      syncOff: '已关闭：请开启，或在下方自行保管一份副本',
      exporting: '正在导出…',
      export: '导出副本',
      exportNote: '未加密，请保存在私密的地方。设置 › 高级 可以将其恢复。',
      confirming: '正在确认是你本人…',
      hexIntro: '此钱包是通过密钥恢复的，所以需要写下的是它的密钥。请仔细抄写，每次四个字符。',
      wordsIntro: '每次抄写四个。点按单词可放大查看。',
      showLarge: '大字显示全部单词',
      hideAgain: '再次隐藏',
      copyPhrase: '复制恢复短语',
      printPhrase: '打印恢复短语',
      print: '打印',
      keepingSafe: '妥善保管',
      writtenIt: '我已写下',
      writeFour: '写下来，每次 4 个',
      pickWords: '请选出正确的单词，以证明你已安全保存短语。',
      wordNum: '第 {{n}} 个单词',
      notWord: '这不是第 {{n}} 个单词。请核对你的纸张。',
      saving: '正在保存…',
      confirm: '确认备份',
      slicesIntro: '你的密钥被拆成三份。任意两份就能找回此钱包。\n每个分片会单独打印成一页二维码。',
      sliceOf: '分片 {{n}} / 3',
      keepingThemSafe: '妥善保管',
      printSlices: '打印我的 3 个分片',
      checkPages: '继续之前请检查这几页：三个分片，各带一个二维码。扫描任意两个即可找回此钱包。',
      allPrinted: '3 个分片都已打印。我会把它们放在不同的地方。',
      printAgain: '再次打印',
      backedUp: '钱包已备份',
      doneSlices: '把每个分片放在不同的地方。任意两份就能找回钱包。',
      donePhrase: '请把纸放在安全的地方。你随时可以在这里再次查看这些单词。',
      thisWallet: '此钱包',
      whereToKeep: '存放位置',
      keepSafe1: '确认没有人能看到你的屏幕，包括从身后偷看，或背后的摄像头。',
      keepSafe2: '切勿在网站或应用中输入，也不要分享给任何人。',
      keepSafe3: 'BSV Wallet 的任何人都不会向你索要。',
      keepSafe4: '不要截图。照片可能被误分享。',
      keepSafe5: '复制的单词会留在剪贴板中，其他应用可以读取。写在纸上更安全。',
      slicePlace1: '这片请保管在：家中的纸上',
      slicePlace2: '这片请保管在：密码管理器',
      slicePlace3: '这片请保管在：你信任的人那里',
      sliceHint1: '把一个交给你信任的人，并告诉对方它的用途。',
      sliceHint2: '不要把分片和手机放在一起，也不要放在钱包或包里。',
      sliceHint3: '只用普通标签：不要写“加密货币”或“钱包”。',
      sliceHint4: '每年检查一次，确保你还能找到至少两个。',
      storeHint1: '把纸放在只有你能拿到的地方，比如上锁的抽屉或保险柜。',
      storeHint2: '不要和手机放在一起，也不要放在钱包或包里。',
      storeHint3: '再抄一份，放在别的地方，以防火灾或水灾。',
      storeHint4: '不要标注“加密货币”或“钱包”。普通的纸更不引人注意。',
      storeHint5: '切勿输入到手机或电脑中，备忘录也不行。',
      storeHint6: '告诉你信任的人它放在哪里，但不要告诉对方内容。'
    },
    import: {
      title: '导入钱包',
      titleDone: '钱包已导入',
      titleOld: '来自旧钱包的资金',
      ownBackup:
        '这是 BSV Wallet 的备份，而这部手机上已经有钱包。导入不会替换钱包。要恢复该备份，请先备份此钱包，然后在 设置 › 忘记钱包 中忘记它。',
      electrumSeed:
        '这些单词采用 ElectrumSV 自己的格式，BSV Wallet 无法读取。请在该钱包中，把币发送到你的 BSV Wallet 地址，或导出私钥并在此导入。',
      unrecognised: 'BSV Wallet 无法识别这不是恢复短语或私钥。请检查单词及其顺序。',
      looksKey: '私钥',
      looksPhrase: '{{n}} 个单词的短语',
      looksSlice: '一个密钥分片',
      looksSlices: '{{n}} 个密钥分片',
      kind: {
        w12: '12 词短语',
        w24: '24 词短语',
        key: '私钥',
        slices: '密钥分片'
      },
      example: {
        w12: '显示示例 12 词短语',
        w24: '显示示例 24 词短语',
        key: '显示示例私钥'
      },
      scanYourSlices: '扫描你的密钥分片',
      tapToTry: '{{label}} · 点按尝试',
      watermarkW12: '粘贴你的 12 个单词…',
      watermarkW24: '…或你的 24 个单词…',
      watermarkKey: '…或私钥…',
      watermarkSlices: '…或扫描两个密钥分片',
      watermarkSlicesEg: '三个二维码中的任意两个',
      placeholder: '{{what}}\n\n例如 {{typed}}',
      headHere: '导入你的币',
      head: '找回你的钱包',
      introHere:
        '粘贴另一个 BSV 钱包的恢复短语或私钥，或扫描私钥的二维码。其中的币会转入这部手机上的钱包。这里的任何内容都不会被替换。',
      intro:
        '粘贴你的恢复短语或私钥，或扫描三个密钥分片中的两个，或私钥的二维码。其他 BSV 钱包的单词或密钥也可以：它们的币会转入。',
      whatHave: '你有什么？',
      kindOfBackup: '备份类型',
      fieldLabel: '恢复短语或私钥',
      hideKey: '隐藏密钥',
      showKey: '显示密钥',
      keepGoingHex: '继续输入…私钥有 64 个字符',
      keepGoingKey: '继续输入…这看起来像私钥',
      restoreAnyway: '这是我的 BSV Wallet 单词：仍然恢复该钱包',
      scanSlices: '扫描密钥分片',
      scanQr: '扫描二维码',
      scanKeyHere: '扫描另一个钱包私钥的二维码。',
      biometricRefused: '你的手机不允许保存该钱包。请重试并确认是你本人。',
      importFailed: '无法导入该钱包。请检查你输入的内容后重试。',
      openFailed: '无法打开该钱包，请重试。',
      needWallet: '请先创建一个钱包。然后在 你的钱包 › 导入钱包 中导入此密钥，其中的币就会转入。',
      noNetwork: '此网络上无法导入私钥。',
      wrongNetwork: '该密钥属于 {{key}}，而此钱包在 {{wallet}} 上。请先在设置 › 高级中更改网络。',
      keyOnlyUnmovable: '该密钥只有无法转移的币：代币，或金额小于手续费的币。',
      keyNoCoins: '该密钥没有可导入的币。',
      keyCheckFailed: '暂时无法检查该密钥。没有任何更改。请检查网络连接后重试。',
      wordsCheckFailed: '暂时无法检查这些单词。没有任何更改。请检查网络连接后重试。',
      recheckFailed: '暂时无法检查，请一分钟后重试。',
      notSlice: '这不是密钥分片。',
      sliceScanned: '已扫描分片 {{n}} / {{total}}。请再扫描一个。{{hint}}',
      scanOne: '扫描密钥分片或私钥的二维码。{{hint}}',
      nothingLeft: '没有可导入的内容了',
      noCoinsFound: '未找到币',
      wordsOnlyUnmovable: '这些单词只有代币，或金额小于转移手续费的币。没有任何更改。',
      wordsNoCoins: '没有更早的钱包在这些单词名下持有币。没有任何更改。',
      nowhere: '无处可查',
      oldFromKey: '此钱包由私钥而非单词创建，因此没有更早的钱包在其名下保留币。',
      oldNoNetwork: '此网络上无法查找旧币。',
      nothingFound: '未找到任何内容',
      oldOnlyUnmovable: '在更早的钱包中，这些单词名下只有代币，或金额小于转移手续费的币。',
      oldNoCoins: '没有更早的钱包在此钱包的单词名下持有币。',
      didntFinish: '未能完成',
      lookFailed: '暂时无法完成查找。没有任何更改。请一分钟后重试。',
      looking: '正在查找你的币',
      checkingOld: '正在检查你的短语可以打开的旧钱包。',
      foundSoFar: '目前已找到 {{amount}}',
      takesMinute: '这可能需要一分钟。旧钱包会把币放在很多地方，每一处都要检查。目前尚未做任何更改。',
      found: '找到 {{amount}}',
      yourWallet: '你的钱包',
      previewRestore: '这些单词来自另一个钱包。它们会成为你这部手机上的钱包，其持有的币会转入其中。',
      previewKey: '此密钥来自另一个钱包。它的币会转入 {{name}}，密钥本身不会保留。',
      previewOld: '旧钱包把这些币放在了此钱包的单词之下。它们会转入 {{name}}。',
      previewWords: '这些单词来自另一个钱包。它的币会转入 {{name}}。这部手机上的任何内容都不会被替换。',
      from: '来自 {{name}}',
      coinsFound: '已找到币',
      feeAbout: '网络手续费，约',
      into: '导入到',
      yourPhoneWallet: '这部手机上的钱包',
      youGet: '你将收到约',
      staysKey_other: '有 {{count}} 个输出保持原样：代币，或金额小于手续费的币。请保留旧密钥以便取用。',
      staysWords_other: '有 {{count}} 个输出保持原样：代币，或金额小于手续费的币。请保留旧单词以便取用。',
      spendsKey: '这会花掉此密钥上的每一枚币。此后请勿再使用该密钥：之后发给它的付款不会到达此钱包。',
      spendsWords:
        '这会花掉这些单词对应的每一枚币。此后请勿再使用这些单词或其来源钱包：之后发到那里的付款不会到达此钱包。',
      bringIn: '导入',
      oneDevice: '只在一台设备上使用此钱包',
      stopPhrase: '继续之前，请在其他所有设备上停止使用此恢复短语。恢复后，只在这部手机上使用它。',
      stopWallet:
        '继续之前，请在其他所有设备上停止使用此钱包。恢复后，只在这部手机上使用它，无论你是用助记词、私钥还是密钥分片恢复的。',
      multiDevice: '在多台设备上使用同一个钱包，可能导致付款和余额无法正常工作。请妥善保管你的恢复备份。',
      promisePhrase: '我不会在其他任何设备上继续使用此恢复短语。',
      promiseWallet: '我不会在其他任何设备上继续使用此钱包。',
      restore: '恢复钱包',
      moving: '正在转移你的币',
      keepOpen: '在完成之前，请保持 BSV Wallet 打开。',
      movedSoFar: '已转移 {{amount}}',
      onItsWay: '{{amount}} 正在转入',
      sweptNote: '转入 {{name}}。网络费用：{{fee}}。它会显示在活动记录中，并像普通付款一样确认。',
      lookAgain: '再查一次',
      restoring: '正在恢复你的钱包',
      stepSlices: '正在合并你的密钥分片',
      stepWords: '正在核对你的 {{n}} 个单词',
      stepKey: '正在检查你的私钥',
      stepFinding: '正在查找你的钱包',
      stepHistory: '正在恢复余额和历史记录',
      stepReady: '钱包已就绪',
      historyOf: '历史记录 {{n}} / {{total}}',
      isBack: '{{name}} 回来了',
      yourWalletCap: '你的钱包',
      syncBackup: '同步备份',
      syncBackupState: 'Sync 备份：{{state}}',
      notBackup: '不是备份',
      checking: '正在检查',
      nothing: '无',
      state: {
        notBackup: '不是备份',
        checking: '检查中',
        waiting: '等待中'
      },
      rowState: '{{name}}，路径 {{path}}：{{value}}',
      foundCoins_other: '找到 {{count}} 枚币 · {{amount}}',
      sweeping: '正在清扫',
      sent: '已发送',
      failed: '失败',
      nothingToMove: '没有可转移的内容',
      transaction: '交易',
      transactionOf: '交易 {{n}} / {{total}}',
      coinCount_other: '{{count}} 枚币',
      lineLabel: '{{label}}：{{value}}'
    }
  },
  prefs: {
    paidToast: {
      named: '{{name}} 向你付款',
      anon: '你收到了付款',
      justNow: '刚刚到账',
      withNote: '“{{note}}” · 刚刚到账',
      inActivity: '现已显示在你的活动中'
    },
    notifyPrompt: {
      title: '通知',
      heading: '收到付款时获得通知',
      body: '接下来，手机会请求允许通知。这样 BSV Wallet 就能在付款到账的瞬间通知你，即使应用已关闭。'
    },
    about: {
      title: '为什么选择 BSV Wallet',
      heading: '像消息一样流动的资金。',
      sub: '比信用卡付款更快、更便宜，而且只有你持有。',
      foundOdd: '发现异常？',
      versus: {
        cost: {
          value: '<1 美分',
          label: '每笔付款',
          rival: '信用卡：',
          rivalValue: '3% + 30¢'
        },
        speed: {
          value: '几秒',
          label: '结算时间',
          rival: '信用卡：',
          rivalValue: '数天'
        },
        details: {
          value: '0',
          label: '个人信息',
          rival: '其他：',
          rivalValue: '邮箱、身份证件'
        }
      },
      reasons: {
        instant: {
          title: '即时到账，像现金一样',
          body: '资金随时随地几秒内到账。'
        },
        cheap: {
          title: '留住更多资金',
          body: '每笔付款不到一美分，而不是信用卡的 3% + 30 美分。'
        },
        handle: {
          title: '无需加密货币知识',
          body: '向 @john 这样的用户名付款，而不是一长串地址。'
        },
        yours: {
          title: '完全属于你',
          body: '无需邮箱、手机号或证件。只有你持有密钥。'
        },
        locked: {
          title: '只为你上锁',
          body: '手机的 Face ID 或密码守护着密钥。'
        },
        alerts: {
          title: '随时掌握动态',
          body: '每笔付款到账的瞬间，都会收到提醒。'
        }
      }
    },
    help: {
      title: '帮助与支持',
      description: '解答大家最常问的问题。',
      quickHeading: '快速解答',
      feedbackTitle: '发送反馈',
      feedbackBody: '告诉团队哪些好用，哪些不好用',
      foundOdd: '发现异常？',
      payments: {
        q: '付款需要多长时间？',
        a: 'BSV Wallet 用户之间的付款无论何时都在几秒内到账。在结算之前，活动会显示每笔付款的真实状态。'
      },
      fees: {
        q: '手续费是多少？',
        a: 'BSV Wallet 不收取发送或接收的费用。每笔付款会产生少量网络手续费，通常远低于一美分。'
      },
      safe: {
        q: '我的资金安全吗？',
        a: '只有你持有钱包的密钥。它们在这部手机上，受 Face ID 或密码保护，你的恢复短语或密钥分片可在另一部手机上把它们找回来。BSV Wallet 无法查看或转移你的资金。'
      },
      newPhone: {
        q: '如何换到新手机？',
        a: '在新手机上，点按“以前用过 BSV Wallet？登录”，然后输入你的恢复短语或扫描两个密钥分片。同步会找回你的付款和联系人。'
      },
      wrongPerson: {
        q: '我把钱发给了错误的人',
        a: '付款一旦发出就无法撤销，请让对方退回。仍在等待发送的付款，可在活动中的详情里取消。'
      },
      yubikey: {
        q: '哪些 YubiKey 可用于我的保险库？',
        a: '请使用支持 NFC 的 YubiKey，将其轻触手机背面。iPhone 只能通过 NFC 读取 YubiKey。只能插入 USB-C 的密钥适用于 Android，但无法在 iPhone 上打开你的保险库。如果你将来可能使用 iPhone，请至少设置一把 NFC 密钥。'
      }
    },
    forget: {
      title: '确定吗？',
      questionAll: '忘记此设备上全部 {{total}} 个钱包？',
      questionOne: '忘记此设备上的这个钱包？',
      points: {
        safe: {
          title: '你的资金依然安全。',
          body: '资金在区块链上，而不是这部手机上。'
        },
        phrase: {
          title: '恢复短语是唯一的找回途径。',
          body: '它的 12 个单词（或其两个密钥分片）可在任何手机上恢复它，以及由它创建的所有钱包。'
        },
        startOver: {
          title: '你将重新开始。',
          body: '应用会回到欢迎界面。'
        }
      },
      notBackedUp: '此钱包尚未备份。',
      notBackedUpBody: '没有恢复短语，资金就没了。',
      backUpNow: '立即备份',
      confirmAll: '我已备份这些钱包共用的恢复短语',
      confirmOne: '我已备份此钱包的恢复短语',
      buttonAll: '忘记所有钱包',
      buttonOne: '忘记钱包',
      toastAll: '此设备上的所有钱包已被忘记',
      toastAllBody: '你可以随时用恢复短语把它们找回来。',
      toastOne: '此设备上的钱包已被忘记',
      toastOneBody: '你可以随时用恢复短语把它找回来。',
      failed: '无法从这部手机上完全移除该钱包，请重试。'
    },
    remove: {
      titleBlocked: '暂时无法忘记 {{name}}',
      titleAsk: '忘记 {{name}}？',
      body: '{{name}} 将从这部手机上移除，你的其他钱包保持不变。它里面没有资金，你的恢复短语可以把它找回来。',
      handleNote: '它的用户名 {{handle}} 将被释放。30 天内其他人无法申领；之后任何人都可以。',
      button: '忘记 {{name}}',
      toast: '此设备上的 {{name}} 已被忘记',
      toastBody: '你的恢复短语可以把它找回来。',
      problem: {
        funds: '它仍持有资金或稳定币。请先把它们转到另一个钱包。',
        pending: '有一笔付款仍在处理中，或正在等待发送或入账。请在全部完成后再试。',
        network: '它在另一个网络上也持有资金或未完成的付款。请切换到那个网络，在那里清空，然后重试。',
        check: '无法检查此钱包，因此没有移除任何内容。请重试。',
        offline: '请联网后再忘记钱包。',
        handle: '无法释放它的用户名，或对它的更改仍在完成中。请检查网络连接后重试。没有移除任何内容。',
        failed: '无法忘记此钱包，请重试。'
      }
    },
    currency: {
      titleAsking: '用哪种货币？',
      descriptionAsking: '收据和对账单会按当日汇率折算比特币。请选择你记账所用的货币。之后可在设置中更改。',
      title: '显示币种',
      description: '你的总余额和换算金额将以此币种显示。',
      toast: '总额现以 {{code}} 显示',
      rowLabel: '{{name}}，{{code}}',
      thisPhone: '这部手机 · {{code}}'
    },
    export: {
      title: '导出用于记账',
      description: '此钱包的付款记录，以可分享的文件形式导出。',
      headingPeriod: '时段',
      headingPayments: '付款',
      headingAmounts: '金额',
      headingFormat: '格式',
      headingRecent: '最近',
      periods: {
        last30: '最近 30 天',
        thisYear: '今年',
        allTime: '全部时间',
        custom: '自定义范围'
      },
      types: {
        all: '全部付款',
        received: '已收到',
        sent: '已发送'
      },
      formats: {
        csv: {
          label: '电子表格（CSV）',
          hint: '可在 Excel、Numbers 或 Google 表格中打开'
        },
        pdf: {
          label: '对账单（PDF）',
          hint: '用于阅读、打印或转发'
        }
      },
      inCurrency: '以 {{code}} 计',
      inMoney: '以货币计',
      inBsv: '以 BSV 计',
      preparing: '正在准备…',
      counting: '正在统计…',
      nothing: '没有可导出的内容',
      exportCount_other: '导出 {{count}} 笔付款',
      ready: '导出已就绪',
      saved_other: '已将 {{count}} 笔付款保存为 {{format}}。',
      setsAgain: '将重新设置这些',
      showBitcoinOnly: '仅显示比特币',
      range: '{{from}} – {{to}}',
      start: '开始',
      today: '今天',
      recentLine_other: '{{wallet}} · {{count}} 笔付款 · {{when}}',
      none: '没有可导出的付款',
      failed: '无法生成导出文件，请重试。'
    },
    statement: {
      documentTitle: 'BSV Wallet 对账单',
      kind: '账户对账单',
      wallet: '钱包',
      period: '期间',
      network: '网络',
      networkMain: 'Bitcoin SV 主网',
      networkTest: 'Bitcoin SV 测试网',
      made: '生成于 {{date}}',
      received: '已收到',
      sent: '已发送',
      net: '净额',
      balanceToday: '今日余额',
      running: '账户对账单 · {{wallet}} · {{period}}',
      thisWallet: '此钱包',
      columnDate: '日期',
      columnPayment: '付款',
      columnCounterparty: '对方',
      columnStatus: '状态',
      fee: '费用 {{amount}}',
      netForPeriod: '期间净额',
      paymentCount_other: '{{count}} 笔付款',
      theStart: '起始',
      today: '今天',
      range: '{{from}} – {{to}}',
      paymentSent: '付款已发送',
      paymentReceived: '已收到付款',
      footMade: '由 BSV Wallet 于 {{date}} 在这部手机上根据此钱包自己的记录生成。',
      footPublic: '这里的每笔付款都在公开的区块链上：每笔下方的标识符就是它的交易，任何人都可以查询。',
      footRateToday: '以 {{currency}} 计的数字，使用这部手机在付款时记录的汇率；没有记录的，则使用今日汇率。',
      footRateEach: '以 {{currency}} 计的数字，按这部手机在每笔付款时记录的汇率折算。',
      footBitcoin: '每个金额旁边的比特币数字，就是区块链记录的精确数值。',
      footPending: '仍在途中的付款也已计入，并已标注。',
      csv: {
        date: '日期',
        direction: '方向',
        description: '说明',
        counterparty: '对方',
        counterpartyId: '对方 ID',
        feeSatoshis: '费用（satoshis）',
        status: '状态',
        transactionId: '交易 ID',
        received: '已收到',
        sent: '已发送'
      }
    },
    advanced: {
      title: '高级设置',
      description: '网络、广播和开发者工具',
      network: '网络',
      switching: '正在切换…',
      arc: 'ARC 端点',
      messageBox: '消息箱服务器',
      off: '关',
      configured: '已配置',
      autoSpend: '自动支出限额',
      trust: '信任网络',
      check: '检查钱包',
      storage: '存储',
      checking: '正在检查…',
      importData: '导入钱包数据',
      importing: '正在导入…',
      fromExport: '来自导出文件',
      debugging: '调试',
      debuggingValue: '日志和任务',
      onNetwork: '现在使用{{network}}',
      switchFailed: '网络没有更改，请重试。',
      importFailed: '该文件未能导入。',
      networkDescription: '测试网和 teratest 的币没有价值：仅用于试用付款。',
      arcDescription: '{{network}}交易的广播地址。',
      needsToken: '需要令牌',
      customUrl: '自定义 URL',
      apiToken: 'API 令牌',
      optional: '可选',
      apply: '应用',
      resetDefault: '重置为默认',
      tokenAgain: '请为新端点重新输入 API 令牌',
      saveFailed: '未能保存，请重试。',
      resetFailed: '未能重置，请重试。',
      boxDescription: '向用户名发送和接收付款时需要。',
      serverUrl: '服务器 URL',
      useDefault: '使用默认值',
      useNone: '不使用服务器',
      spendDescription: '已连接的网站每次最多可在不询问你的情况下支出此金额。设为 0 即关闭。',
      amount: '金额（{{unit}}）',
      zeroAmount: '0 {{unit}}'
    },
    appIcons: {
      dragon: '龙'
    },
    feedback: {
      topics: {
        payments: '支付',
        speed: '速度',
        design: '设计',
        missing: '缺少某些功能',
        other: '其他'
      },
      thanks: '谢谢你！',
      ratingsLater: 'BSV Wallet 上架应用商店后即可评分。',
      enjoying: '喜欢 BSV Wallet 吗？',
      askBody: '告诉我们你的想法。你的反馈会让 BSV Wallet 变得更好。',
      love: '我很喜欢',
      dislike: '我不喜欢',
      thanksNote: '感谢你的反馈',
      thanksNoteBody: '反馈会直接发给我们的团队。',
      saveFailed: '无法保存',
      saveFailedBody: '请稍后重试。',
      titleHelp: '发送反馈',
      titlePrompt: '很抱歉听到这个消息',
      bodyHelp: '哪些好用，哪些不好用？反馈会直接发给我们的团队。',
      bodyPrompt: '有什么地方不好用？反馈会直接发给我们的团队。',
      placeholder: '告诉我们更多（可选）',
      moreLabel: '告诉我们更多',
      send: '发送反馈'
    },
    signin: {
      notCode: '这不是登录二维码。',
      expired: '此二维码已过期。请向网站索取新的。',
      cantUseWhy: '无法使用此二维码：{{reason}}',
      cantUse: '无法使用此二维码。'
    },
    address: {
      title: '你的 BSV 地址',
      description: '适用于无法使用你的付款链接的钱包或服务。',
      makeFailed: '无法生成你的地址，请重试。',
      testnetWarn: '测试网地址：请勿向此处发送主网的币',
      brought: '已有 {{amount}} 存入你的钱包',
      nothingNew: '此地址暂无新的付款',
      checkFailed: '暂时无法检查该地址。请稍后重试。',
      copiedTest: '地址已复制。仅限测试网，不可用主网的币',
      copied: '地址已复制',
      qrLabel: '二维码。点按可复制你的地址 {{address}}',
      copyLabel: '复制你的地址，{{address}}',
      note: '仅限 BSV。付款会自动到账。这个地址不会变，分享一次即可反复使用。旧地址仍然有效。',
      noteTest: '测试网地址。仅限 BSV。付款会自动到账。这个地址不会变，分享一次即可反复使用。旧地址仍然有效。',
      receivedHere: '此处已收到 {{amount}}',
      checking: '正在检查…',
      checkNow: '立即检查付款'
    },
    setupClip: {
      ios: '一段录屏：依次进入设置、应用、Safari、扩展，每点按一行都会圈出',
      android: '一段录屏：用此钱包为 Chrome 中的页面付款。页面发出请求，钱包显示请求内容，你批准，然后返回浏览器'
    }
  },
  vaultPqc,
  vault: {
    title: '保险库',
    firstWalletOnly: '保险库仅限这部手机上的第一个钱包使用。',
    page: {
      setupInfo: '你的保险库把储蓄放在 YubiKey 之后。没有它们中的一把贴近手机并轻触其触点，任何资金都无法转出。',
      overviewInfo: '与日常支出分开的储蓄。转入或转出资金需要你的一把 YubiKey。',
      backUpFirst: '请先备份此钱包。找回保险库靠的是它的恢复短语。',
      connectTitle: '连接你的 YubiKey',
      connectBody: '你的保险库需要用 YubiKey 打开。你需要设置两把，一把日常使用，一把备用，请放在安全的地方。',
      whatsAYubiKey: '什么是 YubiKey？',
      aboutKeyDescription: '一种小型硬件密钥，用来证明确实是你本人。',
      seeYubikeys: '在 yubico.com 查看 YubiKey',
      setUp: '设置您的保险库',
      restoreExisting: '恢复你已有的保险库',
      inYourVault: '你的保险库中',
      inYourVaultHidden: '你的保险库中，已隐藏',
      inYourVaultAmount: '你的保险库中，{{amount}} BSV',
      protectedBy: '由你的 YubiKey 保护',
      recentMoves: '最近的转移',
      keysAndRecovery: '密钥与恢复',
      moveIn: '转入资金',
      takeOut: '取出资金',
      movedToVault: '已转入保险库',
      movedToSpending: '已转到日常支出'
    },
    choose: {
      terms: '保险库用你自己的 YubiKey 锁住资金。其中任何一把都能打开它。',
      title: '选择你的保护方式',
      body: '对这个保险库，你只需选择一次。',
      how: '它如何保护你',
      limit: '需要了解',
      use: '使用方式',
      pick: '适合你，如果',
      ecdsa: {
        name: 'ECDSA 加 YubiKey',
        line: '密钥永远不会离开你的 YubiKey。',
        what: '什么是 ECDSA？',
        how: 'ECDSA 是目前保护大多数数字货币的签名方式。YubiKey 保存密钥，从不交出。手机把付款发给它，YubiKey 返回一个签名。手机上的恶意软件没有密钥可偷。',
        limit: '足够强大的量子计算机，或尚未公开的漏洞，将来可能攻破 ECDSA。目前没有已知的人能做到。',
        use: '每次取出资金时，你要输入密钥的 PIN 并触摸密钥。以后可以添加或更换密钥。',
        pick: '你最在意的是密钥不出现在手机上。'
      },
      pqc: {
        name: '后量子',
        line: '为抵御量子计算机而设计。',
        what: '什么是后量子密码学？',
        how: '这是为抵御量子计算机而设计的密码学。这个保险库在常用签名之外，再加上一个基于哈希的签名。只有两者齐备资金才能转移，因此仅攻破 ECDSA 打不开保险库。',
        limit:
          '这个签名由手机生成，而不是 YubiKey。在设置时和每次取出资金时，机密信息会短暂存在于手机内存中。那一刻手机上的恶意软件可能会复制它们。',
        use: '碰一下密钥即可取出资金，无需 PIN。密钥在设置时选定，以后不能添加或更换。设置还会清除每把密钥触摸槽中的内容。',
        pick: '比起手机上的恶意软件，你更担心 ECDSA 被攻破。'
      },
      restoreTitle: '你想恢复哪个保险库？'
    },
    aboutKey: {
      money: {
        h: '保管你资金的钥匙',
        p: 'YubiKey 是 Yubico 制造的小型设备，大小和家门钥匙差不多。它可以插入 USB-C，或贴近手机轻触（NFC）。在 iPhone 上只能使用轻触方式，因此如果你有可能使用 iPhone，请选择带 NFC 的密钥。它没有电池，也无需充电。'
      },
      opens: {
        h: '它如何打开你的保险库',
        p: '把它贴在手机背面或插入手机，输入它的 PIN，然后在它闪烁时轻触金色触点。这一下轻触就是批准：没有密钥在手，保险库就保持关闭。'
      },
      safer: {
        h: '为什么更安全',
        p: '里面的机密无法被复制、被钓鱼或被应用读取。即使有人拿到你的手机和密码，没有密钥也打不开保险库。'
      },
      which: {
        h: '该买哪一种',
        p: '请选择带 NFC 的 YubiKey 5。只能插入 USB-C 的密钥无法用于 iPhone。你需要设置两把，这样丢失一把也不会把你锁在外面：请把备用的放在安全的地方。'
      }
    },
    eligibility: {
      noMnemonic: '保险库需要由恢复短语创建的钱包。此钱包是通过密钥恢复的，因此无法拥有保险库。',
      unknown: '无法检查此钱包，请重试。'
    },
    scan: {
      button: '在区块链上扫描存入',
      scanning: '正在扫描区块链…',
      again: '重新扫描',
      noneTitle: '未找到保险库',
      noneBody: '区块链上没有此钱包的保险库存入。',
      apartTitle_other: '找到 {{count}} 个保险库，但未恢复',
      apartBody: '它们已被分开列在下方。没有从中恢复任何内容。',
      unreachableTitle_other: '找到 {{count}} 笔你的密钥无法打开的存入',
      unreachableBody: '它们属于更早的设置。没有从中恢复任何内容。',
      pendingTitle_other: '{{count}} 笔存入正在等待确认',
      pendingBody: '请在几分钟后确认完成时再次扫描。',
      foundTitle_other: '找到 {{count}} 笔存入',
      foundBody: '它们已回到你的保险库。存入资金前，请先检查你的密钥。',
      incompleteTitle_other: '无法检查区块链上的 {{count}} 处',
      incompleteBody: '部分存入可能尚未显示。没有任何更改。请稍后重新扫描。',
      groupsConflict: '与此钱包匹配的保险库',
      groupsApart: '已分开列出。这些没有被恢复。',
      conflictTitle: '有多个保险库与此钱包匹配',
      conflictBody: '没有恢复任何内容。请用你的一把密钥恢复，这样该密钥能打开的保险库就是你找回的那个。',
      needsKeyTitle: '已找到保险库',
      needsKeyBody: '请轻触其中一把密钥来恢复它。',
      groupsNeedKey: '已在区块链上找到。尚未恢复任何内容。',
      unreachable_other: '找到 {{count}} 笔你的所有密钥都无法打开的存入。它们属于更早的设置。',
      ignoredSmall_other: '已忽略 {{count}} 笔发到你保险库地址的极小额付款。',
      twoSentences: '{{first}}。{{second}}',
      threeSentences: '{{first}}。{{second}}{{third}}',
      date: '{{year}}年{{month}}{{day}}日',
      months: {
        jan: '1月',
        feb: '2月',
        mar: '3月',
        apr: '4月',
        may: '5月',
        jun: '6月',
        jul: '7月',
        aug: '8月',
        sep: '9月',
        oct: '10月',
        nov: '11月',
        dec: '12月'
      },
      groupDeposits_other: '{{count}} 笔存入，创建于 {{created}}',
      groupKeys: '密钥：{{names}}'
    },
    progress: {
      checked_other: '已检查 {{count}} 处 · {{percent}}%'
    },
    setupScan: {
      checking: '正在区块链上查找你的保险库…',
      slow: '扫描可能需要几分钟。运行期间请保持应用打开。',
      checkingSlow: '正在区块链上查找你的保险库…扫描可能需要几分钟。运行期间请保持应用打开。',
      scanningSlow: '正在扫描区块链…扫描可能需要几分钟。运行期间请保持应用打开。',
      lastScan: '上次扫描：{{when}}',
      restore: '恢复你的保险库',
      setUpAnyway: '仍然设置新的保险库',
      anywayTitle: '不完整检查就设置？',
      anywayBody: '我们无法检查整个区块链。如果你已经有保险库，请先恢复它。第二个保险库不会转移第一个保险库中的资金。',
      anywayGo: '仍然设置',
      anywayBack: '重新扫描',
      notScannedTitle: '不扫描就设置？',
      notScannedBody:
        '尚未在区块链上查找更早的保险库。如果你已有保险库，请先恢复它。第二个保险库不会转移第一个中的资金。',
      notScannedBack: '先扫描',
      oldScanTitle: '不重新扫描就设置？',
      oldScanBody:
        '区块链上次检查是在 {{when}}。如果你在那之后创建过保险库，请先恢复它。第二个保险库不会转移第一个中的资金。'
    },
    restore: {
      title: '恢复你的保险库',
      intro: '你的恢复短语会在区块链上找到你的保险库，再用你的一把 YubiKey 恢复它。',
      withKey: '用密钥恢复',
      withKeyBody: '请将你的一把密钥靠近手机。该密钥能打开的保险库，就是你要找回的那个。',
      withKeyTxids: '从这些 ID 恢复',
      withKeyTxidsBody: '请将你的一把密钥靠近手机。它会恢复这些交易中的存入。',
      pinLabel: '密钥 PIN',
      useThisOne: '使用这一个',
      restored_other: '已恢复 {{count}} 笔存入',
      keyChecked: '密钥已检查。你的保险库已就绪。',
      forgetTitle: '在这部手机上忘记此设置',
      forgetBody: '这只会从这部手机上移除保险库。你的资金仍在区块链上，重新扫描即可找到。',
      forgetConfirm: '忘记',
      forgetDone: '这部手机上的设置已被忘记',
      phaseScanning: '正在扫描区块链…',
      phaseConnecting: '请将密钥靠近手机。',
      phaseCheckingPin: '正在读取您的密钥…',
      phaseTouch: '密钥闪烁时，请轻触其金色触点。'
    },
    txid: {
      title: '从交易 ID 恢复',
      body: '如果扫描无法读取某个地址，请在区块浏览器中查找。粘贴每笔向它付款的交易的 ID。',
      label: '交易 ID',
      placeholder: '每行一个 ID',
      explorer: '查找此地址',
      button: '从这些 ID 恢复',
      none: '请至少粘贴一个交易 ID。',
      invalid_other: '其中 {{count}} 个不是交易 ID。交易 ID 由 64 个字母和数字组成。',
      tooMany: '一次最多使用 {{max}} 个 ID。'
    },
    key: {
      checked: '已检查',
      notChecked: '尚未在这部手机上检查',
      checkKey: '检查密钥',
      checkOneFirst: '请先检查你的一把密钥。只有已检查的密钥才能签名。',
      uncheckedNotice: '这些密钥尚未在这部手机上检查：{{names}}。存入资金前请逐一检查，或将其移除。',
      discardBody: '密钥仍保存在 YubiKey 上。你可以再次添加。',
      fullBody: '保险库最多锁定到五把密钥。请移除一把你不再使用的密钥。新密钥会同时被激活。',
      stagedStatus: '尚未生效',
      activateRelock: '激活（需要重新锁定）',
      activateEmpty: '请用你的一把密钥确认',
      discardStaged: '移除此密钥',
      activatedToast: '新密钥已激活。',
      activateBody: '只有完成这一步后，新密钥才能打开此保险库。',
      activateWait: '正在检查保险库中的内容…',
      dropTitle: '舍弃未检查的密钥？',
      dropBody: '这些密钥尚未在这部手机上检查：{{names}}。保险库中剩余的资金将无法再用它们打开。',
      dropCheckFirst: '先检查密钥',
      blockedBody: '新的锁需要两把已检查的密钥。请全部提取，或添加新密钥。',
      depositBody: '存入资金前请检查这些密钥：{{names}}。',
      continueWithout: '不带它们继续',
      checkAnother: '检查另一把密钥',
      addKey: '添加密钥',
      withdrawAll: '全部取出',
      removeBalanceUnknown: '尚不知道保险库的余额。请稍后重试。',
      removeNeedsChecked: '移除此密钥后，这部手机上已检查的密钥将少于两把。请先检查另一把密钥，再移除这把。'
    },
    reset: {
      affirm: '如果重置，使用此密钥的保险库中的任何资金都将永久丢失。',
      checking: '正在区块链上查找此密钥可打开的保险库…',
      fundsTitle: '此密钥可打开一个保险库',
      fundsBody_other: '此密钥可以打开 {{count}} 笔存入（{{amount}}）。请恢复该保险库，而不是重置密钥。',
      restore: '恢复此保险库',
      unknownTitle: '无法检查区块链',
      unknownBody: '密钥未被更改。请重试。如果不检查就重置，它所打开的任何保险库都将永久丢失。',
      resetAnyway: '仍然重置'
    },
    keys: {
      info: '用来打开你保险库的 *YubiKey*。请至少保留*两把*，这样丢失一把也不会把你锁在外面。你的恢复短语可以把保险库找回到新手机上，但只有这些密钥能打开它。',
      addKey: '添加密钥',
      tapToForget: '点按以忘记它们',
      tapToRelock: '点按以重新锁定',
      rowAdded: '{{status}} · 添加于 {{date}}',
      rowTap: '{{status}} · 点按查看选项',
      exportData: '导出钱包数据',
      disableTitle: '停用保险库',
      disableSub: '清空之后才能停用。将在这部手机上忘记这些密钥。',
      renameTitle: '重命名密钥',
      keyName: '密钥名称',
      proveTitle: '验证此密钥',
      recovery: '恢复',
      relockTitle: '重新锁定你的保险库',
      activateTitle: '激活新密钥',
      activateNow: '立即激活',
      relockNow: '立即重新锁定'
    },
    move: {
      title: '转移资金',
      intoVault: '转入保险库',
      outOfVault: '转出保险库',
      spending: '日常支出',
      vault: '保险库',
      amountLabel: '金额（BSV）',
      spendingBalance: '日常支出：{{amount}}',
      vaultBalance: '你的保险库中：{{amount}}',
      all: '全部',
      limits: '至少 {{min}} BSV。网络手续费约为 {{fee}} BSV。',
      keyToTap: '你要轻触的密钥',
      keyBeingRemoved: '正在移除一把密钥。请先在“密钥与恢复”中完成。',
      mainnetOnly: '仅主网可向保险库存入资金。',
      waiting: '正在等待你的密钥…',
      moveIn: '将 {{amount}} BSV 转入保险库',
      enterAmount: '输入金额',
      takeAllOut: '全部取出',
      takeOut: '取出 {{amount}} BSV',
      movedIn: '已将 {{amount}} BSV 转入你的保险库',
      movedOut: '已将 {{amount}} BSV 转到日常支出'
    },
    browser: {
      title: '在 {{browser}} 中使用此钱包',
      blurbIos: '开启两个开关，只需一次。之后 Safari 中的任何页面都可以请求此钱包付款。',
      blurbAndroid: '无需设置。Chrome 中的页面可以请求此钱包付款，你在这里回应。',
      safariStep1: '按照视频进入<ui>设置 › App › Safari › 扩展</ui>，并打开 <ui>BSV Wallet</ui>。',
      safariStep2: '打开它，将<ui>允许访问</ui>设为<ui>始终允许</ui>。在此之前，Safari 会对所有页面隐藏该钱包。',
      chromeFlow: '在支持 BSV 的网站上，选择用此钱包付款。Chrome 会把请求交给钱包，你在这里批准，然后直接返回。',
      chromeNotify:
        '第一次使用时，Android 会询问是否允许此钱包向你发送通知。这样在你使用 Chrome 时，它才能告诉你有页面在等待。若拒绝，请求会一直等到你下次打开钱包。',
      chromeVersion:
        '需要 Chrome 142 或更高版本。Android 无法证明你实际所在的网站，所以每个请求都显示为未验证，视频中也是如此。批准前请先阅读。',
      assure: '页面只能发出请求，由你在这里批准。'
    },
    requests: {
      callsThemselves: '自称“{{name}}”',
      notInContacts: '{{name}} · 不在你的联系人中',
      failed: '未能完成，请稍后重试。',
      youRequested: '你向 {{who}} 发出了请求',
      requestsYou: '{{who}} 的请求',
      rowLabel: '{{title}}，{{amount}}，{{subtitle}}',
      rowStatus: {
        pending: '等待中',
        paid: '已支付',
        declined: '已拒绝',
        cancelled: '已取消'
      },
      header: '请求',
      pill: {
        pending: '等待付款',
        paid: '已支付',
        declined: '已拒绝',
        cancelled: '已取消'
      },
      state: {
        pendingOut: '等待对方付款',
        pendingIn: '等待你付款',
        paidOut: '已支付',
        paidIn: '你已支付',
        declinedOut: '对方已拒绝',
        declinedIn: '你已拒绝',
        cancelledOut: '你已取消',
        cancelledIn: '对方已取消'
      },
      amountStatus: '{{amount}}，{{status}}',
      claimedPaid: '对方称已付款：尚未到账',
      factStatus: '状态',
      factAsked: '请求时间',
      factPaid: '已支付',
      factClosed: '关闭时间',
      factNote: '备注',
      pay: '支付 {{amount}}',
      decline: '拒绝',
      remind: '提醒 {{name}}',
      cancelRequest: '取消请求',
      declinedToast: '{{name}} 将看到你已拒绝',
      remindedToast: '{{name}} 收到了提醒',
      cancelledToast: '请求已取消',
      sentPayLink: '{{who}} 发来了付款链接',
      tapToPay: '点按向对方付款',
      requestsAmount: '{{who}} 请求 {{amount}}',
      tapToPayOrDecline: '点按付款或拒绝'
    },
    share: {
      titleRequest: '发送请求',
      titleLink: '发送你的链接',
      description: '对方会在其 BSV Wallet 中收到。',
      onePaymentOf: '单笔付款',
      anyAmount: '向我支付任意金额',
      searchPlaceholder: '姓名或 @用户名',
      searchLabel: '搜索联系人',
      noMatch: '没有符合“{{query}}”的人。',
      noContacts: '还没有联系人。请在联系人中通过 @用户名 添加。',
      them: '对方',
      pickPeople: '选择联系人',
      sendToOne: '发送给 {{name}}',
      sendToMany: '发送给 {{count}} 人',
      sentRequest: '请求已发送给 {{who}}',
      sentLink: '链接已发送给 {{who}}',
      andOthers_other: '{{first}} 等 {{count}} 人',
      missed: '{{missed}} 未能成功。请重试。',
      findInActivity: '在付款前，你可以在活动中找到它。'
    }
  },
  home: {
    cards: {
      tour: {
        title: '开始导览',
        body: '快速了解这个屏幕上每个功能的作用。只需二十秒。',
        cta: '带我看看'
      },
      seed: {
        title: '保存你的恢复短语',
        body: '如果丢失手机，备份是找回资金的唯一办法。只需一分钟。',
        cta: '立即备份'
      },
      sync: {
        title: '随处保存你的历史记录',
        body: 'BSV Wallet 同步会保存你所有钱包和付款的加密副本。同步已关闭，因此新的付款没有被保存。重新开启以保护你的历史记录。',
        cta: '开启同步'
      },
      browser: {
        title: '在 {{browser}} 中使用此钱包',
        bodyIos: '开启 Safari 扩展后，页面就可以请求此钱包付款。每次仍会先询问你。',
        bodyAndroid: 'Chrome 中的页面可以请求此钱包付款。无需开启任何设置，而且每次都会先询问你。',
        ctaIos: '教我设置',
        ctaAndroid: '工作原理'
      }
    },
    smallCards: {
      spoken: '{{title}}。{{body}}。{{action}}',
      hide: '隐藏{{title}}',
      tour: {
        title: '开始导览',
        body: '了解这里每个功能的作用',
        action: '开始'
      },
      seed: {
        title: '保存你的恢复短语',
        body: '你唯一的找回途径',
        action: '备份'
      },
      sync: {
        title: '开启同步',
        body: '在任何手机上查看历史记录',
        action: '开启'
      },
      browser: {
        title: '在 {{browser}} 中使用',
        bodyIos: '开启扩展',
        bodyAndroid: '在网页上付款',
        actionIos: '设置',
        actionAndroid: '了解方法'
      }
    },
    stack: {
      showCard: '显示第 {{n}} 张卡片，共 {{total}} 张',
      previous: '上一张卡片',
      next: '下一张卡片',
      position: '第 {{n}} 张卡片，共 {{total}} 张'
    },
    backupNudge: {
      title: '备份你的密钥',
      body: '你的钱包里现在有资金了。请写下恢复短语，这样丢失手机后也能找回。',
      cta: '立即备份'
    },
    checklist: {
      title: '开始设置',
      progress: '{{done}} / {{total}}',
      hide: '隐藏清单',
      again: '再来一次'
    },
    keyLost: {
      title: '你的手机移除了钱包密钥',
      body: '你的 Face ID 或指纹发生了变化，因此这部手机丢弃了保护钱包的密钥。你的资金是安全的。要重新打开钱包，请用恢复短语或两个密钥分片恢复。保险库中的储蓄还需要你的一把 YubiKey。',
      button: '恢复我的钱包',
      confirmTitle: '恢复此钱包？',
      confirmBody: '这会从这部手机上清除钱包。接下来你需要恢复短语或两个密钥分片。没有它们，钱包无法找回。',
      confirmGo: '清除并恢复',
      failed: '无法从这部手机上清除钱包，请重试。'
    },
    coinRow: {
      loading: '加载中',
      loadingLabel: '{{name}}，加载中',
      hiddenLabel: '{{name}}，余额已隐藏',
      label: '{{name}}，{{own}}',
      labelWorth: '{{name}}，{{own}}，{{worth}}'
    },
    balance: {
      label: '总余额',
      spokenHidden: '总余额，已隐藏',
      spoken: '总余额，{{amount}}',
      hint: '以 {{unit}} 显示',
      show: '显示余额',
      hide: '隐藏余额',
      usDollars: '美元'
    },
    topBar: {
      wallets: '你的钱包',
      scan: '扫码登录',
      searchLabel: '搜索联系人、交易等',
      search: '搜索任何内容',
      help: '帮助与支持'
    },
    wallets: {
      subscriptionNotMade: '新钱包未能创建，因此你的订阅未确认。请重试。',
      numbered: '钱包 {{n}}',
      switched: '已切换到 {{name}}',
      open: '{{name}}，打开',
      tapToOpen: '点按打开',
      edit: '编辑 {{name}}',
      import: '导入钱包',
      create: '创建新钱包',
      ready: '你的新钱包已就绪。正在申领 @{{handle}}。',
      notMade: '无法创建新钱包，请重试。'
    },
    handles: {
      notGranted: '@{{handle}} 未能分配，因此你的订阅未确认。{{why}}',
      notGrantedRetry: '@{{handle}} 未能分配，因此你的订阅未确认。请重试。',
      lapseCard: {
        noHandle: {
          title: '你的订阅没有对应的用户名',
          bodyOld: '@{{old}} 已被释放，{{store}} 此后已收到针对它的一笔付款。在它仍被保留期间，你可以再次申领。',
          bodyNone: '你的 {{store}} 订阅已付款，但此钱包没有对应的用户名。请在 {{store}} 中打开订阅以结束或更改。',
          claimAgain: '重新申领 @{{old}}',
          manage: '管理订阅'
        },
        problem: {
          title: '@{{handle}} 需要付款',
          bodyDateFallback:
            '请在 {{date}} 前在 {{store}} 中更新付款信息以保留它。之后它将被释放，此钱包将变为 @{{fallback}}。',
          bodyDate: '请在 {{date}} 前在 {{store}} 中更新付款信息以保留它。之后它将被释放，此钱包将变为免费用户名。',
          bodyFallback: '请在 {{store}} 中更新付款信息以保留它。之后它将被释放，此钱包将变为 @{{fallback}}。',
          body: '请在 {{store}} 中更新付款信息以保留它。之后它将被释放，此钱包将变为免费用户名。',
          action: '更新付款信息'
        },
        ending: {
          titleDate: '@{{handle}} 将于 {{date}} 到期',
          titleSoon: '@{{handle}} 即将到期',
          bodyFallback: '在此之前它归你所有。请在 {{store}} 中续订以保留；之后此钱包将变为 @{{fallback}}。',
          body: '在此之前它归你所有。请在 {{store}} 中续订以保留；之后此钱包将变为免费用户名。',
          action: '续订订阅'
        }
      },
      released: {
        title: '@{{handle}} 已被释放',
        bodyNowUntil: '它的订阅已结束。此钱包现在是 @{{now}}。在 {{until}} 之前只有你能买回 @{{handle}}。',
        bodyNow: '它的订阅已结束。此钱包现在是 @{{now}}。目前只有你能买回 @{{handle}}。',
        bodyUntil: '它的订阅已结束。在 {{until}} 之前只有你能买回 @{{handle}}。',
        body: '它的订阅已结束。目前只有你能买回 @{{handle}}。',
        buyBack: '买回 @{{handle}}',
        gotIt: '知道了'
      },
      lapse: {
        soon: '即将推出',
        renew: '{{handle}} 在 {{date}} 前归你所有。请在 {{store}} 中续订以保留。',
        payment: '{{handle}} 需要付款。请在 {{date}} 前在 {{store}} 中更新付款信息以保留它。',
        reminder: '{{handle}} 将于 {{date}} 释放。',
        releasedFallback: '{{handle}} 已被释放。此钱包现在是 @{{fallback}}。你可以在 {{date}} 前买回 {{handle}}。',
        released: '{{handle}} 已被释放。你可以在 {{date}} 前买回 {{handle}}。'
      },
      pill: {
        free: '免费',
        paidRenews: '已付款，{{date}} 续订',
        paid: '已支付',
        endsOn: '{{date}} 到期',
        ending: '即将到期',
        problem: '付款出现问题'
      },
      deal: {
        monthsFree: '免费 {{months}} 个月',
        save: '节省 {{percent}}%'
      },
      rules: {
        typeHandle: '输入用户名',
        atMost: '最多 {{max}} 个字符',
        characters: '仅限字母、数字、. _ 和 -',
        edges: '以字母或数字开头和结尾',
        needsLetter: '至少需要一个字母',
        notAllowed: '不允许使用该用户名',
        reserved: '该用户名已被保留',
        looksFree: '这看起来是个免费用户名。请重新生成一个，或另选名称。'
      },
      field: {
        label: '用户名',
        input: '用户名',
        taken: '已被占用',
        tooSimilar: '与已有的用户名太相似',
        cooldown: '最近刚被释放，请稍后再试',
        notAvailable: '不可用',
        suggest: '试试 @{{suggestion}}',
        current: '这已经是你现在的用户名',
        checking: '正在检查…',
        freeOrOwn: '免费用户名 · 或输入你自己的',
        freeOrOwnNoRerolls: '免费用户名 · 或输入你自己的 · 不能再重新生成',
        noRerolls: '不能再重新生成',
        tapDice: '点按骰子换一个',
        paid: '<b>付费用户名</b> · 通过 {{store}} 按月或按年订阅，按年订阅免费 2 个月',
        rerollFree: '新的免费用户名（还剩 {{left}} 次）',
        reroll: '新用户名（还剩 {{left}} 次）'
      },
      sheet: {
        changeTo: '更改为 @{{handle}}？',
        change: '更改用户名',
        get: '获取用户名',
        nowChange: '你现在是 @{{was}}。别人通过你的用户名向你付款。',
        nowPaid: '别人用它向你付款。可以是免费的，也可以是你自己的。',
        now: '别人用它向你付款。',
        letGo:
          '<b>@{{was}}</b> 将不再属于你，发给它的付款也不会到达你这里。{{days}} 天内别人无法占用它，所以你可以换回来；之后任何人都可以申领。',
        renewing: '它的 {{store}} 订阅会持续续订，直到你在<link>管理订阅</link>中取消。',
        continueSubscribe: '继续订阅',
        changeButton: '更改为 @{{handle}}',
        getButton: '获取 @{{handle}}',
        claiming: '正在申领…',
        changeInstead: '改为 @{{handle}}',
        getInstead: '改为获取 @{{handle}}',
        nowYours: '你现在是 @{{name}}',
        yours: '@{{name}} 归你所有',
        beingClaimed: '正在申领 @{{name}}',
        letGoToast: '此钱包的用户名已被释放。请选一个新的。'
      },
      claimAgain: {
        checking: '正在 {{store}} 中检查你的订阅',
        yoursAgain: '@{{handle}} 又归你所有了',
        storeUnreachable: '无法连接 {{store}}，请重试。',
        notClaimed: '无法申领 @{{handle}}'
      },
      claim: {
        keptNamed: '@{{lost}} 被别人抢先申领了，所以你仍是 @{{current}}。',
        keptUnnamed: '新用户名被别人抢先申领了，所以你仍是 @{{current}}。',
        pending: '注册表尚未响应。下次打开应用时会再次尝试。',
        notRestored:
          '@{{lost}} 未能恢复。它因更换而被释放，注册表不肯收回，所以此钱包现在没有用户名。你已付的款项不会损失：请重试。',
        unavailable: '此版本暂不支持用户名。',
        clockAhead: '这部手机的时钟偏快。请检查日期和时间，然后重试。',
        sameHandle: '这已经是你的用户名。',
        invalidHandle: '不允许使用该用户名。',
        failed: '无法申领此用户名。请检查网络连接后重试。',
        idle: '没有发送任何内容。请重试。'
      },
      refused: {
        taken: '该用户名已被别人使用。',
        tooSimilar: '与已有的用户名太相似。',
        cooldown: '该用户名最近刚被释放，需保留 {{days}} 天。',
        reserved: '该用户名已被保留。',
        keyHasHandle: '此钱包已经有一个用户名。',
        purchaseRequired: '该用户名需要订阅。',
        purchaseInactive: '该订阅未生效：已结束、已暂停，或仍在确认中。',
        purchaseInvalid: '商店无法确认该订阅。',
        tierMismatch: '该订阅对应的是不同长度的用户名。',
        purchaseUsed: '该订阅已用于另一个用户名。',
        fallbackUnavailable: '无法预留可回退的免费用户名，请重试。',
        storeUnavailable: '无法连接商店确认订阅，请稍后重试。',
        said: '注册表拒绝了：{{description}}',
        other: '注册表拒绝了该用户名。'
      }
    },
    ui: {
      offline: {
        title: '无网络连接',
        note: '你现在发出的付款会在恢复联网后发送'
      },
      undo: '撤销',
      about: '关于{{about}}',
      calendar: {
        from: '从',
        to: '收款人',
        pickDay: '选择日期',
        thenLast: '然后是最近',
        previousMonth: '上个月',
        nextMonth: '下个月',
        weekdays: {
          mon: '一',
          tue: '二',
          wed: '三',
          thu: '二',
          fri: '五',
          sat: '日',
          sun: '日'
        }
      }
    }
  },
  activity: {
    getPaid: '收款',
    contactsList: {
      title: '联系人',
      info: '你的人脉，集中在一处。点按某人即可向其付款或查看你们的往来记录。*加星*收藏你最常联系的人。',
      add: '添加联系人',
      select: '选择联系人',
      searchPlaceholder: '搜索联系人或 @用户名',
      search: '搜索联系人',
      tabFavourites: '收藏',
      tabAll: '全部联系人',
      deleted: '已删除 {{name}}',
      deletedMany: '已删除 {{count}} 位联系人',
      starredBatch_other: '已将 {{count}} 位联系人添加到收藏',
      unstarredBatch_other: '已将 {{count}} 位联系人从收藏中移除',
      tapToSelect: '点按联系人即可选择',
      selected: '已选 {{count}} 个',
      selectNone: '取消全选',
      selectAll: '全选',
      unstar: '取消加星',
      favourite: '收藏',
      deleteCount: '删除 {{count}} 个？',
      identityKey: '身份密钥 · {{key}}',
      addedToFavourites: '已将 {{name}} 添加到收藏',
      removedFromFavourites: '已将 {{name}} 从收藏中移除',
      keep: '保留联系人',
      pay: '付款给 {{name}}',
      rename: '重命名 {{name}}',
      addToFavourites: '将 {{name}} 添加到收藏',
      removeFromFavourites: '将 {{name}} 从收藏中移除',
      deleteNamed: '删除 {{name}}',
      renamed: '联系人已重命名',
      renamedNow: '现在显示为 {{name}}。',
      nameReset: '名称已重置为 {{name}}',
      renameTitle: '重命名联系人',
      renameHint: '只有你能看到这个名称。',
      nameLabel: '姓名',
      reset: '重置为 {{name}}'
    },
    contactPage: {
      title: '联系人',
      newKey: '{{handle}} 有了新密钥',
      newKeyBodyOwner: '{{name}} 现在的用户名是 {{owner}}。付款前请先向 {{first}} 确认此变更。发送时会询问你如何处理。',
      newKeyBody: '付款前请先与 {{first}} 确认此变更。发送时会询问如何处理。',
      send: '发送',
      request: '请求',
      youSent: '你发送',
      youReceived: '你收到',
      shareRequest: '请用 BSV Wallet 向我支付 {{amount}} BSV：{{link}}',
      requestFailed: '无法发送请求，请稍后重试。',
      sentTitle: '请求已发送',
      sentBody: '{{name}} 刚刚收到通知。在对方付款前，你可以在活动中找到这个请求。',
      requestFrom: '向 {{name}} 发出的请求',
      getsItInWallet: '{{name}} 会在其 BSV Wallet 中收到。',
      getsALink: '对方会收到一个链接，用于向你支付此金额。',
      amountLabel: '请求金额（BSV）',
      notePlaceholder: '用途是什么？（可选）',
      noteLabel: '备注',
      sending: '正在发送…',
      requestAmount: '请求 {{amount}} BSV',
      enterAmount: '输入金额'
    },
    addPage: {
      title: '添加联系人',
      submit: '添加联系人',
      addHandle: '添加 {{handle}}',
      noHandle: '没有人使用这个用户名。',
      noHandles: '此版本暂不支持用户名。',
      directoryDown: '无法连接用户名目录，请检查网络连接。',
      keyNotAccepted: '无法接受新密钥，请稍后重试。',
      added: '已将 {{name}} 添加到联系人',
      addFailed: '无法添加此联系人，请稍后重试。',
      namePlaceholder: '姓名',
      labelPlaceholder: '标签（可选）',
      newKeyNotice: '此用户名换了新密钥。添加前请先与对方确认。',
      adding: '正在添加…',
      addWithNewKey: '使用新密钥添加',
      handlePlaceholder: '@用户名',
      searchLabel: '搜索用户名',
      inContacts: '{{handle}} · 在你的联系人中'
    },
    contactsEmpty: {
      addFailed: '无法添加该联系人',
      starFailed: '无法星标该联系人',
      noMatch: '没有符合“{{query}}”的联系人',
      noFavourites: '还没有收藏。给联系人加星即可固定在这里。',
      noneWithLast: '还没有联系人。添加最近付款给你的人，或通过 @用户名 查找。',
      none: '还没有联系人。通过 @用户名 添加。',
      star: '星标 {{name}}',
      starRecent: '星标 {{name}}（最近付款给你）',
      seeAll: '查看全部联系人',
      addLast: '添加 {{name}}（你最近一笔收款的付款方）',
      addAContact: '添加联系人'
    },
    keyChanged: {
      title: '{{name}} 有了新密钥',
      goesBy: '{{name}} 现在的用户名是 {{owner}}',
      bodySaved:
        '{{handle}} 现在对应的密钥与你保存的不同。可能是新钱包，也可能是别人抢注了这个用户名。付款前请先与 {{name}} 确认。',
      bodySeen:
        '{{handle}} 现在对应的密钥与这部手机上次看到的不同。可能是新钱包，也可能是别人抢注了这个用户名。付款前请先与 {{name}} 确认。',
      cancel: '取消付款',
      payOwner: '付款给 {{owner}} 的 {{name}}',
      useAndUpdate: '使用新密钥并更新联系人',
      use: '使用新密钥'
    },
    coin: {
      switchLabel: '{{name}}。切换币种',
      balanceHidden: '{{name}}，余额已隐藏',
      balance: '{{name}}，{{amount}}',
      dockedSwitch: '{{name}}，{{amount}}。切换币种',
      switchTitle: '切换币种',
      about: '关于 {{ticker}}',
      issuedBy: '发行方',
      ticker: '代码',
      idCopied: '资产 ID 已复制',
      copyId: '复制资产 ID',
      assetId: '资产 ID',
      seeOnChain: '在 WhatsOnChain 上查看',
      pausedBy: '{{ticker}} 由 {{issuer}} 发行，对方可以暂停。你的 BSV 永远不受影响。',
      pausedByIssuer: '{{ticker}} 由其发行方发行，发行方可以暂停。你的 BSV 永远不受影响。',
      emptyTitle: '暂无 {{ticker}} 活动',
      emptyBody: '用 {{coin}} 收款。每一笔变动都会显示在这里。'
    },
    list: {
      title: '活动记录',
      info: '所有收入和支出，按时间线整齐排列。*搜索*任何你记得一点的内容：姓名、备注，甚至“咖啡”。点按任意付款查看完整经过。',
      menu: '活动设置',
      searchPlaceholder: '搜索付款、联系人、设置',
      search: '搜索付款',
      filters: '筛选',
      filtersOn: '筛选，已开启 {{count}} 项',
      all: '全部',
      received: '已收到',
      sent: '已发送',
      pending: '待处理',
      requested: '已请求',
      openRequests: '未完成的请求',
      noMatch: '没有符合“{{query}}”的付款。',
      theseFilters: '这些筛选条件',
      errorTitle: '无法读取你的活动记录',
      errorBody: '请检查网络连接，稍后重试。',
      noneTitle: '暂无活动',
      noneBody: '付款会显示在这里，最新的在前。',
      searchTitle: '没有找到“{{query}}”',
      searchBody: '试试姓名、备注、金额或部分地址。',
      filterTitle: '{{filter}} 下暂无内容',
      filterBody: '试试其他筛选，或查看全部。',
      clearSearch: '清除搜索',
      showAll: '显示全部',
      loading: '正在加载活动'
    },
    payment: {
      gone: '这笔付款已不在你的活动记录中。',
      more: '更多',
      menuTitle: '付款',
      txid: '交易 ID',
      txidCopied: '交易 ID 已复制',
      copyTxid: '复制交易 ID',
      viewExplorer: '在 WhatsOnChain 上查看',
      viewExplorerLabel: '在 WhatsOnChain 上查看这笔交易',
      share: '分享这笔付款',
      makingPicture: '正在生成图片…',
      downloadReceipt: '下载收据（PDF）',
      receiptFailed: '无法生成收据，请重试。',
      checkStatus: '检查付款状态',
      checking: '正在检查…',
      confirmed: '已在网络上确认。',
      networkPending: '网络已收到，尚未确认。',
      networkMissing: '网络上没有这笔付款。请重新发送给对方，或取消。',
      checkFailed: '无法检查状态，请联网后重试。',
      showCodeAgain: '再次显示付款码',
      codeTitle: '显示付款码',
      codeHint: '如果对方手机上的请求仍然打开，对方可以在请求页面扫描它。',
      codeClosed: '如果对方已关闭那个请求，就无法再读取该二维码。请重新发送给对方：它会通过互联网发到对方的钱包。',
      sendAgain: '重新发送给对方',
      sending: '正在发送…',
      sentAgain: '已重新发送给对方',
      sentAgainNote: '如果对方已经收到，不会有任何变化。',
      sendAgainFailed: '无法重新发送，请稍后重试。',
      removeFromContacts: '从联系人中移除',
      removedFromContacts: '已将 {{name}} 从联系人中移除',
      addToContacts: '添加到联系人',
      labelHint: '可以加个标签，下次就能认出对方。',
      labelPlaceholder: '标签（可选）',
      identifier: '标识符 · {{key}}',
      cancelPayment: '取消付款',
      cancelling: '正在取消…',
      keepIt: '保留',
      working: '处理中…',
      retrySending: '重试发送',
      cancelUncheckedTitle: '不检查就取消？',
      cancelUncheckedBody: '你处于离线状态，无法确认对方是否已发送这笔付款。如果已发送，取消也无法阻止。',
      cancelled: '付款已取消，资金已回到你的钱包。',
      alreadySent: '已经发送，无法取消。',
      notFound: '找不到要取消的这笔付款。',
      keptOffline: '已保留。联网后再试。',
      cancelFailed: '无法取消这笔付款，请稍后重试。',
      cancelThisTitle: '取消这笔付款？',
      cancelThisBody: '钱包会先查询网络。如果付款已经完成，则无法取消。',
      category: '类别',
      received: '已收到付款',
      sent: '付款已发送',
      receivedSeeAll: '已收到付款。查看全部',
      sentSeeAll: '已发出付款。查看全部',
      from: '从',
      to: '收款人',
      fromIdentifier: '来自标识符',
      toIdentifier: '发往标识符',
      fromAddress: '来源地址',
      toAddress: '收款地址',
      senderSays: '付款方留言',
      paidWith: '付款方式',
      note: '备注',
      openTheirPage: '{{name}}，打开其主页',
      addHandleToContacts: '将 {{handle}} 添加到联系人',
      bitcoinOnly: '仅显示比特币',
      identifierCopied: '已复制标识符',
      addressCopied: '地址已复制',
      addIdentifier: '将此标识符添加到联系人',
      addAddress: '将此地址添加到联系人',
      copyIdentifier: '复制标识符',
      copyAddress: '复制地址'
    },
    filters: {
      noMatch: '没有符合条件的付款',
      show_other: '显示 {{count}} 笔付款',
      reset: '重置筛选',
      when: '时间',
      timeRange: '时间范围',
      rangeAll: '全部时间',
      rangeToday: '今天',
      range7d: '最近 7 天',
      range30d: '最近 30 天',
      rangeYear: '今年',
      rangeCustom: '自定义范围',
      currency: '币种',
      showHeading: '显示',
      stateCompleted: '已完成',
      stateCompletedHint: '已结算的付款',
      statePending: '待处理',
      statePendingHint: '尚未结算',
      stateUnpaid: '未付款的请求',
      stateUnpaidHint: '你请求过但尚未收到的款项',
      statePaid: '已付款的请求',
      statePaidHint: '已被支付的请求',
      people: '联系人',
      yourWallets: '你的钱包',
      payments: '支付',
      thisWallet: '此钱包'
    },
    menu: {
      export: '导出用于记账',
      help: '帮助与支持'
    },
    card: {
      from: '来自',
      to: '发给',
      note: '“{{note}}”',
      failed: '图片生成失败，请重试。'
    },
    receipt: {
      title: '收据',
      pageTitle: '收据 {{number}}',
      address: '地址',
      identityKey: '身份密钥',
      fromKey: '来源身份密钥',
      toKey: '收款身份密钥',
      rateToday: '1 BSV = {{rate}}（今日汇率）',
      rateOn: '1 BSV = {{rate}}（{{date}}）',
      date: '日期',
      reference: '参考编号',
      network: '网络',
      networkFee: '网络费用',
      status: '状态',
      receivedFrom: '收款来自',
      paidFrom: '付款来自',
      receivedInto: '收入',
      paidTo: '付款给',
      verifyTitle: '在区块链上验证这笔付款',
      verifyBody: '任何人都可以对照公开记录核实。无需账户。',
      madeOn: '由 BSV Wallet 于 {{date}} 在这部手机上，根据此钱包自己对该付款的记录生成。',
      balanceFee: '金额是此钱包余额的变化；旁边的网络费用是网络为承载该付款所收取的费用。',
      balance: '金额是此钱包余额的变化。',
      rateMoneyLeads: '以货币计的数字是按上方所示汇率折算的；旁边的比特币金额是区块链记录的精确数值。',
      rateCoinLeads: '比特币数字是精确的；以货币计的数字是按上方所示汇率折算的。',
      proof: '无需签名：上方所列的交易就是证明，任何人都可以核实。'
    },
    days: {
      today: '今天',
      yesterday: '昨天',
      earlier: '更早',
      when: '{{date}} {{time}}'
    },
    items: {
      saysFrom: '称来自 {{address}}'
    }
  },
  pay: {
    amount: {
      switchTo: '将金额切换为 {{unit}}',
      currency: '货币：{{unit}}'
    },
    send: {
      title: '付款',
      about: '选一个人，输入金额，付款就发出了。资金*几秒内*到账，手续费*不到一美分*。',
      scanHint: '打开相机扫描对方的二维码',
      searchPlaceholder: '姓名、@用户名或地址',
      whoToPay: '付款对象',
      pasteLabel: '粘贴你复制的内容',
      paste: '粘贴',
      payThisAddress: '向此地址付款',
      contacts: '联系人',
      yourPeople: '你的联系人',
      onWallet: 'BSV WALLET 上',
      onNetwork: '网络上',
      checking: '正在检查此地址…',
      noOne: '没有这个名称或用户名的人。',
      hint: '输入对方的 @用户名，或粘贴其付款链接或地址。',
      identityKey: '身份密钥 · {{key}}',
      addressDetail: '地址 · {{address}}',
      badgeKey: '{{badge}} · {{key}}',
      otherNetwork: '这是 {{theirs}} 地址。此钱包在 {{ours}} 上。',
      badAddress: '该地址无效。请检查后重试。',
      badLink: 'BSV Wallet 无法支付该链接。',
      keyUnverified: '无法检查此人保存的密钥。请重试。',
      notSaved: '无法保存，请重试。',
      payName: '付款给 {{name}}',
      amountIn: '以 {{unit}} 计的金额',
      payAmount: '支付 {{amount}}',
      available: '可用：{{available}}',
      sendAllLabel: '可用：{{available}}。全部发送',
      chooseCurrency: '选择币种',
      wrongCoin: '不是对方要求的币',
      tokenNotHeld: '此请求针对的代币不在本钱包中。你仍可以用 BSV 向对方付款。',
      from: '来自：<b>{{name}}</b>',
      fromLabel: '来自 {{name}}。更改钱包',
      enterAmount: '输入金额',
      notEnough: '余额不足',
      review: '确认付款',
      payFrom: '付款钱包',
      payFromLead: '这笔付款所用的钱包。',
      payingFrom: '从 {{name}} 付款',
      confirmTitle: '发送付款',
      send: '发送付款',
      you: '你',
      everything: '全部',
      aboutLessFee: '约 {{amount}}，已扣除网络手续费',
      paidFrom: '从你的 {{ticker}} 余额支付',
      descriptionPlaceholder: '说明：',
      description: '说明',
      fee: '钱包手续费',
      feeValue: '< 1 美分',
      total: '合计',
      wholeBalance: '你的全部余额',
      arrives: '到账时间',
      arrivesLive: '实时到账，前提是对方在收款页面',
      arrivesSeconds: '几秒内',
      arrivesAccepted: '对方钱包接受后立即到账',
      arrivesNetwork: '网络收到后',
      deliveredTo: '送达',
      differentNetwork: '不同的网络',
      mayBeSent: '可能已发送',
      notSent: '未发送',
      notSentYet: '尚未发送',
      payment: '付款',
      sentTo: '已发送给 {{name}}',
      sentToLine: '已发送给 {{name}}。',
      payAgain: '再次付款',
      downloadReceipt: '下载收据',
      receiptFailed: '无法生成收据，请重试。',
      pendingRow: '向此地址的一笔付款可能已在途中。请在活动中打开它以重试或取消。不要重复支付。',
      noTokensToAddress: '无法向此地址发送代币。请改为发送 BSV。',
      earlierPaymentsCheck: '无法检查你之前的付款。没有发送任何内容。请重试。',
      sentToWallet: '已发送到对方的钱包。几秒内即归对方所有。',
      sentWaitsNamed: '已发送。{{name}} 下次打开钱包时就会收到。',
      sentWaits: '已发送。对方下次打开钱包时就会收到。'
    },
    paymail: {
      unreachableAddress: '无法连接此地址。请检查网络连接。',
      unsecured: '此地址不在安全域名上，因此钱包无法向其付款。',
      noCapabilities: '此地址无法接收来自此钱包的付款。',
      notSentFallback: '未发送。请重试。',
      maybeSentGeneric: '这笔付款可能已经发出。请在活动中打开查看。不要重复支付。',
      maybeSentUnclear:
        '对方的钱包没有给出明确答复，所以这笔付款可能已经发出。钱包会继续尝试。请在活动中打开它以重试或取消。不要重复支付。',
      notSent: {
        sendAllUnsupported: '请选择金额。此地址不支持“全部发送”。',
        invalidPaymail: '该地址无效。请检查后重试。',
        unreachable: '无法连接对方的钱包。没有发送任何内容。',
        refused: '对方的钱包拒绝了这笔付款。没有发送任何内容。',
        invalidDestination: '对方的钱包提供了错误的付款信息。没有发送任何内容。',
        mintFailed: '无法生成这笔付款。没有发送任何内容。',
        invalidAmount: '请输入有效金额。',
        recipientRefused: '对方的钱包拒绝了这笔付款。你的资金已解锁。'
      },
      maybeSent: {
        alreadyDelivered: '对方的钱包已经收到这笔付款，因此无法取消。钱包正在完成它。',
        abortFailed: '对方的钱包拒绝了这笔付款，但你的资金尚未解锁。钱包会继续尝试。请在活动中打开它以重试或取消。'
      },
      sentNote: '已发送到对方的钱包。对方现在已收到。',
      broadcastPendingNote: '对方的钱包已收到。钱包仍在通知网络。'
    },
    paymailRow: {
      cancelled: '付款已取消，资金已回到你的钱包。',
      alreadySent: '已经发送，无法取消。',
      statusUnavailable: '无法连接网络检查，因此保留了这笔付款。请稍后重试。',
      abortFailed: '取消尚未成功，因此保留了这笔付款。钱包会继续尝试。',
      cancelGeneric: '无法取消这笔付款，请稍后重试。',
      retried: '已重试。状态稍后更新。',
      refused: '对方的钱包拒绝了这笔付款，重试也没有用。请取消它以取回资金。',
      rowGone: '这笔付款已发生变化。请在活动中查看其状态。',
      retryGeneric: '无法重试这笔付款，请稍后重试。'
    },
    scan: {
      title: '扫码支付',
      hint: '对准对方屏幕或收银台上的二维码',
      cantPay: 'BSV Wallet 无法支付该二维码。',
      badRequest: '商家付款请求无效或已过期。'
    },
    explainer: {
      titlePay: '靠近手机即可付款',
      titleReceive: '靠近手机即可收款',
      lead: '接下来手机会请求两种权限。以下是各自的用途。',
      bluetooth: {
        name: '蓝牙连接',
        why: '把付款送到你身边的手机。'
      },
      wifi: {
        name: 'Wi-Fi 连接',
        why: '通过本地网络传送，而不是互联网。'
      },
      notePay: '仅在“扫码支付”打开期间使用。未经你确认，不会支付任何款项。',
      noteReceive: '仅在“附近”打开期间使用，且只用于连接你面前的手机。'
    },
    nearby: {
      title: '附近付款',
      amountIn: '以 {{unit}} 计的金额',
      sendAllLabel: '可用：{{available}}。全部发送',
      paidFromAll: '从你的 BSV 余额支付 · <u>可用 {{available}}</u>',
      paidFrom: '从你的 {{ticker}} 余额支付 · 可用 {{available}}',
      descriptionPlaceholder: '说明：',
      description: '说明',
      fee: '钱包手续费',
      feeValue: '< 1 美分',
      total: '合计',
      arrives: '到账时间',
      arrivesValue: '几秒内，手机对手机',
      send: '发送付款',
      sending: '发送中',
      sendingToPhone: '正在发送到对方的手机…',
      showCode: '显示此二维码',
      letThemScan: '让 {{name}} 扫描它，即可收取 <b>{{amount}}</b>',
      holdSteady: '请拿稳：二维码会播放几帧。',
      theyScanned: '完成，对方已扫描',
      payment: '付款',
      toName: '给 {{name}}',
      toThem: '付给对方',
      figureTo: '{{figure}} 付给 {{name}}',
      trySaving: '重新尝试保存',
      showCodeInstead: '改为显示码',
      checkWallet: '查看你的钱包',
      received: '已收到付款',
      fromName: '来自 {{name}}',
      notCredited: '尚未到你的钱包。交出任何东西之前，请先查看活动。',
      creditedOffline: '已到你的钱包。这是离线收到的，联网后会提交到网络。',
      credited: '已到你的钱包。',
      crediting: '正在添加到你的钱包…'
    },
    flipCard: {
      hint: '翻转卡片'
    },
    receive: {
      title: '接收',
      nearby: '附近',
      nearbyHint: '手机对手机，无需联网',
      remoteTitle: '通过二维码或链接请求',
      remote: '分享付款码或链接',
      remoteHint: '任何人都可以随时支付',
      remoteOffline: '需要联网',
      about:
        '如需指定金额可先设置，再选择方式：*附近*适合身边的人，*链接*适合任何地方的任何人，普通的 *BSV 地址*适合其他钱包。',
      more: '更多',
      amountOptional: '请求金额，以 {{unit}} 计（可选）',
      amountIn: '请求金额，以 {{unit}} 计',
      chooseCurrency: '选择币种',
      notePlaceholder: '添加备注（可选）',
      note: '备注（可选）',
      atZero: '设为 0 时，由对方决定金额',
      cantReceive: '暂时还不能在此接收 {{ticker}}。{{why}}',
      details: '你的详细信息',
      detailName: '姓名',
      detailHandle: '用户名',
      notClaimed: '尚未申领',
      detailCurrency: '币种',
      copyHandle: '复制你的用户名，{{handle}}',
      doneAmount: '完成更改金额',
      changeAmount: '{{summary}}。更改金额',
      tellAmount: '请告诉对方金额：{{amount}}。地址无法携带金额。',
      requesting: '请求 {{amount}}',
      anyAmount: '任意金额',
      handleCopied: '已复制 {{handle}}',
      payLinkCopied: '付款链接已复制',
      linkCopied: '链接已复制',
      qrCopyHandle: '二维码。点按可复制 {{handle}}',
      qrCopyLink: '二维码。点按可复制你的付款链接',
      linkOne: '单笔付款链接',
      linkAny: '可向你支付任意金额的链接',
      copyLink: '复制你的付款链接',
      copyLinkHint: '长按可分享',
      sendRequest: '把此请求发给他人',
      sendLink: '把你的链接发给他人',
      send: '发送',
      shareOther: '用其他方式分享链接',
      foot: '付款几秒内到账，发送方的费用不到一美分。',
      menuTitle: '收款',
      sticker: '打印“此处接受”贴纸',
      stickerHint: '适用于店铺柜台，用标签打印机打印'
    },
    avatar: {
      notImage: '该文件不是图片',
      upload: '上传图片',
      choose: '选择{{name}}',
      background: '背景'
    },
    newWallet: {
      title: '新钱包',
      image: '图片',
      creating: '正在创建…',
      create: '创建钱包',
      continueToSubscribe: '继续订阅'
    },
    checkout: {
      title: '获取 @{{handle}}',
      length_other: '{{count}} 个字符 · 只要你保留就归你所有',
      handleTerms: '用户名条款',
      shortVersion: '简要说明。',
      terms: {
        store: '通过 {{store}} 按月或按年付费。一年的费用约相当于十个月。',
        renews:
          '自动续订，直到你取消；请至少在当前周期结束前 24 小时，在你的 {{account}} 设置中取消。付费周期结束前，用户名一直归你所有。',
        lapse:
          '如果付款失败或你取消了订阅，你有 14 天时间续订。之后 @{{handle}} 将被释放，此钱包将变为 @{{fallback}}。',
        buyBack: '在接下来的 14 天内，只有你能买回 @{{handle}}。之后任何人都可以。',
        released: '发给已释放用户名的付款将不再到达你这里。',
        move: '在 设置 → 用户名 中，可在你的钱包之间转移用户名，或将其释放。',
        withdrawn: '冒充他人或违法的用户名可能被撤销。退款由 {{store}} 决定。'
      },
      owned: '你的 {{account}} 已为 <b>@{{handle}}</b> 付费，所以不会再收费。请将该订阅用于此钱包。',
      useMine: '使用我的 @{{handle}} 订阅',
      useFree: '免费使用 @{{fallback}}',
      allInUse:
        '你的 {{account}} 已为同时可支持的最多数量的用户名付费，所以没有收费。请在订阅结束后到管理订阅中取消其中一个，或先使用免费用户名 <b>@{{fallback}}</b>，以后再获取 @{{handle}}。',
      notSelling:
        '{{store}} 暂未在此处出售用户名，所以没有收费。你可以先使用免费用户名 <b>@{{fallback}}</b>，以后再获取 @{{handle}}。',
      createAs: '以 @{{fallback}} 创建钱包',
      billing: '账单',
      monthly: '按月',
      yearly: '按年',
      priceMonth: '每月 {{price}}',
      priceYear: '每年 {{price}}',
      perMonthBilledYearly: '每月 {{price}}，按年计费',
      perMo: '月',
      perYr: '年',
      maybeOwned: '你的 {{account}} 有一个较早的用户名订阅。如果它对应 @{{handle}}，请点按恢复购买，而不是重复订阅。',
      waiting: '正在等待 {{store}}…',
      settingUp: '正在设置 @{{handle}}…',
      checking: '正在检查 {{store}}…',
      granting: '正在设置 @{{handle}}。请保持此页面打开，需要几秒钟。',
      grantingBought: '已收到订阅。正在设置 @{{handle}}。请保持此页面打开，需要几秒钟。',
      subscribe: '订阅',
      subscribeMonth: '订阅，每月 {{price}}',
      subscribeYear: '订阅，每年 {{price}}',
      renews: '自动续订，直到你取消。请至少在续订前 24 小时，在<a>管理订阅</a>中取消。',
      renewsMonth:
        '自动续订：每月 {{price}}，从你的 {{account}} 扣款，直到你取消。请至少在续订前 24 小时，在<a>管理订阅</a>中取消。',
      renewsYear:
        '自动续订：每年 {{price}}，从你的 {{account}} 扣款，直到你取消。请至少在续订前 24 小时，在<a>管理订阅</a>中取消。',
      termsOfUse: '使用条款',
      privacyPolicy: '隐私政策',
      restore: '恢复购买',
      purchaseFailed: '购买未能完成。你没有被扣款。',
      setupFailed: '无法设置用户名。你没有被再次扣款。',
      storeUnreachable: '无法连接 {{store}}，请重试。',
      noSubscription: '{{store}} 中没有 @{{handle}} 的订阅'
    },
    firstWallet: {
      isYours: '@{{handle}} 归你所有',
      notClaimed: '无法申领 @{{handle}}：{{reason}}',
      stillConfirming: '仍在确认',
      noHandlesYet: '此版本暂不支持用户名'
    },
    assets: {
      pegMarket: '价格随市场波动',
      pegDollar: '1 {{ticker}} = $1.00',
      pegIssuedBy: '由 {{issuer}} 发行',
      pegIssuedByAnon: '由其发行方发行'
    },
    backup: {
      showPhrase: '显示你的恢复短语',
      printSlices: '打印你的密钥分片',
      deleteCopy: '删除你的同步副本'
    }
  }
} as const
