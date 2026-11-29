import { x402Client, x402HTTPClient } from "@x402/core/client";
import { createEd25519Signer } from "@x402/stellar";
import { ExactStellarScheme } from "@x402/stellar/exact/client";

const url = process.argv[2] ?? `http://localhost:${process.env.PORT ?? 3000}`;
const network =
  process.env.KITE_NETWORK === "mainnet" ? "stellar:pubnet" : "stellar:testnet";

if (!process.env.STELLAR_SECRET)
  throw new Error("Set STELLAR_SECRET in .env to continue");

const signer = createEd25519Signer(process.env.STELLAR_SECRET, network);
const client = new x402HTTPClient(
  new x402Client()
    .register("stellar:*", new ExactStellarScheme(signer))
    .setSpendControls(false),
);

const unpaid = await fetch(url);
if (unpaid.status !== 402) {
  throw new Error(`Expected 402, got ${unpaid.status}`);
}

const required = client.getPaymentRequiredResponse(
  (name) => unpaid.headers.get(name),
  await unpaid.json(),
);

const payment = await client.createPaymentPayload(required);

let paid = await fetch(url, {
  headers: client.encodePaymentSignatureHeader(payment),
});

for (
  let i = 0;
  paid.status === 402 && !paid.headers.has("PAYMENT-REQUIRED") && i < 5;
  i++
) {
  await Bun.sleep(2000);

  paid = await fetch(url, {
    headers: client.encodePaymentSignatureHeader(payment),
  });
}

if (!paid.ok) {
  throw new Error(`Payment failed: ${paid.status} ${await paid.text()}`);
}

const settlement = client.getPaymentSettleResponse((name) =>
  paid.headers.get(name),
);

console.log(`Paid on ${settlement.network}: ${settlement.transaction}\n`);
console.log(await paid.text());
