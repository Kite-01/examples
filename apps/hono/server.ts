import { x402 } from "@kite-01/x402/hono";
import {
  markdown,
  markdownHeaders,
  page,
  wantsHtml,
  x402Options,
} from "@examples/shared";
import { Hono } from "hono";

const app = new Hono();

app.get("/", x402(x402Options(process.env)), (c) => {
  return wantsHtml(c.req.header("accept"))
    ? c.html(page())
    : c.body(markdown, 200, markdownHeaders);
});

export default {
  port: Number(process.env.PORT ?? 3001),
  fetch: app.fetch,
  // Kite settles while the paid request waits; Bun's default closes it after 10 seconds
  idleTimeout: 255,
};
