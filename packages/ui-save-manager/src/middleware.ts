import {type StartMiddleware} from "@solidjs/vite-plugin";
import {allowScriptsCarryingNonce, drawScriptNonce} from "~/lib/scriptNonce";

const contentSecurityPolicyHeader = "Content-Security-Policy";

const sendTheSiteHeaders: StartMiddleware = async (event, next) => {
  const nonce = drawScriptNonce();
  event.nonce = nonce;
  const response = await next();
  for (const [headerName, headerValue] of Object.entries(import.meta.env.OTHER_SITE_HEADERS)) {
    response.headers.set(headerName, headerValue);
  }
  response.headers.set(contentSecurityPolicyHeader, allowScriptsCarryingNonce(import.meta.env.SITE_CONTENT_SECURITY_POLICY, nonce));

  return response;
};

export default sendTheSiteHeaders;
