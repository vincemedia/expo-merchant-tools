import React, { useEffect, useState } from 'react'
import { AppState, Switch, View, useWindowDimensions } from 'react-native'
import { LockKeyhole, Trash2 } from 'lucide-react-native'
import { copy } from '../../i18n/merchant'
import { B, T, Field, Box, Row, useColors } from '../ui'
import { chain } from '../gateway'
import { randomId } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import type { Till } from '../useTill'
import type { rewards } from './wallet'
import { createClaim, claimLifetime, type Claim } from './claim'
import { ClaimPanel } from './ClaimPanel'
import { readProof } from './token'

type Wallet = ReturnType<typeof rewards>
type Session = Awaited<ReturnType<Wallet['openProfile']>>
export function PrivateProfile({
  w,
  t,
  serial,
  news,
  children,
  identityScan
}: {
  w: Wallet
  t: Till
  serial: string
  news: boolean
  children?: React.ReactNode
  identityScan: boolean
}) {
  const [request, ask] = useState<Claim>(),
    [session, open] = useState<Session>(),
    [message, tell] = useState('')
  const entry = w.db().cards[serial]
  const blocked = t.busy || !t.shift || t.offline || !!t.queue.length
  const active = React.useRef(true)
  useEffect(() => {
    active.current = true
    const sub = AppState.addEventListener('change', state => {
      if (state === 'background') {
        open(undefined)
        ask(undefined)
        active.current = false
      }
      if (state === 'active') active.current = true
    })
    return () => {
      active.current = false
      sub.remove()
    }
  }, [])
  useEffect(() => {
    if (!session) return
    const timer = setTimeout(() => open(undefined), Math.max(0, session.expires - Date.now()))
    return () => clearTimeout(timer)
  }, [session])
  function unlock(raw?: string) {
    void t.run(async () => {
      const result = await w.openProfile(
        serial,
        request,
        request && raw ? readProof(raw, request.challenge, serial) : undefined
      )
      if (active.current) {
        open(result)
        ask(undefined)
      }
    })
  }
  function start() {
    tell('')
    if (t.demo) unlock()
    else
      ask(
        createClaim({
          serial,
          tip: entry.tip,
          credential: identityScan ? entry.member : undefined,
          network: chain,
          goal: 0,
          reward: 'Private profile',
          expires: Date.now() + claimLifetime,
          nonce: randomId()
        })
      )
  }
  if (!entry || !t.shift)
    return (
      <Box>
        <T>{entry ? 'Open a shift first.' : 'Use the issuing till for private details.'}</T>
      </Box>
    )
  if (request)
    return (
      <ClaimPanel
        api={t.config!.api}
        request={request}
        valid={entry.tip === request.tip && !t.offline}
        busy={t.busy}
        start={start}
        cancel={() => ask(undefined)}
        receive={unlock}
        fail={t.fail}
      />
    )
  if (session && session.expires > Date.now())
    return (
      <>
        <Edit
          t={t}
          session={session}
          news={news}
          close={msg => {
            open(undefined)
            tell(msg)
          }}
        />
        {children}
      </>
    )
  return (
    <Box>
      {message && <T bold>{message}</T>}
      <T>{copy(t.demo ? 'memberDemo' : 'privateStart')}</T>
      <B icon={LockKeyhole} disabled={blocked} label={copy('privateAccess')} on={start} />
    </Box>
  )
}
function Edit({ session, t, news, close }: { session: Session; t: Till; news: boolean; close: (msg: string) => void }) {
  const c = useColors()
  const { width, fontScale } = useWindowDimensions()
  const split = width >= 760 && fontScale <= 1.2
  const [p, set] = useState(session.value),
    [remove, confirm] = useState(false)
  const fields = {
    first: 'firstName',
    last: 'lastName',
    phone: 'profilePhone',
    birth: 'birthDate',
    address: 'profileAddress'
  } as const
  const blocked = t.busy || t.offline || !t.shift
  return (
    <Box>
      <T muted>{copy(t.demo ? 'memberDemo' : 'privateNotice')}</T>
      {!news && (
        <Row>
          <View style={{ backgroundColor: c.wash, width: 52, height: 52, justifyContent: 'center', borderRadius: 26 }}>
            <T center bold size={22}>
              {(p.first || p.email || '•')[0].toUpperCase()}
            </T>
          </View>
          <T bold style={{ flex: 1 }}>
            {[p.first, p.last].join(' ').trim() || copy('memberProfile')}
          </T>
        </Row>
      )}
      {session.value.email ? (
        <Row>
          <LockKeyhole color={c.muted} size={16} />
          <T style={{ flex: 1 }}>{p.email}</T>
        </Row>
      ) : (
        <Field label={copy('profileEmail')} value={p.email} set={email => set({ ...p, email })} />
      )}
      {news ? (
        <>
          <T bold size={20}>
            {copy('newsQuestion')}
          </T>
          <T muted>{copy('newsNotice')}</T>
          <Row>
            <T style={{ flex: 1 }} color={p.newsletter ? c.green : c.muted}>
              {copy(p.newsletter ? 'newsIn' : 'newsOut')}
            </T>
            <Switch
              accessibilityLabel={copy('newsLabel')}
              value={p.newsletter}
              onValueChange={newsletter => set({ ...p, newsletter })}
            />
          </Row>
          {p.changed && <T muted>{'Last changed · ' + new Date(p.changed).toLocaleString()}</T>}
        </>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {(Object.keys(fields) as (keyof typeof fields)[]).map(k => (
            <View key={k} style={{ width: split && k !== 'address' ? '47%' : '100%', flexGrow: 1 }}>
              <Field label={copy(fields[k])} value={p[k]} set={v => set({ ...p, [k]: v })} />
            </View>
          ))}
        </View>
      )}
      <B
        label={copy(news ? 'newsSave' : 'profileSave')}
        disabled={blocked}
        on={() =>
          void t.run(async () => {
            await session.write(p)
            close(news ? copy(p.newsletter ? 'newsIn' : 'newsOut') : copy('profileSaved'))
          })
        }
      />
      {!news && (
        <B
          quiet
          alert
          icon={Trash2}
          label={copy(remove ? 'profileConfirm' : 'profileErase')}
          disabled={blocked}
          on={() =>
            remove
              ? void t.run(async () => {
                  await session.write()
                  close(copy('profileRemoved'))
                })
              : confirm(true)
          }
        />
      )}
      <B soft label={copy('profileClose')} on={() => close('')} />
    </Box>
  )
}
