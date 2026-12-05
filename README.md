# Kite examples

A short article sold for $0.01 with [x402](https://www.x402.org), settled by [Kite](https://github.com/Kite-01/server), on six stacks. One URL serves both kinds of reader:

- **A person** opening it in a browser gets a paywall: pick a chain, connect a wallet, pay, and the article loads.
- **An agent** gets `402 Payment Required` as JSON, pays with any x402 client, and gets the article as Markdown.

Each server is one route behind [`@kite-01/x402`](https://github.com/Kite-01/monorepo/tree/main/packages/x402), with [`@kite-01/paywall`](https://github.com/Kite-01/monorepo/tree/main/packages/paywall) as the page browsers get.

| Stack              | Folder                                                          | Port | Live                                   |
| ------------------ | --------------------------------------------------------------- | ---- | -------------------------------------- |
| Hono               | [`apps/hono`](apps/hono/server.ts)                              | 3001 | <https://hono.paywall.usekite.tech>    |
| Express            | [`apps/express`](apps/express/server.ts)                        | 3002 | <https://express.paywall.usekite.tech> |
| Fastify            | [`apps/fastify`](apps/fastify/server.ts)                        | 3003 |                                        |
| Elysia             | [`apps/elysia`](apps/elysia/server.ts)                          | 3004 | <https://elysia.paywall.usekite.tech>  |
| Next.js            | [`apps/nextjs`](apps/nextjs/app/article/route.ts)               | 3005 | <https://nextjs.paywall.usekite.tech>  |
| Cloudflare Workers | [`apps/cloudflare-worker`](apps/cloudflare-worker/src/index.ts) | 3006 | <https://worker.paywall.usekite.tech>  |

The live ones run on Kite's testnet.

[`shared`](shared) holds what they have in common: the article, its page, and the x402 settings. [`apps/agent`](apps/agent/agent.ts) pays any of them as an agent would.

## Set up

You need [Bun](https://bun.sh), and a Kite server with an app that takes x402 payments on at least one chain, plus an API key for it with the `x402`, `quotes:write` and `Transfer:Read` scopes.

Each 402 is an x402 quote (`channel: "x402"`), which Kite opens only where x402 is on for the chain, for the app, and for the app on that chain. A chain where it's off is left out of the 402, with Kite's reason in the server's log.

```sh
bun install
cp .env.example .env   # fill in KITE_URL and the API key
```

Every example reads this one `.env`.

## Run one

```sh
cd apps/hono   # or express, fastify, elysia, cloudflare-worker
bun run dev
```

Next.js builds first:

```sh
cd apps/nextjs
bun run build && bun run start
```

## Try it

**As a person**, open the example's URL, such as <http://localhost:3001>, and press **Read article**: `/` is a free landing page, and `/article` is the x402 resource. On testnet you need the chain's settlement token: [Circle's faucet](https://faucet.circle.com) has USDC for EVM testnets and Stellar. A Stellar account needs XLM from [Friendbot](https://lab.stellar.org/account/fund) and a USDC trustline first.

**As an agent**, see the 402:

```sh
curl -i http://localhost:3001/article
```

Then pay it. Put a Stellar secret key in `STELLAR_SECRET` or an EVM private key in `EVM_PRIVATE_KEY`, holding the settlement token, then:

```sh
cd apps/agent
bun run start http://localhost:3001/article
```

It prints the settlement transaction and the article as Markdown.
