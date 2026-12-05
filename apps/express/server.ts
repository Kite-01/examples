import { x402 } from "@kite-01/x402/express";
import {
  landing,
  markdown,
  markdownHeaders,
  page,
  wantsHtml,
  x402Options,
} from "../../shared/index.ts";
import express from "express";

const app = express();

app.get("/", (_req, res) => {
  res.type("html").send(landing());
});

app.get("/article", x402(x402Options(process.env)), (req, res) => {
  if (wantsHtml(req.headers.accept)) {
    res.type("html").send(page());
  } else {
    res.set(markdownHeaders).send(markdown);
  }
});

const port = Number(process.env.PORT ?? 3002);
app.listen(port, () => console.log(`Express on http://localhost:${port}`));
