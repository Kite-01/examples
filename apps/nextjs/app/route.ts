import { landing } from "../../../shared/index.ts";

export const GET = () =>
  new Response(landing(), {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
