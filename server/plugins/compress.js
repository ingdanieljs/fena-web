import { promisify } from "node:util";
import { brotliCompress, constants, gzip } from "node:zlib";

// Comprime el HTML que Nuxt renderiza en cada petición (brotli o gzip, según
// lo que acepte el navegador). Los archivos de .output/public ya van
// precomprimidos (compressPublicAssets), pero el HTML de las páginas que no
// se pre-generan salía sin comprimir: unas 4 veces más bytes.
const brotli = promisify(brotliCompress);
const gz = promisify(gzip);
const MIN_BYTES = 1024;

export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook("render:response", async (response, { event }) => {
    if (typeof response.body !== "string" || response.body.length < MIN_BYTES) return;
    if (response.headers?.["content-encoding"]) return;
    const accepted = getRequestHeader(event, "accept-encoding") ?? "";
    const encoding = /\bbr\b/.test(accepted) ? "br" : /\bgzip\b/.test(accepted) ? "gzip" : null;
    if (!encoding) return;

    const body = Buffer.from(response.body);
    response.body = encoding === "br"
      ? await brotli(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 5, [constants.BROTLI_PARAM_SIZE_HINT]: body.length } })
      : await gz(body, { level: 6 });
    response.headers = { ...response.headers, "content-encoding": encoding, vary: "accept-encoding" };
  });
});
