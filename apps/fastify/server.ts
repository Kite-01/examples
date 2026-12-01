import { x402 } from "@kite-01/x402/fastify";
import {
  markdown,
  markdownHeaders,
  page,
  wantsHtml,
  x402Options,
} from "@examples/shared";
import Fastify from "fastify";

const app = Fastify();

app.get(
  "/",
  { preHandler: x402(x402Options(process.env)) },
  async (request, reply) => {
    return wantsHtml(request.headers.accept)
      ? reply.type("text/html").send(page("Fastify", process.env.KITE_NETWORK))
      : reply.headers(markdownHeaders).send(markdown);
  },
);

await app.listen({ port: 3003 });
console.log("Fastify on http://localhost:3003");
