// Oyunu iOS uygulaması için www/ klasörüne küçülterek derler: npm run derle
import { build, transform } from 'esbuild';
import { readFileSync as oku, writeFileSync as yaz, rmSync, mkdirSync, cpSync } from 'node:fs';
// RevenueCat iOS herkese açık anahtarı ortamdan gelir (Codemagic: emukil_yayin); boşsa Usta Kart gizlenir
const rc = (process.env.REVENUECAT_IOS_KEY || '').replace(/[^A-Za-z0-9_]/g, '');
if (rc && !rc.startsWith('appl_')) throw Error('REVENUECAT_IOS_KEY appl_ ile başlamalı');
rmSync('www', { recursive: true, force: true }); mkdirSync('www');
const html = oku('index.html', 'utf8'), js = [...html.matchAll(/<script src="(.+?)"><\/script>\n?/g)].map(m => m[1]);
const yerel = (await build({ entryPoints: ['araclar/yerel.js'], bundle: true, define: { RC_ANAHTAR: JSON.stringify(rc) }, minify: true, format: 'iife', target: 'safari15', write: false })).outputFiles[0].text;
const oyun = (await transform(js.filter(f => !f.startsWith('lib/')).map(f => oku(f, 'utf8')).join('\n'), { minify: true, target: 'safari15' })).code;
const lib = js.filter(f => f.startsWith('lib/')).map(f => oku(f, 'utf8')).join('\n');
yaz('www/oyun.js', yerel + lib + '\n' + oyun);
yaz('www/style.css', (await transform(oku('style.css', 'utf8'), { loader: 'css', minify: true, target: 'safari15' })).code);
yaz('www/index.html', html.replace(/<script src=.+?<\/script>\n?/g, '').replace(/<meta name="claude:search".+?>\n/, '').replace('</body>', '<script src="oyun.js"></script>\n</body>'));
for (const d of ['img', 'font', 'ses']) cpSync(d, 'www/' + d, { recursive: true });
cpSync('lib/three.LICENSE.txt', 'www/three.LICENSE.txt');
