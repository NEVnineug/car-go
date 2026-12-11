/* Збірка статичного сайту: node src/build.js → dist/ */
const fs = require('fs');
const path = require('path');
const D = require('./data');
const { page } = require('./layout');
const pages = require('./pages')();

const ROOT = path.resolve(__dirname, '..');
// OUT_DIR — куди збирати (типово dist/). BASE_PATH — префікс, якщо сайт живе не в корені домену
// (напр. GitHub Pages: BASE_PATH=/car-go). Така збірка позначається noindex, канонічні URL лишаються на car-go.school.
const OUT = path.resolve(ROOT, process.env.OUT_DIR || 'dist');
const BASE = (process.env.BASE_PATH || '').replace(/\/+$/, '');

// Додає BASE до кореневих шляхів у href/src/srcset/action та в конфігу CARGO.
function rebase(html) {
  if (!BASE) return html;
  return html
    .replace(/(\s(?:href|src|action|poster)=")\/(?!\/)/g, `$1${BASE}/`)
    .replace(/(\ssrcset=")([^"]*)"/g, (m, a, v) => a + v.replace(/(^|,\s*)\/(?!\/)/g, `$1${BASE}/`) + '"')
    .replace(/("endpoint":")\//, `$1${BASE}/`)
    .replace('<head>', '<head>\n<meta name="robots" content="noindex">');
}

function rm(dir) { fs.rmSync(dir, { recursive: true, force: true }); }
function copy(src, dst) {
  if (!fs.existsSync(src)) return;
  fs.cpSync(src, dst, { recursive: true });
}
function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}
const minify = (html) => html
  .replace(/>\s+</g, (m) => (m.includes('\n') ? '>\n<' : '> <'))
  .replace(/\n{2,}/g, '\n')
  .replace(/^\s+/gm, '');

rm(OUT);
fs.mkdirSync(OUT, { recursive: true });

const seen = new Set();
for (const p of pages) {
  if (seen.has(p.path)) throw new Error('Duplicate path ' + p.path);
  seen.add(p.path);
  const html = rebase(minify(page(p)));
  const file = p.file ? path.join(OUT, p.file) : path.join(OUT, p.path, 'index.html');
  write(file, html);
}

copy(path.join(ROOT, 'assets'), path.join(OUT, 'assets'));
copy(path.join(ROOT, 'api'), path.join(OUT, 'api'));

const today = new Date().toISOString().slice(0, 10);
const urls = pages.filter((p) => !p.meta.noindex).map((p) => `  <url><loc>${D.site.url}${p.path}</loc><lastmod>${today}</lastmod><priority>${p.path === '/' ? '1.0' : p.path.split('/').length > 3 ? '0.6' : '0.8'}</priority></url>`);
write(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
write(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${D.site.url}/sitemap.xml\n`);
write(path.join(OUT, 'site.webmanifest'), JSON.stringify({
  name: 'Автошкола CarGo', short_name: 'CarGo', lang: 'uk', start_url: BASE + '/', display: 'browser', background_color: '#101723', theme_color: '#101723',
  icons: [{ src: BASE + '/assets/img/brand/icon-192x192.png', sizes: '192x192', type: 'image/png' }],
}, null, 2));
write(path.join(OUT, '.htaccess'), `# Apache (поточний хостинг car-go.school)
ErrorDocument 404 ${BASE}/404.html
Options -Indexes
DirectoryIndex index.html index.php
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript image/svg+xml application/json text/xml
</IfModule>
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType image/webp "access plus 1 year"
  ExpiresByType image/svg+xml "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType text/html "access plus 0 seconds"
</IfModule>
<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
`);
write(path.join(OUT, '.nojekyll'), '');

console.log(`Built ${pages.length} pages → ${path.relative(ROOT, OUT)}/`);
