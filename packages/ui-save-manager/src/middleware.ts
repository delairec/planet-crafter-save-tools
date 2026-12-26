import {type StartMiddleware} from "@solidjs/vite-plugin";
import {allowScriptsCarryingNonce, drawScriptNonce} from "~/lib/scriptNonce";

const contentSecurityPolicyHeader = "Content-Security-Policy";

/**
 * Sends the content security policy of `public/_headers` on the document, allowing the inline
 * scripts Solid writes into it by a nonce drawn for that document alone.
 */
const allowTheInlineScripts: StartMiddleware = async (event, next) => {
  const nonce = drawScriptNonce();
  event.nonce = nonce;
  const response = await next();
  response.headers.set(contentSecurityPolicyHeader, allowScriptsCarryingNonce(import.meta.env.SITE_CONTENT_SECURITY_POLICY, nonce));

  return response;
};

export default allowTheInlineScripts;
