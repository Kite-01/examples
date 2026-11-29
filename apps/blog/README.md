# Blog: ads for people, x402 for agents

One blog post about Kite, served two ways:

- **A person** opening it in a browser gets a normal page with ad slots.
- **An agent** requesting it gets `402 Payment Required`. It pays a few cents' worth of any token Kite offers with any x402 client and gets the post as Markdown, without ads.

The blog is the seller. [Kite](https://github.com/Kite-01/server) is its x402 facilitator: it only verifies and settles the payment, through [`@kite-01/x402`](https://github.com/Kite-01/monorepo/tree/main/packages/x402).

## Run it

You need:

- [Bun](https://bun.sh).
- A Kite server URL, with an app on it that takes x402 payments on at least one chain (USDC on Stellar testnet, for example).
- An API key for that app with the `x402`, `quotes:write` and `Transfer:Read` scopes.

Then, in this folder:

```sh
bun install
cp .env.example .env   # fill in KITE_URL, KITE_NETWORK and the API key
bun run dev
```

## Try it

As a person, open <http://localhost:3000>.

As an agent, see the 402 first:

```sh
curl -i http://localhost:3000
```

Then pay for it. `agent.ts` uses the official x402 client (`@x402/core` with the Stellar scheme). Put a Stellar secret key that holds USDC in `STELLAR_SECRET`, then:

```sh
bun run agent
```

It prints the settlement transaction and the post. On testnet, fund a key with [Friendbot](https://friendbot.stellar.org), add a USDC trustline and get USDC from [Circle](https://faucet.circle.com).

## Testnet and mainnet

`KITE_NETWORK` must match what the server at `KITE_URL` runs on. It only sets the "Running on …" badge and the `X-Kite-Network` header, so nothing checks it for you. On mainnet, agents spend real money.

## Limits

- **Browser detection is a demo signal.** A request that accepts `text/html` reads for free. Any client can claim to be a browser, so this charges well-behaved agents, not scrapers.
- **The price must cover Kite's fees.** A chain whose fees are more than the price is refused when the quote is made, and isn't offered.
