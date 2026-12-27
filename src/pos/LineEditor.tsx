import React, { useState } from 'react'
import { Check, Copy, Trash2 } from 'lucide-react-native'
import { allChoices, checkGroups, check, money, parseAmount, type Line, type Item, type Group } from './store'
import { B, Box, T, Field, Row, Seg, Sheet, useColors, Disclosure } from './ui'
import { copy } from '../i18n/merchant'

export function LineEditor({
  item,
  line,
  currency,
  editing,
  onSave,
  close,
  error
}: {
  item?: Item
  line: Line
  currency: string
  editing: boolean
  onSave: (line: Line, mode: 'replace' | 'split' | 'duplicate' | 'remove') => void
  close: () => void
  error: string
}) {
  const c = useColors(),
    m = (n: number) => money(n, currency)
  const groups = [...(item?.groups ?? [])].sort((a, b) => Number(b.required) - Number(a.required))
  const [selected, set] = useState(() =>
    editing
      ? (line.options || []).map(o => o.name)
      : groups.flatMap(g => g.choices.filter(o => o.preset).map(o => o.name))
  )
  const [qty, quantity] = useState(String(line.qty)),
    [note, write] = useState(line.itemNote || ''),
    [raw, discount] = useState(line.unitDiscount ? (line.unitDiscount / 100).toFixed(2) : ''),
    [single, split] = useState(false)
  const missing = groups.find(g => g.required && !g.choices.some(o => selected.includes(o.name)))
  const [expanded, expand] = useState(missing?.name)
  const choices = item ? allChoices(item).filter(o => selected.includes(o.name)) : []
  const list = (item?.price ?? line.price) + choices.reduce((n, o) => n + o.price, 0)
  const off = (() => {
    try {
      return raw ? parseAmount(raw) : 0
    } catch {
      return NaN
    }
  })()
  const price = list - off
  const count = single ? 1 : Number(qty)
  const valid = !missing && price > 0 && /^\d{1,3}$/.test(qty) && count >= 1
  const next: Line = {
    ...line,
    qty: count,
    price,
    options: choices.length ? choices : undefined,
    unitDiscount: off || undefined,
    itemNote: note.trim() || undefined
  }
  function choice(o: { name: string; price: number }, group?: Group) {
    const active = selected.includes(o.name)
    const label = o.name + (o.price ? ' + ' + m(o.price) : '')
    return (
      <B
        key={o.name}
        label={label}
        soft={!active}
        selected={active}
        icon={active ? Check : undefined}
        on={() => {
          const others = group && !group.multi ? selected.filter(v => !group.choices.some(x => x.name === v)) : selected
          const values =
            active && (!group?.required || group.multi) ? selected.filter(v => v !== o.name) : [...others, o.name]
          set(values)
          if (group && !group.multi)
            expand(groups.find(g => g.required && !g.choices.some(x => values.includes(x.name)))?.name)
        }}
      />
    )
  }
  return (
    <Sheet
      title={line.name}
      close={close}
      footer={
        <>
          {!!error && <T color={c.red}>{error}</T>}
          <B
            disabled={!valid}
            label={
              missing
                ? 'Choose ' + missing.name
                : !valid
                  ? copy('checkItem')
                  : (editing ? 'Save changes' : 'Add to basket') + ' · ' + m(price * count)
            }
            on={() => onSave(next, single ? 'split' : 'replace')}
          />
        </>
      }
    >
      {editing && line.qty > 1 && (
        <Seg
          values={['All ' + line.qty, 'Just one']}
          value={single ? 'Just one' : 'All ' + line.qty}
          set={v => split(v === 'Just one')}
        />
      )}
      {groups.map(g => {
        const summary = g.choices.filter(o => selected.includes(o.name)).map(o => o.name)
        const open = expanded === g.name
        return (
          <Box key={g.name}>
            <B
              soft
              expanded={open}
              label={g.name + ' · ' + (summary.join(', ') || (g.required ? 'Required' : 'Optional'))}
              on={() => expand(open ? undefined : g.name)}
            />
            {open && (
              <>
                <T muted>{g.multi ? copy('manyChoices') : copy('oneChoice')}</T>
                {g.choices.map(o => choice(o, g))}
              </>
            )}
          </Box>
        )
      })}
      {item?.options?.map(o => choice(o))}
      {editing && (
        <>
          {!line.passport?.serial && !single && (
            <Field
              numeric
              label={copy('lineQty')}
              value={qty}
              set={v => quantity(v.replace(/[^0-9]/g, '').slice(0, 3))}
            />
          )}
          <Field label={copy('lineNote')} value={note} set={v => write(v.slice(0, 120))} />
          {item && (
            <Field
              numeric
              currency={currency}
              label={copy('lineDiscount')}
              value={raw}
              set={discount}
              placeholder="0.00"
            />
          )}
          {!(price > 0) && <T color={c.red}>{copy('discountRange')}</T>}
          {!single && (
            <Row>
              {!line.passport?.serial && (
                <B
                  soft
                  icon={Copy}
                  style={{ flex: 1 }}
                  label={copy('duplicateLine')}
                  disabled={!valid}
                  on={() => onSave(next, 'duplicate')}
                />
              )}
              <B quiet alert icon={Trash2} label={copy('removeLine')} on={() => onSave(line, 'remove')} />
            </Row>
          )}
        </>
      )}
    </Sheet>
  )
}

