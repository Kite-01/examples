import { x402 } from "@kite-01/x402/elysia";
import {
  landing,
  markdown,
  markdownHeaders,
  page,
  wantsHtml,
  x402Options,
} from "../../shared/index.ts";
import { Elysia } from "elysia";

const html = { "content-type": "text/html; charset=utf-8" };

const app = new Elysia()
  .get("/", () => new Response(landing(), { headers: html }))
  .get(
    "/article",
    ({ request }) => {
      return wantsHtml(request.headers.get("accept"))
        ? new Response(page(), { headers: html })
        : new Response(markdown, { headers: markdownHeaders });
    },
    { beforeHandle: x402(x402Options(process.env)) },
  );

export default app;

if (!process.env.VERCEL) {
  const port = Number(process.env.PORT ?? 3004);
  app.listen(port);
  console.log(`Elysia on http://localhost:${port}`);
}
