import { serveStatic } from "@hono/bun";
import { paywall } from "@kite-01/paywall";
import { x402 } from "@kite-01/x402/hono";
import { Hono } from "hono";
import { marked } from "marked";

const env = process.env;

const Networks = ["testnet", "mainnet"] as const;
type Network = (typeof Networks)[number];

// A network is on when its Kite server and API key are set.
const kiteFor = (network: Network) => {
  const prefix = `KITE_${network.toUpperCase()}`;
  const baseUrl = env[`${prefix}_URL`];
  const apiKeyId = env[`${prefix}_API_KEY_ID`];
  const privateKey = env[`${prefix}_PRIVATE_KEY`];

  return baseUrl && apiKeyId && privateKey
    ? { baseUrl, auth: { apiKeyId, privateKey } }
    : null;
};

const kites = Object.fromEntries(Networks.map((n) => [n, kiteFor(n)]));
if (!Networks.some((n) => kites[n])) {
  throw new Error("Set KITE_TESTNET_* or KITE_MAINNET_* in .env");
}

const price = env.PRICE ?? "0.01";
const currency = env.CURRENCY ?? "USD";

const markdown = await Bun.file("article.md").text();
const [, title = "", body = ""] = markdown.match(/^# (.+)\n([\s\S]*)$/) ?? [];
const article = marked.parse(body) as string;

const layout = (content: string, pageTitle = "Kite paywall") => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${pageTitle}</title>
    <link rel="stylesheet" href="/style.css" />
  </head>
  <body>
    <header class="wrap header"><a class="logo" href="/">Kite paywall</a></header>
    <main class="wrap">${content}</main>
  </body>
</html>`;

const landing = () => {
  const button = (network: Network) => {
    const label = `Unlock article (${network === "testnet" ? "Testnet" : "Mainnet"})`;
    return kites[network]
      ? `<a class="button" href="/article/${network}">${label} →</a>`
      : `<span class="button off" title="Set KITE_${network.toUpperCase()}_* in .env">${label}</span>`;
  };

  return layout(`
    <h1>Try the paywall</h1>
    <p class="lead">This page sells a short article for ${new Intl.NumberFormat("en", { style: "currency", currency }).format(Number(price))}. Open it in your browser and you get a page to pay from; request it as an agent and you get an x402 402.</p>
    <div class="buttons">${button("testnet")}${button("mainnet")}</div>

    <h2>How it works</h2>
    <ol class="steps">
      <li>Open the article. The server answers <code>402 Payment Required</code> with a paywall, because your browser accepts HTML.</li>
      <li>Pick a chain the Kite app takes x402 payments on, and connect a wallet for it: MetaMask or another EVM wallet, Freighter or another Stellar wallet, or Adena on Gno.land.</li>
      <li>Approve the payment. You sign it; Kite verifies it and settles it on-chain, paying the gas (on Gno.land, you pay a small fee in GNOT).</li>
      <li>The page loads the article with your payment, and shows it.</li>
    </ol>

    <h2>As an agent</h2>
    <pre><code>curl -i ${"$"}URL/article/testnet
bun run agent testnet</code></pre>

    <h2>You'll need</h2>
    <ul>
      <li>On testnet, the settlement token on one of the chains: <a href="https://faucet.circle.com">Circle's faucet</a> has USDC for EVM testnets and Stellar. On Stellar, fund the account with <a href="https://lab.stellar.org/account/fund">Friendbot</a> and add a USDC trustline first.</li>
      <li>On mainnet, real money. The price is ${price} ${currency}, paid in each chain's settlement token.</li>
    </ul>
  `);
};

const app = new Hono();

app.use("/fonts/*", serveStatic({ root: "./node_modules/geist/dist" }));
app.get("/style.css", serveStatic({ path: "./public/style.css" }));
// The paywall's script, served from here rather than jsDelivr.
app.use(
  "/paywall/*",
  serveStatic({
    root: "./node_modules/@kite-01/paywall/dist/browser",
    rewriteRequestPath: (path) => path.replace(/^\/paywall/, ""),
  }),
);

app.get("/", (c) => c.html(landing()));

for (const network of Networks) {
  const kite = kites[network];
  if (!kite) continue;

  app.get(
    `/article/${network}`,
    x402({
      ...kite,
      price,
      currency,
      description: title,
      paywall: paywall({
        appName: "Kite paywall",
        testnet: network === "testnet",
        scriptUrl: "/paywall/paywall.js",
      }),
    }),
    (c) => {
      c.header("X-Kite-Network", network);

      // the paywall's own request accepts HTML too, so a person gets a page
      if (c.req.header("accept")?.includes("text/html")) {
        return c.html(
          layout(
            `<p class="paid">Paid on ${network}</p><article><h1>${title}</h1>${article}</article>`,
            title,
          ),
        );
      }

      return c.body(markdown, 200, {
        "content-type": "text/markdown; charset=utf-8",
      });
    },
  );
}

export default {
  port: Number(env.PORT ?? 3000),
  fetch: app.fetch,
};
