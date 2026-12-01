import { marked } from "marked";
import { markdown, title } from "./article";
import { style } from "./style";

const body = marked.parse(markdown.replace(/^# .+\n/, "")) as string;

/** The article as a person sees it once they've paid. */
export const page = (stack: string, network = "testnet") => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..600&family=Geist+Mono:wght@400..500&display=swap" />
    <style>${style}</style>
  </head>
  <body>
    <header class="site-header">
      <div class="wrap">
        <a class="logo" href="/">Kite blog</a>
        <span class="badge">${network}</span>
      </div>
    </header>

    <section class="hero">
      <div class="wrap">
        <p class="paid">Paid with x402</p>
        <h1>${title}</h1>
      </div>
    </section>

    <div class="wrap layout">
      <article>${body}</article>
      <aside>
        <div class="note">
          <strong>Served by ${stack}</strong>
          <p>An agent gets this article as Markdown from the same URL, after paying the same way.</p>
        </div>
      </aside>
    </div>

    <footer class="site-footer">
      <div class="wrap">
        <a class="logo" href="/">Kite blog</a>
        <span>Thanks for reading.</span>
      </div>
    </footer>
  </body>
</html>
`;
