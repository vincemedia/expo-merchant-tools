import { inspectLabel } from './evidence'
import { calendar } from './reports'
import React, { useState } from 'react'
import { Linking, View } from 'react-native'
import { ExternalLink, PackageCheck } from 'lucide-react-native'
import { B, T, Box, Field, Row, useColors, Disclosure } from './ui'
import { copy } from '../i18n/merchant'
import { verificationLink, gtin, type Passport } from './passport'
import { money, type Item } from './store'

export function Evidence({ label }: { label: Passport }) {
  const [failed, fail] = useState(false)
  const [result, set] = useState<Awaited<ReturnType<typeof inspectLabel>>>(),
    [busy, start] = useState(false),
    [unavailable, warn] = useState(false)
  const statuses = { pass: 'Passed', fail: 'Failed', unknown: 'Unknown', 'not-applicable': 'Doesn’t apply' }
  const c = useColors()
  return (
    <>
      <B
        soft
        icon={ExternalLink}
        label={copy('checkEvidence')}
        on={() => {
          fail(false)
          void Linking.openURL(verificationLink(label)).catch(() => fail(true))
        }}
      />
      <Disclosure label={copy('posCheckEvidenceHere')}>
        <T muted>
          Send the product code and serial to dpp.bsvb.net. Its report checks digital records. It can’t prove that the
          physical item is genuine.
        </T>
        <B
          soft
          label={busy ? 'Checking…' : 'Get report'}
          disabled={busy}
          on={() => {
            start(true)
            warn(false)
            set(undefined)
            void inspectLabel(label)
              .then(set)
              .catch(() => warn(true))
              .finally(() => start(false))
          }}
        />
        {unavailable && <T color={c.red}>No matching, current report. Try again or open the full history.</T>}
        {result && (
          <Box>
            <T bold>Verifier report · {new Date(result.at).toLocaleString()}</T>
            {!!result.failed && (
              <T color={c.red} bold>
                {result.failed + ' failed checks. Review the full history.'}
              </T>
            )}
            {!result.tip && <T muted>No chain reference supplied.</T>}
            {result.results.map(x => (
              <Row key={x.title}>
                <T style={{ flex: 1 }}>{x.title}</T>
                <T bold color={x.status === 'fail' ? c.red : x.status === 'pass' ? c.green : c.muted}>
                  {statuses[x.status]}
                </T>
              </Row>
            ))}
          </Box>
        )}
      </Disclosure>
      {failed && <T color={c.red}>{copy('cannotOpen')}</T>}
    </>
  )
}

export function ProductLabel({
  label,
  items,
  currency,
  add,
  error
}: {
  label: Passport
  items: Item[]
  currency: string
  add: (item: Item) => void
  error: string
}) {
  const [entered, change] = useState('')
  const c = useColors()
  const matches = items.filter(i => gtin(i.barcode) === label.gtin)
  const item = matches.length === 1 ? matches[0] : undefined
  const blocked = !!item?.recall || !!(item?.serialRequired && !label.serial)
  const mismatch = !!entered && entered !== label.serial
  return (
    <>
      <Box>
        <Row>
          <PackageCheck size={26} color={c.green} />
          <View style={{ flex: 1, gap: 3 }}>
            <T bold size={18}>
              {item?.name ?? copy('unlisted')}
            </T>
            <T muted>GTIN · {label.gtin}</T>
          </View>
          {item && <T bold>{money(item.price, currency)}</T>}
        </Row>
        {!!label.serial && (
          <T bold>
            {copy('serial')} · {label.serial}
          </T>
        )}
        {item?.batch && <T>Batch · {item.batch}</T>}
        {item?.made && <T>Made · {item.made}</T>}
        {item?.expiry && (
          <T color={item.expiry < calendar()(Date.now()).day ? c.red : c.ink}>
            {(item.expiry < calendar()(Date.now()).day ? 'Expired · ' : 'Expires · ') + item.expiry}
          </T>
        )}
        {blocked && (
          <T bold color={c.red}>
            {item?.recall ? 'Recalled · ' + item.recall : 'Scan the serial number before selling.'}
          </T>
        )}
        <T muted size={14}>
          {copy('digitOnly')}
        </T>
      </Box>
      {label.serial && (
        <>
          <Field label={copy('compareSerial')} value={entered} set={change} placeholder={copy('optionalCheck')} />
          {!!entered && (
            <T bold color={mismatch ? c.red : c.green}>
              {mismatch ? copy('differentSerial') : copy('sameSerial')}
            </T>
          )}
        </>
      )}
      {item ? (
        <B
          label={item.stock ? copy('addLabel') : copy('soldOut')}
          disabled={!item.stock || mismatch || blocked}
          on={() => add(item)}
        />
      ) : (
        <T muted>{matches.length ? copy('ambiguous') : copy('assignBarcode')}</T>
      )}
      {!!error && <T color={c.red}>{error}</T>}
      <Evidence label={label} />
      <T muted size={13}>
        {copy('verifierNote')}
      </T>
    </>
  )
}
