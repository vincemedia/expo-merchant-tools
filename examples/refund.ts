import { createMerchant } from '../packages/payments'
import { verifiedRefund } from '../packages/accounting/refunds'

async function main() {
  const [id, externalRefundId, amount, reason] = process.argv.slice(2)
  const api = createMerchant({ url: process.env.STORE_URL!, token: process.env.POS_API_TOKEN! })
  if (!id) throw Error('Pass a payment ID, refund reference, amount and reason, or a request ID for review.')
  if (externalRefundId) {
    const request = await api.requestRefund({ paymentId: id, externalRefundId, amount: Number(amount), reason })
    console.log({ id: request.id, status: request.status })
    return
  }
  const request = await api.getRefund(id)
  if (request.status !== 'approved') return console.log({ id, status: request.status })
  if (!process.env.MERCHANT_ID) throw Error('Set the pinned merchant identity.')
  console.log(
    JSON.stringify(await verifiedRefund(await api.getPayment(request.paymentId), request, process.env.MERCHANT_ID))
  )
}
void main()
