import { serveStatic } from "@hono/bun";
import { marked } from "marked";
import { x402 } from "@kite-01/x402/hono";
import { Hono } from "hono";

const env = process.env;
const network = env.KITE_NETWORK;

if (!env.KITE_URL) throw new Error("Set KITE_URL in .env");
if (network !== "testnet" && network !== "mainnet")
  throw new Error("Set KITE_NETWORK to testnet or mainnet in .env");

const apiKeyId = env.KITE_API_KEY_ID;
const privateKey = env.KITE_PRIVATE_KEY;

if (!apiKeyId) throw new Error("Set KITE_API_KEY_ID in .env");
if (!privateKey) throw new Error("Set KITE_PRIVATE_KEY in .env");

const post = await Bun.file("post.md").text();
const [, title = "", body = ""] = post.match(/^# (.+)\n([\s\S]*)$/) ?? [];

const html = (marked.parse(body) as string)
  .replace(/&quot;.*?&quot;/g, '<span class="str">$&</span>')
  .replace(
    /(<h2>[\s\S]*?)(<h2>)/,
    `$1<div class="ad ad-mid"><strong>In the post</strong><span>300 x 250</span></div>$2`,
  );

const template = await Bun.file("template.html").text();
const page = (url: string) => {
  return template
    .replaceAll("{{title}}", title)
    .replaceAll("{{network}}", network)
    .replaceAll("{{url}}", url)
    .replace("{{post}}", html);
};

const isBrowser = (request: Request) => {
  return request.headers.get("accept")?.includes("text/html") ?? false;
};

const app = new Hono();

app.use("/brand/*", serveStatic({ root: "./public" }));
app.use("/fonts/*", serveStatic({ root: "./node_modules/geist/dist" }));

app.use("/", async (c, next) => {
  await next();
  c.header("X-Kite-Network", network);
});

app.get(
  "/",
  x402({
    currency: env.CURRENCY ?? "USD",
    price: env.PRICE ?? 0.5,
    baseUrl: env.KITE_URL,
    free: isBrowser,
    auth: {
      apiKeyId,
      privateKey,
    },
  }),
  (c) => {
    if (isBrowser(c.req.raw)) {
      return c.html(page(c.req.url));
    }

    return c.body(post, 200, {
      "content-type": "text/markdown; charset=utf-8",
    });
  },
);

export default {
  port: Number(env.PORT ?? 3000),
  fetch: app.fetch,
};
