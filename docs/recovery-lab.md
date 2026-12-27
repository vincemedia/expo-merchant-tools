# Prove a payment survives a lost reply

A buyer approves order 1042. The gateway receives the transaction, but the reply disappears. The cashier needs the original result. Sending another invoice risks collecting twice.

## See the decision

Open the [playground](https://merchant-tools-docs.vercel.app/playground.html). Choose **Lost reply → Create checkout → Simulate approval**. The order stays pending with zero released. Choose **Recover receipt**, then **Replay event**. The order count stays at one. Start over and try **Conflicting transaction**. This time the order stays on hold.

The playground illustrates state changes in memory. It never signs an event. Use the next exercise to check actual service behaviour.

## Exercise the protocol

After [installing the project](getting-started.md#quick-start), start Docker and run these from the repository root.

```sh
npm run sandbox
npm run dev:commerce -- --smoke
```

Each command starts its own disposable database. Stop any interactive commerce lab first or set a free `LAB_PORT`. Look for these checks.

| Failure | Expected evidence | Exercise |
| --- | --- | --- |
| Two tills claim one order | Duplicate till blocked and one recovered signed payment | [Gateway fixture](../qa/gateway.ts) |
| The first webhook fails | Retry succeeds and the example ledger reconciles | [External POS test](../qa/gateway.ts) |
| Gateway reply is lost and visibility delayed | The same submission eventually yields one accepted checkout | [Hosted checkout test](../qa/gateway.ts) |
| An unused quote expires | Previous link stops working on renewal | [Lab assertions](../qa/simulator/commerce.ts) |
| The signed order no longer matches the saved total | Fulfilment handler refuses the mismatch | [Cart check](../examples/storefront.ts) |
| Settlement sync runs twice | One provider reference is recorded | [Settlement job](../server/settlements.ts) |
| A refund is altered or replayed | Only the original owner decision is accepted | [Refund checks](../server/refunds.ts) |

The lab simulates funding, network visibility, delivery and buyer behaviour. The [test record](../TESTING.md) separates those checks from hardware and wallet rehearsals. Repeat the failure with your own testnet system before production.

## When a real order stalls

Find the original order at its location. Record the payment ID and current state. Preserve any saved response. Check [delivery attempts](integrations.md#webhooks), [checkout status](checkout.md) and [owner recovery](pilot-operations.md#recover-a-shift). Never send private links, credentials or signed frames in a support ticket.
