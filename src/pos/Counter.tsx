import React, { useState } from 'react'
import { View, ScrollView, useWindowDimensions, TextInput } from 'react-native'
import {
  Bookmark,
  ScanBarcode,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  Delete,
  Search,
  Coffee,
  Croissant,
  GlassWater,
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
    if (qty > (s.items.find(x => x.id === item.id)?.stock ?? 999) || qty > 999) return t.fail('No more stock')
    const lines = current
      ? b.lines.map(x => (matches(x) ? { ...x, qty } : x)).filter(x => x.qty > 0)
      : [...b.lines, { id: item.id, name: item.name, price: item.price, qty }]
    const gross = lines.reduce((a, l) => a + l.price * l.qty, 0)
    if (gross + b.tip > 80000000) return t.fail('Basket limit reached')
    basket({ ...b, lines, discount: Math.min(b.discount, gross), tip: lines.length ? b.tip : 0 })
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
    <View style={{ flex: 1, gap: 12, padding: 12 }}>
      <Row>
        <T size={24} bold style={{ flex: 1 }}>
          Basket · {count}
        </T>
        <B label="Hold" soft icon={Bookmark} disabled={!count} on={() => open('Hold order')} />
        <B label="Void order" quiet disabled={!count} on={() => open('Void order')}>
          <Trash2 color={c.red} size={20} />
        </B>
      </Row>
      <ScrollView contentContainerStyle={{ gap: 12 }}>
        {!count && (
          <Box>
            <T muted>Tap an item or enter an amount to start.</T>
          </Box>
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
      (query || cat === 'All' || i.category === cat) &&
      (i.name.toLowerCase().includes(query.toLowerCase()) || i.barcode.includes(query))
  )
  const cols = wide && width > 1000 ? 3 : 2
  const keypadValue = Number(keypad)
  const catalogue = (
    <View style={{ flex: 1, gap: 12, paddingHorizontal: 14, paddingBottom: 12 }}>
      <Seg values={['Items', 'Keypad']} value={tab} set={mode} />
      {tab === 'Keypad' ? (
        <ScrollView contentContainerStyle={{ gap: 12 }}>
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
            label="Add amount"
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
                accessibilityLabel="Find an item"
                placeholder="Search or enter barcode"
                placeholderTextColor={c.muted}
                value={query}
                onChangeText={search}
                style={{ minHeight: 48, color: c.ink, flex: 1, fontSize: 15, fontFamily: 'Geist' }}
                onSubmitEditing={() => {
                  if (items.length === 1) {
                    add(items[0])
                    search('')
                  }
                }}
              />
              {!!query && (
                <B quiet label="Clear search" on={() => search('')}>
                  <X size={17} color={c.ink} />
                </B>
              )}
            </Row>
            <B soft label="Scan barcode" on={() => show('scan')}>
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
                  selected={cat === x}
                  style={{ backgroundColor: x === cat ? c.primary : c.well, minHeight: 44 }}
                  on={() => {
                    category(x)
                    search('')
                  }}
                >
                  <T bold size={14} color={cat === x ? c.inverse : c.muted}>
                    {x}
                  </T>
                </B>
              ))}
            </ScrollView>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingRight: 3,
              paddingBottom: 20,
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              rowGap: 13
            }}
          >
            {!items.length && <T muted>{query ? 'No items found' : 'Add products in More → Stock.'}</T>}
            {items.map(i => {
              const n = b.lines.find(x => x.id === i.id)?.qty ?? 0,
                Icon = i.category === 'Food' ? Croissant : i.category === 'Drinks' ? GlassWater : Coffee
              return (
                <B
                  key={i.id}
                  label={i.name}
                  soft
                  disabled={i.stock <= n}
                  on={() => add(i)}
                  style={{
                    width: cols === 3 ? '32%' : '48.5%',
                    backgroundColor: n ? c.wash : c.card,
                    borderRadius: 22,
                    minHeight: 125,
                    alignItems: 'stretch',
                    flexDirection: 'column',
                    padding: 14
                  }}
                >
                  <Row style={{ justifyContent: 'space-between' }}>
                    <View style={{ borderRadius: 24, backgroundColor: n ? c.card : c.well, padding: 9 }}>
                      <Icon color={n ? c.blue : c.ink} size={21} />
                    </View>
                    {n ? (
                      <T bold color={c.blue}>
                        × {n}
                      </T>
                    ) : (
                      <Plus color={c.muted} size={17} />
                    )}
                  </Row>
                  <T bold size={16}>
                    {i.name}
                  </T>
                  <T muted size={14}>
                    {i.stock ? m(i.price) : 'Sold out'}
                  </T>
                </B>
              )
            })}
          </ScrollView>
        </>
      )}
      {!wide && (
        <B label={count ? 'View basket' : 'Basket is empty'} disabled={!count} on={() => go('Basket')}>
          <ShoppingBag size={21} color={c.inverse} />
          <T style={{ flex: 1 }} bold color={c.inverse}>
            {count ? count + ' · View basket' : 'Basket is empty'}
          </T>
          <T bold color={c.inverse}>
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
      {(wide || only) && <View style={only ? { flex: 1 } : { width: Math.min(390, width * 0.43) }}>{list}</View>}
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
              label="Apply"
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
