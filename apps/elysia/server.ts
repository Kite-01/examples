import { x402 } from "@kite-01/x402/elysia";
import {
  markdown,
  markdownHeaders,
  page,
  wantsHtml,
  x402Options,
} from "@examples/shared";
import { Elysia } from "elysia";

new Elysia()
  .get(
    "/",
    ({ request }) => {
      return wantsHtml(request.headers.get("accept"))
        ? new Response(page("Elysia", process.env.KITE_NETWORK), {
            headers: { "content-type": "text/html; charset=utf-8" },
          })
        : new Response(markdown, { headers: markdownHeaders });
    },
    { beforeHandle: x402(x402Options(process.env)) },
  )
  .listen(3004);

console.log("Elysia on http://localhost:3004");
