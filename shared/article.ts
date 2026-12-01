export const title = "The page pays for itself";

export const markdown = `# ${title}

You're reading this because you paid for it. A minute ago this URL answered \`402 Payment Required\`, and your browser got a page instead of an error: the chains this site takes, a wallet to connect, and a price.

## One URL, two kinds of reader

An agent that requests the same URL gets the 402 as JSON, in the [x402](https://www.x402.org) format: one offer per chain. It signs one and repeats the request. No browser, no checkout, no account.

A person gets the paywall. It reads the same offers, connects a wallet for the chain they pick, and signs the same kind of payment an agent would. Then it repeats the request, exactly as the agent does, and shows what comes back.

## The payer only signs

On EVM chains the payment is an EIP-3009 authorization, and on Stellar a signed authorization for one token transfer. Kite, the facilitator, checks it and settles it on-chain, paying the gas. Gno.land is the exception: the payment is a signed bank send, and the payer pays its small fee in GNOT.

## What the seller wrote

One middleware on one route:

\`\`\`ts
app.get("/", x402({ baseUrl, auth, price: 0.01, currency: "USD", paywall: paywall() }), handler);
\`\`\`

The chains come from the Kite app: turn one on and it shows up here, priced in its own token.
`;
