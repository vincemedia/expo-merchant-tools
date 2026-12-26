// 抗量子保险库（后量子保险库）的中文文案，键与 src/i18n/en/vaultPqc.ts 一致。
export const vaultPqc = {
  title: '抗量子保险库',

  card: {
    holds: '内有 {{amount}} BSV',
    hidden: '金额已隐藏',
    problem: '需要你处理'
  },

  page: {
    info: '与日常支出分开的积蓄。只有使用这部手机和保险库的一把 YubiKey，资金才能转出。',
    protectedBy: '由你的 YubiKey 保护，后量子',
    keys: 'YubiKey',
    oneKeyOnly: '这部手机只认得你用来恢复的那把密钥。要使用其他密钥，请先在此处忘记此保险库，再用那把密钥恢复。',
    fixedKeys: '这些密钥在设置时选定。这类保险库以后不能添加或更换密钥。',
    forget: '在这部手机上忘记',
    forgetTitle: '在这部手机上忘记此保险库？',
    forgetBody: '钱仍在区块链上。要在这里取回它，你需要恢复短语和此保险库的一把密钥。',
    forgetDone: '已在这部手机上忘记保险库',
    switchedOff: '此版本不能再向这里存入资金。你可以全部取出。',
    damagedTitle: '无法读取此保险库的记录',
    damagedBody: '请在这部手机上忘记它，再用它的一把密钥恢复。钱仍在区块链上。'
  },

  setup: {
    title: '设置',
    beforeTitle: '开始之前',
    replaces: '设置会替换每把密钥两个触摸槽位中的全部内容。之后这把密钥不会再为其他服务输入 Yubico 验证码。',
    lostKeys: '机密只存在于这些密钥上。如果全部丢失，此保险库中的钱将永远无法找回。以后无法再添加密钥。',
    accept: '我明白',
    start: '选择密钥',
    keysTitle: '添加两到五把密钥',
    keysBody: '把每把密钥贴近手机一次，让应用读取它。目前还没有写入任何内容。',
    readFirst: '读取一把密钥',
    readNext: '读取另一把密钥',
    keyName: '密钥 {{number}}',
    alreadyListed: '这把密钥已在列表中。',
    inUse: '这把密钥已属于一个抗量子保险库。请换一把。',
    slotTitle: '替换这把密钥上的内容？',
    slotBody:
      '这把密钥的第二个触摸槽位正在使用，例如用于密码或电脑登录。设置会将其永久清除。如果这把密钥用于打开另一个钱包或另一部手机上的抗量子保险库，它将再也无法打开那个保险库。',
    slotReplace: '替换',
    checkNote: '写入之前，应用会在区块链上查找之前的保险库。这可能需要几分钟。',
    writeTitle: '第 {{number}} 把，共 {{total}} 把',
    writeBody: '请把这些密钥中的一把贴近手机：{{names}}。完成前请保持不动。',
    writeButton: '我准备好了',
    saving: '正在完成你的保险库。请保持应用打开…',
    done: '你的抗量子保险库已就绪',
    leaveTitle: '停止设置？',
    leaveBody: '不会创建保险库。已写入的密钥会保留新的内容。',
    leaveStop: '停止',
    riskTitle: '更早的保险库里可能有钱',
    riskBody: '区块链显示此钱包有一个更早的抗量子保险库，或者检查未能完成。重新设置可能会抹掉打开它的唯一方法。',
    riskRestore: '恢复它',
    riskAnyway: '仍然设置',
    riskSureTitle: '放弃更早的保险库？',
    riskSureBody: '其中的任何钱都可能永远丢失。此操作无法撤销。',
    riskSureGo: '放弃'
  },

  tap: {
    hold: '请把密钥贴近手机，或插入手机…',
    reasonWithdraw: '请把密钥贴近手机以取出资金',
    reasonRefill: '请把密钥贴近手机，为存入做准备',
    reasonRestore: '请把密钥贴近手机以恢复保险库'
  },

  move: {
    balance: '此保险库中：{{amount}}',
    signing: '处理中。请把密钥贴近手机，直到完成…',
    sending: '正在转移资金…',
    refillBody: '下次存入之前，此保险库需要轻触一次密钥。',
    refill: '轻触密钥并继续',
    finishBody: '之前的一次转移没有完成。请先完成它。',
    finish: '完成它',
    finished: '之前的转移已完成',
    restTitle: '全部取出？',
    restBody: '只会剩下 {{amount}} BSV。这太少，无法再次锁定，所以也会一并取出。',
    firstTitle: '首次存入',
    firstBody: '只有这些密钥能打开此保险库：{{names}}。如果全部丢失，钱将永远无法找回。',
    moreLeft_other: '保险库中还有 {{count}} 笔存入。再次取出资金即可转移它们。',
    apart: '有 {{amount}} BSV 无法用此保险库的密钥打开。它们留在原处。'
  },

  restore: {
    title: '恢复',
    intro: '你的恢复短语会在区块链上找到保险库。再用它的一把 YubiKey 恢复。',
    look: '查找我的保险库',
    looking: '正在检查区块链。可能需要几分钟。请保持应用打开…',
    none: '没有找到此钱包里有钱的抗量子保险库。',
    found_other: '找到 {{count}} 笔存入，共 {{amount}} BSV。尚未经密钥确认。',
    unclear_other: '有 {{count}} 处无法检查。请再查找一次以确认。',
    withKey: '用密钥恢复',
    working: '正在再次检查区块链。然后请把密钥贴近手机…',
    done_other: '已恢复 {{count}} 笔存入',
    excluded_other: '有 {{count}} 笔存入不属于这把密钥的保险库，已被排除。'
  }
} as const
