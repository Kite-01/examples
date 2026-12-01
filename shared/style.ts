// The blog's design: Geist, a yellow halftone hero, and a quiet article column.
export const style = `
:root {
  --ink: #0a0a0a;
  --ink-muted: #5c5b56;
  --ink-subtle: #8f8d86;
  --paper: #f4f3ef;
  --surface: #ffffff;
  --line: #e1dfd7;
  --yellow: #fcc101;
  --font-sans: Geist, system-ui, sans-serif;
  --font-mono: "Geist Mono", ui-monospace, monospace;
  --gutter: 24px;
}
*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 0;
  background: var(--paper);
  color: var(--ink);
  font: 400 18px / 1.6 var(--font-sans);
  -webkit-font-smoothing: antialiased;
}
a { color: inherit; text-underline-offset: 3px; }
::selection { background: var(--yellow); }
.wrap { max-width: 1200px; margin: 0 auto; padding: 0 var(--gutter); }

.site-header { border-bottom: 1px solid var(--line); }
.site-header .wrap { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 64px; }
.logo { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; font-size: 19px; letter-spacing: -0.03em; text-decoration: none; }
.logo::before { content: ""; width: 14px; height: 14px; border-radius: 4px; background: var(--yellow); box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.12); }
.badge {
  display: inline-flex; align-items: center; gap: 8px; padding: 8px 12px;
  font: 500 12px / 1 var(--font-mono); text-transform: uppercase; letter-spacing: 0.06em;
  background: var(--surface); border: 1px solid var(--line); border-radius: 999px;
}
.badge::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--yellow); box-shadow: 0 0 0 3px rgb(252 193 1 / 0.25); }

.hero { position: relative; overflow: hidden; background: var(--yellow); border-block: 1px solid rgb(0 0 0 / 0.08); }
.hero::after {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background-image: radial-gradient(rgb(10 10 10 / 0.16) 1.2px, transparent 1.6px);
  background-size: 14px 14px;
  -webkit-mask-image: linear-gradient(to left, #000 0%, transparent 65%);
  mask-image: linear-gradient(to left, #000 0%, transparent 65%);
}
.hero .wrap { position: relative; z-index: 1; padding-block: 96px; }
.paid { display: inline-block; margin: 0 0 24px; padding: 4px 12px; border-radius: 999px; background: var(--ink); color: var(--yellow); font: 500 12px / 1.4 var(--font-mono); text-transform: uppercase; letter-spacing: 0.06em; }
h1 { max-width: 14ch; margin: 0; font-weight: 500; font-size: clamp(40px, 6vw, 80px); letter-spacing: -0.04em; line-height: 0.98; text-wrap: balance; }

.layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 64px; padding-block: 64px 96px; }
.note { position: sticky; top: 24px; padding: 24px; background: var(--surface); border: 1px solid var(--line); border-radius: 14px; font-size: 15px; color: var(--ink-muted); }
.note strong { display: block; margin-bottom: 8px; color: var(--ink); font-weight: 500; }
.note p { margin: 0; }

article { max-width: 680px; min-width: 0; }
article > :first-child { margin-top: 0; }
article p, article ul, article ol { margin: 0 0 24px; }
article h2 { margin: 64px 0 16px; font-weight: 500; font-size: 34px; letter-spacing: -0.04em; line-height: 1.05; }
article a { text-decoration-color: var(--yellow); text-decoration-thickness: 2px; }
article a:hover { text-decoration-color: var(--ink); }
article code { font: 400 0.86em var(--font-mono); }
article :not(pre) > code { background: var(--surface); border: 1px solid var(--line); border-radius: 6px; padding: 1px 6px; }
article pre { margin: 0 0 24px; padding: 24px; overflow-x: auto; background: var(--ink); color: var(--paper); border-radius: 14px; font-size: 15px; line-height: 1.6; }

.site-footer { border-top: 1px solid var(--line); }
.site-footer .wrap { display: flex; justify-content: space-between; gap: 16px; padding-block: 32px; font-size: 14px; color: var(--ink-muted); }

@media (max-width: 900px) {
  .layout { grid-template-columns: minmax(0, 1fr); gap: 48px; padding-top: 48px; }
  .note { position: static; }
  .hero .wrap { padding-block: 64px; }
}
@media (max-width: 480px) {
  :root { --gutter: 16px; }
  body { font-size: 17px; }
  .hero .wrap { padding-block: 48px; }
  article h2 { font-size: 28px; }
  article pre { margin-inline: calc(var(--gutter) * -1); border-radius: 0; }
  .site-footer .wrap { flex-direction: column; }
}
`;
