import { x402Client, x402HTTPClient } from "@x402/core/client";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { createEd25519Signer } from "@x402/stellar";
import { ExactStellarScheme } from "@x402/stellar/exact/client";
import { privateKeyToAccount } from "viem/accounts";

const network = process.argv[2] === "mainnet" ? "mainnet" : "testnet";
const base = process.argv[3] ?? `http://localhost:${process.env.PORT ?? 3000}`;
const url = `${base}/article/${network}`;

const client = new x402Client().setSpendControls(false);

if (process.env.STELLAR_SECRET) {
  const stellar = network === "mainnet" ? "stellar:pubnet" : "stellar:testnet";
  client.register(
    "stellar:*",
    new ExactStellarScheme(
      createEd25519Signer(process.env.STELLAR_SECRET, stellar),
    ),
  );
}

if (process.env.EVM_PRIVATE_KEY) {
  const account = privateKeyToAccount(
    process.env.EVM_PRIVATE_KEY as `0x${string}`,
  );
  client.register("eip155:*", new ExactEvmScheme(account));
}

if (!process.env.STELLAR_SECRET && !process.env.EVM_PRIVATE_KEY) {
  throw new Error("Set STELLAR_SECRET or EVM_PRIVATE_KEY in .env to continue");
}

const http = new x402HTTPClient(client);

const unpaid = await fetch(url);
if (unpaid.status !== 402) {
  throw new Error(`Expected 402, got ${unpaid.status}`);
}

const required = http.getPaymentRequiredResponse(
  (name) => unpaid.headers.get(name),
  await unpaid.json(),
);

// the first offer this agent has a key for
const payment = await client.createPaymentPayload(required);
const pay = () =>
  fetch(url, { headers: http.encodePaymentSignatureHeader(payment) });

let paid = await pay();

// a payment still settling gets a 402 without new offers: send it again
for (
  let i = 0;
  paid.status === 402 && !paid.headers.has("PAYMENT-REQUIRED") && i < 5;
  i++
) {
  await Bun.sleep(2000);
  paid = await pay();
}

if (!paid.ok) {
  throw new Error(`Payment failed: ${paid.status} ${await paid.text()}`);
}

const settlement = http.getPaymentSettleResponse((name) =>
  paid.headers.get(name),
);

console.log(`Paid on ${settlement.network}: ${settlement.transaction}\n`);
console.log(await paid.text());
