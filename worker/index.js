// Entry của Cloudflare Worker. Chỉ được export default (Workers coi mọi export khác là entrypoint).
// Logic nằm trong lib.js.
import { handler } from './lib.js';
export default handler;
