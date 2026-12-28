import { readShopDraft, draftItems } from './shopDraft'
import { ChoiceGroups } from './LineEditor'
import { productPhoto } from './productPhoto'
import { copy } from '../i18n/merchant'
import React, { useState } from 'react'
import { Image, View, type ImageSourcePropType } from 'react-native'
import { Camera, ImagePlus, FileUp, Star, Plus, Trash2 } from 'lucide-react-native'
import { randomId } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { B, T, Box, Field, Row, Disclosure, Sheet, Pick } from './ui'
import { money, check, type Item } from './store'
import { catalogueCSV, withExtra, type ExtraDraft } from './catalogue'
import type { Till } from './useTill'

export function Photo({
  value,
  set,
  sample,
  product
}: {
  value?: string
  sample?: ImageSourcePropType
  product?: boolean
  set: (v?: string) => void
}) {
  const [message, error] = useState('')
  async function select(camera: boolean) {
    try {
      error('')
      const picker = await import('expo-image-picker')
      if (camera) check((await picker.requestCameraPermissionsAsync()).granted, 'Allow camera access to take a photo.')
      const result = await (camera ? picker.launchCameraAsync : picker.launchImageLibraryAsync)({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1]
      })
      if (result.canceled) return
      const { manipulateAsync, SaveFormat } = await import('expo-image-manipulator')
      // Preserve detail in the grid without exceeding the shared store's 32k field.
      for (const [width, compress] of product
        ? [
            [420, 0.78],
            [300, 0.68],
            [160, 0.6]
          ]
        : [[160, 0.62]]) {
        const { base64 } = await manipulateAsync(result.assets[0].uri, [{ resize: { width } }], {
          compress,
          format: SaveFormat.JPEG,
          base64: true
        })
        if (base64 && base64.length < 31900) {
          set('data:image/jpeg;base64,' + base64)
          return
        }
      }
      throw Error('Choose a simpler photo.')
    } catch (e) {
      error((e as Error).message)
    }
  }
  return (
    <>
      {!!(value || sample) && (
        <Row>
          <Image
            accessible={false}
            source={value ? { uri: value } : sample}
            style={{ width: product ? 128 : 68, height: 70, borderRadius: 16 }}
          />
          {value && <B quiet label={copy('posRemovePhoto')} on={() => set()} />}
        </Row>
      )}
      <Row>
        <B icon={Camera} soft label={copy('posCamera')} on={() => void select(true)} style={{ flex: 1 }} />
        <B icon={ImagePlus} soft label={copy('posPhotos')} on={() => void select(false)} style={{ flex: 1 }} />
      </Row>
      {!!message && <T>{message}</T>}
    </>
  )
}

export function ImportProducts({ t }: { t: Till }) {
  const [items, set] = useState<Item[]>([])
  return (
    <>
      <B
        icon={FileUp}
        soft
        label={copy('posImportCSV')}
        on={() =>
          void t.run(async () => {
            const { getDocumentAsync } = await import('expo-document-picker')
            const f = await getDocumentAsync({ copyToCacheDirectory: true })
            if (f.canceled) return
            const { File } = await import('expo-file-system')
            const file = new File(f.assets[0].uri)
            check(file.size <= 64000, copy('draftSize'))
            const text = await file.text()
            set(
              text.trimStart().startsWith('{')
                ? draftItems(readShopDraft(text), t.s.config, t.s.items, randomId)
                : catalogueCSV(text, t.s.items, randomId)
            )
          })
        }
      />
      {items.length > 0 && (
        <Sheet title={copy('posCheckImport')} close={() => set([])}>
          <T muted>{copy('importReviewHint')}</T>
          {items.map(i => (
            <T key={i.id}>
              {i.name} · {i.category} · {money(i.price, t.s.config.currency)} × {i.stock} · {i.barcode}
            </T>
          ))}
          <B
            disabled={t.busy}
            label={'Add ' + items.length + ' products'}
            on={() =>
              void t.run(async () => {
                await t.submit({ type: 'import', items })
                set([])
              })
            }
          />
          {!!t.error && <T>{t.error}</T>}
        </Sheet>
      )}
    </>
  )
}

