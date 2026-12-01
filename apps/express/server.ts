import { x402 } from "@kite-01/x402/express";
import {
  markdown,
  markdownHeaders,
  page,
  wantsHtml,
  x402Options,
} from "@examples/shared";
import express from "express";

const app = express();

app.get("/", x402(x402Options(process.env)), (req, res) => {
  if (wantsHtml(req.headers.accept)) {
    res.type("html").send(page("Express", process.env.KITE_NETWORK));
  } else {
    res.set(markdownHeaders).send(markdown);
  }
});

app.listen(3002, () => console.log("Express on http://localhost:3002"));
