import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { styleText } from 'node:util';
import { clientScript } from './create-client.js';

const ID = '/virtual:vite-plugin-dev-status';
const ID_CSS = '/virtual:vite-plugin-dev-status.css';

/**
 * @type {string}
 */
let lastLog;
const logTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
  hour12: true,
});
/**
 * @param {string} msg
 */
function log(msg) {
  if (lastLog === msg) return;

  const time = logTimeFormatter.format(new Date()).toUpperCase();

  lastLog = msg;
  console.info(styleText('gray', time), styleText('blue', '[vpds]'), msg);
}

/**
 * @param {import('./types.ts').Options} [options]
 */
export function redirectToHttps(options = {}) {
  let activate = false;

  /**
  * @type {import('vite').Plugin}
  */
  const plugin = {
    name: 'vite-plugin-redirect-to-https',
    enforce: 'pre',
    config(_, env) {
      activate = env.command === 'serve' && env.isPreview === false;
    },
    configureServer(server) {
      if (!activate) return;

      server.middlewares.use((req, res, next) => {
        server.ws.send({
          type: 'custom',
          event: 'loading',
          data: req.originalUrl,
        });

        server.ws.on('vpds:loaded', () => {
          log(styleText('black', 'loaded'));
        });

        res.on('finish', () => {
          server.ws.send({
            type: 'custom',
            event: 'loaded',
            data: req.originalUrl,
          });
        });

        next();
      });
    },
    async load(id) {
      if (id === ID) {
        return clientScript(options);
      }
      if (id === ID_CSS) {
        let buffer = await readFile(join(import.meta.dirname, 'files/dev-status.css'));
        return buffer.toString();
      }
    },
    async transformIndexHtml(html) {
      if (!activate) return html;

      return [
        {
          tag: 'script',
          attrs: {
            type: 'module',
            src: ID
          }
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: ID_CSS
          }
        }
      ]
    },
  }

  return plugin;
}
