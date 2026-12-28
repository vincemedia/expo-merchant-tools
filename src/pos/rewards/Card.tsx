import { pointCount } from '../../i18n/points'
import { Member, type Tab } from './Member'
import { tiers, stampAward, type Tier } from './program'
import { Gift, Ticket, Stamp } from 'lucide-react-native'
import { details, type Handoff } from './handoff'
import { verify } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { rewardOrder } from './fulfil'
import { claimLifetime, createClaim, type Claim } from './claim'
import { ClaimPanel } from './ClaimPanel'
import { cardReference } from './reference'
import { chain } from '../gateway'
import { File, Paths } from 'expo-file-system'
import { copy } from '../../i18n/merchant'
import React, { useState } from 'react'
import { randomId } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { Scan } from '../Counter'
import { B, Row, Box, T, Pick, Field, useColors, Disclosure } from '../ui'
import { PayQr } from '../../ui/PayQr'
import { check, money } from '../store'
import type { Till } from '../useTill'
import type { Membership } from './identity'
import { readProof } from './token'
export function Cards({
  t,
  color,
  preview,
  settings
}: {
  t: Till
  color: string
  settings?: React.ReactNode
  preview: (points?: number) => React.ReactNode
}) {
  const c = useColors()
  const w = t.loyalty()
  const [balance, balanceNow] = useState<number>(),
    [fundNote, feedback] = useState('')
  const attaching = (t.from === 'Counter' || t.from === 'Basket') && !!t.b.lines.length && !t.sale
  const selected =
    t.membership && ((attaching && !t.membership.receipt) || (!!t.sale && t.membership.receipt === t.sale))
      ? t.membership
      : undefined
  const attached = selected?.serial ?? ''
  const [remote, setRemote] = useState<{
    serial: string
    tip: string
    points: number
    member?: Membership
    activity?: import('./wallet').Activity[]
  }>()
  const [tab, change] = useState<Tab>('memberRewards')
  const [browse, open] = useState(false)
  const [handover, setHandover] = useState('')
  const [incoming, review] = useState<Handoff>()
  const [requestedItem, describe] = useState('')
  const [serial, select] = useState(attached),
    [address, show] = useState(''),
    [fund, F] = useState(''),
    [recipient, R] = useState(selected?.identity ?? ''),
    [typed, typeIdentity] = useState(''),
    [scan, S] = useState(''),
    [claim, setClaim] = useState<Claim & { itemId: string }>(),
    [note, N] = useState('')
  const d = w.db(),
    p = t.s.program,
    card = d.cards[serial] ?? (remote?.serial === serial ? remote : undefined),
    receipt = t.from === 'Receipt' ? t.s.sales.find(x => x.id === t.sale && x.paid && x.user === t.user) : undefined,
    other = !!receipt?.device && receipt.device !== t.device,
    sale = other ? undefined : receipt
  const verified = t.demo ? undefined : w.lastVerified()
  const earned = sale && !d.seen.includes(sale.id) ? stampAward(p, sale) : 0
  const product = t.s.items.find(i => i.id === p.reward)
  async function identify(raw: string) {
    R('')
    N('')
    select('')
    setClaim(undefined)
    setRemote(undefined)
    const result = await w.findMember(raw)
    typeIdentity('')
    change('memberRewards')
    const { member, state, identity } = result
    if (result.practice) {
      select(result.practice)
      R(identity)
      return
    }
    if (!member || !state) {
      R(identity)
      if (!attaching && !sale) open(true)
      return
    }
    const local = d.cards[member.serial]
    if (!local)
      setRemote({
        serial: member.serial,
        member,
        tip: state.txid,
        points: state.points,
        activity: state.changes?.map(c => ({ ...c, at: 0 }))
      })
    select(member.serial)
    R(identity)
    if (!local) N('Another till issued this card. Use a paid receipt to request points from that till.')
  }
  async function finish() {
    const f = w.db().fulfil
    check(f, 'No reward to collect')
    const item = rewardOrder(t.s, f)
    await t.submit(item.action, item.id)
    w.done()
    N('Serve one free ' + item.name)
    setClaim(undefined)
  }
  async function update(proof?: string, redeem = false, practice?: Claim) {
    check(t.shift, 'Open a shift first')
    check(!t.offline && !t.queue.length, 'Sync this till before updating cards.')
    if (redeem && !t.demo)
      check(
        claim && claimValid && Date.now() < claim.expires,
        'Check the reward and start again. This code is no longer valid.'
      )
    if (!t.demo && remote && remote.serial === serial && !d.cards[serial]) {
      check(redeem ? claim && proof : sale && earned > 0, 'Check the sale or reward.')
      if (proof && claim) readProof(proof, claim.challenge, serial)
      const signed = await t.api.handoff({
        kind: 'mt.reward.v1',
        network: chain,
        owner: t.config!.owner,
        device: t.device,
        serial,
        tip: remote.tip,
        expires: redeem ? claim!.expires : Date.now() + 180000,
        sale: redeem ? undefined : sale!.id,
        fragment: redeem ? claim!.fragment : undefined,
        proof
      })
      setHandover('mt-help:' + JSON.stringify(signed))
      setClaim(undefined)
      return
    }
    if (!t.demo && sale && !redeem && serial)
      await t.api.grant(t.config!, { sale: sale.id, target: serial, device: t.device })
    const x = await w.update(
      t.s,
      color,
      serial,
      recipient.trim(),
      redeem ? undefined : sale,
      proof && claim ? readProof(proof, claim.challenge, serial) : undefined,
      redeem ? (practice ?? claim) : undefined
    )
    balanceNow(undefined)
    select(x.card.serial)
    if (redeem) setClaim(undefined)
    N(
      redeem
        ? 'Points used. Record the free item before handing it over.'
        : x.points === 1
          ? 'First point added'
          : 'Card updated · ' + pointCount(x.points)
    )
    if (redeem) await finish()
  }
  function available(tier: Tier) {
    const i = t.s.items.find(i => i.id === tier.reward)
    return card &&
      card.points >= tier.goal &&
      i &&
      i.stock > 0 &&
      !i.archived &&
      !i.recall &&
      !i.serialRequired &&
      t.shift &&
      !t.offline &&
      !t.queue.length
      ? i
      : undefined
  }
  const picked = tiers(p).find(x => x.reward === claim?.itemId && x.goal === claim?.goal)
  const claimValid = !!(
    card &&
    claim &&
    picked &&
    claim.serial === serial &&
    claim.tip === card.tip &&
    available(picked)?.name === claim.reward
  )
  function start(tier: Tier) {
    const item = available(tier)
    if (!item || !card) return
    t.fail('')
    try {
      const next = {
        itemId: item.id,
        ...createClaim({
          serial,
          network: chain,
          tip: card.tip,
          credential: recipient ? card.member : undefined,
          goal: tier.goal,
          reward: item.name,
          expires: Date.now() + claimLifetime,
          nonce: randomId()
        })
      }
      if (t.demo) void t.run(() => update(undefined, true, next))
      else setClaim(next)
    } catch (error) {
      t.fail((error as Error).message)
    }
  }
  function done() {
    select('')
    setRemote(undefined)
    R('')
    typeIdentity('')
    N('')
    change('memberRewards')
    open(false)
    t.fail('')
  }
  if (handover)
    return (
      <Box>
        <T bold>{copy('sendToIssuer')}</T>
        <T>{copy('issuerHint')}</T>
        <PayQr value={handover} size={250} level="L" />
        <B soft label={copy('backToCard')} on={() => setHandover('')} />
      </Box>
    )
  if (incoming) {
    const req = incoming.payload
    return (
      <Box>
        <T bold>{copy(req.sale ? 'reviewStamps' : 'reviewClaim')}</T>
        <T>{'Till · ' + incoming.identityKey.slice(-10) + ' · Card ' + req.serial.slice(-8)}</T>
        <T>
          {req.sale
            ? 'Paid order · ' + req.sale
            : 'Confirm the customer is collecting ' + requestedItem + ' at the requesting till.'}
        </T>
        <B
          disabled={!t.shift || t.busy || t.offline}
          label={copy('approveUpdate')}
          on={() =>
            void t.run(async () => {
              const { p: msg, claim, proof } = details(incoming)
              check(w.db().cards[msg.serial]?.tip === msg.tip, 'Check the latest card on its issuing till.')
              const grant = await t.api.grant(t.config!, {
                sale: msg.sale,
                target: msg.serial,
                device: t.device,
                handoff: incoming
              })
              const x = await w.update(
                t.s,
                color,
                msg.serial,
                '',
                undefined,
                proof,
                claim,
                msg.sale ? { sale: msg.sale, earned: grant.earned!, tip: msg.tip, purchase: grant.purchase } : undefined
              )
              review(undefined)
              select(msg.serial)
              if (claim) {
                await finish()
                N('Reward recorded. Confirm handover with the requesting till once.')
              } else N('Points delivered · ' + pointCount(x.points))
            })
          }
        />
        <B quiet label={copy('backToCard')} on={() => review(undefined)} />
      </Box>
    )
  }
  if (claim && !d.pending && !d.fulfil)
    return (
      <ClaimPanel
        key={claim.challenge}
        request={claim}
        api={t.config!.api}
        valid={claimValid}
        busy={t.busy}
        start={() => picked && start(picked)}
        cancel={() => {
          setClaim(undefined)
          t.fail('')
        }}
        receive={v => void t.run(() => update(v, true))}
        fail={t.fail}
      />
    )
  const dashboard = !!card && !sale && !attaching && !d.pending && !d.fulfil
  const serials = Object.keys(d.cards)
  const cardNames = serials.map((key, i) => (t.demo ? 'Practice card ' + (i + 1) : 'Card · ' + key.slice(0, 12)))
  return (
    <>
      {!card && !sale && !attaching && !d.pending && !d.fulfil && (
        <>
          <Row style={{ flexWrap: 'wrap' }}>
            <B
              style={{ flexGrow: 1 }}
              soft
              icon={Ticket}
              label={copy('memberVoucher')}
              on={() => {
                open(true)
                change('memberVouchers')
              }}
            />
            <B style={{ flexGrow: 1 }} soft icon={Stamp} label={copy('memberEarn')} on={() => t.go('Sales')} />
            <B
              style={{ flexGrow: 1 }}
              icon={Gift}
              label={copy('memberRedeem')}
              on={() => {
                open(true)
                change('memberRewards')
                if (!t.demo) S('select')
              }}
            />
          </Row>
        </>
      )}
      {!browse && !card && preview()}
      {t.demo && !sale && !attaching && !card && !d.pending && !d.fulfil && product && tab === 'memberRewards' && (
        <B
          soft
          label={copy('exampleCard')}
          on={() =>
            void t.run(() => {
              const sample = w.example(t.s, color)
              select(sample)
              N('')
            })
          }
        />
      )}
      {card && !!sale && preview(card.points)}
      {recipient && d.cards[serial]?.undelivered && !d.pending && (
        <Box>
          <T>Points saved. The wallet identity works. The optional Collectibles copy hasn’t arrived.</T>
          <B
            soft
            label="Retry Collectibles delivery"
            disabled={t.busy}
            on={() =>
              void t.run(async () => {
                await w.resend(serial, recipient)
                N('Card sent to Collectibles')
              })
            }
          />
        </Box>
      )}
      {dashboard && !!note && (
        <T bold color={c.green}>
          {note}
        </T>
      )}
      {!dashboard && (product || d.pending || d.fulfil) && !(browse && tab === 'memberVouchers' && !card) && (
        <Box>
          <T bold size={20}>
            {copy('card')}
          </T>
          {t.demo && <T muted>{copy('practice')}</T>}
          {!!note && (
            <T color={c.green} bold>
              {note}
            </T>
          )}
          {d.pending ? (
            <B
              label={copy('posRetrySavedUpdate')}
              on={() =>
                void t.run(async () => {
                  const r = await w.retry()
                  R(d.pending?.recipient ?? '')
                  select(r.card.serial)
                  setClaim(undefined)
                  N(w.db().fulfil ? 'Points used. Record the free item before handing it over.' : 'Update accepted')
                })
              }
            />
          ) : d.fulfil ? (
            <B label={copy('posRecordFreeProduct')} on={() => void t.run(finish)} />
          ) : (
            <>
              {t.demo && !!serials.length && (
                <Pick
                  label={copy('posCard')}
                  value={cardNames[serials.indexOf(serial)] ?? 'New card'}
                  values={['New card', ...cardNames]}
                  set={v => {
                    change('memberRewards')
                    select(serials[cardNames.indexOf(v)] ?? '')
                    R('')
                    N('')
                    setClaim(undefined)
                  }}
                />
              )}
              {!card && (
                <>
                  <B
                    soft
                    label={t.demo ? 'Try a wallet identity QR' : copy('scanWallet')}
                    disabled={t.busy}
                    on={() => S('select')}
                  />
                  {recipient ? (
                    <>
                      <T bold>
                        New wallet · {recipient.slice(0, 8)}…{recipient.slice(-6)}
                      </T>
                      <T muted>
                        {sale || attaching
                          ? 'The first qualifying purchase creates this card. If the customer already has a card, scan its QR instead.'
                          : 'No linked card yet. Scan this wallet from a basket or paid receipt to join.'}
                      </T>
                      <B quiet label="Clear wallet" on={done} />
                    </>
                  ) : (
                    <>
                      <T muted>
                        {t.demo
                          ? 'Practice only. Use a test identity. No card will be sent.'
                          : 'Ask for the public identity QR in the customer’s wallet. They can also show a loyalty card QR.'}
                      </T>
                      <Disclosure label={copy('manualCard')}>
                        <Field label={copy('posCustomerWalletIdentity')} value={typed} set={typeIdentity} />
                        <B
                          soft
                          label="Check wallet"
                          disabled={t.busy || !typed.trim()}
                          on={() => void t.run(() => identify(typed))}
                        />
                      </Disclosure>
                    </>
                  )}
                </>
              )}
              {card && product && (
                <T muted>
                  {card.points >= p.goal
                    ? product.stock
                      ? 'Reward ready'
                      : 'Reward out of stock'
                    : p.goal - card.points + ' more for a free ' + product.name}
                </T>
              )}
              {attaching ? (
                <>
                  {((card && !!d.cards[serial]) || (!card && !!recipient)) && (
                    <B
                      label={copy('useCard')}
                      on={() => {
                        t.attach({ serial, identity: recipient || undefined, points: card?.points ?? 0 })
                        t.go(t.from)
                      }}
                    />
                  )}
                  {!t.demo && (d.cards[serial] || (!card && recipient)) && d.fund && (
                    <>
                      <B
                        soft
                        label={copy('autoStamps')}
                        on={() => {
                          t.attach({
                            serial,
                            identity: recipient || undefined,
                            points: card?.points ?? 0,
                            automatic: true
                          })
                          t.go(t.from)
                        }}
                      />
                      <T muted>{copy('autoLimit')}</T>
                    </>
                  )}
                  {selected && (
                    <B
                      quiet
                      label={copy('removeCard')}
                      on={() => {
                        t.attach(undefined)
                        t.go(t.from)
                      }}
                    />
                  )}
                  <T muted>{copy('attachHint')}</T>
                </>
              ) : sale && earned > 0 ? (
                <>
                  <T>
                    {money(sale.total - sale.tip, sale.config.currency)} · +{pointCount(earned)}
                  </T>
                  <B
                    label={card ? copy('earn') : copy('issue')}
                    disabled={t.busy || !product || !t.shift || (!t.demo && !card && !recipient.trim())}
                    on={() => void t.run(() => update())}
                  />
                </>
              ) : note ? (
                <B label={copy('newSale')} on={() => t.go(t.shift ? 'Counter' : 'Shift')} />
              ) : (
                <T muted>
                  {sale
                    ? d.seen.includes(sale.id)
                      ? 'This sale already earned points.'
                      : 'This sale is below ' + money(p.step, t.s.config.currency) + ' before tips. No points earned.'
                    : other
                      ? 'Open this receipt on the original till to collect points.'
                      : 'To add points, open a paid receipt in Sales and tap the point count. Each sale counts once.'}
                </T>
              )}
            </>
          )}
        </Box>
      )}
      {!d.pending && !d.fulfil && (card || browse) && (
        <Member
          key={serial || 'browse'}
          w={w}
          identityScan={!!recipient}
          t={t}
          serial={serial}
          tab={tab}
          change={change}
          points={card?.points}
          activity={d.cards[serial]?.activity ?? (remote?.serial === serial ? remote.activity : undefined) ?? []}
          redeem={start}
          done={done}
          attachOnly={attaching}
        />
      )}
      {!card && !browse && !sale && !attaching && !d.pending && !d.fulfil && settings}
      {!t.demo && !card && !browse && (
        <Disclosure label={copy('funding') + (d.fund && !verified ? ' · check backup' : '')}>
          <Box>
            <T>{copy('fundHelp')}</T>
            <Disclosure label={copy('posProtectThisTill')}>
              <T bold>{verified ? 'Verified on ' + new Date(verified).toLocaleString() : copy('backupUnchecked')}</T>
              <T>
                Save a new encrypted copy after each update. Restore only with the same cashier wallet on an empty
                replacement device. Never run two copies. Verify the saved file here without replacing this wallet.
              </T>
              <B
                soft
                label={copy('posSaveEncryptedBackup')}
                disabled={t.busy}
                on={() =>
                  void t.run(async () => {
                    const share = await import('expo-sharing')
                    const body = await w.backup()
                    const file = new File(Paths.cache, 'loyalty-' + Date.now() + '.txt')
                    file.create()
                    try {
                      file.write(body)
                      await share.shareAsync(file.uri)
                    } finally {
                      file.delete()
                    }
                  })
                }
              />
              {(['verify', 'restore'] as const).map(mode => (
                <B
                  key={mode}
                  soft
                  label={copy(mode === 'verify' ? 'verifyBackup' : 'posRestoreEncryptedBackup')}
                  disabled={t.busy || t.offline}
                  on={() =>
                    void t.run(async () => {
                      feedback('')
                      const { getDocumentAsync } = await import('expo-document-picker')
                      const file = await getDocumentAsync({ copyToCacheDirectory: true })
                      if (file.canceled) return
                      const f = new File(file.assets[0].uri)
                      try {
                        check(f.size > 0 && f.size < 4000000, 'Check the backup file size')
                        const encrypted = await f.text()
                        if (mode === 'verify') {
                          await w.verifyBackup(encrypted)
                          feedback('Copy matches this till. Card and funding outputs checked.')
                        } else {
                          await w.restore(encrypted)
                          feedback('Restored. Check the balance before issuing cards.')
                        }
                      } finally {
                        if (f.uri.startsWith(Paths.cache.uri + '/') && f.exists) f.delete()
                      }
                    })
                  }
                />
              ))}
            </Disclosure>
            {!!fundNote && <T bold>{fundNote}</T>}
            <T>Limit per update · 1,500 sat. Daily limit · 15,000 sat. Resets at midnight UTC.</T>
            <T bold>
              {Math.max(0, 15000 - (d.date === new Date().toISOString().slice(0, 10) ? d.spent : 0)) +
                ' sat left today'}
            </T>
            <B
              soft
              label={copy('posCheckFeeBalance')}
              on={() => void t.run(async () => balanceNow(await w.checkBalance()))}
            />
            {balance !== undefined && (
              <T bold>
                {balance +
                  ' sat · about ' +
                  Math.floor(balance / 1500) +
                  ' updates at the fee cap' +
                  (balance < 4500 ? ' · Low funds' : '')}
              </T>
            )}
            <B
              soft
              label={copy('posFindDeposit')}
              on={() => void t.run(async () => balanceNow(await w.findFunding()))}
            />
            <B soft label={copy('posScanFundingOutput')} on={() => S('fund')} />
            <B soft label={copy('posShowFundingAddress')} on={() => void t.run(async () => show(await w.funding()))} />
            {!!address && (
              <>
                <T>{address}</T>
                <PayQr value={address} size={185} />

                <Field label={copy('posFundingTransactionIDAndOutputTxid0')} value={fund} set={F} />
                <B
                  label={copy('posUseFundingOutput')}
                  on={() =>
                    void t.run(async () => {
                      await w.funding(fund)
                      balanceNow(await w.checkBalance())
                      N('Funding verified')
                      show('')
                    })
                  }
                />
              </>
            )}
          </Box>
        </Disclosure>
      )}
      {!!scan && (
        <Scan
          progress={scan === 'select' ? 'Scan the customer’s wallet identity QR or loyalty card.' : undefined}
          close={() => S('')}
          on={v => {
            S('')
            void t.run(async () => {
              if (scan === 'fund') {
                await w.funding(v)
                balanceNow(await w.checkBalance())
                return
              }
              if (t.demo) return identify(v)
              if (v.startsWith('mt-help:')) {
                const req: Handoff = JSON.parse(v.slice(8))
                await verify(req)
                const { p, claim } = details(req)
                describe(claim?.reward || '')
                check(
                  p.owner === t.config!.owner && p.network === chain && w.db().cards[p.serial]?.tip === p.tip,
                  'Check this card on its issuing till.'
                )
                review(req)
                return
              }
              if (v.startsWith('mt-card:')) {
                const { network, serial: id, id: tx, index } = cardReference(v)
                check(network === chain && /^[0-9a-f]{32}$/.test(id), 'Check card or network')
                const state = await w.inspectCard(id, tx + '.' + index)
                const ours = d.cards[id]
                if (ours) check(ours.tip === state.txid, 'Check the card history on its issuing till.')
                setRemote(
                  ours
                    ? undefined
                    : {
                        serial: id,
                        tip: state.txid,
                        points: state.points,
                        activity: state.changes?.map(c => ({ ...c, at: 0 }))
                      }
                )
                change('memberRewards')
                select(id)
                R('')
                setClaim(undefined)
                N(
                  ours && !sale && !attaching
                    ? ''
                    : state.points +
                        ' / ' +
                        state.goal +
                        ' points · ' +
                        (ours
                          ? 'This till can update the card.'
                          : 'Ask the issuing till to scan your signed update request.')
                )
                return
              }
              await identify(v)
            })
          }}
        />
      )}
    </>
  )
}
