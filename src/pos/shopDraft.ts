import { z } from 'zod'
import { check, parseAmount, type Settings, type Item } from './store'

// A portable draft has no route to credentials, network choices or payment actions.
export const currencies = ['EUR', 'USD', 'GBP', 'CAD', 'AUD', 'CHF'] as const
const label = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[^\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+$/)
const product = z.strictObject({
  name: label,
  category: label,
  price: z
    .string()
    .regex(/^\d{1,5}([.,]\d{1,2})?$/)
    .refine(v => parseAmount(v) > 0),
  stock: z.number().int().min(0).max(999999)
})
const schema = z.strictObject({
  version: z.literal(1),
  name: label,
  currency: z.enum(currencies),
  taxPercent: z.string().regex(/^\d{1,2}([.,]\d{1,2})?$/),
  included: z.boolean(),
  footer: label.or(z.literal('')),
  products: z.array(product).min(1).max(40)
})
export type ShopDraft = z.infer<typeof schema>
export function validateDraft(input: unknown): ShopDraft {
  const parsed = schema.safeParse(input)
  if (!parsed.success) {
    const { path, code } = parsed.error.issues[0]
    if (code === 'unrecognized_keys')
      throw Error('This draft has extra fields. Ask your assistant to use only the example fields.')
    const field = String(path.at(-1))
    const help: Record<string, string> = {
      name: 'Enter a name of up to 80 characters.',
      category: 'Enter a category of up to 80 characters.',
      price: 'Use a price from 0.01 to 99999.99 in quotes, without a currency sign.',
      stock: 'Use a whole stock count between 0 and 999999.',
      taxPercent: 'Enter the tax percentage as text, from 0 to 99.99.',
      included: 'Choose whether prices include tax.',
      currency: 'Choose a supported currency.',
      footer: 'Use a one-line thank you of up to 80 characters.',
      products: 'Include 1 to 40 products.'
    }
    throw Error(
      (typeof path[1] === 'number' ? 'Product ' + (path[1] + 1) + '. ' : '') +
        (help[field] || 'Use a Merchant Tools shop draft, version 1.')
    )
  }
  const seen = new Set()
  for (const p of parsed.data.products) {
    const key = p.name.toLowerCase()
    check(!seen.has(key), 'Give each product a different name, including any size or flavour.')
    seen.add(key)
  }
  return parsed.data
}
export function readShopDraft(text: string) {
  check(text.length <= 64000, 'Use a shop draft under 64 KB.')
  let raw: unknown
  try {
    raw = JSON.parse(text.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, '$1'))
  } catch {
    throw Error('Copy the complete answer from the first { to the last }, without any explanation.')
  }
  return validateDraft(raw)
}
export function draftSettings(d: ShopDraft): Settings {
  return { name: d.name, currency: d.currency, included: d.included, tax: parseAmount(d.taxPercent), footer: d.footer }
}
export function draftItems(d: ShopDraft, config: Settings, existing: Item[], newId: () => string): Item[] {
  const shop = draftSettings(d)
  check(
    config.currency === shop.currency && config.tax === shop.tax && config.included === shop.included,
    'Currency or tax differs from this shop. Check your draft before importing.'
  )
  const names = new Set(existing.map(i => i.name.trim().toLowerCase()))
  return d.products.map(({ name, category, price, stock }) => {
    check(!names.has(name.toLowerCase()), 'A product with this name exists. Check stock before importing again.')
    return { name, category, price: parseAmount(price), stock, barcode: '', id: newId() }
  })
}
