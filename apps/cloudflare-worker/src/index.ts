import { x402 } from "@kite-01/x402";
import {
  landing,
  markdown,
  markdownHeaders,
  page,
  wantsHtml,
  x402Options,
} from "../../../shared/index.ts";

type Env = Record<string, string | undefined>;

let charge: ReturnType<typeof x402> | undefined;

export default {
  async fetch(request: Request, env: Env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/") {
      return new Response(landing(), {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
    if (pathname !== "/article") {
      return new Response("Not found", { status: 404 });
    }

    charge ??= x402(x402Options(env));
    const { response, headers } = await charge(request);
    if (response) {
      return response;
    }

    return wantsHtml(request.headers.get("accept"))
      ? new Response(page(), {
          headers: { ...headers, "content-type": "text/html; charset=utf-8" },
        })
      : new Response(markdown, { headers: { ...headers, ...markdownHeaders } });
  },
};
