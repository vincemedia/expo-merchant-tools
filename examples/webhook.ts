import { createServer } from 'node:http'
import { createMerchant } from '@merchant-tools/payments'
import postgres from 'postgres'

// A minimal receiving POS. Register the expected order before sending it to the till.
async function start() {
  const sql = postgres(process.env.POS_DATABASE_URL!)
  const merchant = createMerchant({
    url: process.env.STORE_URL!,
    token: process.env.POS_API_TOKEN!,
    webhookSecret: process.env.WEBHOOK_SECRET!
  })
  await sql`CREATE TABLE IF NOT EXISTS example_orders(location text,external_id text,amount integer,currency text,paid_by uuid UNIQUE,PRIMARY KEY(location,external_id))`
  const row = { locationId: 'amsterdam-01', externalOrderId: 'ORDER-1042', amount: 1080, currency: 'EUR' }
  await sql`INSERT INTO example_orders(location,external_id,amount,currency) VALUES(${row.locationId},${row.externalOrderId},${row.amount},${row.currency}) ON CONFLICT DO NOTHING`
  merchant.on('payment.accepted', async p => {
    const current = await merchant.getPayment(p.id)
    if (
      current.status !== 'accepted' ||
      current.txid !== p.txid ||
      current.network !== process.env.POS_NETWORK ||
      p.mode !== 'integrated'
    )
      throw Error('Check payment')
    const result =
      await sql`UPDATE example_orders SET paid_by=${p.id} WHERE external_id=${current.externalOrderId} AND location=${current.locationId} AND amount=${current.amount} AND currency=${current.currency} AND (paid_by IS NULL OR paid_by=${p.id}) RETURNING paid_by`
    if (result.length !== 1) throw Error('Check order')
  })
  createServer(async (req, res) => {
    try {
      if (req.url !== '/events' || req.method !== 'POST') throw Error()
      const parts: Buffer[] = []
      let n = 0
      for await (const part of req) {
        n += part.length
        if (n > 150000) throw Error()
        parts.push(part)
      }
      await merchant.handleWebhook(
        Buffer.concat(parts).toString('utf8'),
        String(req.headers['x-mt-time']),
        String(req.headers['x-mt-signature'])
      )
      res.writeHead(204).end()
    } catch {
      res.writeHead(400).end()
    }
  }).listen(3020, '127.0.0.1')
  console.log((await merchant.createPayment(row)).id)
}
void start()
