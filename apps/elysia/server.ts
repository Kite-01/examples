import { x402 } from "@kite-01/x402/elysia";
import {
  markdown,
  markdownHeaders,
  page,
  wantsHtml,
  x402Options,
} from "@examples/shared";
import { Elysia } from "elysia";

const app = new Elysia().get(
  "/",
  ({ request }) => {
    return wantsHtml(request.headers.get("accept"))
      ? new Response(page(), {
          headers: { "content-type": "text/html; charset=utf-8" },
        })
      : new Response(markdown, { headers: markdownHeaders });
  },
  { beforeHandle: x402(x402Options(process.env)) },
);

// Vercel serves the default export itself
export default app;

if (!process.env.VERCEL) {
  const port = Number(process.env.PORT ?? 3004);
  app.listen(port);
  console.log(`Elysia on http://localhost:${port}`);
}
