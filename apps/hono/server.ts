import { x402 } from "@kite-01/x402/hono";
import {
  landing,
  markdown,
  markdownHeaders,
  page,
  wantsHtml,
  x402Options,
} from "../../shared/index.ts";
import { Hono } from "hono";

const app = new Hono();

app.get("/", (c) => c.html(landing()));

app.get("/article", x402(x402Options(process.env)), (c) => {
  return wantsHtml(c.req.header("accept"))
    ? c.html(page())
    : c.body(markdown, 200, markdownHeaders);
});

export default {
  port: Number(process.env.PORT ?? 3001),
  fetch: app.fetch,
  idleTimeout: 255,
};
