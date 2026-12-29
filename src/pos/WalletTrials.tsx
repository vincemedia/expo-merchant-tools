import React, { useState } from 'react'
import { B, Box, T, Field, Seg, Disclosure } from './ui'
import { chain } from './gateway'
import { copy } from '../i18n/merchant'
import { trialLabel, type Trial } from './compatibility'
import type { Till } from './useTill'
import type { Sale } from './store'

export function WalletTrials({ t, paid }: { t: Till; paid?: Sale }) {
  const [wallet, name] = useState(''),
    [version, build] = useState(''),
    [route, setRoute] = useState<Trial['route']>('Payment link'),
    [loyalty, toggle] = useState(false)
  if (!t.owner || t.demo) return null
  const records = t.s.walletTrials ?? []
  if (!paid && !records.length) return null
  return (
    <Box>
      <Disclosure label={copy('walletTrials')}>
        <T muted>{copy('trialPrivacy')}</T>
        {paid && !records.some(x => x.sale === paid.id) && (
          <>
            <T bold>{copy('latestReceipt') + ' · ' + paid.id.slice(-6) + ' · ' + new Date(paid.at).toLocaleString()}</T>
            <Field label={copy('trialWallet')} value={wallet} set={name} />
            <Field label={copy('trialVersion')} value={version} set={build} />
            <Seg values={['Payment link', 'Two-way QR']} value={route} set={v => setRoute(v as Trial['route'])} />
            <B
              soft
              selected={loyalty}
              label={copy(loyalty ? 'loyaltyTested' : 'loyaltyUntested')}
              on={() => toggle(!loyalty)}
            />
            <B
              label={copy('publishTrial')}
              disabled={t.busy || t.offline || !wallet.trim() || !version.trim()}
              on={() =>
                void t.run(async () => {
                  await t.submit({
                    type: 'walletTrial',
                    sale: paid.id,
                    wallet,
                    version,
                    network: chain,
                    route,
                    loyalty
                  })
                  name('')
                  build('')
                  toggle(false)
                })
              }
            />
          </>
        )}
        {records.map(x => (
          <React.Fragment key={x.sale}>
            <T>{trialLabel(x)}</T>
            <B
              quiet
              label={copy('removeTrial')}
              disabled={t.busy || t.offline}
              on={() => void t.run(() => t.submit({ type: 'removeTrial', sale: x.sale }))}
            />
          </React.Fragment>
        ))}
      </Disclosure>
    </Box>
  )
}
