# Paywall: one URL that people and agents can both pay

A short article behind x402, settled by [Kite](https://github.com/Kite-01/server):

- **A person** who opens it in a browser gets `402 Payment Required` as a page. They pick a chain, connect a wallet, approve the payment and the article loads. No checkout, no payment link.
- **An agent** that requests the same URL gets the 402 as JSON and pays with any x402 client.

The page is [`@kite-01/paywall`](https://github.com/Kite-01/monorepo/tree/main/packages/paywall), passed to [`@kite-01/x402`](https://github.com/Kite-01/monorepo/tree/main/packages/x402)'s middleware as `paywall`. Its chains are the ones the Kite app takes x402 payments on, each priced in its own settlement token:

| Chains          | Wallets                                                            |
| --------------- | ------------------------------------------------------------------ |
| Every EVM chain | RainbowKit: MetaMask, Rabby, Coinbase Wallet or any browser wallet |
| Stellar         | Freighter, xBull, Hana, Albedo, through Stellar Wallets Kit        |
| Gno.land        | Adena                                                              |

NEAR is offered to agents only: NEAR's browser wallets don't sign the delegate actions its x402 payments are.

## Run it

You need [Bun](https://bun.sh), and for each network you want, a Kite server with an app that takes x402 payments on at least one chain, and an API key for it with the `x402`, `quotes:write` and `Transfer:Read` scopes.

```sh
bun install
cp .env.example .env   # fill in KITE_TESTNET_* and/or KITE_MAINNET_*
bun run dev
```

Open <http://localhost:3000>. A network whose Kite server isn't set has its button turned off.

## Try it

**As a person**, click **Unlock article (Testnet)**. On testnet you need the chain's settlement token: [Circle's faucet](https://faucet.circle.com) has USDC for EVM testnets and Stellar. A Stellar account needs XLM from [Friendbot](https://lab.stellar.org/account/fund) and a USDC trustline first; Kite pays the fee.

**As an agent**, see the 402:

```sh
curl -i http://localhost:3000/article/testnet
```

Then pay it with `agent.ts`, which uses the official x402 client. Put a Stellar secret key in `STELLAR_SECRET` or an EVM private key in `EVM_PRIVATE_KEY`, holding the settlement token, then:

```sh
bun run agent testnet
```

It prints the settlement transaction and the article as Markdown.

## How it's put together

```ts
app.get(
  "/article/testnet",
  x402({
    baseUrl: env.KITE_TESTNET_URL,
    auth: { apiKeyId, privateKey },
    price: "0.01",
    currency: "USD",
    description: "The page pays for itself",
    paywall: paywall({ appName: "Kite paywall", testnet: true }),
  }),
  (c) => c.html(article),
);
```

- The middleware tells a browser from an agent the way `@x402/core` does: it accepts `text/html` and its user agent says `Mozilla`.
- The paywall's script loads from jsDelivr by default. This example serves it itself from `node_modules/@kite-01/paywall/dist/browser`, with `scriptUrl`, so it doesn't depend on a CDN.
- Each network is its own route and its own Kite server, because a Kite server runs on testnet or mainnet.

## Limits

- **Each payment unlocks one request.** Reloading the article asks for a new payment. A real site would set a session once the route runs.
- **The price must cover Kite's fees.** A chain whose fees are more than the price isn't offered, so at $0.01 some mainnet chains may be missing.
- **On mainnet, people spend real money.**