export function ChoiceGroups({ item, save, currency }: { item: Item; save: (i: Item) => void; currency: string }) {
  const [editing, editGroup] = useState<string>()
  const [title, name] = useState(''),
    [mode, kind] = useState('Required'),
    [many, multi] = useState('One')
  const [label, edit] = useState(''),
    [amount, enter] = useState(''),
    [choices, set] = useState<Group['choices']>([]),
    [message, fail] = useState('')
  const groups = item.groups || []
  const c = useColors()
  return (
    <Disclosure label={copy('choiceGroups')}>
      <T muted>{copy('groupsHint')}</T>
      {groups.map((g, i) => (
        <Box key={g.name}>
          <T bold>{g.name + ' · ' + (g.required ? 'Required' : 'Optional') + ' · ' + (g.multi ? 'Multiple' : 'One')}</T>
          <T>{g.choices.map(o => o.name + (o.preset ? ' ✓' : '') + ' ' + money(o.price, currency)).join(', ')}</T>
          <B
            soft
            label={'Edit ' + g.name}
            disabled={!!title || !!choices.length}
            on={() => {
              editGroup(g.name)
              name(g.name)
              kind(g.required ? 'Required' : 'Optional')
              multi(g.multi ? 'Multiple' : 'One')
              set(g.choices)
            }}
          />
          <B
            quiet
            alert
            disabled={!!editing}
            label={'Remove ' + g.name}
            on={() => save({ ...item, groups: groups.filter((_, j) => j !== i) })}
          />
        </Box>
      ))}
      <Field label={copy('groupName')} value={title} set={name} />
      <Seg values={['Required', 'Optional']} value={mode} set={kind} />
      <Seg
        values={['One', 'Multiple']}
        value={many}
        set={v => {
          multi(v)
          if (v === 'One') set(choices.map(o => ({ ...o, preset: false })))
        }}
      />
      {choices.map((o, i) => (
        <Row key={o.name}>
          <B
            style={{ flex: 1 }}
            soft={!o.preset}
            selected={!!o.preset}
            label={o.name + ' ' + money(o.price, currency) + (o.preset ? ' ✓' : '')}
            on={() =>
              set(choices.map((x, j) => ({ ...x, preset: j === i ? !x.preset : many === 'Multiple' && !!x.preset })))
            }
          />
          <B quiet label={'Remove ' + o.name} on={() => set(choices.filter((_, j) => j !== i))}>
            <Trash2 size={18} color={c.red} />
          </B>
        </Row>
      ))}
      <Field label={copy('choiceName')} value={label} set={edit} />
      <Field label={copy('posExtraPrice')} numeric value={amount} set={enter} placeholder="0.00" />
      <B
        soft
        label={copy('addChoice')}
        disabled={!label.trim()}
        on={() => {
          try {
            check(!choices.some(o => o.name === label.trim()), 'Choose a different name.')
            set([...choices, { name: label.trim(), price: amount ? parseAmount(amount) : 0 }])
            edit('')
            enter('')
            fail('')
          } catch (e) {
            fail((e as Error).message)
          }
        }}
      />
      {!!message && <T color={c.red}>{message}</T>}
      {editing || title || choices.length > 0 ? (
        <B
          quiet
          label={copy('booksCancel')}
          on={() => {
            editGroup(undefined)
            name('')
            set([])
            edit('')
            enter('')
            fail('')
          }}
        />
      ) : null}
      <B
        label={copy('saveGroup')}
        disabled={!choices.length || !title.trim() || !!label || !!amount}
        on={() => {
          const group = { name: title.trim(), multi: many === 'Multiple', required: mode === 'Required', choices }
          const next = { ...item, groups: [...groups.filter(g => g.name !== editing), group] }
          try {
            checkGroups(next)
            save(next)
            editGroup(undefined)
            name('')
            set([])
            fail('')
          } catch (e) {
            fail((e as Error).message)
          }
        }}
      />
    </Disclosure>
  )
}
