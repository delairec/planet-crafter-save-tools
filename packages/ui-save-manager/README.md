# ui-save-manager

The web interface of the Planet Crafter save tools, a [Solid 2](https://github.com/solidjs/solid) application rendered
by the server. It consumes the controllers of `core-mapping` and holds no business rule.

| Piece                                                                        | What it does                                                                                                                                                     |
|------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [`@solidjs/vite-plugin`](https://www.npmjs.com/package/@solidjs/vite-plugin) | Generates the server and client entries from `src/app.tsx` and `src/Document.tsx`, and runs `src/middleware.ts`, which sends the site headers, on every request. |
| [`filesystem-routing`](https://www.npmjs.com/package/filesystem-routing)     | Turns each file of `src/routes/` into a page.                                                                                                                    |
| [`nitro`](https://nitro.build)                                               | Builds the server, as a Node server or as a Netlify function.                                                                                                    |

The commands run from the root of the repository; the [development guide](../../docs/wiki/development.md) describes them.
