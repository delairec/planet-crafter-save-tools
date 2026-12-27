/// <reference types="vite/client" />
/// <reference types="filesystem-routing/types" />

interface ImportMetaEnv {
  /** The content security policy of `public/_headers`, set at build time by `vite.config.ts`. */
  readonly SITE_CONTENT_SECURITY_POLICY: string;
  /** The other headers of `public/_headers`, by name, set at build time by `vite.config.ts`. */
  readonly OTHER_SITE_HEADERS: Record<string, string>;
}
