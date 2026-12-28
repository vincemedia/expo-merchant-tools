import { editLine } from './basketEdit'
import { LineEditor } from './LineEditor'
import type { Line } from './store'
import { basketWidth } from './counterLayout'
import { cafeDisplay, productPhoto } from './productPhoto'
import Storage from 'expo-sqlite/kv-store'
import { suggestions } from './catalogue'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { PanResponder, Image, Linking } from 'react-native'
import { copy } from '../i18n/merchant'
import { EmptyState } from './EmptyState'
import { lowStock } from './inventory'
import { adjustmentAmount } from './checkout'
import { ProductLabel } from './ProductLabel'
import { looksLikeLink, readLabel, sameBarcode, unitKey, type Passport } from './passport'
import { ProductMark } from './marks'
import React, { useState } from 'react'
import { View, ScrollView, useWindowDimensions, TextInput, Keyboard } from 'react-native'
import {
  Bookmark,
  Grid2X2,
  Grid3X3,
  ScanBarcode,
  SwitchCamera,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  Delete,
  Search,
  Store,
  Calculator,
  Package,
  ChevronRight,
  Tag,
  Undo2,
  StickyNote,
  Heart,
  SlidersHorizontal,
  X
} from 'lucide-react-native'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { B, Box, T, Row, Seg, Sheet, useColors, Field, Page } from './ui'
import { empty, lineName, totals, money, parseAmount, type Item } from './store'
import type { Till } from './useTill'
export function Scan({
  on,
  close,
  progress,
  review,
  manual,
  continuous = false
}: {
  on: (v: string) => void
  close: () => void
  progress?: string
  review?: React.ReactNode
  manual?: () => void
  continuous?: boolean
}) {
  const [front, flip] = useState(false)
  const [failed, setFailed] = useState(false)
  const [p, ask] = useCameraPermissions(),
    lock = React.useRef(false)
  return (
    <Sheet title={review ? copy('passport') : 'Scan a code'} close={close}>
      {!!progress && <T>{progress}</T>}
      {review ??
        (!p?.granted ? (
          p?.canAskAgain === false ? (
            <>
              <T>{copy('cameraDenied')}</T>
              <B label={copy('openSettings')} on={() => void Linking.openSettings().catch(() => setFailed(true))} />
              {failed && <T>{copy('cameraUnavailable')}</T>}
            </>
          ) : (
            <>
              <T>Camera access is needed to read the code.</T>
              <B label={copy('posAllowCamera')} on={() => void ask()} />
            </>
          )
        ) : failed ? (
          <T>{copy('cameraUnavailable')}</T>
        ) : (
          <>
            <View style={{ overflow: 'hidden', borderRadius: 18 }}>
              <CameraView
                facing={front ? 'front' : 'back'}
                style={{ height: 300 }}
                onMountError={() => setFailed(true)}
                barcodeScannerSettings={{ barcodeTypes: ['qr', 'ean13', 'ean8', 'upc_a', 'code128', 'code39'] }}
                onBarcodeScanned={({ data }) => {
                  if (lock.current) return
                  lock.current = !continuous
                  on(data)
                }}
              />
              <View
                pointerEvents="none"
                style={{ position: 'absolute', inset: 30, borderWidth: 2, borderColor: '#ffaf00', borderRadius: 18 }}
              />
            </View>
            <B soft icon={SwitchCamera} label={copy('flipCamera')} on={() => flip(!front)} />
            <T center muted size={14}>
              {copy('scanHint')}
            </T>
          </>
        ))}
      {manual && <B label={copy('enterCode')} on={manual} />}
    </Sheet>
  )
}
// Keep the grid toggle fixed. A fading edge signals more categories without
// obscuring either end of a short list or intercepting a swipe.
function Categories({ children }: { children: React.ReactNode }) {
  const c = useColors()
  const [viewport, setViewport] = useState(0)
  const [content, setContent] = useState(0)
  const [edges, setEdges] = useState(0)
  const update = (x: number, w: number, total: number) => setEdges((x > 1 ? 1 : 0) | (x + w < total - 1 ? 2 : 0))
  const offset = React.useRef(0)
  React.useEffect(() => update(offset.current, viewport, content), [viewport, content])
  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 6, paddingRight: 3 }}
        onLayout={e => setViewport(e.nativeEvent.layout.width)}
        onContentSizeChange={w => setContent(w)}
        onScroll={({ nativeEvent: e }) => {
          offset.current = e.contentOffset.x
          update(offset.current, e.layoutMeasurement.width, e.contentSize.width)
        }}
        scrollEventThrottle={32}
      >
        {children}
      </ScrollView>
      {([1, 2] as const).map(
        edge =>
          (edges & edge) !== 0 && (
            <View
              key={edge}
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                width: 24,
                ...(edge === 1 ? { left: 0 } : { right: 0 })
              }}
            >
              <Svg width="100%" height="100%">
                <Defs>
                  <LinearGradient
                    id="veil"
                    x1={edge === 1 ? '0%' : '100%'}
                    x2={edge === 1 ? '100%' : '0%'}
                    y1="0%"
                    y2="0%"
                  >
                    <Stop stopColor={c.bg} />
                    <Stop offset="1" stopColor={c.bg} stopOpacity={0} />
                  </LinearGradient>
                </Defs>
                <Rect width="100%" height="100%" fill="url(#veil)" />
              </Svg>
            </View>
          )
      )}
    </View>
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
    [label, inspect] = useState<Passport>(),
    [keypad, K] = useState(''),
    [overflow, setOverflow] = useState(false),
    [searchFocused, setSearchFocused] = useState(false)
  const m = (n: number) => money(n, s.config.currency),
    sum = totals(b, s.config),
    count = b.lines.reduce((a, l) => a + l.qty, 0)
  const [shortcut, selectShortcut] = useState<number>()
  const adjustment = dialog === 'Discount' || dialog === 'Tip' ? dialog : undefined
  const preview = (() => {
    if (!adjustment) return
    try {
      const amount = parseAmount(value)
      if (adjustment === 'Discount' && amount > sum.gross) return
      const next = { ...b, [adjustment === 'Discount' ? 'discount' : 'tip']: amount }
      return { next, amount, total: totals(next, s.config).total }
    } catch {
      return
    }
  })()
  const open = (k: string, v = '') => {
    t.fail('')
    selectShortcut(undefined)
    show(k)
    V(v)
  }
  type Entry = Omit<Line, 'qty'>
  const [customize, choose] = useState<{ line: Line; index?: number }>(),
    [undo, restore] = useState<{ before: typeof b; after: typeof b }>(),
    [special, filter] = useState(t.layout?.favourites && s.items.some(i => i.rank && !i.archived) ? 'Pinned' : ''),
    [notes, note] = useState(false)
  const sizeKey = t.demo ? 'sample.catalogueSize' : 'catalogueSize'
  const [size, resize] = useState(
    () => Storage.getItemSync(sizeKey) || (!wide && width >= 360 ? 'Compact' : 'Standard')
  )
  const compact = size === 'Compact'
  const available = s.items.filter(i => !i.archived)
  function pick(item: Entry) {
    const product = s.items.find(i => i.id === item.id)
    if (product?.archived) {
      t.fail('This product was archived. Choose another item.')
      return false
    }
    if (product?.recall) {
      t.fail('Recalled · ' + product.recall)
      return false
    }
    if (product?.serialRequired && !item.passport?.serial) {
      t.fail('Scan the serial number on the product label.')
      return false
    }
    if (item.options?.length || product?.groups?.length) {
      choose({
        line: { id: item.id, name: item.name, price: item.price, qty: 1, tax: item.tax, passport: item.passport }
      })
      return true
    }
    return add(item)
  }
  React.useEffect(() => {
    if (!undo) return
    const timer = setTimeout(() => restore(undefined), 6000)
    return () => clearTimeout(timer)
  }, [undo])
  function swipe(item: Entry) {
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dx < -18 && Math.abs(g.dx) > Math.abs(g.dy) * 2,
      onPanResponderRelease: (_, g) => {
        if (g.dx < -62) {
          add(item, -(b.lines.find(l => l === item)?.qty || 1), true)
        }
      }
    }).panHandlers
  }
  function add(item: Entry, delta = 1, swiped = false) {
    const matches = (x: Entry) =>
      x.id === item.id &&
      x.price === item.price &&
      x.tax === item.tax &&
      x.itemNote === item.itemNote &&
      x.unitDiscount === item.unitDiscount &&
      JSON.stringify(x.options) === JSON.stringify(item.options) &&
      !!x.passport === !!item.passport &&
      unitKey(x.passport) === unitKey(item.passport)
    const current = b.lines.find(l => l === item) ?? b.lines.find(matches),
      qty = (current?.qty || 0) + delta
    const serial = unitKey(item.passport)
    if (
      delta > 0 &&
      serial &&
      (b.lines.some(l => unitKey(l.passport) === serial) ||
        s.sales.some(x => x.lines.some(l => unitKey(l.passport) === serial)) ||
        s.tabs.some(x => x.id !== b.tab && x.basket.lines.some(l => unitKey(l.passport) === serial)))
    )
      return t.fail('This serial is already in a basket, held or sold.')
    const inBasket = b.lines.filter(x => x.id === item.id).reduce((sum, x) => sum + x.qty, 0)
    if (delta > 0 && (inBasket >= (s.items.find(x => x.id === item.id)?.stock ?? Infinity) || qty > 999))
      return t.fail('You’ve added all the stock available for this item.')
    if (delta > 0 && !current && b.lines.length >= 200) return t.fail('Basket limit reached')
    const lines = current
      ? b.lines.map(x => (x === current ? { ...x, qty } : x)).filter(x => x.qty > 0)
      : [
          ...b.lines,
          {
            id: item.id,
            name: item.name,
            price: item.price,
            qty,
            passport: item.passport,
            options: item.options,
            itemNote: item.itemNote,
            unitDiscount: item.unitDiscount,
            tax: item.tax
          }
        ]
    const gross = lines.reduce((a, l) => a + l.price * l.qty, 0)
    if (gross + b.tip > 80000000) return t.fail('Basket limit reached')
    if (delta > 0) {
      Keyboard.dismiss()
    }
    const next = lines.length ? { ...b, lines, discount: Math.min(b.discount, gross) } : empty()
    restore(swiped || (current && qty === 0) ? { before: b, after: next } : undefined)
    t.fail('')
    basket(next)
    return true
  }
  function scan(value: string) {
    Keyboard.dismiss()
    t.fail('')
    if (looksLikeLink(value)) {
      try {
        inspect(readLabel(value))
        show('scan')
      } catch (e) {
        show('')
        t.fail((e as Error).message)
      }
      return
    }
    show('')
    const hits = available.filter(i => sameBarcode(i.barcode, value.trim()))
    if (hits.length === 1) pick(hits[0])
    else t.fail(hits.length ? copy('ambiguous') : 'Unknown barcode')
  }
  const choices = query.trim()
    ? available
    : special === 'Pinned'
      ? suggestions(
          available.filter(i => i.rank),
          s.sales,
          ''
        )
      : suggestions(t.demo && cat === 'All' && !special ? cafeDisplay(available) : available, s.sales, special)
  const items = choices.filter(
    i =>
      (special || query.trim() || cat === 'All' || i.category === cat) &&
      (i.name.toLowerCase().includes(query.trim().toLowerCase()) ||
        i.barcode.includes(query.trim()) ||
        sameBarcode(i.barcode, query.trim()))
  )
  function browse() {
    Keyboard.dismiss()
    search('')
    filter('')
    category('All')
    mode('Items')
    restore(undefined)
    if (only) go('Counter')
  }
  function showKeypad() {
    Keyboard.dismiss()
    mode('Keypad')
    restore(undefined)
    if (only) go('Counter')
  }
  const hasCatalogue = available.length > 0
  const basketHint =
    !only && tab === 'Keypad'
      ? 'keypadHint'
      : !hasCatalogue || (!only && !items.length)
        ? 'manualPriceHint'
        : 'firstOrderHint'
  // On an unconfigured tablet, keep the first product prompt and the keypad in one column.
  const showBasket = only || (wide && (hasCatalogue || count > 0))
  const list = (
    <View
      style={{ flex: 1, gap: 14, padding: 16, ...(wide && !only && { backgroundColor: c.well, borderRadius: 26 }) }}
    >
      {count > 0 && (
        <Row>
          <T size={24} bold style={{ flex: 1 }}>
            {only ? (count === 1 ? '1 item' : count + ' items') : 'Basket · ' + count}
          </T>
          <B
            label={copy('hold')}
            style={wide && !only ? { backgroundColor: c.card } : undefined}
            soft
            icon={Bookmark}
            on={() => open('Hold order')}
          />
          <B label={copy('voidOrder')} quiet on={() => open('Cancel order')}>
            <Trash2 color={c.red} size={20} />
          </B>
        </Row>
      )}
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, gap: 12 }}>
        {!count && (
          <View style={{ flexGrow: 1, justifyContent: 'center' }}>
            <EmptyState
              scene="basket"
              title={copy('firstOrder')}
              hint={copy(basketHint)}
              action={
                hasCatalogue && (only || tab === 'Keypad')
                  ? { label: copy('browse'), icon: Store, on: browse }
                  : { label: copy('enterPrice'), icon: Calculator, on: showKeypad }
              }
            />
          </View>
        )}
        {b.lines.map((l, index) => (
          <View {...swipe(l)} key={index}>
            <Box style={{ gap: 3, paddingVertical: 8 }}>
              <B
                label={'Edit ' + lineName(l)}
                quiet
                style={{ paddingHorizontal: 0 }}
                on={() => {
                  t.fail('')
                  choose({ line: l, index })
                }}
              >
                <T style={{ flex: 1 }} bold>
                  {lineName(l)}
                </T>
                <T bold>{m(l.price * l.qty)}</T>
                <ChevronRight size={16} color={c.muted} />
              </B>
              {!!l.unitDiscount && <T muted>{'Discount −' + m(l.unitDiscount * l.qty)}</T>}
              <Row>
                <B label={'Remove ' + lineName(l)} soft on={() => add(l, -1)}>
                  <Minus color={c.ink} size={18} />
                </B>
                <T bold center style={{ minWidth: 24 }}>
                  {l.qty}
                </T>
                <B soft disabled={!!l.passport?.serial} label={'Add ' + lineName(l)} on={() => add(l)}>
                  <Plus color={c.ink} size={18} />
                </B>
                <View style={{ flex: 1 }} />
                <T muted>{m(l.price)} each</T>
              </Row>
              {l.passport && (
                <T size={14} muted>
                  GTIN {l.passport.gtin}
                  {l.passport.serial && ' · ' + l.passport.serial}
                </T>
              )}
            </Box>
          </View>
        ))}
        {!!count && (
          <B
            soft
            icon={StickyNote}
            style={wide && !only ? { backgroundColor: c.card } : undefined}
            label={[b.service, b.note].filter(Boolean).join(' · ') || 'Order notes'}
            on={() => note(true)}
          />
        )}
      </ScrollView>
      {undo?.after === b && (
        <B
          quiet
          icon={Undo2}
          label={copy('posUndoRemoval')}
          style={{ backgroundColor: c.wash }}
          on={() => {
            basket(undo.before)
            restore(undefined)
          }}
        />
      )}
      {count > 0 && (
        <>
          <Row>
            <B
              label={b.discount ? '−' + m(b.discount) : 'Discount'}
              icon={Tag}
              style={{ flex: 1, backgroundColor: b.discount ? c.wash : wide && !only ? c.card : c.well }}
              soft
              disabled={!count}
              on={() => open('Discount', (b.discount / 100).toFixed(2))}
            />
            <B
              soft
              icon={Heart}
              style={{ flex: 1, backgroundColor: b.tip ? c.wash : wide && !only ? c.card : c.well }}
              label={(s.config.tipRate === undefined ? 'Tip ' : 'Extra ') + m(b.tip)}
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
          {s.items.some(i => i.id === s.program.reward && !i.archived) && (
            <B
              quiet
              label={
                t.membership && !t.membership.receipt
                  ? 'Card · ' + t.membership.points + ' / ' + s.program.goal + ' stamps'
                  : copy('loyalty')
              }
              on={() => go('Loyalty')}
            />
          )}
          <B label={'Review order · ' + m(sum.total)} icon={ShoppingBag} on={() => go('Checkout')} />
        </>
      )}
    </View>
  )
  const cols = Math.min(5, (wide && width >= 1180 ? 4 : wide && width >= 900 ? 3 : 2) + (compact ? 1 : 0))
  const keypadValue = Number(keypad)
  const catalogue = (
    <View
      style={{
        flex: 1,
        gap: 10,
        paddingHorizontal: 16,
        paddingBottom: 12,
        ...(!showBasket && wide && { maxWidth: 600, marginHorizontal: 'auto' })
      }}
    >
      {tab === 'Keypad' && <Seg values={['Items', 'Keypad']} value={tab} set={mode} />}
      {tab === 'Keypad' ? (
        <>
          <ScrollView contentContainerStyle={{ flexGrow: 1, gap: 12 }}>
            <Box style={{ gap: 4 }}>
              <Row>
                <T muted size={14} style={{ flex: 1 }}>
                  {copy('customPrice')}
                </T>
                <B
                  quiet
                  disabled={!keypad && !overflow}
                  label={copy('clearAmount')}
                  on={() => {
                    K('')
                    setOverflow(false)
                  }}
                  style={{ minHeight: 44, paddingVertical: 6 }}
                >
                  <X size={18} color={c.ink} />
                  <T size={15} bold>
                    {copy('clearAmount')}
                  </T>
                </B>
              </Row>
              <View accessibilityLiveRegion="polite">
                <T size={keypad.length > 5 ? 32 : 40} center bold>
                  {m(keypadValue)}
                </T>
                {overflow ? (
                  <T center color={c.red} size={14}>
                    {copy('tooManyDigits')}
                  </T>
                ) : (
                  !keypadValue && (
                    <T center muted size={14}>
                      {copy('centsHint')}
                    </T>
                  )
                )}
              </View>
            </Box>
            <Row style={{ flexWrap: 'wrap', justifyContent: 'space-between', gap: 0 }}>
              {'1 2 3 4 5 6 7 8 9 00 0 back'.split(' ').map(v => (
                <B
                  key={v}
                  label={v === 'back' ? copy('removeDigit') : v}
                  disabled={v === 'back' && !keypad}
                  soft
                  style={{
                    width: '31%',
                    minHeight: 56,
                    marginBottom: 12,
                    borderRadius: 18,
                    backgroundColor: v === 'back' ? c.well : c.card
                  }}
                  on={() => {
                    if (v !== 'back' && keypad.length + v.length > 7) return setOverflow(true)
                    setOverflow(false)
                    K(v === 'back' ? keypad.slice(0, -1) : (keypad + v).replace(/^0+/, ''))
                  }}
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
          </ScrollView>
          <B
            label={copy('amount')}
            disabled={!keypadValue || overflow}
            on={() => {
              if (add({ id: 'custom', price: keypadValue, name: 'Custom amount' })) K('')
            }}
          />
        </>
      ) : (
        <>
          <Row>
            <Row
              style={{
                backgroundColor: c.card,
                flex: 1,
                paddingHorizontal: 14,
                borderRadius: 28,
                outlineWidth: searchFocused ? 2 : 0,
                outlineColor: c.ring
              }}
            >
              <Search size={18} color={c.muted} />
              <TextInput
                accessibilityLabel={copy('find')}
                placeholder={copy('search')}
                returnKeyType="search"
                autoCorrect={false}
                autoCapitalize="none"
                placeholderTextColor={c.muted}
                value={query}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                onChangeText={search}
                style={{ minHeight: 48, color: c.ink, flex: 1, fontSize: 15, fontFamily: 'Nunito', fontWeight: '500' }}
                onSubmitEditing={() => {
                  if (['/pay', '/hold', '/basket', '/scan'].includes(query.trim())) {
                    const cmd = query.trim()
                    search('')
                    if (cmd === '/scan') return show('scan')
                    if (!count) return t.fail('Add an item first.')
                    if (cmd === '/hold') return open('Hold order')
                    return go(cmd === '/pay' ? 'Checkout' : 'Basket')
                  }
                  if (looksLikeLink(query)) return scan(query)
                  const exact = query.trim() && items.find(i => sameBarcode(i.barcode, query.trim()))
                  if (exact || items.length === 1) {
                    pick(exact || items[0])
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
            {!searchFocused && !query && (
              <B soft label="Keypad" on={showKeypad}>
                <Calculator size={22} color={c.ink} />
              </B>
            )}
            <B soft label={copy('scan')} on={() => show('scan')}>
              <ScanBarcode color={c.ink} />
            </B>
          </Row>
          {!query.trim() && !!available.length && (
            <Row style={{ gap: 6 }}>
              <Categories>
                {[...new Set(['All', ...available.map(x => x.category)])].map(x => (
                  <B
                    key={x}
                    quiet
                    label={x}
                    selected={!special && cat === x}
                    style={{
                      backgroundColor: !special && x === cat ? c.primary : c.well,
                      minHeight: 44,
                      paddingHorizontal: 16
                    }}
                    on={() => {
                      filter('')
                      category(x)
                      search('')
                    }}
                  >
                    <T bold size={14} color={!special && cat === x ? c.inverse : c.muted}>
                      {x}
                    </T>
                  </B>
                ))}
                {[
                  ...(available.some(i => i.rank) ? ['Pinned'] : []),
                  ...(s.sales.some(x => x.paid) ? ['Recent', 'Popular'] : [])
                ].map(v => (
                  <B
                    key={'special:' + v}
                    label={v}
                    soft={special !== v}
                    selected={special === v}
                    on={() => filter(v)}
                  />
                ))}
              </Categories>
              <B
                quiet
                style={{ backgroundColor: c.well, paddingHorizontal: 10 }}
                label={compact ? 'Standard grid' : 'Compact grid'}
                on={() => {
                  const v = compact ? 'Standard' : 'Compact'
                  resize(v)
                  Storage.setItemSync(sizeKey, v)
                }}
              >
                {compact ? <Grid2X2 size={20} color={c.ink} /> : <Grid3X3 size={20} color={c.ink} />}
              </B>
            </Row>
          )}
          <ScrollView
            key={JSON.stringify([cat, special, !!query.trim(), compact])}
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
            {looksLikeLink(query) ? (
              <Box style={{ width: '100%' }}>
                <B icon={ScanBarcode} label={copy('reviewLabel')} on={() => scan(query)} />
              </Box>
            ) : (
              !items.length &&
              (available.length ? (
                <EmptyState
                  compact
                  scene="search"
                  title={copy('noItems')}
                  action={{ label: copy('allItems'), icon: Store, on: browse }}
                />
              ) : (
                <EmptyState
                  scene="stock"
                  title={copy('noStock')}
                  hint={copy(t.owner ? 'stockHelp' : 'noProducts')}
                  action={
                    t.owner
                      ? { label: copy('manageStock'), icon: Package, on: () => go('Stock') }
                      : { label: copy('enterPrice'), icon: Calculator, on: showKeypad }
                  }
                />
              ))
            )}
            {items.map(i => {
              const n = b.lines.filter(x => x.id === i.id).reduce((sum, x) => sum + x.qty, 0)
              const left = Math.max(0, i.stock - n)
              const photo = productPhoto(i, t.demo)
              const large = !!photo && !compact
              return (
                <B
                  key={i.id}
                  label={i.name}
                  soft
                  disabled={!left}
                  hint={
                    m(i.price) +
                    ', ' +
                    n +
                    ' in basket, ' +
                    left +
                    ' available' +
                    (i.options?.length || i.groups?.length ? ', ' + copy('selectOptions') : '')
                  }
                  on={() => pick(i)}
                  style={{
                    width: ((100 - 3 * (cols - 1)) / cols + '%') as `${number}%`,
                    backgroundColor: n ? c.wash : c.card,
                    borderRadius: 21,
                    borderWidth: 1.5,
                    borderColor: n ? c.gold : 'transparent',
                    minHeight: compact ? 88 : 128,
                    alignItems: 'stretch',
                    flexDirection: 'column',
                    paddingHorizontal: compact ? 8 : 12,
                    paddingTop: large ? 0 : compact ? 8 : 12,
                    paddingBottom: compact ? 8 : 11,
                    gap: 4,
                    opacity: i.stock ? 1 : 0.72
                  }}
                >
                  <Row
                    style={
                      large
                        ? { marginHorizontal: -12, marginBottom: 5 }
                        : { justifyContent: 'space-between', marginBottom: 3, gap: 3, flexWrap: 'wrap' }
                    }
                  >
                    {photo ? (
                      <Image
                        accessible={false}
                        source={photo}
                        resizeMode="cover"
                        style={
                          large
                            ? { width: '100%', aspectRatio: 1.81, borderTopLeftRadius: 19, borderTopRightRadius: 19 }
                            : { width: 36, height: 36, borderRadius: 12 }
                        }
                      />
                    ) : (
                      <ProductMark name={i.name} category={i.category} size={compact ? 32 : 42} />
                    )}
                    <View
                      style={{
                        ...(large && { position: 'absolute', top: 7, right: 7 }),
                        backgroundColor: n ? c.gold : large ? c.card : c.well,
                        borderRadius: 20,
                        minWidth: 29,
                        height: 29,
                        paddingHorizontal: 6,
                        justifyContent: 'center',
                        alignItems: 'center'
                      }}
                    >
                      {n ? (
                        <T size={15} bold color={c.onGold}>
                          ×{n}
                        </T>
                      ) : !left ? (
                        <Minus color={c.muted} size={16} />
                      ) : i.options?.length || i.groups?.length ? (
                        <SlidersHorizontal color={c.ink} size={16} />
                      ) : (
                        <Plus color={c.ink} size={16} />
                      )}
                    </View>
                  </Row>
                  <T bold size={compact ? 14 : 16} lines={2}>
                    {i.rank ? '★ ' : ''}
                    {i.name}
                  </T>
                  <Row style={{ gap: 4, flexWrap: 'wrap' }}>
                    <T muted size={15}>
                      {i.stock ? m(i.price) : copy('disabledStock')}
                    </T>
                    {i.stock > 0 && left <= lowStock && (
                      <T size={12} bold color={left ? c.red : c.accentText}>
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
      {!wide && !count && tab === 'Items' && !!items.length && (
        <Row style={{ backgroundColor: c.wash, borderRadius: 20, paddingHorizontal: 16, minHeight: 54 }}>
          <ShoppingBag size={21} color={c.accentText} />
          <T bold color={c.ink} style={{ flex: 1 }}>
            {copy('startHint')}
          </T>
          <T color={c.ink} bold>
            {m(0)}
          </T>
        </Row>
      )}
      {!wide && count > 0 && (
        <Row>
          <B soft label={copy('posViewBasket')} hint={count + ' items'} on={() => go('Basket')}>
            <ShoppingBag size={21} color={c.ink} />
            <T bold>{count}</T>
          </B>
          <B
            label={copy('checkoutNow') + ' · ' + m(sum.total)}
            on={() => go('Checkout')}
            style={{ flex: 1, minHeight: 54 }}
          >
            <T bold color={c.onGold}>
              {copy('checkoutNow')}
            </T>
            <T bold size={19} color={c.onGold}>
              {m(sum.total)}
            </T>
            <ChevronRight size={17} color={c.onGold} />
          </B>
        </Row>
      )}
    </View>
  )
  return (
    <View style={{ flex: 1, flexDirection: t.layout?.left ? 'row-reverse' : 'row' }}>
      {!only && catalogue}
      {showBasket && (
        <View
          style={
            only
              ? { flex: 1 }
              : {
                  width: basketWidth(width, t.layout),
                  paddingLeft: t.layout?.left ? 14 : 0,
                  paddingRight: t.layout?.left ? 0 : 14,
                  paddingBottom: 12
                }
          }
        >
          {list}
        </View>
      )}
      {notes && (
        <Sheet title={copy('posOrderNotes')} close={() => note(false)}>
          <Seg
            values={['No preference', 'Eat in', 'Takeaway']}
            value={b.service || 'No preference'}
            set={v => basket({ ...b, service: v === 'No preference' ? undefined : (v as typeof b.service) })}
          />
          <Field
            label={copy('posNameOrInstructions')}
            value={b.note || ''}
            set={v => basket({ ...b, note: v.slice(0, 240) })}
          />
          <B label={copy('posDone')} on={() => note(false)} />
        </Sheet>
      )}
      {customize && (
        <LineEditor
          item={s.items.find(i => i.id === customize.line.id)}
          editing={customize.index !== undefined}
          line={customize.line}
          currency={s.config.currency}
          close={() => {
            choose(undefined)
            t.fail('')
          }}
          error={t.error}
          onSave={(line, mode) => {
            try {
              if (customize.index === undefined) {
                if (add(line)) choose(undefined)
                return
              }
              const next = editLine(
                b,
                customize.index,
                mode === 'remove' ? undefined : line,
                s.items.find(i => i.id === line.id),
                mode === 'remove' ? 'replace' : mode
              )
              restore(mode === 'remove' ? { before: b, after: next } : undefined)
              basket(next)
              t.fail('')
              choose(undefined)
            } catch (e) {
              t.fail((e as Error).message)
            }
          }}
        />
      )}
      {dialog === 'scan' ? (
        <Scan
          close={() => {
            show('')
            inspect(undefined)
            t.fail('')
          }}
          on={scan}
          review={
            label && (
              <ProductLabel
                label={label}
                items={available}
                currency={s.config.currency}
                error={t.error}
                add={item => {
                  if (pick({ ...item, passport: label })) {
                    show('')
                    inspect(undefined)
                    search('')
                  }
                }}
              />
            )
          }
        />
      ) : (
        !!dialog && (
          <Sheet
            title={dialog}
            close={() => {
              show('')
              t.fail('')
            }}
          >
            {dialog === 'Hold order' && (
              <T>Save this basket without taking payment. Give it a name so you can find it in Held.</T>
            )}
            {dialog === 'Cancel order' && (
              <T>This clears the unpaid order. The owner will see your reason in Activity.</T>
            )}
            {adjustment && (
              <>
                <T muted>
                  {adjustment === 'Discount' ? 'Items' : 'After discount'} ·{' '}
                  {m(adjustment === 'Discount' ? sum.gross : sum.gross - b.discount)}
                </T>
                <Row style={{ gap: 8 }}>
                  {[0, 5, 10, 15, 20].map(percent => {
                    const amount = adjustmentAmount(sum.gross, b.discount, adjustment, percent)
                    const selected = shortcut === percent
                    return (
                      <B
                        key={percent}
                        soft={!selected}
                        selected={selected}
                        style={{ flex: 1, minWidth: 42, paddingHorizontal: 2 }}
                        label={percent ? percent + '%' : 'Clear'}
                        on={() => {
                          Keyboard.dismiss()
                          selectShortcut(percent)
                          V((amount / 100).toFixed(2))
                        }}
                      />
                    )
                  })}
                </Row>
              </>
            )}
            <Field
              label={dialog === 'Hold order' ? 'Order name' : dialog === 'Cancel order' ? 'Reason' : s.config.currency}
              placeholder={
                dialog === 'Hold order'
                  ? 'For example, Table 4'
                  : dialog === 'Cancel order'
                    ? 'Why are you cancelling?'
                    : undefined
              }
              numeric={!!adjustment}
              value={value}
              set={v => {
                selectShortcut(undefined)
                V(v)
              }}
            />
            {adjustment &&
              (preview ? (
                <Row style={{ justifyContent: 'space-between' }}>
                  <T muted>New total</T>
                  <T bold size={23}>
                    {m(preview.total)}
                  </T>
                </Row>
              ) : (
                !!value && (
                  <T color={c.red}>
                    {adjustment === 'Discount'
                      ? 'Enter a discount from ' + m(0) + ' to ' + m(sum.gross) + '.'
                      : copy('invalidAmount')}
                  </T>
                )
              ))}
            <B
              label={adjustment ? copy('apply') : dialog === 'Hold order' ? 'Save for later' : 'Cancel this order'}
              disabled={t.busy || !value.trim() || (!!adjustment && !preview)}
              on={() =>
                void t.run(async () => {
                  if (adjustment) {
                    if (!preview) return
                    basket(preview.next)
                  } else {
                    await t.submit(
                      dialog === 'Hold order'
                        ? { type: 'hold', name: value, basket: b }
                        : { type: 'void', reason: value, basket: b }
                    )
                    restore(undefined)
                    basket(empty())
                    go('Counter')
                  }
                  show('')
                })
              }
            />
            {dialog === 'Cancel order' && (
              <B
                quiet
                label={copy('posKeepOrder')}
                on={() => {
                  show('')
                  t.fail('')
                }}
              />
            )}
            {!!t.error && <T color={c.red}>{t.error}</T>}
          </Sheet>
        )
      )}
    </View>
  )
}
