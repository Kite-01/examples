# One link that people and agents can both pay

Agents can now spend money. Plenty of tools govern what they're allowed to spend, but a merchant still has no simple way to get paid by one. Kite is an open-source crypto payment processor that a business runs itself, built around one idea: a payment link that both people and agents can pay.

## A person opens a checkout

A person who opens a Kite payment link sees a normal checkout. They connect a wallet, or send tokens to an address shown as a QR code or as text. Links are priced in a fiat currency, can carry line items and your own reference, and can be one-time or reusable.

## An agent gets a 402

An agent that requests the same link gets it as an HTTP `402 Payment Required` resource, in the [x402](https://www.x402.org) format. The answer lists one offer for each network the agent can pay on. The agent signs one and pays by repeating the request, with no browser and no UI.

```sh
curl -i -H "Accept: application/json" "$KITE_URL/pay/<link id>"
```

Kite is its own x402 facilitator. It verifies the signature and settles on-chain itself, so the agent only signs and never needs gas. On EVM chains the agent signs an EIP-3009 authorization. On NEAR it signs a delegated `ft_transfer`. On Stellar it signs a Soroban authorization for one token transfer. Gno.land is the one exception: there the agent pays its own gas, in GNOT.

## Any token in, one token out

The customer pays in any token on one of the business's chains. Payments in another token are swapped on the way, through Uniswap on EVM chains and through Rhea, Soroswap or GnoSwap on NEAR, Stellar and Gno.land. Swaps are priced from time-weighted averages where the pool keeps one, so a pool someone just moved can't skew a quote.

A business taking payments on several chains ends up with balances spread across all of them. With NEAR Intents, it can receive every payment as one token at one address, for example USDC on NEAR, whichever chain and token the customer paid with.

## One contract per payment

Each payment runs through its own Kite contract, at an address worked out from the transfer before anything is deployed. The contract settles the payment, pays the fees, or refunds the customer. Kite never holds the business's money: the contract pays the business, or pays NEAR Intents, which pays the business. A signed webhook tells the business's systems when a transfer changes status.

## This page is an example

You're reading this post on a blog that sells it to agents. A browser gets the page with ads. An agent gets `402 Payment Required`, pays a few cents in any token Kite offers it, and gets the post as Markdown, without the ads. Kite only verifies and settles the payment; the blog is the seller.

The blog tells people from agents by the `Accept` header: a request that accepts `text/html` is treated as a browser. That's a demo signal. Any client can claim to be a browser, so this charges well-behaved agents, not scrapers.
