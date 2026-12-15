import {PROXY_TARGET} from "./proxy.const.mjs";
import {customizationConfigOverride} from "./customization_config_override.mjs";
import {deepMerge} from "./proxy-utils.mjs";






const proxyRules = [
  {
  context: [
    '/nde/custom/*/CENTRAL_CODE.txt',
    ],
    target: PROXY_TARGET,
    secure: true,
    changeOrigin: true,
    logLevel: 'debug',
  },
  {
    context: [
      '/nde/custom/41BCULAUSA_NETWORK-CENTRAL_PACKAGE/assets/js/custom.js'
    ],
    target: PROXY_TARGET,
    secure: true,
    changeOrigin: true,
    logLevel: 'debug',
    selfHandleResponse: true,
    onProxyReq(proxyReq) {
      proxyReq.setHeader('accept-encoding', 'identity');
    },
    onProxyRes(proxyRes, req, res) {
      const chunks = [];
      proxyRes.on('data', chunk => chunks.push(chunk));
      proxyRes.on('end', () => {
        if ((proxyRes.statusCode || 500) >= 400) {
          res.statusCode = proxyRes.statusCode || 500;
          res.end(Buffer.concat(chunks));
          return;
        }

        const upstreamJs = Buffer.concat(chunks).toString('utf8');
        const localScriptUrl = '/nde/custom/MOCKINST-MOCKVID/assets/js/custom.js';
        const loader = `\n;(() => {\n  if (typeof document === 'undefined') return;\n  if (document.querySelector('script[src=\"${localScriptUrl}\"]')) return;\n  const s = document.createElement('script');\n  s.src = '${localScriptUrl}';\n  s.defer = true;\n  document.head.appendChild(s);\n})();\n`;
        const out = `${upstreamJs}${loader}`;
        res.statusCode = proxyRes.statusCode || 200;
        res.setHeader('content-type', 'application/javascript; charset=utf-8');
        res.end(out);
      });
    }
  },
  {
    context: [
      '/nde/custom/41BCULAUSA_NETWORK-CENTRAL_PACKAGE/**'
    ],
    target: PROXY_TARGET,
    secure: true,
    changeOrigin: true,
    logLevel: 'debug',
  },
  {
    context: [
      '/custom/*/assets',
      '/custom/*/assets/**',
      '/nde/custom/*/assets',
      '/nde/custom/*/assets/**'
    ],
    target: 'not-needed',
    router: (req) => `${req.protocol}://${req.get('host')}`,
    changeOrigin: false,
    logLevel: 'debug',
    pathRewrite: (path) =>
      path.replace(/^\/(?:nde\/)?custom\/[^/]+\/assets\/?/, '/assets/'),
  },
  {
    context: ['/primaws/rest/pub/configuration/vid/'],
    target: PROXY_TARGET,
    secure: true,
    changeOrigin: true,
    logLevel: 'debug',
    selfHandleResponse: true,
    onProxyRes(proxyRes, req, res) {
      const chunks = [];
      proxyRes.on('data', chunk => chunks.push(chunk));
      proxyRes.on('end', () => {
        try {
          const bodyStr = Buffer.concat(chunks).toString('utf8');
          const json = JSON.parse(bodyStr);
          // MERGE instead of replace to retain unspecified fields
          json.customization = deepMerge(json.customization || {}, customizationConfigOverride);
          const out = JSON.stringify(json);
          res.setHeader('content-type', 'application/json');
          res.end(out);
        } catch (e) {
          res.end(Buffer.concat(chunks));
        }
      });
    }
  },
  {
    context: [
      '/nde/custom/**'
    ],
    target: 'not-needed',
    router: (req) => {
      const url = `${req.protocol}://${req.get('host')}`
      console.log(url);
      return url;

    },
    secure: true,
    logLevel: 'debug',
    pathRewrite: { '^/nde/custom/.*/': '' },

  },
  {
    context: [
      '**', '!/nde/custom/**'
    ],
    target: PROXY_TARGET,
    secure: true,
    changeOrigin: true,
    logLevel: 'debug',

  }
];



export default proxyRules;
