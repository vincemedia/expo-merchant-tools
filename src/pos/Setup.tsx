import { readOwnerCode } from './ownerSetup'
import { DraftPicker } from './DraftPicker'
import { Mode } from './Terminal'
import type { CounterLayout } from './counterLayout'
import type { SetupRole } from './Demo'
import { readInvite, type TillInvite } from './pairing'
import { Photo } from './CatalogueEditor'
import { copy } from '../i18n/merchant'
import React, { useState } from 'react'
import { View, Image, useWindowDimensions } from 'react-native'
import { useRecoveryDeps } from '@bsv/expo-wallet-toolbox/core/recovery/useRecoveryDeps'
import { useWallet } from '@bsv/expo-wallet-toolbox/core/context/WalletContext'
import { createNewWallet } from '@bsv/expo-wallet-toolbox/core/recovery/createWallet'
import { restoreWallet } from '@bsv/expo-wallet-toolbox/core/recovery/restoreWallet'
import { classifyImportInput } from '@bsv/expo-wallet-toolbox/core/recovery/secret'
import { serviceUrl } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { Store as Shop, LockKeyhole, Coffee, ScanLine, UserPlus } from 'lucide-react-native'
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
  paymentOnly = false,
  locked = false
}: {
  config: Settings
  save: (v: Settings) => void
  paymentOnly?: boolean
  locked?: boolean
}) {
  const [cfg, S] = useState(config),
    [tax, TAX] = useState(String(config.tax / 100)),
    [tipRate, setTipRate] = useState(config.tipRate === undefined ? '' : String(config.tipRate / 100))
  return (
    <Box>
      {!locked && !paymentOnly && (
        <DraftPicker
          apply={settings => {
            S({ ...cfg, ...settings })
            TAX(String(settings.tax / 100))
          }}
        />
      )}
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
      {!paymentOnly && (
        <>
          <Field label={copy('posTaxRate')} numeric value={tax} set={TAX} />
          <Seg
            values={['Tax included', 'Add tax']}
            value={cfg.included ? 'Tax included' : 'Add tax'}
            set={v => S({ ...cfg, included: v === 'Tax included' })}
          />
          <T muted size={14}>
            {cfg.included ? 'The price on each item already includes tax.' : 'The till adds tax at checkout.'}
          </T>
          <Disclosure label={copy('booksBusinessAndTaxDetails')}>
            <T muted>{copy('sellerDetailsHint')}</T>
            <Field
              label={copy('booksLegalName')}
              value={cfg.legalName ?? ''}
              set={v => S({ ...cfg, legalName: v || undefined })}
            />
            <Field
              label={copy('booksBusinessAddress')}
              value={cfg.address ?? ''}
              set={v => S({ ...cfg, address: v || undefined })}
            />
            <Field
              label={copy('booksTaxRegistrationID')}
              value={cfg.registration ?? ''}
              set={v => S({ ...cfg, registration: v || undefined })}
            />
            <Field
              label={copy('booksTaxJurisdiction')}
              value={cfg.jurisdiction ?? ''}
              set={v => S({ ...cfg, jurisdiction: v || undefined })}
            />
            <Field
              label={copy('booksDefaultTaxCode')}
              value={cfg.taxCode ?? ''}
              set={v => S({ ...cfg, taxCode: v || undefined })}
            />
            <T muted>{copy('tipTreatmentHint')}</T>
            <Pick
              label={copy('booksOptionalExtra')}
              values={['Staff tip', 'Business revenue']}
              value={tipRate === '' ? 'Staff tip' : 'Business revenue'}
              set={v => setTipRate(v === 'Staff tip' ? '' : tax || '0')}
            />
            {tipRate !== '' && (
              <Field
                numeric
                label={copy('booksTaxIncludedInTheExtra')}
                value={tipRate}
                set={v => {
                  if (/^\d{0,2}([.,]\d{0,2})?$/.test(v)) setTipRate(v || '0')
                }}
              />
            )}
          </Disclosure>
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
        </>
      )}
      <B
        label={copy('posSaveShop')}
        disabled={
          !cfg.name.trim() ||
          (tipRate !== '' && !/^\d{1,2}([.,]\d{1,2})?$/.test(tipRate)) ||
          !/^\d{1,2}([.,]\d{1,2})?$/.test(tax)
        }
        on={() =>
          save({
            ...cfg,
            tipRate: tipRate ? parseAmount(tipRate) : undefined,
            zone: cfg.zone || Intl.DateTimeFormat().resolvedOptions().timeZone,
            tax: parseAmount(tax)
          })
        }
      />
    </Box>
  )
}
export function Setup({ t, initial = '' }: { t: Till; initial?: SetupRole }) {
  const [preset, setPreset] = useState<CounterLayout>({ mode: 'Payment terminal' }),
    [cash, setCash] = useState(false)
  const [editServices, edit] = useState(!process.env.EXPO_PUBLIC_STORE_URL)
  const [pinned, pin] = useState<string>()
  const [resume] = useState(t.hasPractice)
  const c = useColors(),
    deps = useRecoveryDeps(),
    { walletBuilt, selectedNetwork, switchNetwork } = useWallet()
  const [mode, M] = useState<SetupRole>(initial),
    [words, W] = useState(''),
    [secret, H] = useState(''),
    [gateway, G] = useState(
      process.env.EXPO_PUBLIC_MERCHANT_GATEWAY_URL || 'https://merchant-pos-us-1.bsvblockchain.tech'
    ),
    [api, U] = useState(process.env.EXPO_PUBLIC_STORE_URL || ''),
    [person, N] = useState(''),
    [scan, F] = useState(false),
    [invite, I] = useState<TillInvite>(),
    [connection, found] = useState<{ api: string; gateway: string; owner: string; name?: string }>()
  const verified =
    connection && connection.api === api && connection.gateway === (cash ? '' : gateway) ? connection : undefined
  const { run, connect, stored, busy } = t
  function choose(role: SetupRole) {
    t.fail('')
    H('')
    I(undefined)
    found(undefined)
    pin(undefined)
    F(false)
    M(role)
  }
  const network = chain === 'main' ? 'Real payments · Mainnet' : 'Test payments only · Testnet'
  const setup = (
    <>
      <T muted size={14}>
        {network}
      </T>
      <B icon={Shop} label={copy('owner')} on={() => choose('Merchant')} disabled={busy} />
      <B soft icon={ScanLine} label={copy('pair')} on={() => choose('Cashier')} disabled={busy} />
    </>
  )
  const ownerScanner = (
    <>
      <B soft icon={ScanLine} label={copy('scanOwner')} disabled={busy} on={() => F(true)} />
      {scan && (
        <Scan
          close={() => F(false)}
          on={value => {
            F(false)
            void run(async () => {
              const data = readOwnerCode(value, chain)
              check(
                !walletBuilt || (await t.api.identity()) === data.owner,
                'This code belongs to a different owner wallet.'
              )
              found(undefined)
              G(data.gateway)
              U(data.api)
              pin(data.owner)
              edit(true)
            })
          }}
        />
      )}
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
            check(!pinned || input.identityKey === pinned, copy('ownerMismatch'))
            const r = await restoreWallet(deps, input, { restore: false, medium: 'phrase' })
            check(r.kind === 'ok', 'Could not restore wallet')
          })
        }
      />
    </>
  )
  return (
    <Page
      key={mode}
      style={{
        paddingTop: mode ? 12 : 22,
        maxWidth: 560,
        gap: 14,
        ...(!mode && { flexGrow: 1, justifyContent: 'center' })
      }}
    >
      {!mode && (
        <Image
          accessible={false}
          source={require('../../assets/merchant-tools.png')}
          style={{ width: 70, height: 70, borderRadius: 19, alignSelf: 'center' }}
        />
      )}
      <T heading bold size={mode ? 30 : 36} center>
        {copy('merchantAppName')}
      </T>
      {!mode ? (
        <>
          <T center muted>
            {copy('welcome')}
          </T>
          {stored && stored.user !== stored.owner && (
            <Box>
              <T bold>
                {copy('tillIdentity')} · {stored.user.slice(-8)}
              </T>
              <T muted>{copy('matchTill')}</T>
            </Box>
          )}
          {stored &&
            (selectedNetwork !== chain ? (
              <B
                label={'Switch wallet to ' + chain}
                disabled={busy || !walletBuilt}
                on={() => void run(() => switchNetwork(chain))}
              />
            ) : (
              <B
                icon={LockKeyhole}
                label={walletBuilt ? 'Unlock ' + stored.name : 'Opening wallet…'}
                disabled={busy || !walletBuilt}
                on={() => void run(() => connect(stored))}
              />
            ))}
          {stored && !!stored.gateway && walletBuilt && selectedNetwork === chain && (
            <B
              quiet
              label={copy('cashUnlock')}
              disabled={busy}
              on={() => void run(() => connect(stored, undefined, undefined, true))}
            />
          )}
          <Box style={{ backgroundColor: stored ? c.card : c.wash, padding: 16, gap: 10 }}>
            {!stored && (
              <Row style={{ gap: 4, borderRadius: 16, overflow: 'hidden' }}>
                {[
                  require('../../assets/cafe/cappuccino.jpg'),
                  require('../../assets/cafe/croissant.jpg'),
                  require('../../assets/cafe/matcha.jpg')
                ].map((source, i) => (
                  <Image key={i} accessible={false} source={source} style={{ flex: 1, height: 82 }} />
                ))}
              </Row>
            )}
            <Row>
              <Coffee size={23} color={c.accentText} />
              <T bold size={21} style={{ flex: 1 }}>
                {copy(resume ? 'resumeCafe' : 'practise')}
              </T>
            </Row>
            <T size={15}>{copy(resume ? 'resumeHint' : 'demoHint')}</T>
            <B soft={!!stored} label={copy('demoShop')} disabled={busy} on={() => void run(() => connect())} />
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
          {!words &&
            (initial && mode === initial ? (
              <Box style={{ backgroundColor: c.wash, gap: 6 }}>
                <T size={15}>{copy('setupFromDemo')}</T>
                <B soft icon={Coffee} label={copy('backDemo')} disabled={busy} on={() => void run(() => connect())} />
              </Box>
            ) : (
              <B quiet label={copy('backSetup')} disabled={busy} on={() => choose('')} />
            ))}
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
                    {copy('beforeSetup')}
                  </T>
                  <T>{copy('setupWallet')}</T>
                  <Disclosure label={copy('newOwnerHelp')}>
                    <T>{copy('ownerCreate')}</T>
                    <T>{copy('ownerTrust')}</T>
                  </Disclosure>
                  <T>{copy('setupServices')}</T>
                  <T muted size={15}>
                    {copy('setupAfter')}
                  </T>
                  {ownerScanner}
                  {pinned ? (
                    <>
                      <T bold>{copy('verifyAddresses')}</T>
                      <T>{pinned}</T>
                      <T>{api}</T>
                      <T>{gateway}</T>
                      {restore}
                      <B
                        quiet
                        label={copy('manualSetup')}
                        on={() => {
                          pin(undefined)
                          H('')
                          G('')
                          U('')
                        }}
                      />
                    </>
                  ) : (
                    <Disclosure label={copy('switchOwner')}>{restore}</Disclosure>
                  )}
                </>
              )}
            </Box>
          ) : selectedNetwork !== chain ? (
            <B label={'Switch wallet to ' + chain} on={() => void run(() => switchNetwork(chain))} />
          ) : (
            <>
              {mode === 'Merchant' ? (
                <>
                  <Mode
                    onboarding
                    value={preset}
                    set={v => {
                      setPreset({ ...preset, ...v })
                      setCash(false)
                      found(undefined)
                    }}
                  />
                  {(!preset.mode || preset.mode === 'Standalone POS') && (
                    <Seg
                      values={['BSV + cash', copy('cashOnly')]}
                      value={cash ? copy('cashOnly') : 'BSV + cash'}
                      set={v => {
                        pin(undefined)
                        setCash(v === copy('cashOnly'))
                        found(undefined)
                      }}
                    />
                  )}
                  {!cash && (
                    <>
                      {ownerScanner}
                      {pinned && (
                        <Box>
                          <T bold>{copy('verifyAddresses')}</T>
                          <T>{'Owner · ' + pinned}</T>
                          <T>{api}</T>
                          <T>{gateway}</T>
                          <B
                            quiet
                            label={copy('manualSetup')}
                            on={() => {
                              pin(undefined)
                              found(undefined)
                              U('')
                              G('')
                            }}
                          />
                        </Box>
                      )}
                    </>
                  )}
                  {pinned && !cash ? null : !editServices ? (
                    <Box>
                      <T muted>{copy('configuredStore')}</T>
                      <T bold>{api}</T>
                      <B quiet label={copy('serviceDetails')} on={() => edit(true)} />
                    </Box>
                  ) : (
                    <>
                      <T>{copy(cash ? 'cashHelp' : 'addresses')}</T>
                      <Field
                        label={copy('shopAddress')}
                        placeholder="https://…"
                        value={api}
                        set={v => {
                          found(undefined)
                          U(v.trim())
                        }}
                      />
                      {!cash && (
                        <Field
                          label={copy('paymentAddress')}
                          value={gateway}
                          set={v => {
                            found(undefined)
                            G(v.trim())
                          }}
                        />
                      )}
                    </>
                  )}
                  {!verified ? (
                    <B
                      label={copy('checkShop')}
                      disabled={!api || (!cash && !gateway) || busy}
                      on={() =>
                        void run(async () => {
                          if (cash) {
                            const owner = await t.api.identity(),
                              shop = await t.api.discover(serviceUrl(api), owner)
                            found({ owner, api, gateway: '', name: shop.configured ? shop.name : undefined })
                            return
                          }
                          const i = await t.api.info(serviceUrl(gateway)).catch(() => {
                            throw Error('Could not verify the payment service. Check its address and wallet network.')
                          })
                          check(i.user === i.owner, 'This wallet does not own the payment service. Check the address.')
                          check(!pinned || pinned === i.owner, 'This setup code does not match the receiving wallet.')
                          const shop = await t.api.discover(serviceUrl(api), i.owner).catch(() => {
                            throw Error(
                              'Payment service verified. Check the store address, merchant identity and network.'
                            )
                          })
                          check(
                            typeof shop.configured === 'boolean' && (!shop.configured || shop.name),
                            'Update the store service before opening this till.'
                          )
                          found({ api, gateway, owner: i.owner, name: shop.configured ? shop.name : undefined })
                        })
                      }
                    />
                  ) : verified.name ? (
                    <Box>
                      <T bold size={22}>
                        {verified.name}
                      </T>
                      <T muted>{copy('reopenHint')}</T>
                      <B
                        label={copy('openExisting')}
                        disabled={busy}
                        on={() =>
                          void run(() =>
                            connect(
                              {
                                api,
                                gateway: verified.gateway,
                                user: verified.owner,
                                owner: verified.owner,
                                name: verified.name!
                              },
                              undefined,
                              preset
                            )
                          )
                        }
                      />
                    </Box>
                  ) : (
                    <>
                      <T bold color={c.green}>
                        {copy(cash ? 'cashConnected' : 'connected')}
                      </T>
                      <Business
                        paymentOnly={!!preset.mode && preset.mode !== 'Standalone POS'}
                        config={{ ...defaults, name: '' }}
                        save={cfg =>
                          void run(() =>
                            connect(
                              {
                                api,
                                gateway: verified.gateway,
                                user: verified.owner,
                                owner: verified.owner,
                                name: cfg.name
                              },
                              fresh(cfg),
                              preset
                            )
                          )
                        }
                      />
                    </>
                  )}
                </>
              ) : (
                <>
                  <T>{copy('scanToJoin')}</T>
                  <Field label={copy('cashierName')} value={person} set={v => N(v.slice(0, 80))} />
                  <B label={copy('invitation')} disabled={!person.trim() || busy} on={() => F(true)} />
                  {scan && (
                    <Scan
                      close={() => F(false)}
                      on={v => {
                        F(false)
                        void run(async () => {
                          I(undefined)
                          const payload = await readInvite(v, chain)
                          I(payload)
                          U(payload.store || process.env.EXPO_PUBLIC_STORE_URL || '')
                        })
                      }}
                    />
                  )}
                  {invite && (
                    <Box>
                      <T bold>{invite.name}</T>
                      <T>{invite.service}</T>
                      {invite.store ? (
                        <T>{invite.store}</T>
                      ) : (
                        <Field label={copy('shopAddress')} placeholder="https://…" value={api} set={U} />
                      )}
                      <T muted>{copy('confirmShop')}</T>
                      <B
                        label={copy('requestAccess')}
                        disabled={!person.trim() || !api.trim() || busy}
                        on={() =>
                          void run(async () => {
                            check(Date.now() < invite.expires, 'Invitation expired. Scan a new code.')
                            const address = serviceUrl(api.trim())
                            const i = await t.api.info(invite.service)
                            check(
                              i.owner === invite.merchant && i.user !== i.owner,
                              'Use an individual cashier wallet for this shop.'
                            )
                            await t.api.gateway(invite.service, 'enroll', { invite: invite.id, name: person.trim() })
                            const cfg = {
                              api: address,
                              gateway: invite.service,
                              user: i.user,
                              owner: i.owner,
                              name: person.trim()
                            }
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
    [code, C] = useState(''),
    [expiry, expires] = useState(0),
    [now, tick] = useState(Date.now)
  const { width } = useWindowDimensions()
  React.useEffect(() => {
    if (!code) return
    const id = setInterval(() => tick(Date.now()), 1000)
    return () => clearInterval(id)
  }, [code])
  const gateway = t.config!.gateway
  const load = async () => P(await t.api.gateway<Member[]>(gateway, 'cashiers'))
  React.useEffect(() => {
    if (!t.demo) void t.run(load)
  }, [])
  if (t.demo)
    return (
      <Page>
        <EmptyState scene="team" title={copy('teamDemo')} hint={copy('teamDemoHint')} action={orderAction(t)} />
      </Page>
    )
  function inviteCashier() {
    void t.run(async () => {
      const next = await t.api.invitation(t.config!)
      tick(Date.now())
      expires(next.expires)
      C(next.code)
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
      {t.bsvReady ? (
        <T bold>{copy('readyBSV')}</T>
      ) : (
        <B
          soft
          disabled={t.busy}
          label={copy('posEnableBSVOnThisOwnerTill')}
          on={() =>
            void t.run(async () => {
              await t.enableOwner()
              await load()
            })
          }
        />
      )}
      {!!code && (
        <Box style={{ alignItems: 'center' }}>
          {now < expiry ? (
            <>
              <PayQr value={code} level="Q" size={Math.min(width - 110, 360)} />
              <T>
                {copy('validFor')} · {Math.ceil((expiry - now) / 1000)} s
              </T>
            </>
          ) : (
            <T>{copy('newInvite')}</T>
          )}
          <B soft label={copy('hideInvite')} on={() => C('')} />
          <T>{t.config!.api}</T>
        </Box>
      )}
      <B soft label={copy('posRefreshTeam')} on={() => void t.run(load)} />
      {people?.map(p => (
        <Box key={p.identity}>
          <T bold>
            {p.name} · {p.state}
          </T>
          <T bold>
            {copy('tillIdentity')} · {p.identity.slice(-8)}
          </T>
          <T size={13}>{p.identity}</T>
          {p.state === 'pending' && <T>{copy('compareTill')}</T>}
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
                  if (active) {
                    await update()
                    C('')
                  }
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
