import { withX402 } from "@kite-01/x402/next";
import {
  markdown,
  markdownHeaders,
  page,
  wantsHtml,
  x402Options,
} from "@examples/shared";

const article = (request: Request) => {
  return wantsHtml(request.headers.get("accept"))
    ? new Response(page("Next.js", process.env.KITE_NETWORK), {
        headers: { "content-type": "text/html; charset=utf-8" },
      })
    : new Response(markdown, { headers: markdownHeaders });
};

// built on the first request, so `next build` doesn't need the .env
let handler: ReturnType<typeof withX402<Request, unknown>> | undefined;

export const GET = (request: Request, context: unknown) => {
  handler ??= withX402(x402Options(process.env), article);
  return handler(request, context);
};

export const dynamic = "force-dynamic";
