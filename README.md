# Kite examples

A short article sold for $0.01 with [x402](https://www.x402.org), settled by [Kite](https://github.com/Kite-01/server), on six stacks. One URL serves both kinds of reader:

- **A person** opening it in a browser gets a paywall: pick a chain, connect a wallet, pay, and the article loads.
- **An agent** gets `402 Payment Required` as JSON, pays with any x402 client, and gets the article as Markdown.

Each server is one route behind [`@kite-01/x402`](https://github.com/Kite-01/monorepo/tree/main/packages/x402), with [`@kite-01/paywall`](https://github.com/Kite-01/monorepo/tree/main/packages/paywall) as the page browsers get.

| Stack              | Folder                                                          | Port |
| ------------------ | --------------------------------------------------------------- | ---- |
| Hono               | [`apps/hono`](apps/hono/server.ts)                              | 3001 |
| Express            | [`apps/express`](apps/express/server.ts)                        | 3002 |
| Fastify            | [`apps/fastify`](apps/fastify/server.ts)                        | 3003 |
| Elysia             | [`apps/elysia`](apps/elysia/server.ts)                          | 3004 |
| Next.js            | [`apps/nextjs`](apps/nextjs/app/route.ts)                       | 3005 |
| Cloudflare Workers | [`apps/cloudflare-worker`](apps/cloudflare-worker/src/index.ts) | 3006 |

[`shared`](shared) holds what they have in common: the article, its page, and the x402 settings. [`apps/agent`](apps/agent/agent.ts) pays any of them as an agent would.

## Set up

You need [Bun](https://bun.sh), and a Kite server with an app that takes x402 payments on at least one chain, plus an API key for it with the `x402`, `quotes:write` and `Transfer:Read` scopes.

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

**As a person**, open the example's URL, such as <http://localhost:3001>. On testnet you need the chain's settlement token: [Circle's faucet](https://faucet.circle.com) has USDC for EVM testnets and Stellar. A Stellar account needs XLM from [Friendbot](https://lab.stellar.org/account/fund) and a USDC trustline first.

**As an agent**, see the 402:

```sh
curl -i http://localhost:3001
```

Then pay it. Put a Stellar secret key in `STELLAR_SECRET` or an EVM private key in `EVM_PRIVATE_KEY`, holding the settlement token, then:

```sh
cd apps/agent
bun run start http://localhost:3001
```

It prints the settlement transaction and the article as Markdown.

## Deploy

There's no build step except for Next.js: Bun runs the TypeScript as it is. Each server listens on `PORT` when the host sets one, and every example reads its settings from environment variables, so set `KITE_URL`, `KITE_API_KEY_ID`, `KITE_PRIVATE_KEY`, and optionally `PRICE` and `CURRENCY`, on the host instead of a `.env`.

The apps import `shared` from the repository, so deploy from the whole repository with the app's folder as the root directory, not the folder alone.

### Render

Create one **Web Service** per app:

| Setting        | Value                                                             |
| -------------- | ----------------------------------------------------------------- |
| Language       | Node                                                              |
| Root Directory | `apps/hono` (or `express`, `fastify`, `elysia`, `nextjs`)         |
| Build Command  | `bun install`, or `bun install && bun run build` for Next.js      |
| Start Command  | `bun run start`                                                   |
| Environment    | The variables above, and `BUN_VERSION` (such as `1.4.5`)          |
| Build Filters  | `apps/hono/**` and `shared/**`, so a change to `shared` redeploys |

`BUN_VERSION` is needed because `bun.lock` is at the repository's root, not in the app's folder, which is where Render looks for it.

### Vercel

Import the repository once per app, with the app's folder as the **Root Directory**. Vercel detects Next.js, and Express, Hono, Fastify and Elysia from `server.ts`, so there's nothing to configure beyond the environment variables. Keep **Include files outside the root directory** on, for `shared`.

On Vercel, Elysia is served from its default export rather than `listen`, which `server.ts` skips there.

### Cloudflare Workers

Wrangler reads the `.env` only for `wrangler dev`. For a deployed Worker, set the same values on Cloudflare:

```sh
cd apps/cloudflare-worker
bunx wrangler secret put KITE_PRIVATE_KEY   # and KITE_API_KEY_ID
bun run deploy
```

Set `KITE_URL`, `PRICE` and `CURRENCY` as variables, in `wrangler.jsonc` or the dashboard.

## Limits

- **Each payment unlocks one request.** Reloading the article asks for a new payment; a real site would start a session once the route runs.
- **The price must cover Kite's fees.** A chain whose fees are more than the price isn't offered.
- **On mainnet, payments are real money.** The Kite server at `KITE_URL` decides the network.
