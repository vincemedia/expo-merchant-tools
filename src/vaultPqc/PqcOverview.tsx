// The Post-quantum vault once it is set up: the Vault page itself on a phone that holds this one, and /vault/pq on a
// phone that holds both kinds. Its keys, and forgetting it, are under Keys and recovery (app/vault/pq-keys.tsx).
import React, { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { VAULT_PQC_ACTION_LABEL } from '@bsv/expo-wallet-toolbox'
import { useActivity } from '../activity/useActivity'
import { useAppT } from '../i18n'
import { font, usePalette } from '../theme'
import { DevKeys } from '../vault/DevKeys'
import { VaultSummary } from '../vault/VaultSummary'
import { PqcMoveSheet } from './PqcMoveSheet'
import type { usePqcVault } from './usePqcVault'

export function PqcOverview({ vault }: { vault: ReturnType<typeof usePqcVault> }) {
  const palette = usePalette()
  const t = useAppT()
  const router = useRouter()
  const { items } = useActivity({ limit: 50 })
  const [open, setOpen] = useState(false)
  const [direction, setDirection] = useState<'in' | 'out'>('in')
  const { stored, balance, wallet, admin, offered, reload } = vault
  const meta = stored?.kind === 'ready' ? stored.meta : null
  const move = (d: 'in' | 'out') => {
    setDirection(d)
    setOpen(true)
  }
  const moves = (items ?? [])
    .filter(tx => tx.labels.includes(VAULT_PQC_ACTION_LABEL))
    .slice(0, 3)
    .map(tx => ({
      ...tx,
      title: t(tx.labels.includes('vault-deposit') ? 'vault.page.movedToVault' : 'vault.page.movedToSpending')
    }))
  return (
    <>
      <VaultSummary
        info={t('vaultPqc.page.info')}
        sats={balance}
        protectedBy={t('vaultPqc.page.protectedBy')}
        moves={moves}
        onKeys={() => router.push('/vault/pq-keys')}
        onMoveIn={meta && offered ? () => move('in') : undefined}
        onTakeOut={meta ? () => move('out') : undefined}
        takeOutOff={!balance}
        below={__DEV__ && <DevKeys />}
      >
        {!meta && (
          <View style={styles.problem}>
            <Text style={[font(700), styles.body, { color: palette.destructive }]}>
              {t('vaultPqc.page.damagedTitle')}
            </Text>
            <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>
              {t('vaultPqc.page.damagedBody')}
            </Text>
          </View>
        )}
        {meta && !offered && (
          <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>
            {t('vaultPqc.page.switchedOff')}
          </Text>
        )}
      </VaultSummary>
      <PqcMoveSheet
        open={open}
        onOpenChange={setOpen}
        direction={direction}
        wallet={wallet}
        admin={admin}
        meta={meta}
        balance={balance}
        onlyAll={!offered}
        onMoved={reload}
      />
    </>
  )
}

const styles = StyleSheet.create({
  problem: { gap: 4 },
  body: { fontSize: 14, lineHeight: 22 },
  small: { fontSize: 13, lineHeight: 18 }
})
