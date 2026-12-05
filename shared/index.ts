import { paywall } from "@kite-01/paywall";
import type { X402Options } from "@kite-01/x402";
import { title } from "./article.ts";

export { markdown, title } from "./article.ts";
export { landing, page } from "./page.ts";

type Env = Record<string, string | undefined>;

/** The x402 settings every example shares, from the repository's `.env`. */
export const x402Options = (env: Env): X402Options => {
  const { KITE_URL, KITE_API_KEY_ID, KITE_PRIVATE_KEY } = env;
  if (!KITE_URL || !KITE_API_KEY_ID || !KITE_PRIVATE_KEY) {
    throw new Error(
      "Set KITE_URL, KITE_API_KEY_ID and KITE_PRIVATE_KEY in the repository's .env",
    );
  }

  return {
    baseUrl: KITE_URL,
    auth: { apiKeyId: KITE_API_KEY_ID, privateKey: KITE_PRIVATE_KEY },
    price: env.PRICE ?? "0.01",
    currency: env.CURRENCY ?? "USD",
    description: title,
    paywall: paywall(),
  };
};

/** A browser asks for HTML; an agent gets the Markdown. */
export const wantsHtml = (accept: string | null | undefined) => {
  return accept?.includes("text/html") ?? false;
};

export const markdownHeaders = {
  "content-type": "text/markdown; charset=utf-8",
};
