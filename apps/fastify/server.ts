import { x402 } from "@kite-01/x402/fastify";
import {
  landing,
  markdown,
  markdownHeaders,
  page,
  wantsHtml,
  x402Options,
} from "../../shared/index.ts";
import Fastify from "fastify";

const app = Fastify();

app.get("/", async (_request, reply) => {
  return reply.type("text/html").send(landing());
});

app.get(
  "/article",
  { preHandler: x402(x402Options(process.env)) },
  async (request, reply) => {
    return wantsHtml(request.headers.accept)
      ? reply.type("text/html").send(page())
      : reply.headers(markdownHeaders).send(markdown);
  },
);

const port = Number(process.env.PORT ?? 3003);
await app.listen({ port, host: "0.0.0.0" });
console.log(`Fastify on http://localhost:${port}`);
