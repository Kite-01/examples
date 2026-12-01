import { x402Client, x402HTTPClient } from "@x402/core/client";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { createEd25519Signer } from "@x402/stellar";
import { ExactStellarScheme } from "@x402/stellar/exact/client";
import { privateKeyToAccount } from "viem/accounts";

const url = process.argv[2] ?? "http://localhost:3001";
const { STELLAR_SECRET, EVM_PRIVATE_KEY, KITE_NETWORK } = process.env;

const client = new x402Client().setSpendControls(false);

if (STELLAR_SECRET) {
  const network =
    KITE_NETWORK === "mainnet" ? "stellar:pubnet" : "stellar:testnet";
  client.register(
    "stellar:*",
    new ExactStellarScheme(createEd25519Signer(STELLAR_SECRET, network)),
  );
}

if (EVM_PRIVATE_KEY) {
  client.register(
    "eip155:*",
    new ExactEvmScheme(privateKeyToAccount(EVM_PRIVATE_KEY as `0x${string}`)),
  );
}

if (!STELLAR_SECRET && !EVM_PRIVATE_KEY) {
  throw new Error(
    "Set STELLAR_SECRET or EVM_PRIVATE_KEY in the repository's .env",
  );
}

const http = new x402HTTPClient(client);

const unpaid = await fetch(url);
if (unpaid.status !== 402) {
  throw new Error(`Expected 402 from ${url}, got ${unpaid.status}`);
}

const required = http.getPaymentRequiredResponse(
  (name) => unpaid.headers.get(name),
  await unpaid.json(),
);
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
