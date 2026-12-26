// ja: the app's own words. Same keys as src/i18n/en.ts, with this
// language's own plural forms. __tests__/i18nCatalog.test.ts checks it.
import { vaultPqc } from './vaultPqc/ja'

export const ja = {
  common: {
    continue: '次へ',
    notNow: 'あとで',
    cancel: 'キャンセル',
    done: '完了',
    close: '閉じる',
    save: '保存',
    back: '戻る',
    next: '次へ',
    ok: 'OK',
    tryAgain: '再試行',
    copy: 'コピー',
    copied: 'コピーしました',
    share: '共有',
    edit: '編集',
    remove: '削除',
    delete: '削除',
    retry: '再試行',
    learnMore: '詳しく見る',
    settings: '設定',
    openSettings: '設定を開く',
    yes: 'はい',
    no: 'いいえ'
  },
  failure: {
    funds: {
      title: '{{asset}} が足りません',
      shortfall: 'あと {{amount}} {{asset}} 必要です（ネットワーク手数料を含む）。ウォレットからは何も出ていません。',
      balance: '{{asset}} の残高では、この支払いと手数料をまかなえません。ウォレットからは何も出ていません。'
    },
    networkPermission: {
      title: 'ローカルネットワークがオフです',
      body: '相手の端末に接続するために必要です。ウォレットからは何も出ていません。'
    },
    wrongNetwork: {
      title: '異なるネットワーク'
    },
    declined: {
      title: '相手が受け取りませんでした'
    },
    unsaved: {
      title: 'まだ保存されていません',
      body: '支払いはこの端末に届きましたが、ウォレットには入っていません。何かを渡す前に保存してください。'
    },
    unverified: {
      title: '相手が確認できませんでした',
      body: '確認には相手の端末のインターネット接続が必要です。オンラインになったら、相手のコードをもう一度スキャンしてください。ウォレットからは何も出ていません。'
    },
    tooLarge: {
      title: 'コードには大きすぎます'
    },
    unknown: {
      title: '支払いに失敗しました',
      body: '完了しませんでした。もう一度試す前に、アクティビティを確認してください。'
    }
  },
  resend: {
    noRecord: 'この支払いはもう一度送れません。このウォレットに作成方法の記録がありません。',
    noRecipient: 'この支払いはもう一度送れません。誰宛てだったか記録がありません。',
    noTransaction: 'もう一度送る取引が見つかりませんでした。オンラインになってからお試しください。',
    noMessageBox: '再送するには、設定 › 詳細設定でセットアップを完了してください。',
    notReady: 'ウォレットの準備がまだできていません。しばらくしてからもう一度お試しください。'
  },
  stuck: {
    what: {
      undelivered: '相手に渡っていません',
      refused: 'ネットワークが受け付けませんでした',
      inFlight: 'ネットワークに向かっている途中です',
      held: '確認するまで保留中です'
    },
    fix: {
      resend: 'もう一度送る',
      check: '確認する'
    },
    title: {
      one: '対応が必要な支払いがあります',
      many_other: '対応が必要な支払いが {{count}} 件あります'
    },
    body: {
      mixed: '完了していません。開いて、それぞれ必要な対応を確認してください。',
      undeliveredOne: '相手に届いていません。何も使われていません。',
      undeliveredMany: '誰にも届いていません。何も使われていません。',
      refusedOne: 'ネットワークが受け付けませんでした。',
      refusedMany: 'ネットワークが受け付けませんでした。',
      inFlightOne: 'まだネットワークに届いていません。',
      inFlightMany: 'まだネットワークに届いていません。',
      heldOne: 'あなたの確認を待っています。',
      heldMany: 'あなたの確認を待っています。'
    },
    sheet: {
      title: '対応が必要',
      lead: 'それぞれ開くと、その場で解決できます。'
    }
  },
  settings: {
    searchAtBottom: {
      label: '検索バーを下に',
      description: 'ホームのバーを親指が届く位置へ'
    },
    panes: {
      profile: 'プロフィール',
      handles: 'ハンドル',
      signIns: 'サインイン',
      connectedSites: '接続中のサイト',
      appIcon: 'アプリアイコン'
    },
    quick: {
      heading: 'クイック設定',
      backUp: {
        title: 'このウォレットをバックアップ',
        body: 'すべてを復元できる12語です。'
      },
      backedUp: {
        title: 'あなたのバックアップ',
        body: '単語を確認するか、新しいバックアップを作成します。'
      },
      currency: {
        title: '表示通貨',
        body: '残高の換算に使う通貨です。'
      },
      theme: {
        title: 'ダークモード',
        body: '端末に合わせるか、ライトまたはダークを選びます。'
      },
      export: {
        title: '会計用にエクスポート',
        body: '支払い履歴を CSV または PDF で出力します。'
      }
    }
  },
  receive: {
    nearbyHint:
      '相手がこのコードをスキャンすると、Wi-Fi や Bluetooth で端末から端末へ支払えます。インターネットは不要です。',
    legacy: {
      label: 'レガシーアドレス',
      helpLabel: 'レガシーアドレスについて',
      lead: '昔からすべてのウォレットが対応している、ふつうの BSV アドレスです。',
      offLabel: '現在は利用できません。{{why}}',
      offToken: 'アドレスで受け取れるのは BSV だけです。{{ticker}} は受け取れません。',
      offNetwork: 'このネットワークにはアドレス経由の受け取りがないため、そこから回収できるものはありません。',
      reasonsLabel: '最初の選択肢にならない理由',
      reasons: {
        chain:
          'アドレスはブロックチェーン上のスクリプトです。宛てられた支払いはすべてまとめて読み取れます。リンクなら、毎回別の場所に着地します。',
        amount: '金額を含められないため、金額は自分で伝える必要があります。',
        sweep: '届いたお金は、残高に直接入るのではなく回収の形で入るため、反映が少し遅れます。'
      },
      kept: '古いウォレットや取引所が、これにしか対応していない場合があるため残してあります。そうした相手からの支払いを受けるときに使います。'
    }
  },
  radio: {
    helpLabel: '利用できない理由',
    title: '{{radio}} は使われていません',
    wifi: 'Wi-Fi',
    bluetooth: 'Bluetooth',
    lead: 'これは二つの端末を直接つなぐ区間で、インターネット接続ではありません。近くの人への支払いにインターネットは不要です。',
    outcome:
      '何も失われません。画面のコードだけで支払いのすべてを伝えられます。支払う側がカメラでスキャンします。数秒長くかかります。',
    reasonsLabel: 'たいていは次のどれかです',
    wifiReasons: {
      off: 'Wi-Fi がオフ、または端末が機内モードです。',
      denied: 'この端末に、周囲のデバイスへの接続が許可されていません。',
      range: '今いる場所では、二つの端末が Wi-Fi でお互いを認識できません。'
    },
    bluetoothReasons: {
      off: 'Bluetooth がオフです。',
      denied: 'この端末に、使用が許可されていません。',
      busy: '端末の Bluetooth が、いま使用中か利用できません。'
    }
  },
  firstWallet: {
    creating: 'ウォレットを作成中',
    offlineTitle: 'インターネットに接続してください',
    why: '支払いが本物か確認するため、ウォレットは一度だけ接続する必要があります。',
    blocked: 'オンラインになりしだい、ウォレットを作成できます。',
    homeBlocked:
      'セットアップを完了するには、インターネットに接続してください。つながりしだい、支払いと受取が使えます。'
  },
  addContact: {
    scan: '相手のコードをスキャン',
    show: '自分のコードを表示',
    scanHint: '相手の連絡先コードに向けてください',
    mine: {
      title: 'あなたの連絡先コード',
      lead: '相手がこれをスキャンすると、あなたを追加できます。あなたへの支払いにも使えるので、同じコードをレジでも使えます。',
      noHandle: 'ハンドルをまだ取得していないため、相手が自分で名前を付けます。',
      copy: 'リンクをコピー',
      copied: '連絡先リンクをクリップボードにコピーしました'
    },
    wrongTill: 'これは支払いリクエストで、人ではありません。',
    wrongNearby: 'これは近くの人への支払いコードで、人ではありません。',
    wrongSignIn: 'これはウェブサイトのサインイン用コードで、人ではありません。',
    wrongAddress: 'これは Bitcoin アドレスです。アドレスはコインの送り先で、人ではありません。',
    wrongUnknown: 'このウォレットでは読み取れないコードです。',
    already: '{{name}} はすでに連絡先にいます',
    open: '開く',
    searching: '相手を検索中…'
  },
  contact: {
    gone: 'この連絡先は連絡先にありません。',
    noPayments: 'お二人の間の支払いはまだありません。'
  },
  screens: {
    settings: {
      title: '設定',
      info: '上部に*ハンドル*と*バックアップ*、その下にアプリの見た目、サウンド、通知の設定があります。さらに下には、会計士向けの CSV または PDF のエクスポート、ヘルプ、そして最後に、使用するネットワークや開発者向けツールの*詳細設定*があります。',
      yourWallet: 'あなたのウォレット',
      testnetNoPrice: 'テストネットのコインには価格がないため、合計は BSV のままです',
      saveFailed: '保存できませんでした。もう一度お試しください。',
      sections: {
        account: 'アカウント',
        backups: 'バックアップ',
        appearance: '外観',
        notifications: '通知とサウンド',
        data: 'データ',
        support: 'サポート',
        advanced: '詳細設定'
      },
      rows: {
        handlesValue: '{{count}} 件使用中',
        connectedSitesValue: 'ウォレットを使っているサイト',
        backups: 'バックアップ',
        backupsSummary: '{{sync}} · {{backup}}',
        syncOff: '同期オフ',
        syncOn: '同期オン',
        syncNoSeed: '同期は利用できません',
        backedUp: 'バックアップ済み',
        notBackedUp: '未バックアップ',
        sweep: '古いウォレットのお金を移す',
        darkMode: 'ダークモード',
        displayCurrency: '表示通貨',
        testnetValue: 'BSV（テストネット）',
        denomination: '単位',
        hideBalances: '残高を隠す',
        hideBalancesHint: '金額の代わりに •••• を表示',
        vaultButton: '保管庫ボタン',
        vaultButtonHint: 'クイックアクションに保管庫を表示',
        paymentAlerts: '支払い通知',
        paymentAlertsHint: 'お金が届いたとき、出ていったとき',
        sounds: 'サウンド',
        soundsHint: 'お金が入ったとき、出たときに音を鳴らす',
        phoneNotifications: '端末の通知',
        notifyOn: 'オン',
        notifyOff: 'オフ',
        notifyNotSet: '未設定',
        livePayments: 'ライブ支払い',
        livePaymentsHint: '受け取り画面を開いている間は直接受け取る',
        export: '会計用にエクスポート',
        exportValue: 'CSV または PDF',
        help: 'ヘルプとサポート',
        why: 'BSV Wallet を選ぶ理由',
        tour: 'ツアーを始める'
      },
      theme: {
        system: '自動',
        light: 'ライト',
        dark: 'ダーク'
      },
      toast: {
        balancesHidden: '残高を非表示にしました',
        balancesHiddenBody: 'もう一度見るまで、金額は •••• と表示されます。',
        balancesVisible: '残高を表示中',
        balancesVisibleBody: '金額がアプリ全体に表示されます。',
        alertsOn: '支払い通知オン',
        alertsOnBody: 'お金が届いた瞬間にわかります。',
        alertsOff: '支払い通知オフ',
        alertsOffBody: '支払いが届いても通知されません。',
        liveOn: 'ライブ支払いオン',
        liveOnBody: '受け取り画面を開いている間、相手があなたに直接支払えます。',
        liveOff: 'ライブ支払いオフ',
        liveOffBody: '支払いは引き続き届きます。次にアプリを開いたときに反映されます。',
        amountsIn: '金額を {{unit}} で表示するようにしました'
      },
      denomination: {
        description:
          'ビットコインの金額を BSV で表すか、サトシで表すかを選びます。1 BSV は 1 億サトシなので、変わるのは数字だけで、お金そのものは変わりません。'
      },
      signIns: {
        count_other: '{{count}} 件のウェブサイト',
        none: 'なし'
      }
    },
    welcome: {
      skip: 'スキップ',
      screenDot: '画面 {{n}}',
      settingUp: 'ウォレットを設定中',
      gotIt: '了解',
      signInPrompt: 'BSV Wallet をお使いでしたか？<b>サインイン</b>',
      why: {
        easy: {
          title: '暗号資産の知識は不要',
          body: 'ほかの支払いアプリと同じように使えます。タップして、支払って、完了。'
        },
        fees: {
          title: 'お得に使える',
          body: 'Bitcoin SV は、いくら送っても 1 セント未満。カードは約 3% + 30 セントです。'
        },
        data: {
          title: 'あなたのデータは求めません',
          body: 'メールも電話番号も ID も不要。漏れたり売られたりするものはなく、ウォレットを開けるのはあなただけです。'
        }
      },
      fees: {
        heading: '$6 の卵 1 パックにかかる手数料',
        card: 'カード',
        bsv: 'Bitcoin SV',
        cardFee: '47¢',
        bsvFee: '1 セント未満'
      },
      error: {
        refused: 'この端末がウォレットの鍵を保存できませんでした。もう一度お試しください。',
        failed: 'ウォレットを作成できませんでした。もう一度お試しください。',
        notPurchased:
          'ウォレットを作成できなかったため、サブスクリプションは確認されませんでした。もう一度お試しください。'
      },
      claim: {
        pending: 'ウォレットの準備ができました。@{{handle}} はまだ確認されていません（{{reason}}）。再試行します。',
        refused: 'ウォレットの準備ができましたが、@{{handle}} を取得できませんでした: {{reason}}。'
      }
    },
    home: {
      pay: '支払う',
      getPaid: '受け取る',
      vault: '保管庫',
      backUp: 'このウォレットをバックアップ',
      tour: 'ツアーを始める',
      recentActivity: '最近のアクティビティ',
      contacts: '連絡先',
      seeAll: 'すべてのアクティビティを見る',
      openFailed: {
        title: 'ウォレットを開けませんでした',
        body: '履歴はまだこの端末にあります。ロックを解除して続けてください。',
        historyPending: '履歴はまだ同期から戻っていません。',
        withoutHistory: '履歴なしで続行'
      }
    },
    profile: {
      info: '友だちから見たあなたです。*写真*と *@ハンドル*。素敵に整えましょう。',
      editPicture: '画像を編集',
      copied: '{{handle}} をコピーしました',
      copyHandle: '{{handle}} をコピー',
      pending: 'まだ確認中です。アプリを開いたときに再試行します。',
      changeHandle: 'ハンドルを変更',
      getHandle: 'ハンドルを取得',
      handleValue: '無料、または自分で決める',
      payCode: 'あなたの支払いコード',
      payCodeValue: '受け取る',
      security: 'セキュリティ',
      backupPhrase: 'バックアップフレーズ',
      backedUp: 'バックアップ済み',
      notBackedUp: '未バックアップ',
      vault: '保管庫',
      yourData: 'あなたのデータ',
      export: '取引をエクスポート',
      exportValue: 'CSV または PDF',
      forgetThis: 'このウォレットを削除',
      forget: 'ウォレットを削除',
      photoTitle: 'プロフィール写真',
      imageUpdated: '画像を更新しました',
      avatarUpdated: 'アバターを更新しました',
      walletN: 'ウォレット {{n}}'
    },
    signIn: {
      title: 'サインイン',
      scanTitle: 'スキャンしてサインイン',
      scanInfo:
        'ウェブサイトにサインインしますか？表示される QR コードをスキャンすると、ウォレットが本人であることを証明します。*パスワードは不要*で、*お金にはアクセスされません*。',
      scanHeading: 'ウェブサイトのサインインコードをスキャン',
      scanBody: 'BSV ウォレットに対応したウェブサイトが、サインイン用のコードを表示します。パスワードは不要です。',
      whatIs: 'Web3 でサインインとは？',
      openCamera: 'カメラを開く',
      cameraHint: 'ウェブサイトのサインインコードに向けてください',
      signedIn: '{{domain}} にサインインしました',
      youAre: '<b>{{name}}</b> としてサインインしました。\nウェブサイトに戻ってかまいません。',
      you: 'あなた',
      scanAnother: '別のコードをスキャン',
      notSignedIn: 'サインインしていません',
      scanAgain: 'もう一度スキャン',
      wantsIn: '{{domain}} がサインインを求めています',
      signingInAs: 'サインイン中のアカウント',
      thisWallet: 'このウォレット',
      willGet: '{{domain}} が取得する情報',
      getsIdentity: '公開 ID と、共有を選んだ情報のみ',
      getsProof: '本人であることの証明（ウォレットが署名）',
      getsSpend:
        '確認なしで1回あたり最大 {{amount}} BSV（1日 {{daily}}）まで使えます。それを超える場合は必ず確認します',
      getsNothing: '確認なしの支払いはありません',
      signing: '署名中…',
      noAnswer: 'ウェブサイトが応答しませんでした。新しいコードをお試しください。',
      didntWork: 'サインインできませんでした。',
      aboutTitle: 'Web3 でサインイン',
      aboutLead: '「Google でログイン」のようで、鍵はあなたのものです。',
      about: {
        noPassword: {
          h: 'パスワードは不要、ウォレットだけ',
          p: 'パスワード付きのアカウントをまた作る代わりに、ウォレットで本人であることを証明します。「Google でログイン」と同じ考え方ですが、間に大企業は入りません。鍵はあなたのものです。'
        },
        how: {
          h: 'しくみ',
          p: 'ウェブサイトがワンタイムのパズルを含む QR コードを表示します。ウォレットが、端末から出ることのない秘密であるあなたの識別子で署名して解きます。サイトは署名を公開鍵と照合し、一致すれば本人だと分かります。'
        },
        brc: {
          h: 'BRC-100 とは？',
          p: 'あらゆる BSV アプリが、あらゆる BSV ウォレットと同じ方法でやり取りできるようにするオープンな規格です。本人確認、署名の依頼、そして許可したものだけを受け取ります。ウォレットとアプリ向けの USB-C のようなものです。'
        },
        gets: {
          h: 'サイトが取得するもの、しないもの',
          p: '取得するのは公開 ID と、共有を選んだ情報です。リカバリーフレーズは決して取得せず、使えるのは許可した分だけです。確認なしで使える金額があれば、サインイン画面に表示されます。'
        },
        safer: {
          h: 'より安全な理由',
          p: '漏れたり、推測されたり、使い回されたりするパスワードがありません。偽サイトは盗むものがなく、誰が求めているのかを毎回はっきり確認できます。さらに、1 つの ID が対応するすべてのアプリで使えます。'
        }
      }
    },
    signIns: {
      signedOut: '{{site}} からサインアウトしました',
      signedOutBody: 'ウォレットは見えなくなります。',
      signedOutAll_other: '{{count}} 件のウェブサイトからサインアウトしました',
      signedOutAllBody_other: 'ウォレットは見えなくなります。',
      emptyTitle: 'サインイン履歴はまだありません',
      emptyBody: 'ウォレットでサインインしたウェブサイトがここに表示され、サインアウトできます。',
      connectedNow: '現在接続中',
      signedInWhen: '{{when}} にサインイン',
      signOutOf: '{{site}} からサインアウト',
      signOut: 'サインアウト',
      signOutAll: 'すべてのウェブサイトからサインアウト',
      signInToSite: 'ウェブサイトにサインイン'
    },
    connectedSites: {
      emptyTitle: '接続中のサイトはありません',
      emptyBody: 'ウォレットの利用や支出を許可したサイトがここに表示されます。いつでもアクセスを削除できます。',
      error: '接続中のサイトを読み込めませんでした。',
      notVerified: '未確認',
      monthly: '毎月最大 {{amount}} BSV、解除するまで',
      spent: '今月の支出 {{amount}} BSV',
      noSpending: 'ウォレットを使用できます。支出の許可枠はありません。',
      count_other: '{{count}} 件の権限',
      removeLabel: '{{site}} を削除',
      confirmTitle: '{{site}} を削除しますか？',
      confirmBody:
        'ウォレットへのアクセスがすべてなくなり、毎月の支出も含まれます。再度リクエストされることはあります。',
      removed: '{{site}} を削除しました',
      partial: '{{site}} のアクセスの一部が残っています。もう一度お試しください。',
      failed: '{{site}} を削除できませんでした。もう一度お試しください。'
    },
    handles: {
      infoPaid:
        'どのウォレットにも無料の*ハンドル*があります。人があなたに支払うときの宛先です。タップしてコピーできます。',
      info: 'どのウォレットにも*ハンドル*があります。人があなたに支払うときの宛先です。タップしてコピーできます。',
      inUse: '使用中',
      copied: '{{handle}} をコピーしました',
      thisWallet: 'このウォレット',
      copyThisWallet: '{{handle}}、このウォレット。コピー',
      copyHandle: '{{handle}}。コピー',
      noHandleLabel: 'ウォレット {{n}}、ハンドルなし',
      noHandle: 'ハンドルはまだありません',
      free: '無料',
      paid: '支払い完了',
      owned: '所有',
      oneEach: 'ウォレットごとに1つのハンドル',
      ownedBody:
        '購入したハンドルにはそれぞれ個別のサブスクリプションがあります。購入したハンドルを別のウォレットへ移すことは、まだできません。'
    },
    appIcon: {
      refused: 'この端末ではアイコンを変更できませんでした',
      unsupported: 'このビルドのアプリはホーム画面のアイコンを変更できません。',
      devKeeps: 'ホーム画面には現在のアイコンが残ります。開発ビルドは起動にそれが必要です。',
      shown: 'ホーム画面にも反映されます。'
    }
  },
  print: {
    recoveryPhrase: 'リカバリーフレーズ',
    sliceTitle: '鍵のスライス {{n}} / {{total}}',
    printId: '印刷 ID {{id}}',
    defaultWalletName: 'ウォレット {{n}}',
    designs: {
      minimal: {
        name: 'ミニマル',
        blurb: '白でシンプル、インクを節約'
      },
      satoshi: {
        name: 'サトシ',
        blurb: '太陽光線を背にした金貨のオリジナルデザイン'
      },
      classic: {
        name: 'クラシック',
        blurb: '温かみのある黄色の三つ折りペーパーウォレット'
      },
      banknote: {
        name: '紙幣',
        blurb: '紙幣のような織り模様とロゼット'
      },
      dragon: {
        name: 'ドラゴン',
        blurb: '背景に彫刻風の大きなドラゴン'
      },
      certificate: {
        name: '証書',
        blurb: 'メダリオン付きの額縁入り証書'
      },
      plain: {
        name: '全面',
        blurb: 'それぞれ 1 ページ全体で、記載内容が最も多い'
      }
    },
    note: {
      walletId: 'ウォレット ID',
      payInCheck: '入金して確認',
      sliceSafe: '見せても安全です。スキャンするとこの\nウォレットに支払えますが、使うことはできません。',
      seedSafe: '見せても安全です。お金は使えません。',
      derivation: '導出 · BIP39、パスフレーズなし',
      wallet: 'ウォレット',
      keys: '鍵',
      privileged: '特権',
      moreWallets: "ほか {{rest}} 件: m/0'/n' と m/1'/n'、n = 0–{{last}}",
      phraseEyebrow: 'リカバリーフレーズ · {{n}} 語',
      scanOrType: 'スキャンして\n復元、または\n{{n}} 語を\n入力。',
      keepFolded: '折って\n保管。',
      neverPhotograph: '絶対に\n撮影しない。',
      sliceEyebrow: '鍵のスライス {{n}} / {{total}}',
      scanThisAndOne: 'これと、もう 1 つのスライスをスキャンして復元します。',
      sliceWord: '鍵のスライス',
      ofTotal: '/ {{total}}',
      sliceSub: '3 つのうち任意の 2 つでウォレットを取り戻せます',
      seedSub: '端末内のすべてのウォレットを内側に折り込み',
      label: 'ラベル',
      toRestore: '復元するには',
      restoreSlice:
        'BSV Wallet を開き、サインインをタップして、\n「鍵のスライスをスキャン」から任意の 2 つをスキャンします。',
      restoreSeed: 'BSV Wallet を開き、サインインをタップして、\n{{n}} 語を入力またはスキャンします。',
      private: '非公開',
      footSlice: 'スライス {{n}} / {{total}}',
      footSeed: 'シードフレーズのバックアップ'
    },
    page: {
      foldCover: '表紙',
      foldPublic: '公開',
      foldPrivate: '非公開',
      foldPrivateSmall: '非公開',
      foldInside: '内側',
      foldLabelIt: 'ラベルを付けて',
      foldAndKeep: '安全に',
      foldItSafe: '保管',
      cutHeading: '切り取り、折って、ラベルを付ける',
      cut1: '実線に沿って、紙の端まで切ってください。',
      cut2: '<b>右</b>の 3 分の 1 を、点線の位置で中央に重ねて内側に折ります。非公開の部分が内側になります。',
      cut3: '<b>左</b>の 3 分の 1 を、中央の後ろに折り返し、表紙が外を向くようにします。',
      cut4Slice: '表紙にわかりやすい言葉でラベルを書き、ほかのスライスとは離して保管してください。',
      cut4Seed: '表紙にわかりやすい言葉でラベルを書き、あなただけが手の届く場所に保管してください。',
      keepSlice:
        'このページには鍵のスライス {{n}} / {{total}} が書かれています。2 つのスライスを持つ人は誰でもお金を奪えます。現金のように保管し、撮影やアップロードは絶対にしないでください。切れ端は捨ててください。',
      keepSeed:
        'このページにはリカバリーフレーズが書かれています。持っている人は誰でもお金を奪えます。現金のように保管し、撮影やアップロードは絶対にしないでください。切れ端は捨ててください。',
      printed: '印刷日 {{date}}',
      kindSlice: '鍵のスライスのバックアップ · bsvwallet.app',
      kindSeed: 'リカバリーフレーズのバックアップ · bsvwallet.app',
      ledeSlice: '{{total}} 個のスライスのうち任意の {{needed}} 個でウォレットを取り戻せます。1 つだけでは戻せません。',
      ledePrintId: '<b>印刷 ID {{id}}</b>。同じ印刷 ID のスライスだけが一緒に使えます。',
      scanToRestore: 'スキャンして復元',
      scanThisCode: 'BSV Wallet で、このコードともう 1 つのスライスをスキャンしてください。',
      sliceCode: 'スライスコード',
      walletIdTitle: 'ウォレット ID',
      walletNoteSlice:
        'このウォレットのどの印刷でも同じです。使うことはできず、スキャンするとこのウォレットに支払えます。スライスの照合には印刷 ID を使ってください。',
      walletNoteSeed: '見せても安全です。スキャンするとこのウォレットに支払えますが、使うことはできません。',
      bringSlice: 'ウォレットを取り戻す',
      bringSeed: 'ウォレットを取り戻す',
      getApp: '任意の端末で BSV Wallet を入手して開きます。',
      stepSignInSlice: '<b>サインイン</b>をタップし、<b>鍵のスライスをスキャン</b>をタップします。',
      stepScanSlices: '{{total}} 個のスライスのうち任意の {{needed}} 個をスキャンしてください。',
      comesBackLegacy:
        '普段の残高が戻ります。これらは旧形式のスライスです。2 つのスライスと、保管庫の YubiKey のいずれか 1 本およびその PIN があれば、保管庫も開けられるため、安全に保管してください。',
      comesBack: 'ウォレットが、残高と履歴とともに戻ります。',
      stepSignInSeed: '<b>サインイン</b>をタップし、{{n}} 語を入力するかコードをスキャンします。',
      walletsComeBack: 'ウォレットが、残高と履歴とともに戻ります。',
      keepSafe: '安全に保管',
      keepSlice1: 'スライスはそれぞれ別の場所に保管してください。',
      keepSlice2: '2 つのスライスがあればお金を使えます。このページは現金と同じくらい安全に保管してください。',
      keepSlice3: '撮影、スキャン、アップロードは絶対にしないでください。',
      keepSlice4: '信頼できる人に 1 つ渡し、何のためのものか伝えてください。',
      keepSlice5: '年に一度、2 つがまだ見つかるか確認してください。',
      ledeSeed:
        'この {{n}} 語で、端末内のすべてのウォレットを復元できます。これを持つ人は誰でもあなたのお金を奪えます。',
      codeTitle: '同じ単語を、コードにしたもの',
      codeNote:
        '単語を入力する代わりに BSV Wallet でスキャンしてください。単語そのものと同じく非公開に扱ってください。',
      derivationTitle: '導出 · BIP39 シード、パスフレーズなし · BIP32 ハードンドパス',
      colWallet: 'ウォレット',
      colKeys: '鍵',
      colPrivileged: '特権キー',
      keepSeed1: 'このページは、金庫など、あなただけが手の届く場所に保管してください。',
      keepSeed2: '撮影、スキャン、アップロードは絶対にせず、ウェブサイトに単語を入力しないでください。',
      keepSeed3: 'BSV Wallet の関係者が尋ねることは決してありません。',
      keepSeed4: '年に一度、まだ見つかるか確認してください。',
      footSeed: 'リカバリーフレーズ · {{n}} 語',
      labelName: 'ラベル',
      labelHint:
        '置き場所や持っている人を「机の引き出し」「サム」のようにわかりやすい言葉で。暗号資産やウォレットを思わせる言葉は避けてください。',
      numberWords: {
        zero: 'ゼロ',
        one: '一',
        two: '二',
        three: '三'
      }
    },
    labels: {
      neverPhotograph: '絶対に撮影しない',
      wordsRange: '単語 {{from}}～{{to}}',
      theWords: '{{n}} 語',
      phraseQrTitle: 'QR コードにしたフレーズ',
      phraseQrSub: 'スキャンして {{n}} 語をすべて復元',
      acceptedTitle: 'BitcoinSV ここで利用可',
      walletsTitle: 'このフレーズのウォレット',
      goesWith: 'リカバリーフレーズ · {{part}}',
      sliceBig: 'スライス\n{{n}} / {{total}}',
      sliceSub: '任意の 2 つでウォレットを取り戻せます',
      wordsHead: '単語 {{from}}～{{to}} / {{total}}',
      phraseHead: 'リカバリーフレーズ',
      set: 'セット {{set}}',
      setPart: 'セット {{set}} · {{part}}',
      orPay: 'または <b>{{handle}}</b> に支払う',
      walletsNote: 'フレーズ（{{goesWith}}）ですべて復元 · 共有しても安全: 鍵は含まれません',
      colWallet: 'ウォレット',
      colKeys: '鍵',
      colPrivileged: '特権',
      moreWallets: "ほか {{rest}} 件: m/0'/n' と m/1'/n'",
      seedNote: 'BIP39 シード、パスフレーズなし',
      seedNoteTag: 'BIP39 シード、パスフレーズなし · 「{{tag}}」',
      size62: '62 mm ロール'
    },
    sheet: {
      chooseDesign: 'デザインを選択',
      labelPrinter: 'ラベルプリンターで印刷',
      descLabelsSlice: '各スライス用の 50 × 30 mm ラベル（白黒）。',
      descLabelsSeed: 'フレーズ用の 50 × 30 mm ラベル 2 枚（白黒）と、追加したステッカー。',
      descDesignsSlice:
        '各スライスは 1 ページずつ印刷され、切り取って折ります。どのデザインも黒インクだけで綺麗に印刷できます。',
      descDesignsSeed:
        'フレーズは 1 ページに印刷され、切り取って折ります。どのデザインも黒インクだけで綺麗に印刷できます。',
      advanced: '詳細オプション',
      advancedInfo:
        'ラベルを追加: 各ページに、手書きするのと同じ場所に印刷する名前。ラベルプリンターで印刷: Niimbot などのサーマルプリンター向け、50 × 30 mm の白黒画像。',
      addCustomLabel: 'カスタムラベルを追加',
      addLabels: 'ラベルを追加',
      customBlurb: '「貯金箱」など、自由な文字',
      labelsBlurbSlice: '手書きするのと同じ場所に、各スライスへ印刷されます',
      labelsBlurbSeed: '手書きするのと同じ場所に、ページへ印刷されます',
      labelsHint:
        '「机の引き出し」や「サム」のようにわかりやすい言葉で。暗号資産やウォレットを思わせる言葉は避けてください。',
      labelPrinterBlurb: 'Niimbot などのサーマルプリンター向けの、50 × 30 mm 白黒ラベル',
      acceptedSticker: '「ここで利用可」ステッカー',
      acceptedBlurb: '誰でもスキャンしてあなたに支払える QR コードです。共有しても安全です。',
      shopName: '店名（任意）',
      walletsSticker: 'ウォレットのステッカー',
      walletsBlurb: 'このフレーズで復元されるすべてのウォレットと、そのパス。共有しても安全です。',
      introSlice:
        'スライスごとのラベルを画像で用意します。<site>labelprint.bsvb.net</site> か、ラベルプリンターのアプリで印刷してください。',
      introSeed:
        '単語と QR コードを画像で用意します。<site>labelprint.bsvb.net</site> か、ラベルプリンターのアプリで印刷してください。',
      printSlices: '3 枚のスライスを印刷',
      printPhrase: 'フレーズを印刷',
      labelFor: 'ラベル',
      labelForSlice: 'スライス {{n}} のラベル',
      yourLabels: 'あなたのラベル',
      makeLabels: 'ラベルを作成',
      labelsFailed: 'ラベルを作成できませんでした。もう一度お試しください。',
      printThem: '<site>labelprint.bsvb.net</site> か、ラベルプリンターのアプリで印刷してください。',
      printIt: '<site>labelprint.bsvb.net</site> か、ラベルプリンターのアプリで印刷してください。',
      labelsSecret:
        'すべてのラベルに同じ印刷 ID が表示されています。同じ印刷 ID のラベルだけが一緒に使えます。これを閉じると、画像はこの端末から削除されます。',
      sizeHeading: 'サイズ',
      moreSizes: 'その他のサイズ',
      yourSticker: 'あなたのステッカー',
      makeSticker: 'ステッカーを作成',
      stickerIntro: '<site>labelprint.bsvb.net</site> で印刷'
    },
    slice: {
      printAgainTitle: '新しいセットを印刷しますか？',
      printAgainBody:
        '新しく印刷すると、新しい印刷 ID の新しいセットが作られます。古い印刷のページは新しいものと組み合わせて使えません。新しいページを安全に保管したら、古いページを破棄してください。',
      printAgainGo: '新しいセットを印刷',
      scanHint: '同じ印刷 ID のスライスを使ってください。',
      walletHere:
        'これは鍵のスライスですが、この端末にはすでにウォレットがあります。スライスで置き換わることはありません。スライスから復元するには、このウォレットをバックアップしてから、設定 › ウォレットを削除で削除してください。',
      mixedSet:
        'これらのスライスは組み合わせてもウォレットになりません。別々の印刷のものと思われます。すべてのスライスに同じ印刷 ID が表示されているか確認してください。',
      duplicate: 'そのスライスはすでにスキャン済みです。別のものをスキャンしてください。',
      printMismatch:
        'これらのスライスは別々の印刷のもので、組み合わせられません。同じ印刷 ID のスライスを使ってください。',
      differentWallet: 'そのスライスは別のウォレットのものです。'
    },
    art: {
      backedUp: 'バックアップ済み',
      email: 'メール',
      ads: '広告',
      phoneNumber: '電話番号',
      tracking: 'トラッキング',
      idScan: 'ID スキャン',
      onlyYouHold: 'あなただけが\n鍵を持つ',
      yourMoney: 'あなたのお金',
      yourData: 'あなたのデータ',
      nothingShared: '共有なし',
      tapAndPay: 'タップして支払い',
      underOneCent: '手数料は 1 セント未満',
      safeForSavings: '貯蓄にも安心',
      paid: '支払い完了',
      savings: '貯蓄',
      storedSafely: '安全に保管',
      onlyYouCanOpen: 'あなただけが開けられます',
      unlocked: 'ロック解除済み',
      unlocking: 'ロック解除中…',
      getPaid: '受け取る',
      paidByCard: 'カードで支払い',
      paidWithBsv: 'Bitcoin SV で支払い',
      connectWallet: 'ウォレットを接続',
      tapHere: 'ここをタップ',
      slicesJoined: '鍵のスライスをつなげて鍵に戻しました',
      slicesScanned: '鍵のスライス {{n}} / {{total}} 個をスキャン済み',
      keyWhole: '鍵が元通りになりました'
    },
    tour: {
      yourWallets: 'あなたのウォレット',
      signIn: 'サインイン',
      findAnything: '何でも検索',
      getHelp: 'ヘルプを見る',
      payAndGetPaid: '支払いと受け取り',
      searchFilter: '支払いを検索・\n絞り込み',
      yourPeople: '大切な人たち',
      addWallet: 'ウォレットを追加',
      homeTour: 'ホーム画面のツアー',
      skip: 'スキップ',
      stepOf: 'ステップ {{n}}／{{total}}',
      video: 'ツアー動画',
      loadingVideo: '動画を読み込み中',
      expandVideo: 'ツアー動画を拡大',
      closeVideo: 'ツアー動画を閉じる',
      hideSubtitles: '字幕を隠す',
      showSubtitles: '字幕を表示',
      minimise: 'ピクチャインピクチャに縮小',
      reviewsLater: 'レビューは BSV Wallet がストアに公開されてから行えます',
      enjoying: 'BSV Wallet を気に入っていますか？',
      rate: 'BSV Wallet を評価',
      reviewBody: 'レビューは、ほかの人がアプリを見つける助けになり、改善点を知るきっかけにもなります。',
      fiveStars: '星 5 つ',
      leaveReview: 'レビューを書く',
      watchAgain: 'もう一度見る'
    }
  },
  backup: {
    explainer: {
      title: 'フレーズ？それともスライス？',
      description: '鍵を保管する 2 つの方法。どちらでもウォレットを開けますが、両方保管するとより安全です。',
      good: '良い',
      watchOut: 'ご注意',
      pickIf: '向いている人：',
      seed: {
        tab: 'フレーズ',
        what: '決まった順序の 12 語。新しい端末の BSV Wallet に入力するとウォレットが開き、ウォレットのデータも戻ります。',
        pro1: '守るのは 1 つだけで、誰かに渡す必要はありません',
        pro2: '新しい端末ですばやく入力できます',
        pro3: '標準方式: 他のウォレットも対応しています',
        con1: '紙を見つけた人は誰でもすべてを奪えます',
        con2: '端末と一緒になくすと、お金は失われます',
        best: '紙を保管できる安全な場所が1つある方（自宅の金庫など）。'
      },
      slices: {
        tab: 'スライス',
        what: '鍵を 3 つのスライスに分けたものです。どれでも 2 つあればウォレットが開きます。1 つだけでは役に立ちません。',
        pro1: '1 か所にすべてがあるわけではありません',
        pro2: 'スライスを 1 つなくしても大丈夫です',
        pro3: 'スライスを 1 つ見つけた泥棒は何も得られません',
        con1: '3 か所に分けて 3 つ保管します',
        con2: '復元には 2 つを手元に用意する必要があります',
        best: '1か所に頼りたくない方、または信頼できる人に復元を手伝ってほしい方。'
      }
    },
    briefing: {
      understand: '理解しました',
      availableSoon: '{{label}}（まもなく利用可能）',
      progress: '{{n}} / {{total}}',
      revealPhrase: 'リカバリーフレーズを表示',
      revealSlices: '鍵のスライスを表示',
      hold: '長押しして表示',
      private: {
        title: '画面は人に見られていませんか？',
        body: '自分の端末で、人目のない場所にいてください。カメラも画面共有も、手伝ってくれる人もいない状態で。',
        button: '画面は非公開です',
        promise: '画面を人に見せないで'
      },
      what: {
        titlePhrase: 'リカバリーフレーズとは？',
        titleSlices: '鍵のスライスとは？',
        bodyPhrase:
          'ウォレットそのものである 12 語。持っている人は誰でもウォレットとその中身をすべて開けられます。お金と同じように守ってください。',
        bodySlices:
          'ウォレットの鍵を 3 つに分けたものです。どれでも 2 つあればウォレットとその中身をすべて開けられます。お金と同じように守ってください。',
        promisePhrase: 'フレーズを守る',
        promiseSlices: 'スライスを守る'
      },
      take: {
        title: '持っている人は誰でもお金を奪えます',
        bodyPhrase:
          'リカバリーフレーズを入手した人は、ウォレットからすべてを移せます。止めることも取り消すこともできません。',
        bodySlices: '鍵のスライスを入手した人は、ウォレットからすべてを移せます。止めることも取り消すこともできません。'
      },
      share: {
        title: '絶対に共有しない',
        bodyPhrase:
          '友人や家族、サポートを名乗る人にも教えないでください。BSV Wallet がリカバリーフレーズを尋ねることは決してありません。',
        bodySlices:
          '友人や家族、サポートを名乗る人にも教えないでください。BSV Wallet が鍵のスライスを尋ねることは決してありません。',
        promise: '絶対に共有しない'
      },
      write: {
        title: '書き留める',
        bodyPhrase: '紙に書いてください。スクリーンショットを撮ったり、端末やパソコンに保存したりしないでください。',
        bodySlices:
          'スライスはそれぞれ別の紙に書き、別の場所に保管してください。スクリーンショットやデジタル保存はしないでください。',
        promise: 'デジタルではなく書き留める'
      },
      lose: {
        title: 'なくさないで',
        bodyPhrase:
          'リカバリーフレーズは、この端末をなくしたときに戻るための手段です。両方なくすと、お金は完全に失われ、誰にも取り戻せません。Face ID や指紋を変更した場合も、この端末からウォレットの鍵が削除されます。その後はリカバリーフレーズだけがウォレットを取り戻せます。',
        bodySlices:
          '鍵のスライスは、この端末をなくしたときに戻るための手段です。両方なくすと、お金は完全に失われ、誰にも取り戻せません。Face ID や指紋を変更した場合も、この端末からウォレットの鍵が削除されます。その後は鍵のスライスだけがウォレットを取り戻せます。',
        promise: 'なくさないで'
      },
      ready: {
        title: '準備はいいですか？',
        bodyPhrase: 'リカバリーフレーズとは何か、リスク、安全な保管方法を理解しています。',
        bodySlices: '鍵のスライスとは何か、リスク、安全な保管方法を理解しています。',
        button: '始めましょう'
      }
    },
    art: {
      recoveryPhrase: 'リカバリーフレーズ',
      cameras: 'カメラ',
      screenSharing: '画面共有',
      someoneHelping: '手伝ってくれる人',
      totalBalance: '合計残高',
      sentToSomeone: '他の人に送信',
      someoneElse: '他の人',
      support: '「サポート」',
      scamMessage: 'こんにちは！ウォレットを確認するため、12 語を送ってください。',
      scam: '詐欺',
      friends: '友人',
      family: '家族',
      screenshot: 'スクリーンショット',
      notesApp: 'メモアプリ',
      cloud: 'クラウド',
      wallet: 'ウォレット',
      walletBack: 'ウォレットを復旧',
      private: '非公開',
      writtenDown: '書き留めた',
      neverShared: '共有しない'
    },
    phraseParts: {
      say: '「{{word}}」と言ってください',
      writingLabel: '書き取りモード、{{from}} 語目から {{to}} 語目',
      writingWords: '12 語中 {{from}}～{{to}} 語目',
      closeWriting: '書き取りモードを閉じる',
      wroteAll: '完了、12 語すべて書きました',
      nextFour: '次の 4 語',
      largeLabel: 'リカバリーフレーズ（拡大）',
      yourPhrase: 'あなたのリカバリーフレーズ',
      prevTip: '前のヒント',
      nextTip: '次のヒント',
      tipOf: 'ヒント {{n}} / {{total}}'
    },
    encrypt: {
      title: '暗号化して同期',
      pm: 'パスワードマネージャー',
      cloud: 'クラウドストレージ',
      protect: 'バックアップを保護',
      connect: '接続する',
      connectTo: '{{name}} に接続',
      connecting: '接続中…',
      connectingTo: '{{name}} に接続中…',
      intro:
        'リカバリーフレーズか秘密鍵を貼り付けるか、3 つの鍵スライスのうち 2 つ、または秘密鍵の QR コードをスキャンしてください。別の BSV ウォレットの言葉や鍵も使えます。そのコインが移ります。',
      savedPm: 'パスワードの横に、セキュアノートとして保存します。',
      savedCloud: '小さな暗号化ファイルとしてドライブに保存します。',
      pickPassword:
        'バックアップをロックするパスワードを決めてください。{{name}} には読み取れません。なくさないでください。私たちには再設定できません。',
      pickPasswordAnon:
        'バックアップをロックするパスワードを決めてください。相手には読めません。なくさないでください。リセットはできません。',
      password: 'パスワード',
      repeatPassword: 'パスワードをもう一度入力',
      hidePassword: 'パスワードを隠す',
      showPassword: 'パスワードを表示',
      passwordHint: '8 文字以上。長いほど強力です。',
      strength1: '短すぎます',
      strength2: 'まあまあ',
      strength3: '良い',
      strength4: '強い',
      mismatch: 'パスワードが一致しません。',
      unavailable: 'まだ利用できません',
      unavailableBody:
        '{{name}} への保存は、今後のアップデートで対応します。何も保存されていません。今は、リカバリーフレーズか鍵のスライスがこのウォレットのバックアップです。',
      approve: '{{name}} でアクセスを承認します。まもなく開きます。',
      pointScope: 'BSV Wallet が {{name}} で追加・読み取りできるのは自分のバックアップだけで、ほかには触れません。',
      pointPassword: 'バックアップのパスワードがこの端末の外に出ることはありません。',
      syncNotice: 'BSV Wallet 同期が、支払いと連絡先の暗号化コピーをすでに保管しています。',
      otherWay: '別の方法でバックアップ',
      info: {
        pm: {
          title: 'パスワードマネージャーとは？',
          description: 'すべてのパスワードの金庫。',
          h1: '1 つのアプリで、すべてのパスワード',
          p1: 'すべてのパスワードを覚えて入力してくれるので、覚えるのは開くためのパスワード 1 つだけです。',
          h2: 'しっかり保護',
          p2: '中身はすべて、端末を出る前にロックされます。開発元の会社でも中は見られません。',
          h3: 'バックアップに向いている理由',
          p3: 'バックアップはパスワードと一緒に、使うすべての端末に保管されます。新しい端末でサインインすれば、そのまま使えます。'
        },
        cloud: {
          title: 'クラウドストレージとは？',
          description: 'あなたのファイルをオンラインで保管。',
          h1: 'どこでも使えるファイル',
          p1: 'ファイルを端末だけでなくインターネット上に保管するので、端末をなくしたり壊したりしても残ります。',
          h2: 'おそらくすでにお持ちです',
          p2: 'iPhone には iCloud Drive、Android には Google Drive があります。Dropbox は両方で使えます。',
          h3: 'バックアップに向いている理由',
          p3: 'バックアップはまずあなたのパスワードでロックされるので、ドライブ内のファイルは他の人には使えません。開けるのはあなただけです。'
        }
      }
    },
    sync: {
      title: 'BSV Wallet 同期',
      justNow: 'たった今',
      minAgo: '{{n}} 分前',
      hourAgo: '{{n}} 時間前',
      dayAgo: '{{n}} 日前',
      line: {
        unavailable: 'このビルドでは利用できません',
        noSeed: '利用できません：このウォレットにはリカバリーフレーズがありません',
        off: 'オフ。新しい支払いは保存されていません。',
        syncing: '同期中…',
        offline: '接続を待っています',
        failed: '同期できませんでした。まもなく再試行します。',
        syncedAt: '最新です、{{ago}}',
        synced: '最新です',
        waiting: '開始中…'
      },
      on: '同期はオンです',
      off: '同期はオフです',
      offDetail: '新しい支払いは保存されなくなります。同期されたコピーは、削除するまで残ります。',
      turnOffTitle: '同期をオフにしますか？',
      turnOffBody:
        'リカバリーフレーズでお金は戻りますが、すべてではありません。同期がないと、このウォレットの履歴の一部と、おつりを使うために必要な詳細は新しい端末で復元できません。',
      turnOff: '無効にする',
      keysUnreadable: 'ウォレットの鍵を読み取れませんでした。ウォレットのロックを解除して、もう一度お試しください。',
      deleted: '同期されたコピーを削除しました。',
      nothingToDelete: '削除するものはありませんでした。',
      deleteFailed: '同期されたコピーを削除できませんでした。接続を確認して、もう一度お試しください。',
      deleteTitle: '同期されたコピーを削除しますか？',
      deleteBody:
        'このウォレットの同期で保存されたすべてのデータを削除し、同期をオフにします。お金はウォレットに残ります。',
      heroTitle: '履歴をなくさない',
      heroBody:
        '同期は、このウォレットの支払い、メモ、連絡先の暗号化コピーを保管します。新しい端末に替えたり再インストールしたりしても、リカバリーフレーズまたはスライスで復元すれば、すべて戻ります。',
      pointEncrypted:
        'ウォレット自身の鍵でエンドツーエンド暗号化されています。開けるのはフレーズまたはスライスだけです。',
      pointFree: '無料で、オフにしない限りオンです',
      pointDelete: 'いつでもオフにして削除できます',
      thisWallet: 'このウォレットを同期',
      now: '今すぐ同期',
      planLabel: 'プラン: 無料。',
      plan: 'プラン',
      free: '無料',
      deleting: '削除中…',
      deleteCopy: '同期されたコピーを削除'
    },
    sweep: {
      failed:
        '途中で手順が失敗しました。まずアクティビティを確認してから、もう一度調べてください。古い鍵に残っているものは、再び見つかります。',
      none: '何も移動していません。コインはまだ古い鍵にあるため、もう一度お試しください。',
      partial: '一部のみ移動しました。残りはまだ古い鍵にあります。もう一度調べて、残りを取り込んでください。',
      busy: 'ネットワークが混み合っていました。1 分待ってからもう一度調べてください。',
      tokens_other:
        '{{count}} 件の 1 サトシの出力はトークンのようで、そのまま残りました。取り出すには古い鍵を保管してください。',
      dust_other: '{{count}} 枚のコインは移動手数料より価値が低く、そのまま残りました。',
      other_other: '{{count}} 件の出力は通常の支払いではないため、そのまま残りました。古い鍵を保管してください。'
    },
    history: {
      failedTitle: '履歴は復元されていません',
      failedBody:
        '同期でウォレットの支払いと残高を取り戻せませんでした。もう一度お試しいただくか、それらなしでウォレットを開いてください。ない場合、ここではウォレットが空に見えるかもしれませんが、お金はブロックチェーン上にあります。',
      skip: '履歴なしで続行',
      stillFailed: '同期はまだ応答しません。1 分後にもう一度お試しください。',
      skipped:
        'ウォレットは開きましたが、履歴はありません。残高や過去の支払いがここに表示されないことがあります。お金はブロックチェーン上にあります。',
      restored: '支払いと連絡先を同期から取り戻しました。',
      restoredUnchecked: '履歴は同期から戻りましたが、最新の部分は確認できませんでした。追って反映されます。',
      noBackup: 'このウォレットの同期履歴はなかったため、新しく始まります。',
      noSeed: 'このウォレットにはリカバリーフレーズがないため、同期履歴もありません。新しく始まります。',
      pending: '履歴はまだ届く途中かもしれません。しばらくしてから残高と支払いを確認してください。'
    },
    sheet: {
      titleAck: 'バックアップ',
      titleSlices: '鍵のスライス',
      titlePhrase: 'リカバリーフレーズ',
      titleVerify: 'バックアップを確認',
      titleYourSlices: 'あなたの鍵のスライス',
      titleCheckSlices: 'スライスを確認',
      titleDone: 'バックアップ',
      cantConfirm: '本人確認できませんでした。準備ができたらもう一度お試しください。',
      notRecorded: 'バックアップを記録できませんでした。接続を確認して、もう一度お試しください。',
      printCancelled: '印刷をキャンセルしました。何も保存されていません。',
      cantSplit:
        'このウォレットの 24 語のフレーズはスライスに分割できません。代わりにフレーズでバックアップしてください。',
      twoThings: '2 つをバックアップ',
      needsBoth: '新しい端末には両方必要です。',
      partKey: '1 · あなたの鍵',
      keyLine: 'ウォレットを開きます。1 つでも両方でも保管でき、両方ならより安全です。開けるのはあなただけです。',
      showPhrase: 'フレーズを表示',
      showSlices: 'スライスを表示',
      partData: '2 · ウォレットのデータ',
      dataLine: '支払いと連絡先は、鍵だけでは元に戻せません。',
      onByDefault: 'デフォルトでオン',
      syncOff: 'オフ: オンにするか、下で自分のコピーを保管してください',
      exporting: 'エクスポート中…',
      export: 'コピーをエクスポート',
      exportNote: '暗号化されていないため、人目につかない場所に保管してください。設定 › 詳細設定から戻せます。',
      confirming: '本人確認中…',
      hexIntro: 'このウォレットは鍵から復元されたため、書き留めるのはその鍵です。4 文字ずつ慎重にコピーしてください。',
      wordsIntro: '4 語ずつ書き留めてください。単語をタップすると大きく表示されます。',
      showLarge: 'すべての単語を大きく表示',
      hideAgain: 'もう一度隠す',
      copyPhrase: 'リカバリーフレーズをコピー',
      printPhrase: 'リカバリーフレーズを印刷',
      print: '印刷',
      keepingSafe: '安全に保管するには',
      writtenIt: '書き留めました',
      writeFour: '4 語ずつ書き留める',
      pickWords: 'フレーズを確実に保管したことを示すため、正しい単語を選んでください。',
      wordNum: '{{n}} 番目の単語',
      notWord: '{{n}} 番目の単語ではありません。紙を確認してください。',
      saving: '保存中…',
      confirm: 'バックアップを確認',
      slicesIntro:
        'あなたの鍵を 3 つに分けたものです。どれでも 2 つあればこのウォレットを取り戻せます。\n各スライスは QR コードとして別々のページに印刷されます。',
      sliceOf: 'スライス {{n}} / 3',
      keepingThemSafe: '安全に保管するには',
      printSlices: '3 枚のスライスを印刷',
      checkPages:
        '先に進む前にページを確認してください。QR コード付きのスライスが 3 枚あります。どれでも 2 枚スキャンすればこのウォレットを取り戻せます。',
      allPrinted: '3 枚のスライスをすべて印刷しました。別々の場所に保管します。',
      printAgain: 'もう一度印刷',
      backedUp: 'ウォレットをバックアップしました',
      doneSlices: 'スライスはそれぞれ別の場所に保管してください。どれでも 2 つあればウォレットを取り戻せます。',
      donePhrase: '紙は安全な場所に保管してください。ここでいつでも単語をもう一度確認できます。',
      thisWallet: 'このウォレット',
      whereToKeep: '保管場所',
      keepSafe1: '画面を誰にも見られていないか確認してください。肩越しや背後のカメラも含みます。',
      keepSafe2: 'ウェブサイトやアプリに入力したり、共有したりしないでください。',
      keepSafe3: 'BSV Wallet の関係者が尋ねることは決してありません。',
      keepSafe4: 'スクリーンショットは撮らないでください。写真は誤って共有されることがあります。',
      keepSafe5:
        'コピーした単語はクリップボードに残り、他のアプリから読み取られる可能性があります。紙のほうが安全です。',
      slicePlace1: 'これを保管：紙で、自宅に',
      slicePlace2: 'これを保管：パスワードマネージャーに',
      slicePlace3: 'これを保管：信頼できる人に',
      sliceHint1: '信頼できる人に 1 つ渡し、何のためのものか伝えてください。',
      sliceHint2: 'スライスを端末と一緒に、またはお財布やカバンに入れて保管しないでください。',
      sliceHint3: 'ラベルは普通のものだけに。「暗号資産」や「ウォレット」と書かないでください。',
      sliceHint4: '年に一度、少なくとも 2 つがまだ見つかるか確認してください。',
      storeHint1: '紙は、鍵のかかる引き出しや金庫など、あなただけが手の届く場所に保管してください。',
      storeHint2: '端末と一緒に、またはお財布やカバンに入れて保管しないでください。',
      storeHint3: '火事や水害に備えて、2 部目を書いて別の場所に保管してください。',
      storeHint4: '「暗号資産」や「ウォレット」とラベルを付けないでください。普通の紙のほうが目立ちません。',
      storeHint5: '端末やパソコンには、メモにも入力しないでください。',
      storeHint6: 'どこにあるかは信頼できる人に伝えても、中身は伝えないでください。'
    },
    import: {
      title: 'ウォレットをインポート',
      titleDone: 'ウォレットをインポートしました',
      titleOld: '古いウォレットのお金',
      ownBackup:
        'これは BSV Wallet のバックアップですが、この端末にはすでにウォレットがあります。インポートでウォレットが置き換わることはありません。そのバックアップを復元するには、このウォレットをバックアップしてから、設定 › ウォレットを削除で削除してください。',
      electrumSeed:
        'これらの単語は ElectrumSV 独自の形式で、BSV Wallet では読み取れません。そのウォレットから BSV Wallet のアドレスにコインを送るか、秘密鍵をエクスポートしてここにインポートしてください。',
      unrecognised:
        'BSV Wallet が認識できるリカバリーフレーズまたは秘密鍵ではありません。単語とその順序を確認してください。',
      looksKey: '秘密鍵',
      looksPhrase: '{{n}} 語のフレーズ',
      looksSlice: '鍵のスライス',
      looksSlices: '鍵のスライス {{n}} 個',
      kind: {
        w12: '12 語のフレーズ',
        w24: '24 語のフレーズ',
        key: '秘密鍵',
        slices: '鍵のスライス'
      },
      example: {
        w12: '12 語フレーズの例を表示',
        w24: '24 語フレーズの例を表示',
        key: '秘密鍵の例を表示'
      },
      scanYourSlices: '鍵のスライスをスキャン',
      tapToTry: '{{label}} · タップして試す',
      watermarkW12: '12 語を貼り付け…',
      watermarkW24: '…または 24 語を…',
      watermarkKey: '…または秘密鍵を…',
      watermarkSlices: '…または 2 つの鍵のスライスをスキャン',
      watermarkSlicesEg: '3 つの QR コードのうち任意の 2 つ',
      placeholder: '{{what}}\n\n例：{{typed}}',
      headHere: 'コインを取り込む',
      head: 'ウォレットを取り戻す',
      introHere:
        '別の BSV ウォレットのリカバリーフレーズまたは秘密鍵を貼り付けるか、秘密鍵の QR コードをスキャンしてください。そのコインがこの端末のウォレットに移動します。ここにあるものは置き換えられません。',
      intro:
        'リカバリーフレーズまたは秘密鍵を貼り付けるか、3 つの鍵のスライスのうち 2 つ、または秘密鍵の QR コードをスキャンしてください。別の BSV ウォレットの単語や鍵でも使え、そのコインが移動します。',
      whatHave: 'お持ちのものは？',
      kindOfBackup: 'バックアップの種類',
      fieldLabel: 'リカバリーフレーズまたは秘密鍵',
      hideKey: '鍵を隠す',
      showKey: '鍵を表示',
      keepGoingHex: '続けて入力してください… 秘密鍵は 64 文字です',
      keepGoingKey: '続けて入力してください… 秘密鍵のようです',
      restoreAnyway: 'これは私の BSV Wallet の単語です。それでもそのウォレットを復元する',
      scanSlices: '鍵のスライスをスキャン',
      scanQr: 'QR コードをスキャン',
      scanKeyHere: '別のウォレットの秘密鍵の QR コードをスキャンしてください。',
      biometricRefused: '端末がウォレットの保存を許可しませんでした。もう一度お試しのうえ、本人確認を行ってください。',
      importFailed: 'ウォレットをインポートできませんでした。入力内容を確認して、もう一度お試しください。',
      openFailed: 'ウォレットを開けませんでした。もう一度お試しください。',
      needWallet:
        '先にウォレットを作成してください。その後、あなたのウォレット › ウォレットをインポートからこの鍵をインポートすると、コインが移動します。',
      noNetwork: 'このネットワークでは秘密鍵を取り込めません。',
      wrongNetwork:
        'その鍵は {{key}} 用ですが、このウォレットは {{wallet}} です。先に設定 › 詳細設定でネットワークを変更してください。',
      keyOnlyUnmovable: 'その鍵には移動できないコインしかありません。トークンか、手数料より少額のものです。',
      keyNoCoins: 'その鍵には取り込めるコインがありません。',
      keyCheckFailed: '現在その鍵を確認できません。何も変更されていません。接続を確認して、もう一度お試しください。',
      wordsCheckFailed:
        '現在これらの単語を確認できません。何も変更されていません。接続を確認して、もう一度お試しください。',
      recheckFailed: '現在確認できません。1 分後にもう一度お試しください。',
      notSlice: 'それは鍵のスライスではありません。',
      sliceScanned: 'スライス {{n}} / {{total}} をスキャンしました。次をスキャンしてください。{{hint}}',
      scanOne: '鍵のスライスか、秘密鍵の QR コードをスキャンしてください。{{hint}}',
      nothingLeft: '取り込むものは残っていません',
      noCoinsFound: 'コインが見つかりません',
      wordsOnlyUnmovable:
        'これらの単語には、トークンか、移動手数料より少額のものしかありません。何も変更されていません。',
      wordsNoCoins: 'これらの単語に紐づくコインを持つ古いウォレットはありません。何も変更されていません。',
      nowhere: '調べる場所がありません',
      oldFromKey:
        'このウォレットは単語ではなく秘密鍵から作成されたため、それに紐づく古いウォレットにコインはありません。',
      oldNoNetwork: 'このネットワークでは古いコインを探せません。',
      nothingFound: '何も見つかりません',
      oldOnlyUnmovable: '古いウォレットのこの単語には、トークンか、移動手数料より少額のものしかありません。',
      oldNoCoins: 'このウォレットの単語に紐づくコインを持つ古いウォレットはありません。',
      didntFinish: '完了しませんでした',
      lookFailed: '現在、調査を完了できません。何も変更されていません。1 分後にもう一度お試しください。',
      looking: 'コインを探しています',
      checkingOld: 'フレーズで開ける古いウォレットを確認しています。',
      foundSoFar: 'これまでに {{amount}} が見つかりました',
      takesMinute:
        '1 分ほどかかることがあります。古いウォレットはコインをあちこちに保管しており、それぞれを確認します。まだ何も変更されていません。',
      found: '{{amount}} が見つかりました',
      yourWallet: 'ウォレット',
      previewRestore:
        'これらの単語は別のウォレットのものです。この端末のあなたのウォレットとなり、保有するコインがそこに移動します。',
      previewKey: 'この鍵は別のウォレットのものです。コインは {{name}} に移され、鍵自体は保存されません。',
      previewOld:
        '古いウォレットが、このウォレットの単語のもとでこれらのコインを保管していました。コインは {{name}} に移されます。',
      previewWords:
        'この単語は別のウォレットのものです。コインは {{name}} に移されます。この端末のものは何も置き換わりません。',
      from: '{{name}} から',
      coinsFound: 'コインが見つかりました',
      feeAbout: 'ネットワーク手数料、約',
      into: '入金先',
      yourPhoneWallet: 'この端末のウォレット',
      youGet: '受取額の目安',
      staysKey_other:
        '{{count}} 件の出力はそのまま残ります。トークンか、手数料より少額のものです。取り出すには古い鍵を保管しておいてください。',
      staysWords_other:
        '{{count}} 件の出力はそのまま残ります。トークンか、手数料より少額のものです。取り出すには古い単語を保管しておいてください。',
      spendsKey:
        'この鍵のすべてのコインを使います。この後はこの鍵を二度と使わないでください。後からこの鍵に送られた支払いは、このウォレットには届きません。',
      spendsWords:
        'この単語のすべてのコインを使います。この後はこの単語も元のウォレットも二度と使わないでください。後からそこに送られた支払いは、このウォレットには届きません。',
      bringIn: '取り込む',
      oneDevice: 'このウォレットは 1 台のデバイスで使ってください',
      stopPhrase:
        '続ける前に、ほかのすべてのデバイスでこのリカバリーフレーズの使用をやめてください。復元後は、このスマートフォンでのみ使用してください。',
      stopWallet:
        '続ける前に、ほかのすべてのデバイスでこのウォレットの使用をやめてください。単語、秘密鍵、鍵のスライスのどれで復元しても、復元後はこのスマートフォンでのみ使用してください。',
      multiDevice:
        '同じウォレットを複数のデバイスで使うと、支払いや残高が正しく動作しなくなることがあります。リカバリー用のバックアップは安全に保管してください。',
      promisePhrase: 'このリカバリーフレーズをほかのデバイスで使い続けません。',
      promiseWallet: 'このウォレットをほかのデバイスで使い続けません。',
      restore: 'ウォレットを復元',
      moving: 'コインを移動中',
      keepOpen: '完了するまで BSV Wallet を開いたままにしてください。',
      movedSoFar: 'これまでに {{amount}} を移動しました',
      onItsWay: '{{amount}} が入金中です',
      sweptNote:
        '{{name}} へ。ネットワーク手数料：{{fee}}。アクティビティに表示され、ほかの支払いと同じように確定します。',
      lookAgain: 'もう一度調べる',
      restoring: 'ウォレットを復元中',
      stepSlices: '鍵のスライスを結合中',
      stepWords: '{{n}} 語を確認中',
      stepKey: '秘密鍵を確認中',
      stepFinding: 'ウォレットを探しています',
      stepHistory: '残高と履歴を復元中',
      stepReady: 'ウォレットの準備完了',
      historyOf: '履歴 {{n}} / {{total}}',
      isBack: '{{name}} が戻りました',
      yourWalletCap: 'あなたのウォレット',
      syncBackup: '同期バックアップ',
      syncBackupState: 'Sync バックアップ：{{state}}',
      notBackup: 'バックアップではありません',
      checking: '確認中',
      nothing: 'なし',
      state: {
        notBackup: 'バックアップではありません',
        checking: '確認中',
        waiting: '待機中'
      },
      rowState: '{{name}}、パス {{path}}：{{value}}',
      foundCoins_other: '{{count}} 枚のコイン · {{amount}} が見つかりました',
      sweeping: '移動中',
      sent: '送金済み',
      failed: '失敗',
      nothingToMove: '移動するものがありません',
      transaction: '取引',
      transactionOf: '取引 {{n}} / {{total}}',
      coinCount_other: '{{count}} 枚のコイン',
      lineLabel: '{{label}}: {{value}}'
    }
  },
  prefs: {
    paidToast: {
      named: '{{name}} から支払いがありました',
      anon: '支払いを受け取りました',
      justNow: 'たった今届きました',
      withNote: '「{{note}}」· たった今届きました',
      inActivity: 'アクティビティに追加されました'
    },
    notifyPrompt: {
      title: '通知',
      heading: '支払いを受け取ったら通知',
      body: '次に、端末が通知の許可を求めます。許可すると、アプリを閉じていても、支払いが届いた瞬間に BSV Wallet からお知らせします。'
    },
    about: {
      title: 'BSV Wallet を選ぶ理由',
      heading: 'メッセージのように動くお金。',
      sub: 'クレジットカードでの支払いより速くて安く、持てるのはあなただけです。',
      foundOdd: 'おかしな点がありましたか？',
      versus: {
        cost: {
          value: '1 セント未満',
          label: '1 回の支払いあたり',
          rival: 'クレジットカード：',
          rivalValue: '3% + 30¢'
        },
        speed: {
          value: '数秒',
          label: '決済まで',
          rival: 'クレジットカード：',
          rivalValue: '数日'
        },
        details: {
          value: '0',
          label: '個人情報',
          rival: 'ほか：',
          rivalValue: 'メール、本人確認'
        }
      },
      reasons: {
        instant: {
          title: '現金のように即時',
          body: 'お金は、いつでもどこでも数秒で届きます。'
        },
        cheap: {
          title: '手元にもっと残せる',
          body: '1 回の支払いが 1 セント未満。クレジットカードの 3% + 30 セントとは違います。'
        },
        handle: {
          title: '暗号資産の知識は不要',
          body: '長いアドレスではなく、@john のようなハンドルに支払えます。'
        },
        yours: {
          title: 'あなただけのもの',
          body: 'メールも電話番号も ID も不要。鍵を持つのはあなただけです。'
        },
        locked: {
          title: 'あなた専用にロック',
          body: '端末の Face ID またはパスコードが鍵を守ります。'
        },
        alerts: {
          title: 'いつでも状況を把握',
          body: '支払いが届くたびに、その瞬間に通知。'
        }
      }
    },
    help: {
      title: 'ヘルプとサポート',
      description: 'よくある質問への回答です。',
      quickHeading: 'よくある質問',
      feedbackTitle: 'フィードバックを送る',
      feedbackBody: 'うまくいっている点と、いかない点をチームに伝える',
      foundOdd: 'おかしな点がありましたか？',
      payments: {
        q: '支払いにはどのくらいかかりますか？',
        a: 'BSV Wallet 利用者間の支払いは、昼夜を問わず数秒で届きます。アクティビティには、確定するまで各支払いの実際の状況が表示されます。'
      },
      fees: {
        q: '手数料はいくらですか？',
        a: 'BSV Wallet では、送受信に手数料はかかりません。各支払いには少額のネットワーク手数料がかかり、通常は 1 セントを大きく下回ります。'
      },
      safe: {
        q: 'お金は安全ですか？',
        a: 'ウォレットの鍵を持つのはあなただけです。鍵はこの端末内で Face ID またはパスコードに守られ、リカバリーフレーズまたは鍵のスライスで別の端末に戻せます。BSV Wallet があなたのお金を見たり動かしたりすることはできません。'
      },
      newPhone: {
        q: '新しい端末に移行するには？',
        a: '新しい端末で「以前に BSV Wallet を使っていた方はサインイン」をタップし、リカバリーフレーズを入力するか、2 つの鍵のスライスをスキャンします。同期で支払いと連絡先が戻ります。'
      },
      wrongPerson: {
        q: '間違った相手に送金しました',
        a: '送信した支払いは取り消せないため、相手に返送を依頼してください。まだ送信待ちの支払いは、アクティビティの詳細からキャンセルできます。'
      },
      yubikey: {
        q: '保管庫で使える YubiKey は？',
        a: '端末の背面にかざす NFC 対応の YubiKey を使ってください。iPhone は NFC でしか YubiKey を読み取れません。USB-C にしか挿せない鍵は Android では使えますが、iPhone では保管庫を開けません。iPhone を使う可能性が少しでもあるなら、NFC 対応の鍵を少なくとも 1 本設定してください。'
      }
    },
    forget: {
      title: 'よろしいですか？',
      questionAll: 'この端末の {{total}} 個のウォレットをすべて削除しますか？',
      questionOne: 'この端末のこのウォレットを削除しますか？',
      points: {
        safe: {
          title: 'お金は安全なままです。',
          body: 'お金はこの端末ではなくブロックチェーン上にあります。'
        },
        phrase: {
          title: 'リカバリーフレーズが、戻るための唯一の方法です。',
          body: '12 語（または 2 つの鍵のスライス）があれば、どの端末でも、そこから作成したすべてのウォレットとともに復元できます。'
        },
        startOver: {
          title: '最初からやり直しになります。',
          body: 'アプリはウェルカム画面に戻ります。'
        }
      },
      notBackedUp: 'このウォレットはバックアップされていません。',
      notBackedUpBody: 'リカバリーフレーズがなければ、お金は失われます。',
      backUpNow: '今すぐバックアップ',
      confirmAll: 'これらのウォレットが共有するリカバリーフレーズをバックアップしました',
      confirmOne: 'このウォレットのリカバリーフレーズをバックアップしました',
      buttonAll: 'すべてのウォレットを削除',
      buttonOne: 'ウォレットを削除',
      toastAll: 'この端末のすべてのウォレットを削除しました',
      toastAllBody: 'リカバリーフレーズがあれば、いつでも元に戻せます。',
      toastOne: 'この端末のウォレットを削除しました',
      toastOneBody: 'リカバリーフレーズがあれば、いつでも元に戻せます。',
      failed: 'この端末からウォレットを完全には削除できませんでした。もう一度お試しください。'
    },
    remove: {
      titleBlocked: '{{name}} はまだ削除できません',
      titleAsk: '{{name}} を削除しますか？',
      body: '{{name}} はこの端末から削除されますが、ほかのウォレットは残ります。中身は空で、リカバリーフレーズで元に戻せます。',
      handleNote: 'ハンドル {{handle}} は解放されます。30 日間は他の人が取得できず、その後は誰でも取得できます。',
      button: '{{name}} を削除',
      toast: 'この端末の {{name}} を削除しました',
      toastBody: 'リカバリーフレーズで元に戻せます。',
      problem: {
        funds: 'まだお金やステーブルコインが残っています。先に別のウォレットへ送ってください。',
        pending: '支払いが処理中、または送信や入金の待機中です。すべて完了してからもう一度お試しください。',
        network:
          '別のネットワークにもお金や未完了の支払いが残っています。そのネットワークに切り替えて空にしてから、もう一度お試しください。',
        check: 'このウォレットを確認できなかったため、何も削除されていません。もう一度お試しください。',
        offline: 'ウォレットを削除するにはインターネットに接続してください。',
        handle:
          'ハンドルを解放できなかったか、ハンドルの変更がまだ処理中です。接続を確認して、もう一度お試しください。何も削除されていません。',
        failed: 'このウォレットを削除できませんでした。もう一度お試しください。'
      }
    },
    currency: {
      titleAsking: 'どの通貨にしますか？',
      descriptionAsking:
        '領収書と明細書では、その日のレートで bitcoin を換算します。帳簿に使う通貨を選んでください。あとから設定で変更できます。',
      title: '表示通貨',
      description: '合計残高と換算額をこの通貨で表示します。',
      toast: '合計を {{code}} で表示するようになりました',
      rowLabel: '{{name}}、{{code}}',
      thisPhone: 'この端末 · {{code}}'
    },
    export: {
      title: '会計用にエクスポート',
      description: 'このウォレットの支払いを、共有できるファイルとして。',
      headingPeriod: '期間',
      headingPayments: '支払い',
      headingAmounts: '金額',
      headingFormat: '形式',
      headingRecent: '最近',
      periods: {
        last30: '過去 30 日間',
        thisYear: '今年',
        allTime: 'すべての期間',
        custom: '期間を指定'
      },
      types: {
        all: 'すべての支払い',
        received: '受取済み',
        sent: '送金済み'
      },
      formats: {
        csv: {
          label: 'スプレッドシート（CSV）',
          hint: 'Excel、Numbers、Google スプレッドシートで開けます'
        },
        pdf: {
          label: '明細書（PDF）',
          hint: '閲覧、印刷、転送用'
        }
      },
      inCurrency: '{{code}} で表示',
      inMoney: '通貨で表示',
      inBsv: 'BSV で表示',
      preparing: '準備中…',
      counting: '集計中…',
      nothing: 'エクスポートするものがありません',
      exportCount_other: '{{count}} 件の支払いをエクスポート',
      ready: 'エクスポートの準備完了',
      saved_other: '{{count}} 件の支払いを {{format}} として保存しました。',
      setsAgain: 'これらをもう一度設定',
      showBitcoinOnly: 'bitcoin のみ表示',
      range: '{{from}} – {{to}}',
      start: '開始',
      today: '今日',
      recentLine_other: '{{wallet}} · {{count}} 件の支払い · {{when}}',
      none: 'エクスポートする支払いはありません',
      failed: 'エクスポートを作成できませんでした。もう一度お試しください。'
    },
    statement: {
      documentTitle: 'BSV Wallet 取引明細',
      kind: 'アカウント明細書',
      wallet: 'ウォレット',
      period: '期間',
      network: 'ネットワーク',
      networkMain: 'Bitcoin SV メインネット',
      networkTest: 'Bitcoin SV テストネット',
      made: '作成日 {{date}}',
      received: '受取済み',
      sent: '送金済み',
      net: '差引',
      balanceToday: '現在の残高',
      running: 'アカウント明細書 · {{wallet}} · {{period}}',
      thisWallet: 'このウォレット',
      columnDate: '日付',
      columnPayment: '支払い',
      columnCounterparty: '取引相手',
      columnStatus: '状態',
      fee: '手数料 {{amount}}',
      netForPeriod: '期間の差引',
      paymentCount_other: '{{count}} 件の支払い',
      theStart: '開始時',
      today: '今日',
      range: '{{from}} – {{to}}',
      paymentSent: '支払いを送信しました',
      paymentReceived: '支払いを受け取りました',
      footMade: '{{date}} に BSV Wallet がこの端末で、このウォレット自身の記録から作成しました。',
      footPublic:
        'ここにあるすべての支払いは公開ブロックチェーン上にあります。各支払いの下の識別子がそのトランザクションで、誰でも調べられます。',
      footRateToday:
        '{{currency}} の金額は、支払い時にこの端末が記録したレートで換算しています。記録がない場合は、今日のレートを使います。',
      footRateEach: '{{currency}} の金額は、各支払い時にこの端末が記録したレートで換算しています。',
      footBitcoin: '各金額の横の bitcoin の数値は、ブロックチェーンに記録されている正確な値です。',
      footPending: '送信中の支払いも含まれ、印が付いています。',
      csv: {
        date: '日付',
        direction: '方向',
        description: '説明',
        counterparty: '取引相手',
        counterpartyId: '取引相手 ID',
        feeSatoshis: '手数料（サトシ）',
        status: '状態',
        transactionId: '取引 ID',
        received: '受取済み',
        sent: '送金済み'
      }
    },
    advanced: {
      title: '詳細設定',
      description: 'ネットワーク、ブロードキャスト、開発者ツール',
      network: 'ネットワーク',
      switching: '切り替え中…',
      arc: 'ARC エンドポイント',
      messageBox: 'メッセージボックスサーバー',
      off: 'オフ',
      configured: '設定済み',
      autoSpend: '自動支出の上限',
      trust: '信頼ネットワーク',
      check: 'ウォレットを確認',
      storage: 'ストレージ',
      checking: '確認中…',
      importData: 'ウォレットデータをインポート',
      importing: 'インポート中…',
      fromExport: 'エクスポートから',
      debugging: 'デバッグ',
      debuggingValue: 'ログとタスク',
      onNetwork: '現在 {{network}}',
      switchFailed: 'ネットワークは変更されていません。もう一度お試しください。',
      importFailed: 'そのファイルをインポートできませんでした。',
      networkDescription: 'テストネットと teratest のコインに価値はありません。支払いを試すためのものです。',
      arcDescription: '{{network}} の取引のブロードキャスト先。',
      needsToken: 'トークンが必要です',
      customUrl: 'カスタム URL',
      apiToken: 'API トークン',
      optional: '任意',
      apply: '適用',
      resetDefault: 'デフォルトに戻す',
      tokenAgain: '新しいエンドポイント用に API トークンをもう一度入力してください',
      saveFailed: '保存できませんでした。もう一度お試しください。',
      resetFailed: 'リセットできませんでした。もう一度お試しください。',
      boxDescription: 'ハンドル宛ての送受信に必要です。',
      serverUrl: 'サーバー URL',
      useDefault: 'デフォルトを使う',
      useNone: 'サーバーを使用しない',
      spendDescription: '接続済みのサイトは、確認なしで一度にこの金額まで支出できます。0 でオフになります。',
      amount: '金額（{{unit}}）',
      zeroAmount: '0 {{unit}}'
    },
    appIcons: {
      dragon: 'ドラゴン'
    },
    feedback: {
      topics: {
        payments: '支払い',
        speed: '速度',
        design: 'デザイン',
        missing: '足りないものがある',
        other: 'その他'
      },
      thanks: 'ありがとうございます！',
      ratingsLater: '評価はストアで BSV Wallet が公開されてから行えます。',
      enjoying: 'BSV Wallet を気に入っていますか？',
      askBody: 'ご意見をお聞かせください。いただいたフィードバックで BSV Wallet がより良くなります。',
      love: '気に入っている',
      dislike: '気に入らない',
      thanksNote: 'フィードバックありがとうございます',
      thanksNoteBody: 'チームに直接届きます。',
      saveFailed: '保存できませんでした',
      saveFailedBody: 'しばらくしてからもう一度お試しください。',
      titleHelp: 'フィードバックを送る',
      titlePrompt: '残念です',
      bodyHelp: 'うまくいっている点と、いかない点は何ですか？チームに直接届きます。',
      bodyPrompt: 'うまくいかない点は何ですか？チームに直接届きます。',
      placeholder: '詳しく教える（任意）',
      moreLabel: '詳しく教える',
      send: 'フィードバックを送る'
    },
    signin: {
      notCode: 'サインイン用のコードではありません。',
      expired: 'このコードの有効期限が切れています。ウェブサイトに新しいコードを依頼してください。',
      cantUseWhy: 'このコードは使用できません: {{reason}}',
      cantUse: 'このコードは使用できません。'
    },
    address: {
      title: 'あなたの BSV アドレス',
      description: '支払いリンクを使えないウォレットやサービス向けです。',
      makeFailed: 'アドレスを作成できませんでした。もう一度お試しください。',
      testnetWarn: 'テストネットのアドレス：メインネットのコインは送らないでください',
      brought: '{{amount}} がウォレットに入りました',
      nothingNew: 'このアドレスにはまだ新しい入金はありません',
      checkFailed: '現在アドレスを確認できません。しばらくしてからもう一度お試しください。',
      copiedTest: 'アドレスをコピーしました。テストネット専用で、メインネットのコインは不可',
      copied: 'アドレスをコピーしました',
      qrLabel: 'QR コード。タップするとアドレス {{address}} をコピーします',
      copyLabel: 'アドレス {{address}} をコピー',
      note: 'BSV のみ。支払いは自動で届きます。このアドレスは変わらないので、一度共有すれば何度でも使えます。古いアドレスも引き続き使えます。',
      noteTest:
        'テストネットのアドレスです。BSV のみ。支払いは自動で届きます。このアドレスは変わらないので、一度共有すれば何度でも使えます。古いアドレスも引き続き使えます。',
      receivedHere: 'ここで {{amount}} を受け取りました',
      checking: '確認中…',
      checkNow: '今すぐ入金を確認'
    },
    setupClip: {
      ios: '設定からアプリ、Safari、機能拡張へと進む様子の録画。タップした行が順に丸で囲まれます',
      android:
        'Chrome のページがこのウォレットから支払いを受ける様子の録画: ページがリクエストし、ウォレットがリクエスト内容を表示し、承認すると、ブラウザに戻ります'
    }
  },
  vaultPqc,
  vault: {
    title: '保管庫',
    firstWalletOnly: '保管庫は、この端末の最初のウォレットのみにあります。',
    page: {
      setupInfo:
        '保管庫は貯蓄を YubiKey の背後に保管します。鍵のいずれかをスマートフォンにかざして接点に触れない限り、何も出ていきません。',
      overviewInfo: '普段の支出とは別に保管する貯蓄。出し入れには YubiKey のいずれか 1 本が必要です。',
      backUpFirst: '先にこのウォレットをバックアップしてください。保管庫を戻せるのはそのリカバリーフレーズです。',
      connectTitle: 'YubiKey を接続',
      connectBody:
        '保管庫は YubiKey で開きます。普段使う 1 本と予備の 2 本を設定するので、安全な場所に保管してください。',
      whatsAYubiKey: 'YubiKey とは？',
      aboutKeyDescription: '本人であることを証明する小さなハードウェアキー。',
      seeYubikeys: 'YubiKey については yubico.com を参照',
      setUp: '保管庫を設定する',
      restoreExisting: 'すでにある保管庫を復元',
      inYourVault: '保管庫内',
      inYourVaultHidden: '保管庫内、非表示',
      inYourVaultAmount: '保管庫内、{{amount}} BSV',
      protectedBy: 'YubiKey で保護',
      recentMoves: '最近の移動',
      keysAndRecovery: '鍵と復旧',
      moveIn: 'お金を移す',
      takeOut: 'お金を出す',
      movedToVault: '保管庫に移しました',
      movedToSpending: '普段の残高に移しました'
    },
    choose: {
      terms: '保管庫は、自分の YubiKey でお金をロックします。どの 1 本でも開けられます。',
      title: '保護の方法を選ぶ',
      body: 'この保管庫について選ぶのは 1 回だけです。',
      how: '守る仕組み',
      limit: '知っておくこと',
      use: '使い方',
      pick: 'こんな方に',
      ecdsa: {
        name: 'YubiKey で ECDSA',
        line: '鍵が YubiKey の外に出ることはありません。',
        what: 'ECDSA とは？',
        how: 'ECDSA は、現在ほとんどのデジタルマネーを守っている署名の方式です。YubiKey は鍵を保持し、決して外に渡しません。端末が支払いを送ると、YubiKey が署名を返します。端末のマルウェアが盗める鍵はありません。',
        limit:
          '十分に強力な量子コンピューターや、公表されていない欠陥によって、いつか ECDSA が破られる可能性があります。現在それができる人は知られていません。',
        use: 'お金を出すたびに、鍵の PIN を入力して鍵に触れます。鍵は後から追加や交換ができます。',
        pick: '鍵を端末に置かないことを最も重視する方。'
      },
      pqc: {
        name: '耐量子',
        line: '量子コンピューターに耐えるように作られています。',
        what: '耐量子暗号とは？',
        how: '量子コンピューターに耐えるように作られた暗号です。この保管庫は、通常の署名にハッシュに基づく 2 つ目の署名を加えます。お金は両方がそろわないと動かないため、ECDSA だけが破られても保管庫は開きません。',
        limit:
          'この署名を作るのは YubiKey ではなく端末です。セットアップ時とお金を出すたびに、秘密の情報が一瞬だけ端末のメモリに置かれます。その瞬間に端末にマルウェアがあると、コピーされるおそれがあります。',
        use: '鍵を 1 回かざすだけで、PIN なしでお金を出せます。鍵はセットアップ時に選び、後から追加や交換はできません。セットアップでは、各鍵のタッチスロットの内容も消去されます。',
        pick: '端末のマルウェアよりも、ECDSA が破られることを心配する方。'
      },
      restoreTitle: 'どの保管庫を戻しますか？'
    },
    aboutKey: {
      money: {
        h: 'お金のための鍵',
        p: 'YubiKey は Yubico 製の小さなデバイスで、家の鍵ほどの大きさです。USB-C に挿すか、スマートフォンにかざして（NFC）使います。iPhone ではかざす方法のみ使えるため、iPhone を使う可能性があるなら NFC 対応の鍵を選んでください。電池も充電も不要です。'
      },
      opens: {
        h: '保管庫を開くしくみ',
        p: 'スマートフォンの背面にかざすか挿し込み、PIN を入力して、点滅したら金色の接点に触れます。この接触が承認です。鍵が手元になければ、保管庫は閉じたままです。'
      },
      safer: {
        h: 'より安全な理由',
        p: '内部の秘密はコピーも、フィッシングも、アプリによる読み取りもできません。スマートフォンとパスコードを持つ人でも、鍵がなければ保管庫を開けません。'
      },
      which: {
        h: '選び方',
        p: 'NFC 対応の YubiKey 5 を選んでください。USB-C にしか挿せない鍵は iPhone では使えません。2 本設定するので、1 本をなくしても締め出されません。予備は安全な場所に保管してください。'
      }
    },
    eligibility: {
      noMnemonic:
        '保管庫にはリカバリーフレーズから作成したウォレットが必要です。このウォレットは鍵から復元されたため、保管庫を持てません。',
      unknown: 'このウォレットを確認できませんでした。もう一度お試しください。'
    },
    scan: {
      button: 'ブロックチェーンで入金をスキャン',
      scanning: 'ブロックチェーンをスキャン中…',
      again: 'もう一度スキャン',
      noneTitle: '保管庫が見つかりません',
      noneBody: 'ブロックチェーン上に、このウォレットの保管庫の入金は見つかりませんでした。',
      apartTitle_other: '{{count}} 件の保管庫が見つかりましたが、復元されていません',
      apartBody: '下に分けて表示しています。これらからは何も復元されていません。',
      unreachableTitle_other: 'あなたの鍵で開けない入金が {{count}} 件見つかりました',
      unreachableBody: '以前のセットアップのものです。これらからは何も復元されていません。',
      pendingTitle_other: '{{count}} 件の入金が承認待ちです',
      pendingBody: '確認されてから数分後に、もう一度スキャンしてください。',
      foundTitle_other: '{{count}} 件の入金が見つかりました',
      foundBody: '保管庫に戻りました。お金を移す前に鍵を確認してください。',
      incompleteTitle_other: 'ブロックチェーン上の {{count}} か所を確認できませんでした',
      incompleteBody:
        '一部の入金がまだ表示されていない可能性があります。何も変更されていません。しばらくしてからもう一度スキャンしてください。',
      groupsConflict: 'このウォレットに該当する保管庫',
      groupsApart: '分けて表示。これらは復元されていません。',
      conflictTitle: 'このウォレットに該当する保管庫が複数あります',
      conflictBody: '何も復元されていません。鍵のいずれかで復元して、その鍵で開く保管庫を戻してください。',
      needsKeyTitle: '保管庫が見つかりました',
      needsKeyBody: '鍵のいずれかをタップして復元してください。',
      groupsNeedKey: 'ブロックチェーン上で見つかりました。まだ何も復元されていません。',
      unreachable_other: 'あなたのどの鍵でも開けない入金が {{count}} 件見つかりました。以前のセットアップのものです。',
      ignoredSmall_other: '保管庫アドレスへの極めて少額の支払い {{count}} 件を無視しました。',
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
      groupDeposits_other: '{{count}} 件の入金、{{created}} に作成',
      groupKeys: '鍵: {{names}}'
    },
    progress: {
      checked_other: '{{count}} か所を確認しました · {{percent}}%'
    },
    setupScan: {
      checking: '保管庫をブロックチェーンで確認しています…',
      slow: 'スキャンには数分かかることがあります。実行中はアプリを開いたままにしてください。',
      checkingSlow:
        '保管庫をブロックチェーンで確認中… スキャンには数分かかることがあります。実行中はアプリを開いたままにしてください。',
      scanningSlow:
        'ブロックチェーンをスキャン中… スキャンには数分かかることがあります。実行中はアプリを開いたままにしてください。',
      lastScan: '前回のスキャン：{{when}}',
      restore: '保管庫を復元',
      setUpAnyway: 'それでも新しい保管庫を設定',
      anywayTitle: '完全な確認なしで設定しますか？',
      anywayBody:
        'ブロックチェーン全体を確認できませんでした。すでに保管庫がある場合は、先に復元してください。2 つ目の保管庫を作っても、1 つ目のお金は移りません。',
      anywayGo: 'それでも設定',
      anywayBack: 'もう一度スキャン',
      notScannedTitle: 'スキャンせずに設定しますか？',
      notScannedBody:
        '以前の保管庫は、ブロックチェーンで確認されていません。すでに保管庫がある場合は、先にそれを復元してください。2つ目の保管庫を作っても、1つ目のお金は移りません。',
      notScannedBack: '先にスキャン',
      oldScanTitle: '新たにスキャンせずに設定しますか？',
      oldScanBody:
        'ブロックチェーンの最終確認は {{when}} です。それ以降に保管庫を作った場合は、先にそれを復元してください。2つ目の保管庫を作っても、1つ目のお金は移りません。'
    },
    restore: {
      title: '保管庫を復元',
      intro: 'リカバリーフレーズでブロックチェーン上の保管庫が見つかります。YubiKey のいずれか 1 本で復元します。',
      withKey: '鍵で復元',
      withKeyBody: '鍵のいずれか 1 本をスマートフォンにかざしてください。その鍵で開く保管庫が戻ります。',
      withKeyTxids: 'これらの ID から復元',
      withKeyTxidsBody: '鍵のいずれか 1 本をスマートフォンにかざしてください。それらの取引の入金が復元されます。',
      pinLabel: '鍵の PIN',
      useThisOne: 'これを使う',
      restored_other: '{{count}} 件の入金を復元しました',
      keyChecked: '鍵を確認しました。保管庫の準備ができました。',
      forgetTitle: 'この端末でこのセットアップを忘れる',
      forgetBody: 'この端末から保管庫を削除するだけです。資金はブロックチェーン上に残り、再スキャンで見つかります。',
      forgetConfirm: '削除',
      forgetDone: 'この端末のセットアップを忘れました',
      phaseScanning: 'ブロックチェーンをスキャン中…',
      phaseConnecting: '鍵をスマートフォンにかざしてください。',
      phaseCheckingPin: 'キーを読み取っています…',
      phaseTouch: '鍵が点滅したら、金色の接点に触れてください。'
    },
    txid: {
      title: '取引 ID から復元',
      body: 'スキャンでアドレスを読み取れない場合は、ブロックエクスプローラーで調べてください。そのアドレスに支払った各取引の ID を貼り付けます。',
      label: '取引 ID',
      placeholder: '1 行に 1 つの ID',
      explorer: 'このアドレスを調べる',
      button: 'これらの ID から復元',
      none: '取引 ID を 1 つ以上貼り付けてください。',
      invalid_other: 'そのうち {{count}} 件は取引 ID ではありません。ID は 64 文字の英数字です。',
      tooMany: '一度に使える ID は最大 {{max}} 件です。'
    },
    key: {
      checked: '確認済み',
      notChecked: 'この端末では未確認',
      checkKey: '鍵を確認',
      checkOneFirst: 'まず鍵のいずれかを確認してください。署名できるのは確認済みの鍵だけです。',
      uncheckedNotice:
        'これらの鍵はこの端末で確認されていません: {{names}}。お金を移す前に、それぞれ確認するか削除してください。',
      discardBody: '鍵は YubiKey に残ります。もう一度追加できます。',
      fullBody: '保管庫は最大 5 本の鍵にロックされます。使わない鍵を削除してください。新しい鍵は同時に有効になります。',
      stagedStatus: 'まだ有効ではありません',
      activateRelock: '有効化（再ロックが必要）',
      activateEmpty: 'いずれかの鍵で確認',
      discardStaged: 'この鍵を削除',
      activatedToast: '新しい鍵が有効になりました。',
      activateBody: '新しい鍵は、この手順の後にのみこの保管庫を開けるようになります。',
      activateWait: '保管庫の中身を確認中…',
      dropTitle: '未確認の鍵を除外しますか？',
      dropBody:
        'これらの鍵はこの端末で確認されていません: {{names}}。保管庫に残るお金は、今後これらの鍵では開けなくなります。',
      dropCheckFirst: '先に鍵を確認',
      blockedBody: '新しいロックには、確認済みの鍵が 2 本必要です。すべて出金するか、新しい鍵を追加してください。',
      depositBody: 'お金を移す前に、これらの鍵を確認してください: {{names}}。',
      continueWithout: 'それらなしで続行',
      checkAnother: '別の鍵を確認',
      addKey: '鍵を追加',
      withdrawAll: 'すべて引き出す',
      removeBalanceUnknown: '保管庫の残高がまだ分かりません。しばらくしてからもう一度お試しください。',
      removeNeedsChecked:
        'この鍵を削除すると、この端末で確認済みの鍵が 2 本未満になります。先に別の鍵を確認してから、この鍵を削除してください。'
    },
    reset: {
      affirm: 'この鍵を使う保管庫の資金は、リセットすると永久に失われます。',
      checking: 'この鍵で開く保管庫をブロックチェーンで確認しています…',
      fundsTitle: 'この鍵は保管庫を開きます',
      fundsBody_other:
        'この鍵で {{count}} 件の入金（{{amount}}）を開けます。鍵をリセットせず、保管庫を復元してください。',
      restore: 'この保管庫を復元',
      unknownTitle: 'ブロックチェーンを確認できませんでした',
      unknownBody:
        '鍵は変更されていません。もう一度お試しください。確認せずにリセットすると、この鍵で開く保管庫は永久に失われます。',
      resetAnyway: 'それでもリセット'
    },
    keys: {
      info: '保管庫を開く *YubiKey* です。少なくとも*2 本*は保管して、1 本をなくしても締め出されないようにしてください。リカバリーフレーズで新しい端末に保管庫を戻せますが、開けるのはこれらの鍵だけです。',
      addKey: '鍵を追加',
      tapToForget: 'タップして忘れる',
      tapToRelock: 'タップして再ロック',
      rowAdded: '{{status}} · {{date}} に追加',
      rowTap: '{{status}} · タップして選択',
      exportData: 'ウォレットデータをエクスポート',
      disableTitle: '保管庫を無効にする',
      disableSub: '空になった後に。この端末でこれらの鍵を忘れます。',
      renameTitle: '鍵の名前を変更',
      keyName: '鍵の名前',
      proveTitle: 'この鍵を確認',
      recovery: '復旧',
      relockTitle: '保管庫を再ロック',
      activateTitle: '新しい鍵を有効化',
      activateNow: '今すぐ有効化',
      relockNow: '今すぐ再ロック'
    },
    move: {
      title: 'お金を移す',
      intoVault: '保管庫へ',
      outOfVault: '保管庫から',
      spending: '普段の残高',
      vault: '保管庫',
      amountLabel: 'BSV での金額',
      spendingBalance: '普段の残高: {{amount}}',
      vaultBalance: '保管庫: {{amount}}',
      all: 'すべて',
      limits: '最低 {{min}} BSV。ネットワーク手数料は約 {{fee}} BSV です。',
      keyToTap: 'タッチする鍵',
      keyBeingRemoved: '鍵を削除中です。先に鍵と復旧で完了してください。',
      mainnetOnly: '保管庫への入金はメインネットのみです。',
      waiting: '鍵を待っています…',
      moveIn: '{{amount}} BSV を保管庫に移す',
      enterAmount: '金額を入力',
      takeAllOut: 'すべて出金',
      takeOut: '{{amount}} BSV を出金',
      movedIn: '{{amount}} BSV を保管庫に移しました',
      movedOut: '{{amount}} BSV を普段の残高に移しました'
    },
    browser: {
      title: '{{browser}} でこのウォレットを使う',
      blurbIos:
        '最初に 2 つのスイッチを入れるだけです。その後は Safari のどのページからもこのウォレットに支払いをリクエストできます。',
      blurbAndroid: '設定は不要です。Chrome のページからこのウォレットに支払いをリクエストでき、ここで応答します。',
      safariStep1: '動画の手順で<ui>設定 › アプリ › Safari › 機能拡張</ui>を開き、<ui>BSV Wallet</ui>をオンにします。',
      safariStep2:
        'それを開き、<ui>アクセスを許可</ui>を<ui>常に許可</ui>にします。設定するまで、Safari はどのページにもウォレットを表示しません。',
      chromeFlow:
        'BSV に対応したサイトで、このウォレットでの支払いを選びます。Chrome が引き渡し、ここでリクエストを承認すると、すぐに戻ります。',
      chromeNotify:
        '初回に、このウォレットから通知してよいか Android が尋ねます。Chrome の使用中にページが待っていることを知らせるためです。許可しない場合、リクエストは次にウォレットを開くまで待機します。',
      chromeVersion:
        'Chrome 142 以降が必要です。Android はどのサイトを開いているかを保証できないため、動画のとおり、すべてのリクエストが未確認として表示されます。承認する前によく読んでください。',
      assure: 'ページはリクエストするだけです。承認はここで行います。'
    },
    requests: {
      callsThemselves: '本人は「{{name}}」と名乗っています',
      notInContacts: '{{name}} · 連絡先にありません',
      failed: '完了しませんでした。しばらくしてからもう一度お試しください。',
      youRequested: '{{who}} に請求しました',
      requestsYou: '{{who}} からの請求',
      rowLabel: '{{title}}、{{amount}}、{{subtitle}}',
      rowStatus: {
        pending: '待機中',
        paid: '支払い完了',
        declined: '辞退済み',
        cancelled: '取り消し済み'
      },
      header: 'リクエスト',
      pill: {
        pending: '支払い待ち',
        paid: '支払い完了',
        declined: '辞退済み',
        cancelled: '取り消し済み'
      },
      state: {
        pendingOut: '相手の支払い待ち',
        pendingIn: 'あなたの支払い待ち',
        paidOut: '支払い完了',
        paidIn: '支払い済みです',
        declinedOut: '相手が辞退しました',
        declinedIn: 'あなたが辞退しました',
        cancelledOut: 'あなたが取り消しました',
        cancelledIn: '相手が取り消しました'
      },
      amountStatus: '{{amount}}、{{status}}',
      claimedPaid: '支払い済みとのことですが、まだ届いていません',
      factStatus: '状態',
      factAsked: '請求済み',
      factPaid: '支払い完了',
      factClosed: '終了',
      factNote: 'メモ',
      pay: '{{amount}} を支払う',
      decline: '辞退',
      remind: '{{name}} にリマインド',
      cancelRequest: 'リクエストを取り消す',
      declinedToast: '{{name}} に辞退したことが伝わります',
      remindedToast: '{{name}} にリマインドを送りました',
      cancelledToast: 'リクエストを取り消しました',
      sentPayLink: '{{who}} が支払いリンクを送ってきました',
      tapToPay: 'タップして支払う',
      requestsAmount: '{{who}} が {{amount}} を請求',
      tapToPayOrDecline: 'タップして支払うか辞退する'
    },
    share: {
      titleRequest: 'リクエストを送る',
      titleLink: 'リンクを送る',
      description: '相手の BSV Wallet に届きます。',
      onePaymentOf: '1 回の支払い',
      anyAmount: '好きな金額を支払ってください',
      searchPlaceholder: '名前または @ハンドル',
      searchLabel: '連絡先を検索',
      noMatch: '「{{query}}」に一致する人はいません。',
      noContacts: '連絡先はまだありません。連絡先で @ハンドルから追加できます。',
      them: '相手',
      pickPeople: '相手を選ぶ',
      sendToOne: '{{name}} に送る',
      sendToMany: '{{count}} 人に送る',
      sentRequest: '{{who}} にリクエストを送りました',
      sentLink: '{{who}} にリンクを送りました',
      andOthers_other: '{{first}} ほか {{count}} 人',
      missed: '{{missed}} には届きませんでした。もう一度お試しください。',
      findInActivity: '支払われるまで、アクティビティに表示されます。'
    }
  },
  home: {
    cards: {
      tour: {
        title: 'ツアーを始める',
        body: 'この画面の各機能を手短にご紹介します。所要時間は 20 秒です。',
        cta: '使い方を見る'
      },
      seed: {
        title: 'シードを保存',
        body: '端末をなくした場合、お金を取り戻せる方法はバックアップだけです。1 分で完了します。',
        cta: '今すぐバックアップ'
      },
      sync: {
        title: 'どこでも履歴を保管',
        body: 'BSV Wallet 同期は、すべてのウォレットと支払いの暗号化コピーを保管します。同期がオフのため、新しい支払いは保存されていません。履歴を守るには、もう一度オンにしてください。',
        cta: '同期をオンにする'
      },
      browser: {
        title: '{{browser}} でこのウォレットを使う',
        bodyIos:
          'Safari 機能拡張をオンにすると、ページからこのウォレットに支払いをリクエストできます。毎回必ず先に確認します。',
        bodyAndroid:
          'Chrome のページからこのウォレットに支払いをリクエストできます。オンにする設定は不要で、毎回必ず先に確認します。',
        ctaIos: 'やり方を見る',
        ctaAndroid: 'しくみ'
      }
    },
    smallCards: {
      spoken: '{{title}}。{{body}}。{{action}}',
      hide: '{{title}} を隠す',
      tour: {
        title: 'ツアーを始める',
        body: '各機能の説明',
        action: '開始'
      },
      seed: {
        title: 'シードを保存',
        body: '唯一の復旧手段',
        action: 'バックアップ'
      },
      sync: {
        title: '同期をオンにする',
        body: 'どの端末でも履歴を利用',
        action: 'オンにする'
      },
      browser: {
        title: '{{browser}} で使う',
        bodyIos: '機能拡張をオンにする',
        bodyAndroid: 'ウェブで支払う',
        actionIos: '設定',
        actionAndroid: 'やり方を見る'
      }
    },
    stack: {
      showCard: 'カード {{n}} / {{total}} を表示',
      previous: '前のカード',
      next: '次のカード',
      position: 'カード {{n}} / {{total}}'
    },
    backupNudge: {
      title: '鍵をバックアップ',
      body: 'ウォレットにお金が入りました。この端末をなくしても取り戻せるよう、リカバリーフレーズを書き留めてください。',
      cta: '今すぐバックアップ'
    },
    checklist: {
      title: 'セットアップ',
      progress: '{{total}} 中 {{done}}',
      hide: 'チェックリストを隠す',
      again: 'もう一度'
    },
    keyLost: {
      title: '端末がウォレットの鍵を削除しました',
      body: 'Face ID または指紋が変更されたため、この端末はウォレットを守る鍵を破棄しました。お金は安全です。ウォレットをもう一度開くには、リカバリーフレーズまたは 2 つの鍵のスライスで復元してください。保管庫の資産には YubiKey のいずれかも必要です。',
      button: 'ウォレットを復元',
      confirmTitle: 'このウォレットを復元しますか？',
      confirmBody:
        'この端末からウォレットを消去します。次に、リカバリーフレーズまたは 2 つの鍵のスライスが必要です。それがないと、ウォレットは元に戻せません。',
      confirmGo: '消去して復元',
      failed: 'この端末からウォレットを消去できませんでした。もう一度お試しください。'
    },
    coinRow: {
      loading: '読み込み中',
      loadingLabel: '{{name}}、読み込み中',
      hiddenLabel: '{{name}}、残高は非表示',
      label: '{{name}}、{{own}}',
      labelWorth: '{{name}}、{{own}}、{{worth}}'
    },
    balance: {
      label: '合計残高',
      spokenHidden: '合計残高、非表示',
      spoken: '合計残高、{{amount}}',
      hint: '{{unit}} で表示します',
      show: '残高を表示',
      hide: '残高を隠す',
      usDollars: '米ドル'
    },
    topBar: {
      wallets: 'あなたのウォレット',
      scan: 'スキャンしてサインイン',
      searchLabel: '連絡先、取引などを検索',
      search: '何でも検索',
      help: 'ヘルプとサポート'
    },
    wallets: {
      subscriptionNotMade:
        '新しいウォレットを作成できなかったため、サブスクリプションは確定していません。もう一度お試しください。',
      numbered: 'ウォレット {{n}}',
      switched: '{{name}} に切り替えました',
      open: '{{name}}、開く',
      tapToOpen: 'タップして開く',
      edit: '{{name}} を編集',
      import: 'ウォレットをインポート',
      create: '新しいウォレットを作成',
      ready: '新しいウォレットの準備ができました。@{{handle}} を取得中です。',
      notMade: '新しいウォレットを作成できませんでした。もう一度お試しください。'
    },
    handles: {
      notGranted: '@{{handle}} が付与されなかったため、サブスクリプションは確定していません。{{why}}',
      notGrantedRetry:
        '@{{handle}} が付与されなかったため、サブスクリプションは確定していません。もう一度お試しください。',
      lapseCard: {
        noHandle: {
          title: 'サブスクリプションに対応するハンドルがありません',
          bodyOld:
            '@{{old}} は解放され、{{store}} がそのハンドルへの支払いをすでに受け付けています。保留中のうちは、もう一度取得できます。',
          bodyNone:
            '{{store}} のサブスクリプションは支払い済みですが、このウォレットには対応するハンドルがありません。{{store}} で解約または変更してください。',
          claimAgain: '@{{old}} をもう一度取得',
          manage: 'サブスクリプションを管理'
        },
        problem: {
          title: '@{{handle}} には支払いが必要です',
          bodyDateFallback:
            '維持するには {{date}} までに {{store}} で支払い情報を更新してください。その後は解放され、このウォレットは @{{fallback}} になります。',
          bodyDate:
            '維持するには {{date}} までに {{store}} で支払い情報を更新してください。その後は解放され、このウォレットは無料のハンドルになります。',
          bodyFallback:
            '維持するには {{store}} で支払い情報を更新してください。その後は解放され、このウォレットは @{{fallback}} になります。',
          body: '維持するには {{store}} で支払い情報を更新してください。その後は解放され、このウォレットは無料のハンドルになります。',
          action: '支払い情報を更新'
        },
        ending: {
          titleDate: '@{{handle}} は {{date}} に終了します',
          titleSoon: '@{{handle}} はまもなく終了します',
          bodyFallback:
            'それまではあなたのものです。維持するには {{store}} で更新してください。その後、このウォレットは @{{fallback}} になります。',
          body: 'それまではあなたのものです。維持するには {{store}} で更新してください。その後、このウォレットは無料のハンドルになります。',
          action: 'サブスクリプションを更新'
        }
      },
      released: {
        title: '@{{handle}} は解放されました',
        bodyNowUntil:
          'サブスクリプションが終了しました。このウォレットは現在 @{{now}} です。{{until}} まで、あなただけが @{{handle}} を買い戻せます。',
        bodyNow:
          'サブスクリプションが終了しました。このウォレットは現在 @{{now}} です。当面は、あなただけが @{{handle}} を買い戻せます。',
        bodyUntil: 'サブスクリプションが終了しました。{{until}} まで、あなただけが @{{handle}} を買い戻せます。',
        body: 'サブスクリプションが終了しました。当面は、あなただけが @{{handle}} を買い戻せます。',
        buyBack: '@{{handle}} を買い戻す',
        gotIt: '了解'
      },
      lapse: {
        soon: '近日対応',
        renew: '{{handle}} は {{date}} まであなたのものです。維持するには {{store}} で更新してください。',
        payment:
          '{{handle}} には支払いが必要です。維持するには {{date}} までに {{store}} で支払い情報を更新してください。',
        reminder: '{{handle}} は {{date}} に解放されます。',
        releasedFallback:
          '{{handle}} は解放されました。このウォレットは現在 @{{fallback}} です。{{date}} まで {{handle}} を買い戻せます。',
        released: '{{handle}} は解放されました。{{date}} まで {{handle}} を買い戻せます。'
      },
      pill: {
        free: '無料',
        paidRenews: '有料、{{date}} に更新',
        paid: '支払い完了',
        endsOn: '{{date}} に終了',
        ending: '終了予定',
        problem: '支払いの問題'
      },
      deal: {
        monthsFree: '{{months}} か月無料',
        save: '{{percent}}% お得'
      },
      rules: {
        typeHandle: 'ハンドルを入力',
        atMost: '最大 {{max}} 文字',
        characters: '英字、数字、. _ - のみ',
        edges: '先頭と末尾は英字か数字にしてください',
        needsLetter: '英字が 1 文字以上必要です',
        notAllowed: 'そのハンドルは使えません',
        reserved: 'そのハンドルは予約されています',
        looksFree: '無料のハンドルのようです。再抽選するか、別の名前を選んでください。'
      },
      field: {
        label: 'ハンドル',
        input: 'ハンドル',
        taken: 'すでに使われています',
        tooSimilar: '誰かのハンドルに似すぎています',
        cooldown: '最近解放されました。後でもう一度お試しください',
        notAvailable: '利用できません',
        suggest: '@{{suggestion}} はどうですか',
        current: 'これがあなたのハンドルです',
        checking: '確認中…',
        freeOrOwn: '無料ハンドル · または自分で入力',
        freeOrOwnNoRerolls: '無料ハンドル · または自分で入力 · これ以上の再抽選はできません',
        noRerolls: '再抽選はできません',
        tapDice: 'サイコロをタップして別のものを表示',
        paid: '<b>有料ハンドル</b> · {{store}} で月額または年額、年額は 2 か月無料',
        rerollFree: '新しい無料ハンドル（残り {{left}} 回）',
        reroll: '新しいハンドル（残り {{left}} 回）'
      },
      sheet: {
        changeTo: '@{{handle}} に変更しますか？',
        change: 'ハンドルを変更',
        get: 'ハンドルを取得',
        nowChange: '今は @{{was}} です。相手はあなたのハンドルで支払います。',
        nowPaid: '人があなたに支払うときの宛先です。無料のものも、自分で決めるものも選べます。',
        now: '人があなたに支払うときの宛先です。',
        letGo:
          '<b>@{{was}}</b> はあなたのものではなくなり、宛てられた支払いは届きません。{{days}} 日間は他の人が取得できないため、元に戻せます。それ以降は誰でも取得できます。',
        renewing:
          '{{store}} のサブスクリプションは、<link>サブスクリプションを管理</link>で解約するまで更新され続けます。',
        continueSubscribe: '続けて購読する',
        changeButton: '@{{handle}} に変更',
        getButton: '@{{handle}} を取得',
        claiming: '取得中…',
        changeInstead: '代わりに @{{handle}} に変更',
        getInstead: '代わりに @{{handle}} を取得',
        nowYours: 'あなたは @{{name}} になりました',
        yours: '@{{name}} はあなたのものです',
        beingClaimed: '@{{name}} を取得中です',
        letGoToast: 'このウォレットのハンドルは手放されました。新しいものを選んでください。'
      },
      claimAgain: {
        checking: '{{store}} でサブスクリプションを確認中',
        yoursAgain: '@{{handle}} がふたたびあなたのものになりました',
        storeUnreachable: '{{store}} に接続できませんでした。もう一度お試しください。',
        notClaimed: '@{{handle}} を取得できませんでした'
      },
      claim: {
        keptNamed: '@{{lost}} は先に他の人に取得されたため、引き続き @{{current}} です。',
        keptUnnamed: '新しいハンドルは先に他の人に取得されたため、引き続き @{{current}} です。',
        pending: 'レジストリがまだ応答していません。アプリを開いたときに再試行します。',
        notRestored:
          '@{{lost}} は復元されませんでした。変更のために手放され、レジストリが戻せなかったため、このウォレットには現在ハンドルがありません。お支払いは無駄になりません。もう一度お試しください。',
        unavailable: 'このビルドではハンドルはまだ利用できません。',
        clockAhead: 'この端末の時計が進んでいます。日付と時刻を確認して、もう一度お試しください。',
        sameHandle: 'それはすでにあなたのハンドルです。',
        invalidHandle: 'そのハンドルは使えません。',
        failed: 'ハンドルを取得できませんでした。接続を確認して、もう一度お試しください。',
        idle: '何も送信されていません。もう一度お試しください。'
      },
      refused: {
        taken: 'そのハンドルは他の人が使っています。',
        tooSimilar: 'すでに誰かが使っているハンドルに似すぎています。',
        cooldown: 'そのハンドルは最近手放されたため、{{days}} 日間は保留されています。',
        reserved: 'そのハンドルは予約されています。',
        keyHasHandle: 'このウォレットにはすでにハンドルがあります。',
        purchaseRequired: 'そのハンドルにはサブスクリプションが必要です。',
        purchaseInactive: 'そのサブスクリプションは有効ではありません。終了しているか、保留中か、確認中です。',
        purchaseInvalid: 'ストアでそのサブスクリプションを確認できませんでした。',
        tierMismatch: 'そのサブスクリプションは、長さの異なるハンドル用です。',
        purchaseUsed: 'そのサブスクリプションはすでに別のハンドルに使われています。',
        fallbackUnavailable: '予備の無料ハンドルを確保できませんでした。もう一度お試しください。',
        storeUnavailable:
          'ストアに接続してサブスクリプションを確認できませんでした。しばらくしてからもう一度お試しください。',
        said: 'レジストリが拒否しました: {{description}}',
        other: 'レジストリがそのハンドルを拒否しました。'
      }
    },
    ui: {
      offline: {
        title: '接続なし',
        note: '今行った支払いは、接続が戻ったときに送信されます'
      },
      undo: '元に戻す',
      about: '{{about}} について',
      calendar: {
        from: '開始',
        to: '宛先',
        pickDay: '日付を選択',
        thenLast: '最終日',
        previousMonth: '前月',
        nextMonth: '翌月',
        weekdays: {
          mon: '月',
          tue: '火',
          wed: '水',
          thu: '火',
          fri: '金',
          sat: '日',
          sun: '日'
        }
      }
    }
  },
  activity: {
    getPaid: '受け取る',
    contactsList: {
      title: '連絡先',
      info: '大切な人たちをひとつに。タップして支払ったり、やり取りの履歴を見たりできます。お気に入りには*スター*を付けて、すぐ呼び出せます。',
      add: '連絡先を追加',
      select: '連絡先を選択',
      searchPlaceholder: '連絡先または @ハンドルを検索',
      search: '連絡先を検索',
      tabFavourites: 'お気に入り',
      tabAll: 'すべての連絡先',
      deleted: '{{name}} を削除しました',
      deletedMany: '{{count}} 件の連絡先を削除しました',
      starredBatch_other: '{{count}} 件の連絡先をお気に入りに追加しました',
      unstarredBatch_other: '{{count}} 件の連絡先をお気に入りから削除しました',
      tapToSelect: '連絡先をタップして選択',
      selected: '{{count}} 件選択中',
      selectNone: '選択を解除',
      selectAll: 'すべて選択',
      unstar: 'スターを外す',
      favourite: 'お気に入り',
      deleteCount: '{{count}} 件を削除しますか？',
      identityKey: '識別子 · {{key}}',
      addedToFavourites: '{{name}} をお気に入りに追加しました',
      removedFromFavourites: '{{name}} をお気に入りから削除しました',
      keep: '連絡先を残す',
      pay: '{{name}} に支払う',
      rename: '{{name}} の名前を変更',
      addToFavourites: '{{name}} をお気に入りに追加',
      removeFromFavourites: '{{name}} をお気に入りから削除',
      deleteNamed: '{{name}} を削除',
      renamed: '連絡先の名前を変更しました',
      renamedNow: '現在は {{name}} と表示されています。',
      nameReset: '名前を {{name}} に戻しました',
      renameTitle: '連絡先の名前を変更',
      renameHint: 'この名前は自分にしか表示されません。',
      nameLabel: '名前',
      reset: '{{name}} に戻す'
    },
    contactPage: {
      title: '連絡先',
      newKey: '{{handle}} に新しい鍵があります',
      newKeyBodyOwner:
        '{{name}} は今は {{owner}} を使っています。支払う前に、{{first}} に変更を確認してください。送金時にどうするか尋ねます。',
      newKeyBody: '支払う前に {{first}} に変更を確認してください。送金時にどうするか確認されます。',
      send: '送金',
      request: 'リクエスト',
      youSent: '送りました',
      youReceived: '受け取りました',
      shareRequest: 'BSV Wallet で {{amount}} BSV を支払ってください: {{link}}',
      requestFailed: 'リクエストを送信できませんでした。しばらくしてからもう一度お試しください。',
      sentTitle: 'リクエストを送信しました',
      sentBody: '{{name}} に通知が届きました。支払われるまで、リクエストはアクティビティに表示されます。',
      requestFrom: '{{name}} からのリクエスト',
      getsItInWallet: '{{name}} の BSV Wallet に届きます。',
      getsALink: 'この金額を支払うリンクが相手に届きます。',
      amountLabel: 'BSV で請求する金額',
      notePlaceholder: '何の支払い？（任意）',
      noteLabel: 'メモ',
      sending: '送信中…',
      requestAmount: '{{amount}} BSV をリクエスト',
      enterAmount: '金額を入力'
    },
    addPage: {
      title: '連絡先を追加',
      submit: '連絡先を追加',
      addHandle: '{{handle}} を追加',
      noHandle: 'そのハンドルの持ち主はいません。',
      noHandles: 'このビルドではハンドルはまだ利用できません。',
      directoryDown: 'ハンドルのディレクトリに接続できませんでした。接続を確認してください。',
      keyNotAccepted: '新しい鍵を受け付けられませんでした。しばらくしてからもう一度お試しください。',
      added: '{{name}} を連絡先に追加しました',
      addFailed: '追加できませんでした。しばらくしてからもう一度お試しください。',
      namePlaceholder: '名前',
      labelPlaceholder: 'ラベル（任意）',
      newKeyNotice: 'このハンドルには新しい鍵があります。追加する前に本人に確認してください。',
      adding: '追加中…',
      addWithNewKey: '新しい鍵で追加',
      handlePlaceholder: '@ハンドル',
      searchLabel: 'ハンドルを検索',
      inContacts: '{{handle}} · 連絡先にいます'
    },
    contactsEmpty: {
      addFailed: 'その連絡先を追加できませんでした',
      starFailed: 'その連絡先にスターを付けられませんでした',
      noMatch: '「{{query}}」に一致する連絡先はありません',
      noFavourites: 'お気に入りはまだありません。連絡先にスターを付けると、ここに固定されます。',
      noneWithLast: '連絡先はまだありません。最後に支払ってくれた人を追加するか、@ハンドルで探してください。',
      none: '連絡先はまだありません。@ハンドルで追加できます。',
      star: '{{name}} にスターを付ける',
      starRecent: '最近支払ってくれた {{name}} にスターを付ける',
      seeAll: 'すべての連絡先を見る',
      addLast: '最後に受け取った支払いの送り主、{{name}} を追加',
      addAContact: '連絡先を追加'
    },
    keyChanged: {
      title: '{{name}} に新しい鍵があります',
      goesBy: '{{name}} は今は {{owner}} を使っています',
      bodySaved:
        '{{handle}} は、保存した鍵とは別の鍵のものになりました。新しいウォレットか、ハンドルを取得した別の人かもしれません。支払う前に {{name}} に変更を確認してください。',
      bodySeen:
        '{{handle}} は、この端末が最後に確認した鍵とは別の鍵のものになりました。新しいウォレットか、ハンドルを取得した別の人かもしれません。支払う前に {{name}} に変更を確認してください。',
      cancel: '支払いをキャンセル',
      payOwner: '{{owner}} の {{name}} に支払う',
      useAndUpdate: '新しい鍵を使い、連絡先を更新',
      use: '新しい鍵を使う'
    },
    coin: {
      switchLabel: '{{name}}。通貨を切り替え',
      balanceHidden: '{{name}}、残高は非表示',
      balance: '{{name}}、{{amount}}',
      dockedSwitch: '{{name}}、{{amount}}。通貨を切り替え',
      switchTitle: '通貨を切り替え',
      about: '{{ticker}} について',
      issuedBy: '発行者',
      ticker: 'ティッカー',
      idCopied: 'アセット ID をコピーしました',
      copyId: 'アセット ID をコピー',
      assetId: 'アセット ID',
      seeOnChain: 'WhatsOnChain で見る',
      pausedBy: '{{ticker}} は {{issuer}} が発行し、一時停止できます。BSV には影響しません。',
      pausedByIssuer: '{{ticker}} は発行者が発行し、一時停止できます。BSV には影響しません。',
      emptyTitle: '{{ticker}} の履歴はまだありません',
      emptyBody: '{{coin}} で受け取る。すべての動きがここに表示されます。'
    },
    list: {
      title: 'アクティビティ',
      info: '入出金のすべてを、見やすいひとつのタイムラインに。*検索*なら、うろ覚えでも大丈夫。名前、メモ、「コーヒー」でも。支払いをタップすると詳細が見られます。',
      menu: 'アクティビティの設定',
      searchPlaceholder: '支払い、連絡先、設定を検索',
      search: '支払いを検索',
      filters: 'フィルター',
      filtersOn: 'フィルター（{{count}} 件適用中）',
      all: 'すべて',
      received: '受取済み',
      sent: '送金済み',
      pending: '保留中',
      requested: 'リクエスト済み',
      openRequests: '未処理のリクエスト',
      noMatch: '「{{query}}」に一致する支払いはありません。',
      theseFilters: 'これらのフィルター',
      errorTitle: 'アクティビティを読み込めませんでした',
      errorBody: '接続を確認して、しばらくしてからもう一度お試しください。',
      noneTitle: 'アクティビティはまだありません',
      noneBody: '支払いは新しいものから順にここに表示されます。',
      searchTitle: '「{{query}}」に一致するものはありません',
      searchBody: '名前、メモ、金額、アドレスの一部で試してください。',
      filterTitle: '{{filter}} にはまだ何もありません',
      filterBody: '別のフィルターを試すか、すべてを表示してください。',
      clearSearch: '検索をクリア',
      showAll: 'すべて表示',
      loading: 'アクティビティを読み込み中'
    },
    payment: {
      gone: 'この支払いはアクティビティにありません。',
      more: 'もっと見る',
      menuTitle: '支払い',
      txid: '取引 ID',
      txidCopied: '取引 ID をコピーしました',
      copyTxid: '取引 ID をコピー',
      viewExplorer: 'WhatsOnChain で見る',
      viewExplorerLabel: 'この取引を WhatsOnChain で見る',
      share: 'この支払いを共有',
      makingPicture: '画像を作成中…',
      downloadReceipt: '領収書をダウンロード（PDF）',
      receiptFailed: '領収書を作成できませんでした。もう一度お試しください。',
      checkStatus: '支払い状況を確認',
      checking: '確認中…',
      confirmed: 'ネットワークで確認済みです。',
      networkPending: 'ネットワークに届いていますが、まだ確認されていません。',
      networkMissing: 'ネットワークにこの支払いがありません。もう一度相手に送るか、キャンセルしてください。',
      checkFailed: '状況を確認できませんでした。オンラインのときにもう一度お試しください。',
      showCodeAgain: '支払いコードをもう一度表示',
      codeTitle: '支払いコードを表示',
      codeHint: '相手の端末でリクエストが開いたままなら、そこでスキャンしてもらえます。',
      codeClosed:
        '相手がそのリクエストを閉じていると、コードは読み取れません。代わりにもう一度送ってください。インターネット経由で相手のウォレットに届きます。',
      sendAgain: 'もう一度相手に送る',
      sending: '送信中…',
      sentAgain: 'もう一度相手に送りました',
      sentAgainNote: 'すでに届いている場合、何も変わりません。',
      sendAgainFailed: 'もう一度送信できませんでした。しばらくしてからお試しください。',
      removeFromContacts: '連絡先から削除',
      removedFromContacts: '{{name}} を連絡先から削除しました',
      addToContacts: '連絡先に追加',
      labelHint: '必要ならラベルを付けておくと、次回わかりやすくなります。',
      labelPlaceholder: 'ラベル（任意）',
      identifier: '識別子 · {{key}}',
      cancelPayment: '支払いをキャンセル',
      cancelling: 'キャンセル中…',
      keepIt: 'そのままにする',
      working: '処理中…',
      retrySending: '送信を再試行',
      cancelUncheckedTitle: '確認せずにキャンセルしますか？',
      cancelUncheckedBody:
        'オフラインのため、相手がすでにこの支払いを送信したかどうか確認できません。送信済みの場合、キャンセルしても止められません。',
      cancelled: '支払いをキャンセルしました。お金はウォレットに戻ります。',
      alreadySent: 'すでに送信済みのため、キャンセルできません。',
      notFound: 'キャンセルする支払いが見つかりませんでした。',
      keptOffline: '保持しました。オンラインのときにもう一度お試しください。',
      cancelFailed: '支払いをキャンセルできませんでした。しばらくしてからもう一度お試しください。',
      cancelThisTitle: 'この支払いをキャンセルしますか？',
      cancelThisBody:
        'ウォレットはまずネットワークを確認します。支払いがすでに完了している場合は、キャンセルできません。',
      category: 'カテゴリ',
      received: '支払いを受け取りました',
      sent: '支払いを送信しました',
      receivedSeeAll: '支払いを受け取りました。すべて見る',
      sentSeeAll: '支払いを送信しました。すべて見る',
      from: '開始',
      to: '宛先',
      fromIdentifier: '送信元の識別子',
      toIdentifier: '送信先の識別子',
      fromAddress: '送金元アドレス',
      toAddress: '送金先アドレス',
      senderSays: '送信者のメッセージ',
      paidWith: '支払い方法',
      note: 'メモ',
      openTheirPage: '{{name}} のページを開く',
      addHandleToContacts: '{{handle}} を連絡先に追加',
      bitcoinOnly: 'bitcoin のみ表示',
      identifierCopied: '識別子をコピーしました',
      addressCopied: 'アドレスをコピーしました',
      addIdentifier: 'この識別子を連絡先に追加',
      addAddress: 'このアドレスを連絡先に追加',
      copyIdentifier: '識別子をコピー',
      copyAddress: 'アドレスをコピー'
    },
    filters: {
      noMatch: '一致する支払いはありません',
      show_other: '{{count}} 件の支払いを表示',
      reset: 'フィルターをリセット',
      when: '日時',
      timeRange: '期間',
      rangeAll: 'すべての期間',
      rangeToday: '今日',
      range7d: '過去 7 日間',
      range30d: '過去 30 日間',
      rangeYear: '今年',
      rangeCustom: '期間を指定',
      currency: '通貨',
      showHeading: '表示',
      stateCompleted: '完了',
      stateCompletedHint: '決済済みの支払い',
      statePending: '保留中',
      statePendingHint: 'まだ決済されていません',
      stateUnpaid: '未払いのリクエスト',
      stateUnpaidHint: '請求したのに、まだ届いていないお金',
      statePaid: '支払い済みのリクエスト',
      statePaidHint: '支払われたリクエスト',
      people: '連絡先',
      yourWallets: 'あなたのウォレット',
      payments: '支払い',
      thisWallet: 'このウォレット'
    },
    menu: {
      export: '会計用にエクスポート',
      help: 'ヘルプとサポート'
    },
    card: {
      from: '送金元',
      to: '送金先',
      note: '「{{note}}」',
      failed: '画像を作成できませんでした。もう一度お試しください。'
    },
    receipt: {
      title: '領収書',
      pageTitle: '領収書 {{number}}',
      address: 'アドレス',
      identityKey: '識別子',
      fromKey: '送金元の識別子',
      toKey: '送金先の識別子',
      rateToday: '1 BSV = {{rate}}（今日のレート）',
      rateOn: '1 BSV = {{rate}}（{{date}}）',
      date: '日付',
      reference: '参照',
      network: 'ネットワーク',
      networkFee: 'ネットワーク手数料',
      status: '状態',
      receivedFrom: '受取元',
      paidFrom: '支払元',
      receivedInto: '受取先',
      paidTo: '支払先',
      verifyTitle: 'この支払いをブロックチェーンで確認',
      verifyBody: '公開記録と照合して、誰でも確認できます。アカウントは不要です。',
      madeOn: '{{date}} に BSV Wallet がこの端末で、このウォレット自身の支払い記録から作成しました。',
      balanceFee:
        '金額はこのウォレットの残高の増減です。横の手数料は、支払いを運ぶためにネットワークが請求した額です。',
      balance: '金額はこのウォレットの残高の増減です。',
      rateMoneyLeads:
        '通貨の金額は、上に記したレートでの換算です。横の bitcoin の金額は、ブロックチェーンに記録されている正確な値です。',
      rateCoinLeads: 'bitcoin の金額は正確です。通貨の金額は、上に記したレートでの換算です。',
      proof: '署名は不要です。上に記したトランザクションが証明で、誰でも確認できます。'
    },
    days: {
      today: '今日',
      yesterday: '昨日',
      earlier: '以前',
      when: '{{date}} {{time}}'
    },
    items: {
      saysFrom: '{{address}} からと表示されています'
    }
  },
  pay: {
    amount: {
      switchTo: '金額を {{unit}} に切り替え',
      currency: '通貨：{{unit}}'
    },
    send: {
      title: '支払う',
      about: '相手を選び、金額を入力すれば送信完了。お金は*数秒*で届き、手数料は*1 セント未満*です。',
      scanHint: 'カメラを開いて相手のコードをスキャンします',
      searchPlaceholder: '名前、@ハンドル、またはアドレス',
      whoToPay: '支払う相手',
      pasteLabel: 'コピーしたものを貼り付け',
      paste: '貼り付け',
      payThisAddress: 'このアドレスに支払う',
      contacts: '連絡先',
      yourPeople: '連絡先',
      onWallet: 'BSV WALLET 上',
      onNetwork: 'ネットワーク上',
      checking: 'このアドレスを確認中…',
      noOne: 'その名前やハンドルの人はいません。',
      hint: '@ハンドルを入力するか、支払いリンクまたはアドレスを貼り付けてください。',
      identityKey: '識別子 · {{key}}',
      addressDetail: 'アドレス · {{address}}',
      badgeKey: '{{badge}} · {{key}}',
      otherNetwork: '{{theirs}} のアドレスです。このウォレットは {{ours}} です。',
      badAddress: 'そのアドレスは無効です。確認して、もう一度お試しください。',
      badLink: 'BSV Wallet で支払えるリンクではありません。',
      keyUnverified: 'この人の保存済みの鍵を確認できませんでした。もう一度お試しください。',
      notSaved: '保存できませんでした。もう一度お試しください。',
      payName: '{{name}} に支払う',
      amountIn: '{{unit}} で金額を入力',
      payAmount: '{{amount}} を支払う',
      available: '利用可能：{{available}}',
      sendAllLabel: '利用可能：{{available}}。全額を送る',
      chooseCurrency: '通貨を選択',
      wrongCoin: '相手が求めたコインではありません',
      tokenNotHeld: 'このリクエストは、このウォレットが保有していないトークン向けです。BSV での支払いは可能です。',
      from: '送金元：<b>{{name}}</b>',
      fromLabel: '{{name}} から。ウォレットを変更',
      enterAmount: '金額を入力',
      notEnough: '残高が足りません',
      review: '支払いを確認',
      payFrom: '支払い元',
      payFromLead: 'この支払いの引き出し元ウォレットです。',
      payingFrom: '{{name}} から支払い',
      confirmTitle: '支払いを送信',
      send: '支払いを送信',
      you: 'あなた',
      everything: 'すべて',
      aboutLessFee: '約 {{amount}}（ネットワーク手数料を除く）',
      paidFrom: '{{ticker}} の残高から支払い',
      descriptionPlaceholder: '説明:',
      description: '説明',
      fee: 'ウォレット手数料',
      feeValue: '1 セント未満',
      total: '合計',
      wholeBalance: '残高すべて',
      arrives: '着金',
      arrivesLive: '相手が受取画面を開いていればリアルタイム',
      arrivesSeconds: '数秒で',
      arrivesAccepted: '相手のウォレットが受け付け次第',
      arrivesNetwork: 'ネットワークに届き次第',
      deliveredTo: '配信先',
      differentNetwork: '異なるネットワーク',
      mayBeSent: '送信された可能性があります',
      notSent: '未送信',
      notSentYet: 'まだ送信されていません',
      payment: '支払い',
      sentTo: '{{name}} に送りました',
      sentToLine: '{{name}} に送りました。',
      payAgain: 'もう一度支払う',
      downloadReceipt: '領収書をダウンロード',
      receiptFailed: '領収書を作成できませんでした。もう一度お試しください。',
      pendingRow:
        'このアドレスへの支払いはすでに送信中かもしれません。アクティビティで開いて、再試行またはキャンセルしてください。もう一度支払わないでください。',
      noTokensToAddress: 'このアドレスにはトークンを送れません。代わりに BSV を送ってください。',
      earlierPaymentsCheck: '以前の支払いを確認できませんでした。何も送信されていません。もう一度お試しください。',
      sentToWallet: '相手のウォレットに送りました。数秒で相手のものになります。',
      sentWaitsNamed: '送信しました。{{name}} が次にウォレットを開いたときに届きます。',
      sentWaits: '送信しました。相手が次にウォレットを開いたときに届きます。'
    },
    paymail: {
      unreachableAddress: 'このアドレスに接続できませんでした。接続を確認してください。',
      unsecured: 'このアドレスは保護されたドメイン上にないため、ウォレットから支払えません。',
      noCapabilities: 'このアドレスはこのウォレットからの受け取りに対応していません。',
      notSentFallback: '送信されていません。もう一度お試しください。',
      maybeSentGeneric:
        'この支払いはすでに送信された可能性があります。アクティビティで開いて確認してください。もう一度支払わないでください。',
      maybeSentUnclear:
        '相手のウォレットから明確な応答がなく、送信済みの可能性があります。ウォレットが再試行を続けます。アクティビティで開いて、再試行またはキャンセルしてください。もう一度支払わないでください。',
      notSent: {
        sendAllUnsupported: '金額を選んでください。このアドレスには「すべて送金」はできません。',
        invalidPaymail: 'そのアドレスは無効です。確認して、もう一度お試しください。',
        unreachable: '相手のウォレットに接続できませんでした。何も送信されていません。',
        refused: '相手のウォレットが支払いを断りました。何も送信されていません。',
        invalidDestination: '相手のウォレットから不正な支払い情報が返されました。何も送信されていません。',
        mintFailed: '支払いを行えませんでした。何も送信されていません。',
        invalidAmount: '有効な金額を入力してください。',
        recipientRefused: '相手のウォレットが支払いを拒否しました。お金のロックは解除されました。'
      },
      maybeSent: {
        alreadyDelivered:
          '相手のウォレットにはすでにこの支払いがあるため、キャンセルできません。ウォレットが完了処理を行っています。',
        abortFailed:
          '相手のウォレットが支払いを拒否しましたが、お金はまだロック解除されていません。ウォレットが再試行を続けます。アクティビティで開いて、再試行またはキャンセルしてください。'
      },
      sentNote: '相手のウォレットに送りました。相手に届いています。',
      broadcastPendingNote: '相手のウォレットに届いています。ウォレットがネットワークにまだ通知中です。'
    },
    paymailRow: {
      cancelled: '支払いをキャンセルしました。お金はウォレットに戻ります。',
      alreadySent: 'すでに送信済みのため、キャンセルできません。',
      statusUnavailable:
        'ネットワークを確認できなかったため、支払いは保持されました。しばらくしてからもう一度お試しください。',
      abortFailed: 'キャンセルはまだ完了しなかったため、支払いは保持されました。ウォレットが再試行を続けます。',
      cancelGeneric: '支払いをキャンセルできませんでした。しばらくしてからもう一度お試しください。',
      retried: '再試行しました。状況はまもなく更新されます。',
      refused:
        '相手のウォレットがこの支払いを拒否したため、再試行しても解決しません。キャンセルしてお金を取り戻してください。',
      rowGone: 'この支払いはすでに変更されています。アクティビティで状況を確認してください。',
      retryGeneric: '支払いを再試行できませんでした。しばらくしてからもう一度お試しください。'
    },
    scan: {
      title: 'スキャンして支払い',
      hint: '相手の画面かレジのコードに向けてください',
      cantPay: 'そのコードは BSV Wallet で支払えるものではありません。',
      badRequest: '加盟店の支払いリクエストが無効か、期限切れです。'
    },
    explainer: {
      titlePay: '端末を近づけて支払う',
      titleReceive: '端末を近づけて受け取る',
      lead: '次に、端末が 2 種類のアクセスを求めます。それぞれの用途は次のとおりです。',
      bluetooth: {
        name: 'Bluetooth 接続',
        why: '隣にいる人の端末へ支払いを運びます。'
      },
      wifi: {
        name: 'Wi-Fi 接続',
        why: 'インターネットではなく、ローカルネットワークで運びます。'
      },
      notePay: 'スキャンして支払いを開いている間のみ使用します。ご自身が確認しない限り、何も支払われません。',
      noteReceive: 'ニアバイを開いている間のみ、目の前の端末に届けるためにのみ使用します。'
    },
    nearby: {
      title: '近くの人に支払う',
      amountIn: '{{unit}} で金額を入力',
      sendAllLabel: '利用可能：{{available}}。全額を送る',
      paidFromAll: 'BSV 残高から支払い · <u>{{available}} 利用可能</u>',
      paidFrom: '{{ticker}} の残高から支払い · {{available}} 利用可能',
      descriptionPlaceholder: '説明:',
      description: '説明',
      fee: 'ウォレット手数料',
      feeValue: '1 セント未満',
      total: '合計',
      arrives: '着金',
      arrivesValue: '数秒で、端末から端末へ',
      send: '支払いを送信',
      sending: '送信中',
      sendingToPhone: '相手の端末に送信中…',
      showCode: 'このコードを表示',
      letThemScan: '{{name}} にスキャンしてもらい、<b>{{amount}}</b> を受け取る',
      holdSteady: '動かさないでください。コードは数フレームにわたって再生されます。',
      theyScanned: '完了、スキャンされました',
      payment: '支払い',
      toName: '{{name}} へ',
      toThem: '相手宛',
      figureTo: '{{name}} へ {{figure}}',
      trySaving: 'もう一度保存する',
      showCodeInstead: '代わりにコードを表示',
      checkWallet: 'ウォレットを確認',
      received: '支払いを受け取りました',
      fromName: '{{name}} から',
      notCredited: 'まだウォレットに入っていません。何かを渡す前にアクティビティを確認してください。',
      creditedOffline:
        'ウォレットに入りました。オフラインで受け取ったため、オンラインになるとネットワークに送られます。',
      credited: 'ウォレットに入りました。',
      crediting: 'ウォレットに追加中…'
    },
    flipCard: {
      hint: 'カードを裏返してください'
    },
    receive: {
      title: '受取',
      nearby: '近く',
      nearbyHint: '端末から端末へ、インターネット不要',
      remoteTitle: 'コードまたはリンクでリクエスト',
      remote: '支払いコードまたはリンクを共有',
      remoteHint: '誰でも、いつでも支払えます',
      remoteOffline: 'インターネット接続が必要です',
      about:
        '必要なら金額を設定し、方法を選びます。隣にいる人には*近く*、どこにいる人にも*リンク*、別のウォレットには通常の *BSV アドレス*。',
      more: 'もっと見る',
      amountOptional: '請求額（{{unit}}、任意）',
      amountIn: '請求額（{{unit}}）',
      chooseCurrency: '通貨を選択',
      notePlaceholder: 'メモを追加（任意）',
      note: 'メモ（任意）',
      atZero: '0 の場合、相手が金額を決めます',
      cantReceive: '{{ticker}} はまだここでは受け取れません。{{why}}',
      details: 'あなたの情報',
      detailName: '名前',
      detailHandle: 'ハンドル',
      notClaimed: 'まだ取得されていません',
      detailCurrency: '通貨',
      copyHandle: 'ハンドル {{handle}} をコピー',
      doneAmount: '金額の変更を完了',
      changeAmount: '{{summary}}。金額を変更',
      tellAmount: '金額をお伝えください: {{amount}}。アドレスには金額を含められません。',
      requesting: '{{amount}} を請求中',
      anyAmount: '金額は任意',
      handleCopied: '{{handle}} をコピーしました',
      payLinkCopied: '支払いリンクをコピーしました',
      linkCopied: 'リンクをコピーしました',
      qrCopyHandle: 'QR コード。タップして {{handle}} をコピー',
      qrCopyLink: 'QR コード。タップして支払いリンクをコピー',
      linkOne: '1 回の支払い用リンク',
      linkAny: '任意の金額を支払えるリンク',
      copyLink: '支払いリンクをコピー',
      copyLinkHint: '長押しで共有',
      sendRequest: 'このリクエストを相手に送る',
      sendLink: 'リンクを相手に送る',
      send: '送金',
      shareOther: '別の方法でリンクを共有',
      foot: '支払いは数秒で届き、送る側の手数料は 1 セント未満です。',
      menuTitle: '受け取る',
      sticker: '「ここで利用可」ステッカーを印刷',
      stickerHint: 'お店のカウンター用、ラベルプリンターで'
    },
    avatar: {
      notImage: 'そのファイルは画像ではありません',
      upload: '画像をアップロード',
      choose: '{{name}} を選ぶ',
      background: 'バックグラウンド'
    },
    newWallet: {
      title: '新しいウォレット',
      image: '画像',
      creating: '作成中…',
      create: 'ウォレットを作成',
      continueToSubscribe: '続けて購読する'
    },
    checkout: {
      title: '@{{handle}} を取得',
      length_other: '{{count}} 文字 · 保持している間はあなたのもの',
      handleTerms: 'ハンドルの規約',
      shortVersion: '要点まとめ。',
      terms: {
        store: '{{store}} 経由で月払いまたは年払い。1 年分は約 10 か月分の料金です。',
        renews:
          '解約するまで自動更新されます。期間終了の 24 時間以上前に、{{account}} の設定で解約してください。支払い済みの期間が終わるまでハンドルはあなたのものです。',
        lapse:
          '支払いに失敗した場合や解約した場合、更新まで 14 日間の猶予があります。その後 @{{handle}} は解放され、このウォレットは @{{fallback}} になります。',
        buyBack: 'あと 14 日間は、あなただけが @{{handle}} を買い戻せます。その後は誰でも取得できます。',
        released: '解放されたハンドル宛ての支払いは、あなたに届かなくなります。',
        move: 'ハンドルのウォレット間の移動や解放は、設定 → ハンドルで行えます。',
        withdrawn:
          '他人になりすましたり法律に違反したりするハンドルは取り消されることがあります。返金は {{store}} の判断によります。'
      },
      owned:
        '{{account}} がすでに <b>@{{handle}}</b> の料金を支払っているため、追加の請求はありません。このウォレットにはそのサブスクリプションを使ってください。',
      useMine: '@{{handle}} のサブスクリプションを使う',
      useFree: '@{{fallback}} を無料で使う',
      allInUse:
        '{{account}} は、同時に支払える数のハンドルをすでに支払っているため、請求はありませんでした。終了したものを購読の管理でキャンセルするか、無料ハンドル <b>@{{fallback}}</b> で始めて、@{{handle}} はあとで取得してください。',
      notSelling:
        '{{store}} ではまだここでハンドルを販売していないため、請求はありませんでした。無料ハンドル <b>@{{fallback}}</b> で始めて、@{{handle}} はあとで取得できます。',
      createAs: '@{{fallback}} としてウォレットを作成',
      billing: '請求',
      monthly: '月払い',
      yearly: '年払い',
      priceMonth: '月額 {{price}}',
      priceYear: '年額 {{price}}',
      perMonthBilledYearly: '月額 {{price}}、年払い',
      perMo: '月',
      perYr: '年',
      maybeOwned:
        '{{account}} に以前のハンドルのサブスクリプションがあります。@{{handle}} 用であれば、再度購読せず、購入を復元をタップしてください。',
      waiting: '{{store}} を待っています…',
      settingUp: '@{{handle}} を設定中…',
      checking: '{{store}} を確認中…',
      granting: '@{{handle}} を設定中です。開いたままにしてください。数秒かかります。',
      grantingBought:
        'サブスクリプションを受け付けました。@{{handle}} を設定中です。開いたままにしてください。数秒かかります。',
      subscribe: '購読する',
      subscribeMonth: '月額 {{price}} で購読',
      subscribeYear: '年額 {{price}} で購読',
      renews:
        'キャンセルするまで自動更新されます。更新の 24 時間前までに、<a>サブスクリプションを管理</a>でキャンセルしてください。',
      renewsMonth:
        '自動更新：キャンセルするまで毎月 {{price}} が {{account}} に請求されます。更新の 24 時間前までに、<a>サブスクリプションを管理</a>でキャンセルしてください。',
      renewsYear:
        '自動更新：キャンセルするまで毎年 {{price}} が {{account}} に請求されます。更新の 24 時間前までに、<a>サブスクリプションを管理</a>でキャンセルしてください。',
      termsOfUse: '利用規約',
      privacyPolicy: 'プライバシーポリシー',
      restore: '購入を復元',
      purchaseFailed: '購入が完了しませんでした。請求は発生していません。',
      setupFailed: 'ハンドルを設定できませんでした。再度の請求はありません。',
      storeUnreachable: '{{store}} に接続できませんでした。もう一度お試しください。',
      noSubscription: '{{store}} に @{{handle}} のサブスクリプションがありません'
    },
    firstWallet: {
      isYours: '@{{handle}} はあなたのものです',
      notClaimed: '@{{handle}} を取得できませんでした: {{reason}}',
      stillConfirming: '確認中',
      noHandlesYet: 'このビルドではハンドルはまだ利用できません'
    },
    assets: {
      pegMarket: '価格は市場に応じて変動します',
      pegDollar: '1 {{ticker}} = $1.00',
      pegIssuedBy: '発行者: {{issuer}}',
      pegIssuedByAnon: '発行者が発行'
    },
    backup: {
      showPhrase: 'リカバリーフレーズを表示',
      printSlices: '鍵のスライスを印刷',
      deleteCopy: '同期されたコピーを削除'
    }
  }
} as const
