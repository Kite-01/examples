import { marked } from "marked";
import { markdown, title } from "./article.ts";
import { style } from "./style.ts";

const body = marked.parse(markdown.replace(/^# .+\n/, "")) as string;

/** The free landing page: one button to the paid article. */
export const landing = () => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..600&display=swap" />
    <style>${style}</style>
  </head>
  <body class="center">
    <a class="button" href="/article">Read article (testnet)</a>
  </body>
</html>
`;

/** The article as a person sees it once they've paid. */
export const page = () => `<!doctype html>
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
      </div>
    </header>

    <section class="hero">
      <div class="wrap">
        <h1>${title}</h1>
      </div>
    </section>

    <div class="wrap layout">
      <article>${body}</article>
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
