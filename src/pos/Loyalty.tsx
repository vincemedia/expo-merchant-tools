import Animated, { css } from 'react-native-reanimated'
import { useReducedMotion } from '../ui/motion'
import { EmptyState, orderAction } from './EmptyState'
import { finishName, loyaltyColors as colors } from './rewards/finish'
import { MetalCard } from './rewards/MetalCard'
import { Cards } from './rewards/Card'
import React, { useState } from 'react'
import { View } from 'react-native'
import { copy } from '../i18n/merchant'
import { Coffee, Gift, Pencil, Check, Package } from 'lucide-react-native'
import { B, Box, T, Page, Pick, Field, Row, Sheet } from './ui'
import { money, parseAmount } from './store'
import type { Till } from './useTill'
const press = css.keyframes({
  from: { transform: [{ scale: 1.55 }, { rotate: '-16deg' }], opacity: 0 },
  '70%': { transform: [{ scale: 0.87 }, { rotate: '4deg' }], opacity: 1 },
  to: { transform: [{ scale: 1 }, { rotate: '0deg' }], opacity: 1 }
})
export { colors }
export function Loyalty({ t }: { t: Till }) {
  const still = useReducedMotion(true)
  const { s } = t,
    [editing, edit] = useState(false),
    [p, P] = useState(s.program),
    [rate, setRate] = useState(String(p.perStep ?? 1)),
    [step, S] = useState(String(p.step / 100)),
    [goal, G] = useState(String(p.goal))
  const rows = () => (s.program.extras ?? []).map(x => ({ ...x, goal: String(x.goal) }))
  const [extras, setExtras] = useState(rows)
  const available = s.items.filter(i => !i.archived && !i.serialRequired)
  const ids = [p.reward, ...extras.map(x => x.reward)]
  const spare = available.find(i => !ids.includes(i.id))
  const names = available.map(i =>
      available.some(other => other.id !== i.id && other.name === i.name) ? i.name + ' · ' + i.id.slice(-5) : i.name
    ),
    ix = available.findIndex(i => i.id === p.reward)
  const ready =
    ix >= 0 &&
    p.title.trim() &&
    /^\d+$/.test(goal) &&
    /^\d{1,3}$/.test(rate) &&
    Number(rate) >= 1 &&
    Number(rate) <= 100 &&
    Number(goal) >= 2 &&
    Number(goal) <= 99999 &&
    new Set(ids).size === ids.length &&
    extras.every(x => available.some(i => i.id === x.reward) && /^\d{1,5}$/.test(x.goal) && Number(x.goal) >= 2) &&
    /^\d{1,7}([.,]\d{1,2})?$/.test(step) &&
    Number(step.replace(',', '.')) > 0
  function reset() {
    edit(false)
    P(s.program)
    setExtras(rows())
    S(String(s.program.step / 100))
    setRate(String(s.program.perStep ?? 1))
    G(String(s.program.goal))
    t.fail('')
  }
  const configured = available.some(item => item.id === s.program.reward)
  return (
    <Page style={{ maxWidth: 1040 }}>
      <Cards
        t={t}
        settings={
          configured &&
          t.owner && (
            <B
              soft
              icon={Pencil}
              label={copy('design')}
              on={() => {
                reset()
                edit(true)
              }}
            />
          )
        }
        color={colors[finishName(s.program.color)]}
        preview={points => {
          const current = s.program,
            reward = available.find(x => x.id === current.reward)
          if (!reward)
            return (
              <EmptyState
                scene="reward"
                title={copy('rewardEmpty')}
                hint={copy(!t.owner ? 'rewardCashier' : available.length ? 'rewardOwner' : 'rewardStock')}
                action={
                  !t.owner
                    ? orderAction(t)
                    : available.length
                      ? { label: copy('chooseReward'), icon: Gift, on: () => edit(true) }
                      : { label: copy('manageStock'), icon: Package, on: () => t.go('Stock') }
                }
              />
            )
          const earned = points ?? 0
          const ten = current.goal === 10
          return (
            <MetalCard key={current.color} name={current.color}>
              <Row>
                <View style={{ flex: 1, gap: 4 }}>
                  <T color="#ffffffd9" size={14} bold>
                    {s.config.name}
                  </T>
                  <T color="#fff" bold size={33}>
                    {current.title}
                  </T>
                </View>
                <Gift color="#fff" size={30} />
              </Row>
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  ...(ten ? { maxWidth: 310, rowGap: 12, justifyContent: 'space-between' as const } : { gap: 9 })
                }}
              >
                {Array.from({ length: Math.min(30, current.goal) }, (_, i) => {
                  const stamped = i < Math.floor((earned * Math.min(30, current.goal)) / current.goal)
                  const Icon = stamped ? Check : Coffee
                  return (
                    <View key={i} style={{ width: ten ? '17%' : 42, aspectRatio: 1 }}>
                      <Animated.View
                        key={String(stamped)}
                        style={[
                          !still &&
                            stamped && {
                              animationName: press,
                              animationDuration: 370,
                              animationDelay: Math.min(5, i) * 40,
                              animationFillMode: 'backwards' as const
                            },
                          {
                            width: '100%',
                            height: '100%',
                            borderRadius: 32,
                            borderColor: '#ffffff70',
                            borderWidth: 1,
                            borderStyle: stamped ? 'solid' : 'dashed',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: stamped ? 'white' : '#ffffff14'
                          }
                        ]}
                      >
                        <Icon
                          color={stamped ? colors[finishName(current.color)] : '#ffffffce'}
                          strokeWidth={stamped ? 3 : 1.75}
                          size={21}
                        />
                      </Animated.View>
                    </View>
                  )
                })}
              </View>
              {points !== undefined && (
                <T bold color="#fff" size={20}>
                  {points} / {current.goal} points
                </T>
              )}
              <T color="#fff">
                {(current.perStep ?? 1) > 1
                  ? current.perStep + ' points per ' + money(current.step, s.config.currency)
                  : money(current.step, s.config.currency) + ' per point'}{' '}
                · {current.goal} for a free {reward.name}
              </T>
            </MetalCard>
          )
        }}
      />
      {t.owner && editing && (
        <Sheet title={copy('design')} close={reset}>
          <MetalCard name={p.color} compact>
            <T bold color="#fff" size={28}>
              {p.title || 'Loyalty card'}
            </T>
            <T color="#fff">
              {goal} points · {available[ix]?.name ?? 'Choose a product'}
            </T>
          </MetalCard>
          <Field label={copy('posProgrammeName')} value={p.title} set={title => P({ ...p, title })} />
          <Pick
            label={copy('posCardColour')}
            values={Object.keys(colors)}
            colors={colors}
            value={finishName(p.color)}
            set={v => P({ ...p, color: finishName(v) })}
          />
          <Pick
            label={copy('posFreeProduct')}
            values={names}
            value={names[ix] || 'Choose an item'}
            set={v => P({ ...p, reward: available[names.indexOf(v)].id })}
          />
          <Field label={copy('stampBlock')} numeric value={step} set={S} />
          <Field label={copy('stampRate')} numeric value={rate} set={setRate} />
          <T muted>{copy('stampRateHint')}</T>
          <Field label={copy('rewardCost')} numeric value={goal} set={G} />
          <T muted>{copy('tierHint')}</T>
          {extras.map((row, index) => {
            const patch = (v: Partial<typeof row>) =>
              setExtras(extras.map((x, j) => (j === index ? { ...row, ...v } : x)))
            return (
              <Box key={index}>
                <Pick
                  label={'Reward ' + (index + 2)}
                  values={names}
                  value={names[available.findIndex(i => i.id === row.reward)] || 'Choose an item'}
                  disabled={names.filter((_, j) => ids.includes(available[j].id) && available[j].id !== row.reward)}
                  set={v => patch({ reward: available[names.indexOf(v)].id })}
                />
                <Field label={copy('rewardCost')} numeric value={row.goal} set={v => patch({ goal: v })} />
                <B quiet alert label={copy('lessRewards')} on={() => setExtras(extras.filter((_, j) => j !== index))} />
              </Box>
            )
          })}
          {spare && extras.length < 19 && (
            <B
              soft
              label={copy('moreRewards')}
              on={() =>
                setExtras([
                  ...extras,
                  { reward: spare.id, goal: String(Math.min(99999, Number(goal || 10) * (2 + extras.length))) }
                ])
              }
            />
          )}
          <B
            label={copy('posSaveProgramme')}
            disabled={!ready || t.busy}
            on={() =>
              void t.run(async () => {
                const next = await t.submit({
                  ...p,
                  color: finishName(p.color),
                  step: parseAmount(step),
                  perStep: Number(rate),
                  goal: Number(goal),
                  extras: extras.map(x => ({ ...x, goal: Number(x.goal) }))
                })
                P(next.program)
                G(String(next.program.goal))
                setExtras((next.program.extras || []).map(x => ({ ...x, goal: String(x.goal) })))
                edit(false)
              })
            }
          />
          {!!t.error && <T>{t.error}</T>}
        </Sheet>
      )}
    </Page>
  )
}
