import { Photo } from './CatalogueEditor'
import { copy } from '../i18n/merchant'
import React, { useState } from 'react'
import { View, Image } from 'react-native'
import { useWallet, useRecoveryDeps } from '@bsv/expo-wallet-toolbox'
import { createNewWallet } from '@bsv/expo-wallet-toolbox/core/recovery/createWallet'
import { restoreWallet } from '@bsv/expo-wallet-toolbox/core/recovery/restoreWallet'
import { classifyImportInput } from '@bsv/expo-wallet-toolbox/core/recovery/secret'
import { encodePos, decodePos, type Invite, type Signed } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { Store as Shop, Coffee, ScanLine, UserPlus } from 'lucide-react-native'
import { PayQr } from '../ui/PayQr'
import { B, Box, T, Row, Page, Field, Pick, Seg, useColors, Disclosure } from './ui'
import { fresh, defaults, check, parseAmount, type Settings } from './store'
import { chain } from './gateway'
import { EmptyState, orderAction } from './EmptyState'
import { Scan } from './Counter'
import type { Till } from './useTill'
export function Business({
  config,
  save,
  locked = false
}: {
  config: Settings
  save: (v: Settings) => void
  locked?: boolean
}) {
  const [cfg, S] = useState(config),
    [tax, TAX] = useState(String(config.tax / 100))
  return (
    <Box>
      <Field label={copy('posShopName')} value={cfg.name} set={name => S({ ...cfg, name })} />
      <Pick
        label={copy('posCurrency')}
        values={locked ? [cfg.currency] : ['EUR', 'GBP', 'USD', 'CAD', 'AUD', 'CHF']}
        value={cfg.currency}
        set={v => S({ ...cfg, currency: v as Settings['currency'] })}
      />
      {!locked && (
        <T muted size={14}>
          {copy('taxLocked')}
        </T>
      )}
      <Field label={copy('posTaxRate')} numeric value={tax} set={TAX} />
      <Seg
        values={['Tax included', 'Add tax']}
        value={cfg.included ? 'Tax included' : 'Add tax'}
        set={v => S({ ...cfg, included: v === 'Tax included' })}
      />
      <T muted size={14}>
        {cfg.included ? 'The price on each item already includes tax.' : 'The till adds tax at checkout.'}
      </T>
      <Disclosure label={copy('posBrandingAndShopPreferences')}>
        <Photo value={cfg.logo} set={logo => S({ ...cfg, logo })} />
        <Field
          label={copy('posReceiptMessage')}
          value={cfg.footer || ''}
          set={footer => S({ ...cfg, footer: footer.slice(0, 160) })}
        />
        <Field
          label={copy('posShopTimeZone')}
          value={cfg.zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone}
          set={zone => S({ ...cfg, zone })}
        />
        <Pick
          label={copy('posKitchenTickets')}
          value={cfg.kitchen ? 'On' : 'Off'}
          values={['Off', 'On']}
          set={v => S({ ...cfg, kitchen: v === 'On' })}
        />
      </Disclosure>
      <B
        label={copy('posSaveShop')}
        disabled={!cfg.name.trim() || !/^\d{1,2}([.,]\d{1,2})?$/.test(tax)}
        on={() =>
          save({ ...cfg, zone: cfg.zone || Intl.DateTimeFormat().resolvedOptions().timeZone, tax: parseAmount(tax) })
        }
      />
    </Box>
  )
}
export function Setup({ t }: { t: Till }) {
  const c = useColors(),
    deps = useRecoveryDeps(),
    { walletBuilt, selectedNetwork, switchNetwork } = useWallet()
  const [mode, M] = useState(''),
    [words, W] = useState(''),
    [secret, H] = useState(''),
    [gateway, G] = useState('https://merchant-pos-us-1.bsvblockchain.tech'),
    [api, U] = useState(process.env.EXPO_PUBLIC_STORE_URL || ''),
    [person, N] = useState(''),
    [scan, F] = useState(false),
    [invite, I] = useState<Invite>()
  const { run, connect, stored, busy } = t
  function choose(role: string) {
    t.fail('')
    H('')
    I(undefined)
    M(role)
  }
  const network = chain === 'main' ? 'Real payments · Mainnet' : 'Test payments only · Testnet'
  const setup = (
    <>
      <T muted size={14}>
        {network}
      </T>
      <B soft icon={ScanLine} label={copy('pair')} on={() => choose('Cashier')} disabled={busy} />
      <B soft icon={Shop} label={copy('owner')} on={() => choose('Merchant')} disabled={busy} />
    </>
  )
  const restore = (
    <>
      <T muted>
        {mode === 'Cashier'
          ? 'Only enter your own recovery words. Never use the owner’s wallet.'
          : 'Use the wallet linked to your shop’s payment service. Only enter recovery words on a trusted device.'}
      </T>
      <Field label={copy('walletWords')} secret value={secret} set={H} />
      <B
        label={copy('restore')}
        disabled={!secret.trim() || busy}
        on={() =>
          void run(async () => {
            const input = classifyImportInput(secret)
            H('')
            check(input && !(await deps.hasStoredIdentity()), 'Check your recovery words and try again.')
            const r = await restoreWallet(deps, input, { restore: false, medium: 'phrase' })
            check(r.kind === 'ok', 'Could not restore wallet')
          })
        }
      />
    </>
  )
  return (
    <Page key={mode} style={{ paddingTop: mode ? 12 : 22, maxWidth: 560, gap: 14 }}>
      {!mode && (
        <Image
          accessible={false}
          source={require('../../assets/merchant-tools.png')}
          style={{ width: 70, height: 70, borderRadius: 19, alignSelf: 'center' }}
        />
      )}
      <T script size={mode ? 36 : 43} center>
        Merchant Tools
      </T>
      {!mode ? (
        <>
          <T center muted>
            {copy('welcome')}
          </T>
          {stored &&
            (selectedNetwork !== chain ? (
              <B
                label={'Switch wallet to ' + chain}
                disabled={busy || !walletBuilt}
                on={() => void run(() => switchNetwork(chain))}
              />
            ) : (
              <B
                label={walletBuilt ? 'Unlock ' + stored.name : 'Opening wallet…'}
                disabled={busy || !walletBuilt}
                on={() => void run(() => connect(stored))}
              />
            ))}
          <Box style={{ backgroundColor: c.wash, padding: 20 }}>
            <Row>
              <Coffee size={24} color={c.blue} />
              <T bold size={21}>
                {copy('practise')}
              </T>
            </Row>
            <T>{copy('demoHint')}</T>
            <B label={copy('demoShop')} disabled={busy} on={() => void run(() => connect())} />
          </Box>
          <Box style={{ padding: 20 }}>
            {stored ? (
              <Disclosure label={copy('otherTill')}>{setup}</Disclosure>
            ) : (
              <>
                <T bold size={20}>
                  {copy('setup')}
                </T>
                {setup}
              </>
            )}
          </Box>
        </>
      ) : (
        <>
          {!words && <B quiet label={copy('backSetup')} disabled={busy} on={() => choose('')} />}
          <T bold size={23}>
            {mode === 'Cashier' ? copy('pair') : copy('owner')}
          </T>
          <T muted>{network}</T>
          {words ? (
            <Box>
              <T>{copy('privateWords')}</T>
              <T bold>{words}</T>
              <B label={copy('saveWords')} on={() => W('')} />
            </Box>
          ) : !walletBuilt ? (
            <Box>
              {mode === 'Cashier' ? (
                <>
                  <T bold size={19}>
                    {copy('firstWallet')}
                  </T>
                  <T>{copy('cashierIntro')}</T>
                  <B
                    label={copy('newWallet')}
                    disabled={busy}
                    on={() =>
                      void run(async () => {
                        const r = await createNewWallet(deps)
                        if (r.kind === 'created') W(r.mnemonic)
                        else check(r.kind === 'exists', 'Creation failed')
                      })
                    }
                  />
                  <Disclosure label={copy('existingWallet')}>{restore}</Disclosure>
                </>
              ) : (
                <>
                  <T bold size={19}>
                    {copy('switchOwner')}
                  </T>
                  {restore}
                </>
              )}
            </Box>
          ) : selectedNetwork !== chain ? (
            <B label={'Switch wallet to ' + chain} on={() => void run(() => switchNetwork(chain))} />
          ) : (
            <>
              <T>
                {mode === 'Cashier'
                  ? 'Ask the owner for the shop’s web address and invitation QR code. Enter your name, then scan the code.'
                  : 'Enter the web addresses for your shop and BSV payment service. Both must start with https://.'}
              </T>
              <Field label={copy('shopAddress')} placeholder="https://…" value={api} set={U} />
              {mode === 'Merchant' ? (
                <>
                  <Field label={copy('paymentAddress')} value={gateway} set={G} />
                  <Business
                    config={{ ...defaults, name: '' }}
                    save={cfg =>
                      void run(async () => {
                        const i = await t.api.info(gateway)
                        check(i.user === i.owner, 'Owner wallet required')
                        await connect({ api, gateway, user: i.user, owner: i.owner, name: cfg.name }, fresh(cfg))
                      })
                    }
                  />
                </>
              ) : (
                <>
                  <Field label={copy('cashierName')} value={person} set={N} />
                  <B label={copy('invitation')} disabled={!person.trim() || !api.trim() || busy} on={() => F(true)} />
                  {scan && (
                    <Scan
                      close={() => F(false)}
                      on={v => {
                        F(false)
                        void run(async () => {
                          const { payload } = await decodePos(v)
                          check(payload.kind === 'invite' && payload.chain === chain, 'Invalid invite')
                          I(payload)
                        })
                      }}
                    />
                  )}
                  {invite && (
                    <Box>
                      <T bold>{invite.name}</T>
                      <T>{invite.service}</T>
                      <B
                        label={copy('requestAccess')}
                        disabled={!person || !api}
                        on={() =>
                          void run(async () => {
                            const i = await t.api.info(invite.service)
                            check(i.owner === invite.merchant, 'Wrong merchant')
                            await t.api.gateway(invite.service, 'enroll', { invite: invite.id, name: person })
                            const cfg = { api, gateway: invite.service, user: i.user, owner: i.owner, name: person }
                            t.remember(cfg)
                            M('')
                            t.fail('Ask the owner to approve your till, then unlock.')
                          })
                        }
                      />
                    </Box>
                  )}
                </>
              )}
            </>
          )}
        </>
      )}
    </Page>
  )
}
type Member = { identity: string; name: string; state: string }
export function Team({ t }: { t: Till }) {
  const [people, P] = useState<Member[]>(),
    [code, C] = useState('')
  const gateway = t.config!.gateway
  const load = async () => P(await t.api.gateway<Member[]>(gateway, 'cashiers'))
  if (t.demo)
    return (
      <Page>
        <EmptyState scene="team" title={copy('teamDemo')} hint={copy('teamDemoHint')} action={orderAction(t)} />
      </Page>
    )
  function inviteCashier() {
    void t.run(async () => {
      const invite = await t.api.gateway<Signed<Invite>>(gateway, 'invite')
      const text = encodePos(invite)
      const v = await decodePos(text)
      check(v.payload.merchant === t.user && v.payload.chain === chain, 'Wrong merchant')
      C(text)
    })
  }
  return (
    <Page>
      {people?.length === 0 && !code ? (
        <EmptyState
          scene="team"
          title={copy('teamEmpty')}
          hint={copy('inviteHint')}
          action={{ label: copy('inviteCashier'), icon: UserPlus, on: inviteCashier }}
        />
      ) : (
        <>
          <T>{copy('inviteHint')}</T>
          <B label={copy('inviteCashier')} on={inviteCashier} />
        </>
      )}
      <B
        soft
        label={copy('posEnableBSVOnThisOwnerTill')}
        on={() =>
          void t.run(async () => {
            const info = await t.api.info(gateway)
            check(info.user === t.user && info.owner === t.user, 'Owner wallet required')
            if (info.cashier?.state !== 'active') {
              const invite = await t.api.gateway<Signed<Invite>>(gateway, 'invite')
              const v = await decodePos(encodePos(invite))
              check(
                v.payload.kind === 'invite' && v.payload.merchant === t.user && v.payload.chain === chain,
                'Invalid invite'
              )
              await t.api.gateway(gateway, 'enroll', { invite: v.payload.id, name: t.s.config.name })
              await t.api.gateway(gateway, 'approve', { cashier: t.user })
            }
            await load()
          })
        }
      />
      {!!code && (
        <Box style={{ alignItems: 'center' }}>
          <PayQr value={code} level="Q" size={230} />
          <T>{t.config!.api}</T>
        </Box>
      )}
      <B soft label={copy('posRefreshTeam')} on={() => void t.run(load)} />
      {people?.map(p => (
        <Box key={p.identity}>
          <T bold>
            {p.name} · {p.state}
          </T>
          <T size={13}>{p.identity}</T>
          {p.identity !== t.user && p.state !== 'revoked' && (
            <B
              label={p.state === 'active' && t.s.staff[p.identity] ? 'Revoke' : 'Approve'}
              on={() =>
                void t.run(async () => {
                  const active = p.state !== 'active' || !t.s.staff[p.identity]
                  const update = () => t.submit({ type: 'staff', key: p.identity, active, name: p.name })
                  if (!active) await update()
                  if (!active || p.state !== 'active')
                    await t.api.gateway(gateway, active ? 'approve' : 'revoke', { cashier: p.identity })
                  if (active) await update()
                  await load()
                })
              }
            />
          )}
        </Box>
      ))}
    </Page>
  )
}