export function Details({
  t,
  item,
  set,
  draft,
  editDraft
}: {
  t: Till
  item: Item
  set: (item: Item) => void
  draft: ExtraDraft
  editDraft: (draft: ExtraDraft) => void
}) {
  const { name, price } = draft
  const [tax, TAX] = useState(item.tax === undefined ? '' : String(item.tax / 100)),
    [message, error] = useState('')
  const update = (patch: Partial<Item>) => set({ ...item, ...patch })
  return (
    <Disclosure label={copy('posPhotoExtrasAndProductDetails')}>
      <Photo product sample={productPhoto(item, t.demo)} value={item.photo} set={photo => update({ photo })} />
      <B
        soft
        icon={Star}
        selected={!!item.rank}
        label={item.rank ? 'Unpin product' : 'Pin to favourites'}
        on={() => update({ rank: item.rank ? undefined : 1 + Math.max(0, ...t.s.items.map(x => x.rank || 0)) })}
      />
      {!!item.rank && (
        <Field
          numeric
          label={copy('posPositionInFavourites')}
          value={String(item.rank)}
          set={v => update({ rank: Number(v.replace(/\D/g, '').slice(0, 5)) })}
        />
      )}
      <Box>
        <T bold>{copy('booksOptionalExtras')}</T>
        {(item.options || []).map((o, i) => (
          <B
            icon={Trash2}
            key={i}
            soft
            label={'Remove ' + o.name + ' · ' + money(o.price, t.s.config.currency)}
            on={() => update({ options: item.options?.filter((_, j) => i !== j) })}
          />
        ))}
        <Field
          label={copy('posExtraName')}
          value={name}
          set={v => editDraft({ ...draft, name: v })}
          placeholder={copy('posOatMilk')}
        />
        <Field label={copy('posExtraPrice')} numeric value={price} set={v => editDraft({ ...draft, price: v })} />
        <B
          icon={Plus}
          soft
          label={copy('posAddExtra')}
          disabled={!name.trim() || !price || (item.options || []).length >= 12}
          on={() => {
            try {
              set(withExtra(item, draft))
              editDraft({ name: '', price: '' })
              error('')
            } catch (e) {
              error((e as Error).message)
            }
          }}
        />
        {!!message && <T>{message}</T>}
      </Box>
      <ChoiceGroups item={item} save={set} currency={t.s.config.currency} />
      <Field
        label={copy('posTaxRate')}
        placeholder={'Shop rate · ' + t.s.config.tax / 100 + '%'}
        numeric
        value={tax}
        set={v => {
          if (/^\d{0,2}([.,]\d{0,2})?$/.test(v)) {
            TAX(v)
            update({ tax: v ? Math.round(Number(v.replace(',', '.')) * 100) || 0 : undefined })
          }
        }}
      />
      <Field
        label={copy('booksTaxCodeOptional')}
        value={item.taxCode ?? ''}
        set={v => update({ taxCode: v || undefined })}
        placeholder={copy('booksShopDefault')}
      />
      <T muted>{copy('productTaxCodeHint')}</T>
      <Pick
        label={copy('posSerialNumber')}
        values={['Optional', 'Required']}
        value={item.serialRequired ? 'Required' : 'Optional'}
        set={v => update({ serialRequired: v === 'Required' })}
      />
      <Field label={copy('posBatch')} value={item.batch || ''} set={v => update({ batch: v || undefined })} />
      <Field label={copy('posMadeYYYYMMDD')} value={item.made || ''} set={v => update({ made: v || undefined })} />
      <Field
        label={copy('posExpiresYYYYMMDD')}
        value={item.expiry || ''}
        set={v => update({ expiry: v || undefined })}
      />
      <Field
        label={copy('posRecallReasonBlocksSales')}
        value={item.recall || ''}
        set={v => update({ recall: v || undefined })}
      />
      {t.s.audit
        .filter(e => e.product === item.id)
        .slice(0, 10)
        .map(e => (
          <T key={e.id} muted size={14}>
            {new Date(e.at).toLocaleDateString()} · {e.movement} · {e.before} → {e.after}
          </T>
        ))}
    </Disclosure>
  )
}
