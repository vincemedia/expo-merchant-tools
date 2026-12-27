import { copy } from '../i18n/merchant'
import { ProductMark } from './marks'
import React, { useState } from 'react'
import { View, ScrollView, useWindowDimensions, TextInput, Keyboard } from 'react-native'
import {
  Bookmark,
  ScanBarcode,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  Delete,
  Search,
  Store,
  ChevronRight,
  Tag,
  X
} from 'lucide-react-native'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { B, Box, T, Row, Seg, Sheet, useColors, Field, Page } from './ui'
import { empty, totals, money, parseAmount, type Item } from './store'
import type { Till } from './useTill'
export function Scan({
  on,
  close,
  progress,
  continuous = false
}: {
  on: (v: string) => void
  close: () => void
  progress?: string
  continuous?: boolean
}) {
  const [p, ask] = useCameraPermissions(),
    lock = React.useRef(false)
  return (
    <Sheet title="Scan a code" close={close}>
      {!!progress && <T>{progress}</T>}
      {!p?.granted ? (
        <>
          <T>Camera access is needed to read the code.</T>
          <B label="Allow camera" on={() => void ask()} />
        </>
      ) : (
        <CameraView
          style={{ height: 320, borderRadius: 18 }}
          barcodeScannerSettings={{ barcodeTypes: ['qr', 'ean13', 'ean8', 'upc_a', 'code128', 'code39'] }}
          onBarcodeScanned={({ data }) => {
            if (lock.current) return
            lock.current = !continuous
            on(data)
          }}
        />
      )}
    </Sheet>
  )
}
export function Counter({ t }: { t: Till }) {
  const { s, b, basket, go } = t,
    c = useColors(),
    { width } = useWindowDimensions(),
    wide = width >= 760,
    only = t.page === 'Basket'
  const [tab, mode] = useState('Items'),
    [cat, category] = useState('All'),
    [query, search] = useState(''),
    [dialog, show] = useState(''),
    [value, V] = useState(''),
    [keypad, K] = useState('')
  const m = (n: number) => money(n, s.config.currency),
    sum = totals(b, s.config),
    count = b.lines.reduce((a, l) => a + l.qty, 0)
  const open = (k: string, v = '') => {
    show(k)
    V(v)
  }
  function add(item: Pick<Item, 'name' | 'price' | 'id'>, delta = 1) {
    const matches = (x: typeof item) => x.id === item.id && x.price === item.price
    const current = b.lines.find(matches),
      qty = (current?.qty || 0) + delta
    if (delta > 0 && (qty > (s.items.find(x => x.id === item.id)?.stock ?? 999) || qty > 999))
      return t.fail('No more stock')
    const lines = current
      ? b.lines.map(x => (matches(x) ? { ...x, qty } : x)).filter(x => x.qty > 0)
      : [...b.lines, { id: item.id, name: item.name, price: item.price, qty }]
    const gross = lines.reduce((a, l) => a + l.price * l.qty, 0)
    if (gross + b.tip > 80000000) return t.fail('Basket limit reached')
    if (delta > 0) Keyboard.dismiss()
    basket(lines.length ? { ...b, lines, discount: Math.min(b.discount, gross) } : empty())
  }
  const pay = (
    <B
      label={count ? 'Review · ' + m(sum.total) : 'Basket is empty'}
      disabled={!count}
      icon={ShoppingBag}
      on={() => go('Checkout')}
    />
  )
  const list = (
    <View
      style={{ flex: 1, gap: 14, padding: 16, ...(wide && !only && { backgroundColor: c.well, borderRadius: 26 }) }}
    >
      <Row>
        <T size={24} bold style={{ flex: 1 }}>
          {only ? (count === 1 ? '1 item' : count + ' items') : 'Basket · ' + count}
        </T>
        <B label={copy('hold')} soft icon={Bookmark} disabled={!count} on={() => open('Hold order')} />
        <B label={copy('voidOrder')} quiet disabled={!count} on={() => open('Void order')}>
          <Trash2 color={c.red} size={20} />
        </B>
      </Row>
      <ScrollView contentContainerStyle={{ flexGrow: 1, gap: 12 }}>
        {!count && (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 16 }}>
            <ShoppingBag size={36} color={c.muted} strokeWidth={1.5} />
            <T bold size={19}>
              {copy('firstOrder')}
            </T>
            <T muted center>
              {copy('firstOrderHint')}
            </T>
            {only && <B label={copy('browse')} on={() => go('Counter')} />}
          </View>
        )}
        {b.lines.map(l => (
          <Box key={l.id + '-' + l.price}>
            <Row>
              <T style={{ flex: 1 }} bold>
                {l.name}
              </T>
              <T bold>{m(l.price * l.qty)}</T>
            </Row>
            <Row>
              <B label={'Remove ' + l.name} soft on={() => add(l, -1)}>
                <Minus color={c.ink} size={18} />
              </B>
              <T bold center style={{ minWidth: 24 }}>
                {l.qty}
              </T>
              <B soft label={'Add ' + l.name} on={() => add(l)}>
                <Plus color={c.ink} size={18} />
              </B>
              <View style={{ flex: 1 }} />
              <T muted>{m(l.price)} each</T>
            </Row>
          </Box>
        ))}
      </ScrollView>
      <Row>
        <B
          label={b.discount ? '−' + m(b.discount) : 'Discount'}
          icon={Tag}
          style={{ flex: 1 }}
          soft
          disabled={!count}
          on={() => open('Discount', (b.discount / 100).toFixed(2))}
        />
        <B
          soft
          style={{ flex: 1 }}
          label={'Tip ' + m(b.tip)}
          disabled={!count}
          on={() => open('Tip', (b.tip / 100).toFixed(2))}
        />
      </Row>
      <Row>
        <T muted style={{ flex: 1 }}>
          Tax {s.config.included ? 'included' : 'added'}
        </T>
        <T>{m(sum.tax)}</T>
      </Row>
      {pay}
    </View>
  )
  const items = s.items.filter(
    i =>
      (query.trim() || cat === 'All' || i.category === cat) &&
      (i.name.toLowerCase().includes(query.trim().toLowerCase()) || i.barcode.includes(query.trim()))
  )
  const cols = wide && width >= 1180 ? 4 : wide && width >= 900 ? 3 : 2
  const keypadValue = Number(keypad)
  const catalogue = (
    <View style={{ flex: 1, gap: 10, paddingHorizontal: 16, paddingBottom: 12 }}>
      <Seg values={['Items', 'Keypad']} value={tab} set={mode} />
      {tab === 'Keypad' ? (
        <ScrollView contentContainerStyle={{ flexGrow: 1, gap: 12 }}>
          <Box>
            <T size={40} center bold>
              {m(keypadValue)}
            </T>
          </Box>
          <Row style={{ flexWrap: 'wrap', justifyContent: 'space-between', gap: 0 }}>
            {'1 2 3 4 5 6 7 8 9 00 0 back'.split(' ').map(v => (
              <B
                key={v}
                label={v}
                soft
                style={{ width: '31%', height: 60, marginBottom: 12, borderRadius: 16 }}
                on={() => K(v === 'back' ? keypad.slice(0, -1) : String(Number((keypad + v).slice(0, 7))))}
              >
                {v === 'back' ? (
                  <Delete color={c.ink} />
                ) : (
                  <T size={25} bold>
                    {v}
                  </T>
                )}
              </B>
            ))}
          </Row>
          <B
            label={copy('amount')}
            disabled={!keypadValue}
            on={() => {
              add({ id: 'custom', price: keypadValue, name: 'Custom amount' })
              K('')
            }}
          />
        </ScrollView>
      ) : (
        <>
          <Row>
            <Row style={{ backgroundColor: c.card, flex: 1, paddingHorizontal: 14, borderRadius: 28 }}>
              <Search size={18} color={c.muted} />
              <TextInput
                accessibilityLabel={copy('find')}
                placeholder={copy('search')}
                returnKeyType="search"
                autoCorrect={false}
                autoCapitalize="none"
                placeholderTextColor={c.muted}
                value={query}
                onChangeText={search}
                style={{ minHeight: 48, color: c.ink, flex: 1, fontSize: 15, fontFamily: 'Geist' }}
                onSubmitEditing={() => {
                  const exact = query.trim() && items.find(i => i.barcode === query.trim())
                  if (exact || items.length === 1) {
                    add(exact || items[0])
                    search('')
                  }
                }}
              />
              {!!query && (
                <B quiet label={copy('clear')} on={() => search('')}>
                  <X size={17} color={c.ink} />
                </B>
              )}
            </Row>
            <B soft label={copy('scan')} on={() => show('scan')}>
              <ScanBarcode color={c.ink} />
            </B>
          </Row>
          <View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {['All', ...new Set(s.items.map(x => x.category))].map(x => (
                <B
                  key={x}
                  quiet
                  label={x}
                  selected={!query && cat === x}
                  style={{
                    backgroundColor: !query && x === cat ? c.primary : c.well,
                    minHeight: 44,
                    paddingHorizontal: 16
                  }}
                  on={() => {
                    category(x)
                    search('')
                  }}
                >
                  <T bold size={14} color={!query && cat === x ? c.inverse : c.muted}>
                    {x}
                  </T>
                </B>
              ))}
            </ScrollView>
          </View>
          <ScrollView
            key={cat}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingRight: 3,
              paddingBottom: 20,
              flexDirection: 'row',
              flexWrap: 'wrap',
              columnGap: '3%',
              rowGap: 13
            }}
          >
            {!items.length && (
              <Box style={{ width: '100%', alignItems: 'center', paddingVertical: 28 }}>
                <Store size={30} color={c.muted} />
                <T bold>{query ? 'No items found' : 'No products yet'}</T>
                {query ? (
                  <B
                    soft
                    label={copy('allItems')}
                    on={() => {
                      search('')
                      category('All')
                      Keyboard.dismiss()
                    }}
                  />
                ) : t.owner ? (
                  <B label={copy('manageStock')} on={() => go('Stock')} />
                ) : (
                  <T muted>{copy('noProducts')}</T>
                )}
              </Box>
            )}
            {items.map(i => {
              const n = b.lines.find(x => x.id === i.id)?.qty ?? 0
              const left = Math.max(0, i.stock - n)
              return (
                <B
                  key={i.id}
                  label={i.name}
                  soft
                  disabled={!left}
                  hint={m(i.price) + ', ' + n + ' in basket, ' + left + ' available'}
                  on={() => add(i)}
                  style={{
                    width: cols === 4 ? '22.75%' : cols === 3 ? '31.33%' : '48.5%',
                    backgroundColor: n ? c.wash : c.card,
                    borderRadius: 21,
                    borderWidth: 1.5,
                    borderColor: n ? c.blue : 'transparent',
                    minHeight: 128,
                    alignItems: 'stretch',
                    flexDirection: 'column',
                    padding: 13,
                    gap: 5,
                    opacity: i.stock ? 1 : 0.6
                  }}
                >
                  <Row style={{ justifyContent: 'space-between', marginBottom: 3 }}>
                    <ProductMark name={i.name} category={i.category} />
                    <View
                      style={{
                        backgroundColor: n ? c.blue : c.well,
                        borderRadius: 20,
                        minWidth: 29,
                        height: 29,
                        paddingHorizontal: 6,
                        justifyContent: 'center',
                        alignItems: 'center'
                      }}
                    >
                      {n ? (
                        <T size={15} bold color={c.bg}>
                          ×{n}
                        </T>
                      ) : (
                        <Plus color={c.ink} size={16} />
                      )}
                    </View>
                  </Row>
                  <T bold size={16}>
                    {i.name}
                  </T>
                  <Row style={{ gap: 4, flexWrap: 'wrap' }}>
                    <T muted size={15}>
                      {i.stock ? m(i.price) : 'Sold out'}
                    </T>
                    {i.stock > 0 && left <= 3 && (
                      <T size={12} bold color={left ? c.red : c.blue}>
                        {left ? '· ' + left + ' left' : '· All added'}
                      </T>
                    )}
                  </Row>
                </B>
              )
            })}
          </ScrollView>
        </>
      )}
      {!wide && (
        <B
          label={count ? 'View basket' : 'Basket is empty'}
          hint={count + ' items, ' + m(sum.total)}
          disabled={!count}
          on={() => go('Basket')}
          style={{ paddingHorizontal: 18, minHeight: 54 }}
        >
          <ShoppingBag size={21} color={c.inverse} />
          <T style={{ flex: 1 }} bold color={c.inverse}>
            {count ? count + ' · View basket' : 'Basket is empty'}
          </T>
          <T bold size={20} color={c.inverse}>
            {m(sum.total)}
          </T>
          <ChevronRight size={17} color={c.inverse} />
        </B>
      )}
    </View>
  )
  return (
    <View style={{ flex: 1, flexDirection: 'row' }}>
      {!only && catalogue}
      {(wide || only) && (
        <View style={only ? { flex: 1 } : { width: Math.min(405, width * 0.43), paddingRight: 14, paddingBottom: 12 }}>
          {list}
        </View>
      )}
      {dialog === 'scan' ? (
        <Scan
          close={() => show('')}
          on={v => {
            show('')
            const i = s.items.find(x => x.barcode === v)
            if (i) add(i)
            else t.fail('Unknown barcode')
          }}
        />
      ) : (
        !!dialog && (
          <Sheet title={dialog} close={() => show('')}>
            {dialog === 'Tip' && (
              <Row>
                {[0, 10, 20].map(v => (
                  <B
                    soft
                    key={v}
                    label={v + '%'}
                    on={() => V((Math.round(((sum.gross - b.discount) * v) / 100) / 100).toFixed(2))}
                  />
                ))}
              </Row>
            )}
            <Field
              label={dialog === 'Hold order' ? 'Order name' : dialog === 'Void order' ? 'Reason' : s.config.currency}
              numeric={['Tip', 'Discount'].includes(dialog)}
              value={value}
              set={V}
            />
            <B
              label={copy('apply')}
              disabled={!value.trim()}
              on={() =>
                void t.run(async () => {
                  if (dialog === 'Tip' || dialog === 'Discount') {
                    const next = { ...b, [dialog === 'Tip' ? 'tip' : 'discount']: parseAmount(value) }
                    totals(next, s.config)
                    basket(next)
                  } else {
                    await t.submit(
                      dialog === 'Hold order'
                        ? { type: 'hold', name: value, basket: b }
                        : { type: 'void', reason: value, basket: b }
                    )
                    basket(empty())
                    go('Counter')
                  }
                  show('')
                })
              }
            />
            {!!t.error && <T color={c.red}>{t.error}</T>}
          </Sheet>
        )
      )}
    </View>
  )
}
