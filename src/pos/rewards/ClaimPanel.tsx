import React, { useEffect, useState } from 'react'
import { Share, View, useWindowDimensions } from 'react-native'
import { QrCode, RefreshCw, Share2 } from 'lucide-react-native'
import { PayQr } from '../../ui/PayQr'
import { B, Box, T, Disclosure } from '../ui'
import { Scan } from '../Counter'
import { matchingCode, timeLeft, type Claim } from './claim'
import { copy } from '../../i18n/merchant'

export function ClaimPanel({
  request,
  api,
  valid,
  busy,
  cancel,
  start,
  receive,
  fail
}: {
  request: Claim
  api: string
  valid: boolean
  busy: boolean
  cancel: () => void
  start: () => void
  receive: (v: string) => void
  fail: (msg: string) => void
}) {
  const [now, tick] = useState(Date.now),
    [scanning, scan] = useState(false)
  const { width } = useWindowDimensions()
  const link = api.replace(/\/$/, '') + '/card.html#' + request.fragment
  const profile = request.goal === 0
  const expired = now >= request.expires
  useEffect(() => {
    if (expired || !valid || busy) return
    const handle = setInterval(() => tick(Date.now()), 500)
    return () => clearInterval(handle)
  }, [expired, valid, busy])
  if (busy)
    return (
      <Box>
        <T bold>{profile ? 'Checking profile access…' : copy('rewardVerifying')}</T>
        {!profile && <T muted>{copy('rewardWait')}</T>}
      </Box>
    )
  return (
    <Box>
      <T bold size={23}>
        {profile ? copy('privateAccess') : request.reward + ' · ' + request.goal + ' points'}
      </T>
      {expired || !valid ? (
        <>
          <T>{copy(expired ? 'rewardExpired' : 'rewardChanged')}</T>
          {valid && <B icon={RefreshCw} label={copy('rewardRefresh')} on={start} />}
        </>
      ) : (
        <>
          <T>{copy(profile ? 'privateHint' : 'rewardStepOne')}</T>
          <View style={{ alignItems: 'center' }}>
            <PayQr value={link} level="Q" size={Math.max(164, Math.min(260, width - 112))} />
          </View>
          <T bold center size={21}>
            {matchingCode(request) + '  ·  ' + timeLeft(request.expires, now)}
          </T>
          {!profile && <T>{copy('rewardStepTwo')}</T>}
          <B icon={QrCode} label={copy('customerCode')} on={() => scan(true)} />
          {!profile && (
            <Disclosure label={copy('rewardNoCamera')}>
              <T muted>{copy('rewardLinkHelp')}</T>
              <B
                soft
                icon={Share2}
                label={copy('rewardShare')}
                on={() => void Share.share({ message: link }).catch(() => fail(copy('rewardShareFailed')))}
              />
              <T muted size={14}>
                {copy('rewardWait')}
              </T>
            </Disclosure>
          )}
          {scanning && (
            <Scan
              progress={copy(profile ? 'privateHint' : 'rewardScanHelp')}
              close={() => scan(false)}
              on={v => {
                scan(false)
                receive(v)
              }}
            />
          )}
        </>
      )}
      <B quiet label={copy('rewardCancel')} on={cancel} />
    </Box>
  )
}
