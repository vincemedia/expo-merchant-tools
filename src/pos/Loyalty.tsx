import { Cards } from './rewards/Card'
import React, { useState } from 'react'
import { View } from 'react-native'
import { Coffee } from 'lucide-react-native'
import { B, Box, T, Page, Pick, Field } from './ui'
import { money, parseAmount } from './store'
import type { Till } from './useTill'
export const colors = { Blue: '#145ae0', Plum: '#672d78', Forest: '#126449' }
export function Loyalty({ t }: { t: Till }) {
  const { s } = t,
    [p, P] = useState(s.program),
    [step, S] = useState(String(p.step / 100)),
    [goal, G] = useState(String(p.goal))
  const names = s.items.map(i => i.name + ' · ' + i.id.slice(-5)),
    ix = s.items.findIndex(i => i.id === p.reward)
  return (
    <Page>
      <Box style={{ backgroundColor: colors[p.color], padding: 22 }}>
        <T color="#fff" script size={33}>
          {p.title}
        </T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {Array.from({ length: p.goal }, (_, i) => (
            <View key={i} style={{ padding: 11, borderRadius: 28, backgroundColor: '#ffffff30' }}>
              <Coffee color="#fff" size={20} />
            </View>
          ))}
        </View>
        <T color="#fff">
          1 stamp per {money(p.step, s.config.currency)} · {p.goal} for a free {s.items[ix]?.name ?? 'product'}
        </T>
      </Box>
      <Cards t={t} color={colors[s.program.color]} />
      {t.owner && (
        <Box>
          <Field label="Programme name" value={p.title} set={title => P({ ...p, title })} />
          <Pick
            label="Card colour"
            values={Object.keys(colors)}
            colors={colors}
            value={p.color}
            set={v => P({ ...p, color: v as typeof p.color })}
          />
          <Pick
            label="Free product"
            values={names}
            value={names[ix] || 'Choose an item'}
            set={v => P({ ...p, reward: s.items[names.indexOf(v)].id })}
          />
          <Field label="Spend per stamp" numeric value={step} set={S} />
          <Field label="Stamps per reward" numeric value={goal} set={G} />
          <B
            label="Save programme"
            disabled={ix < 0}
            on={() =>
              void t.run(async () => {
                await t.submit({ ...p, step: parseAmount(step), goal: Number(goal) })
                t.go('More')
              })
            }
          />
        </Box>
      )}
    </Page>
  )
}
