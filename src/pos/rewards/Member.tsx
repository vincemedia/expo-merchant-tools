import { MetalCard } from './MetalCard'
import { pointCount } from '../../i18n/points'
import React from 'react'
import { Image, View, useWindowDimensions } from 'react-native'
import { Gift, Ticket, UserRound, Mail, History, Check, LockKeyhole } from 'lucide-react-native'
import { copy } from '../../i18n/merchant'
import { B, Box, T, Row, useColors } from '../ui'
import { money } from '../store'
import { productPhoto } from '../productPhoto'
import type { Till } from '../useTill'
import type { rewards, Activity } from './wallet'
import { tiers, type Tier } from './program'
import { Vouchers } from './Vouchers'
import { PrivateProfile } from './PrivateProfile'

const tabs = {
  memberRewards: Gift,
  memberVouchers: Ticket,
  memberProfile: UserRound,
  memberNews: Mail,
  memberHistory: History
}
export type Tab = keyof typeof tabs
export function Member({
  t,
  w,
  serial,
  points,
  activity,
  tab,
  change,
  redeem,
  done,
  attachOnly,
  identityScan
}: {
  t: Till
  w: ReturnType<typeof rewards>
  serial: string
  points?: number
  activity: Activity[]
  tab: Tab
  change: (tab: Tab) => void
  redeem: (tier: Tier) => void
  done: () => void
  attachOnly: boolean
  identityScan: boolean
}) {
  const c = useColors()
  const { width, fontScale } = useWindowDimensions()
  const wide = width >= 760 && fontScale <= 1.2
  // Match the text scale cap in T. Let longer amounts grow into a pill.
  const diameter = Math.ceil(56 * Math.max(1, Math.min(fontScale, 1.5)))
  const before = activity[0] && activity[0].balance - activity[0].delta
  const earned = activity.filter(a => a.delta > 0)
  const stats = [
    ['Previous balance', before ?? '–'],
    ['Balance', points],
    ['Transactions', activity.length],
    [
      'Qualifying purchases',
      earned.some(x => x.purchase === undefined)
        ? '–'
        : money(
            earned.reduce((sum, x) => sum + (x.purchase || 0), 0),
            t.s.config.currency
          )
    ],
    [
      'First points earned',
      earned.length ? (earned.at(-1)?.at ? new Date(earned.at(-1)!.at).toLocaleString() : '–') : '–'
    ],
    ['Latest activity', activity[0]?.at ? new Date(activity[0].at).toLocaleString() : '–']
  ]
  const linked = (t.s.vouchers || [])
    .filter(v => v.serial === serial)
    .flatMap(v => {
      const name = t.s.items.find(i => i.id === v.reward)?.name
      const list = [{ at: v.at, text: 'Voucher issued · ' + name, good: true }]
      if (v.used || v.cancelled)
        list.push({
          at: (v.used || v.cancelled)!,
          text: (v.used ? 'Voucher used' : 'Voucher cancelled') + ' · ' + name,
          good: false
        })
      return list
    })
  const timeline = [
    ...activity.map(a => ({
      at: a.at,
      text:
        (a.delta > 0 ? '+' : '') + pointCount(a.delta) + (a.reward ? ' · ' + a.reward : '') + ' · Balance ' + a.balance,
      good: a.delta > 0
    })),
    ...linked
  ].sort((a, b) => b.at - a.at)
  return (
    <View style={{ flexDirection: wide ? 'row' : 'column', gap: 12, alignItems: wide ? 'flex-start' : 'stretch' }}>
      <View style={{ width: wide ? 199 : undefined, gap: 12 }}>
        {points !== undefined && (
          <MetalCard name={t.s.program.color} compact>
            <T color="#fff">{copy('memberBalance') + ' · ' + (t.demo ? 'Practice' : serial.slice(-6))}</T>
            <T bold size={34} color="#fff">
              {points}
            </T>
          </MetalCard>
        )}
        <View style={{ flexDirection: wide ? 'column' : 'row', flexWrap: wide ? 'nowrap' : 'wrap', gap: 8 }}>
          {(Object.keys(tabs) as Tab[])
            .filter(k => !!serial || k === 'memberRewards' || k === 'memberVouchers')
            .map(k => (
              <B
                key={k + fontScale}
                icon={tabs[k]}
                selected={k === tab}
                soft={k !== tab}
                label={copy(k)}
                disabled={t.busy}
                on={() => {
                  t.fail('')
                  change(k)
                }}
                style={wide ? { justifyContent: 'flex-start' } : { flexGrow: 1 }}
              />
            ))}
        </View>
        {wide && <B quiet label={copy('memberDone')} disabled={t.busy} on={done} />}
      </View>
      <View style={{ flex: wide ? 1 : undefined, gap: 10 }}>
        <T bold heading size={24}>
          {copy(tab)}
        </T>
        {tab === 'memberRewards' && (
          <>
            {points === undefined && <T muted>{copy(t.demo ? 'memberDemo' : 'memberScan')}</T>}
            {tiers(t.s.program).map(tier => {
              const item = t.s.items.find(i => i.id === tier.reward)
              if (!item) return null
              const photo = productPhoto(item, t.demo)
              const unavailable = item.archived || item.recall || item.serialRequired || !item.stock
              const enough = points !== undefined && points >= tier.goal
              const ready = enough && !unavailable && !attachOnly && !!t.shift && !t.offline && !t.queue.length
              const help = unavailable
                ? 'Unavailable'
                : attachOnly
                  ? 'Finish this sale first'
                  : !enough
                    ? points === undefined
                      ? 'Scan a card'
                      : pointCount(tier.goal - points, true)
                    : !t.shift
                      ? 'Open a shift'
                      : !ready
                        ? 'Sync this till'
                        : 'Ready to claim'
              return (
                <Box key={item.id + fontScale}>
                  <Row>
                    {photo ? (
                      <Image source={photo} style={{ width: 52, height: 52, borderRadius: 14 }} />
                    ) : (
                      <Gift size={30} color={c.accentText} />
                    )}
                    <View style={{ flex: 1, gap: 3 }}>
                      <T bold>{item.name}</T>
                      <T size={14} color={ready ? c.green : c.muted}>
                        {help}
                      </T>
                    </View>
                    <View
                      accessible
                      accessibilityLabel={pointCount(tier.goal)}
                      style={{
                        minWidth: diameter,
                        minHeight: diameter,
                        justifyContent: 'center',
                        borderRadius: 99,
                        borderWidth: 2,
                        borderColor: ready ? c.green : c.edge,
                        paddingHorizontal: 12,
                        paddingVertical: 6
                      }}
                    >
                      <T center bold style={{ lineHeight: 20 }}>
                        {tier.goal}
                      </T>
                      <T center muted size={12}>
                        {'pts'}
                      </T>
                    </View>
                  </Row>
                  {ready && (
                    <B
                      label={(t.demo ? 'Give free ' : 'Start reward · ') + item.name}
                      icon={Check}
                      disabled={t.busy}
                      on={() => redeem(tier)}
                    />
                  )}
                </Box>
              )
            })}
          </>
        )}
        {tab === 'memberVouchers' && <Vouchers t={t} serial={serial} />}
        {(tab === 'memberProfile' || tab === 'memberNews') && (
          <>
            <PrivateProfile
              identityScan={identityScan}
              key={serial + tab}
              t={t}
              serial={serial}
              w={w}
              news={tab === 'memberNews'}
            >
              {tab === 'memberProfile' && (
                <Box>
                  <Row>
                    <LockKeyhole size={16} color={c.muted} />
                    <T bold>{'Card activity on this till'}</T>
                  </Row>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                    {stats.map(([label, value]) => (
                      <View key={label} style={{ width: wide ? '47%' : '100%' }}>
                        <T muted size={13}>
                          {label}
                        </T>
                        <T bold>{value}</T>
                      </View>
                    ))}
                  </View>
                </Box>
              )}
            </PrivateProfile>
          </>
        )}
        {tab === 'memberHistory' && (
          <Box>
            {!timeline.length && <T muted>{copy('memberNoHistory')}</T>}
            {timeline.map((a, i) => (
              <Row key={i} style={{ alignItems: 'flex-start' }}>
                <View
                  style={{
                    marginTop: 5,
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: a.good ? c.green : c.gold
                  }}
                />
                <View style={{ flex: 1, gap: 4 }}>
                  <T bold>{a.text}</T>
                  <T muted size={14}>
                    {t.s.config.name + (a.at ? ' · ' + new Date(a.at).toLocaleString() : '')}
                  </T>
                </View>
              </Row>
            ))}
          </Box>
        )}
      </View>
      {!wide && <B label={copy('memberDone')} disabled={t.busy} on={done} />}
    </View>
  )
}
