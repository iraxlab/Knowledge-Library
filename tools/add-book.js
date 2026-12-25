#!/usr/bin/env node
/* Adds one study guide to the Knowledge Library.
   node add-book.js <library folder> <slug.md> <cover.jpg> [diagrams folder] [--replace]
   Needs: npm i puppeteer-core, and Chrome (set CHROME if it is not /usr/bin/google-chrome).
   Prints the files that changed, which are the only ones to upload again. */
const fs = require('fs'), path = require('path'), http = require('http');
const args = process.argv.slice(2).filter(a => a !== '--replace'), replace = process.argv.includes('--replace');
const [lib, mdFile, cover, figDir] = args;
const die = m => { console.error('STOPPED: ' + m); process.exit(1); };
if (!lib || !mdFile || !cover) die('usage: add-book.js <library> <slug.md> <cover.jpg> [diagrams folder] [--replace]');
const P = (...p) => path.join(lib, ...p), read = f => fs.readFileSync(P(f), 'utf8'), json = f => JSON.parse(read(f));
const changed = new Set(), out = {};
const slug = path.basename(mdFile, '.md');
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) die('name the Markdown file like my-book-title.md');
if (fs.readFileSync(cover).subarray(0, 2).toString('hex') !== 'ffd8') die('the cover must be a JPEG');

const text = fs.readFileSync(mdFile, 'utf8').replace(/\r/g, '');
const fm = text.match(/^---\n([\s\S]*?)\n---\n/) || die('no front matter');
const meta = {};
for (const l of fm[1].split('\n')) { const m = l.match(/^(\w+):\s*(.*)$/); if (m) meta[m[1]] = m[2].trim().replace(/^"(.*)"$/, '$1'); }
for (const k of ['title', 'author', 'category', 'tags', 'summary']) if (!meta[k]) die('front matter needs ' + k);
const body = text.slice(fm[0].length);

const manifest = json('manifest.json'), index = json('search-index.json');
const old = manifest.findIndex(b => b.slug === slug);
if (old >= 0 && !replace) die(slug + ' is already in the library (use --replace to update it)');
const twin = manifest.find(b => b.slug !== slug && b.title.toLowerCase() === meta.title.toLowerCase());
if (twin) die('same title as ' + twin.slug);
const cats = new Set(manifest.map(b => b.category));
if (!cats.has(meta.category)) console.error('NOTE: new section "' + meta.category + '"');

// text: keep its file when replacing, else the last file until it reaches 300 KB
const nums = fs.readdirSync(P('texts')).filter(f => /^\d+\.json$/.test(f)).sort((a, b) => parseInt(a) - parseInt(b));
let file = old >= 0 ? manifest[old].file : 'texts/' + nums.at(-1);
if (old < 0 && fs.statSync(P(file)).size + text.length > 300000) file = `texts/${String(parseInt(nums.at(-1)) + 1).padStart(2, '0')}.json`;
const texts = fs.existsSync(P(file)) ? json(file) : {};
texts[slug] = text; out[file] = JSON.stringify(texts);

// diagrams: names must be unique across the whole library
const refs = [...body.matchAll(/^!\[[^\]]*\]\(([^)\s]+)\)\s*$/gm)].map(m => m[1]);
const ownFigs = `figs/${slug}.json`, raw = {};
if (refs.length) {
  if (!figDir) die('the guide has diagrams, so give the diagrams folder');
  for (const f of fs.readdirSync(P('figs'))) if ('figs/' + f !== ownFigs && !(old >= 0 && manifest[old].figs === 'figs/' + f)) for (const k in json('figs/' + f)) if (refs.includes(k)) die(`diagram name ${k} is already used in figs/${f}`);
  for (const r of refs) {
    const f = fs.readdirSync(figDir).find(x => /\.(png|jpe?g|webp|svg)$/i.test(x) && path.parse(x).name === r) || die('missing diagram ' + r);
    const ext = path.extname(f).slice(1).toLowerCase();
    raw[r] = `data:image/${{ svg: 'svg+xml', jpg: 'jpeg' }[ext] || ext};base64,` + fs.readFileSync(path.join(figDir, f)).toString('base64');
  }
}

const rank = meta.rank ? +meta.rank : Math.max(0, ...manifest.filter(b => b.category === meta.category).map(b => b.rank)) + 1;
const entry = { slug, title: meta.title, author: meta.author, credit: meta.credit || '', category: meta.category, rank, year: meta.year || '', tags: meta.tags.replace(/^\[|\]$/g, '').split(',').map(t => t.trim()).filter(Boolean), summary: meta.summary, words: body.split(/\s+/).filter(Boolean).length };
if (meta.channel) entry.channel = meta.channel;
if (meta.own === 'true') entry.own = true; // the person's own manual: shown first, not counted as a book
entry.file = file; if (refs.length) entry.figs = ownFigs;
if (old >= 0) manifest[old] = entry; else manifest.push(entry);
out['manifest.json'] = JSON.stringify(manifest);

const heads = [...body.matchAll(/^#{1,4}\s+(.*)$/gm)].map(m => m[1]), bold = [...body.matchAll(/\*\*([^*]+)\*\*/g)].map(m => m[1]);
const idx = { slug, t: [entry.title, entry.author, entry.category, entry.summary, ...entry.tags, ...heads, ...bold].join(' ').replace(/[*`]/g, '').toLowerCase() };
const at = index.findIndex(x => x.slug === slug); if (at >= 0) index[at] = idx; else index.push(idx);
out['search-index.json'] = JSON.stringify(index);

const count = manifest.filter(b => b.category !== 'Start here' && !b.own).length;
out['index.html'] = read('index.html').replace(/A library of \d+ book entries/, `A library of ${count} book entries`);
if (old < 0) {
  let r = read('README.md').replace(/^\d+ study guides/m, count + ' study guides');
  const line = `- [${entry.title}](pdf/${slug}.pdf), ${entry.author}`, n = manifest.filter(b => b.category === entry.category).length;
  const lines = r.trimEnd().split('\n'), h = lines.findIndex(l => l.startsWith(`### ${entry.category} (`));
  if (h < 0) lines.push('', `### ${entry.category} (${n})`, line);
  else { lines[h] = `### ${entry.category} (${n})`; let e = h + 1; while (lines[e]?.startsWith('- ')) e++; lines.splice(e, 0, line); }
  out['README.md'] = lines.join('\n') + '\n';
}

const CSS = `@page{size:A4;margin:16mm 16mm 18mm}*{box-sizing:border-box}body{font:400 10.5pt/1.45 'Titillium Web',Arial,sans-serif;color:#000;background:#fff;margin:0}
h1{font-size:22pt;line-height:1.15;margin:0 0 4pt}h2{font-size:14pt;border-top:.7pt solid #555;padding-top:8pt;margin:18pt 0 5pt;break-after:avoid}h3,h4{font-size:11.5pt;margin:11pt 0 4pt;break-after:avoid}
p{margin:4pt 0 6pt}ul,ol{margin:3pt 0 7pt;padding-left:18pt}li{margin:2pt 0}.by{font-weight:600;margin:0}.mi{color:#444;font-size:9pt}.lead{font-size:12pt;border-top:1pt solid #000;border-bottom:.5pt solid #888;padding:7pt 0;margin:8pt 0}
.toc{columns:2;font-size:9.5pt;border-bottom:.5pt solid #888;padding-bottom:8pt}.toc p{margin:1pt 0}table{width:100%;border-collapse:collapse;font-size:9.5pt;margin:6pt 0 10pt}th{text-align:left;border-bottom:1pt solid #000}td{border-bottom:.5pt solid #999}th,td{padding:3pt 6pt 3pt 0;vertical-align:top}tr,figure,blockquote{break-inside:avoid}
figure{text-align:center;margin:8pt 0}figure img{max-width:75%;max-height:90mm;filter:grayscale(1)}figcaption{font-size:8.5pt;color:#444}blockquote{border-left:1.5pt solid #000;margin:6pt 0;padding-left:8pt}hr{border:0;border-top:.5pt solid #888}a{color:#000;text-decoration:none}pre{white-space:pre-wrap;border:.5pt solid #888;padding:6pt}`;
(async () => {
  let puppeteer; try { puppeteer = require('puppeteer-core'); } catch { die('run npm i puppeteer-core first'); }
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg' };
  const root = path.resolve(lib);
  const srv = http.createServer((q, s) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); s.end(e ? '' : d); }); }).listen(0, '127.0.0.1');
  await new Promise(r => srv.once('listening', r));
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--proxy-bypass-list=127.0.0.1', ...(process.env.HTTPS_PROXY ? ['--proxy-server=' + process.env.HTTPS_PROXY] : [])] });
  try {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'load' });
    await page.waitForSelector('.tile');
    // the site's own Markdown reader makes the PDF, so page and PDF always match
    const figs = await page.evaluate(async raw => { const o = {}; for (const k in raw) { const i = new Image(); i.src = raw[k]; await i.decode(); const s = Math.min(1, 1400 / i.naturalWidth), c = document.createElement('canvas'); c.width = i.naturalWidth * s; c.height = i.naturalHeight * s; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); o[k] = c.toDataURL('image/webp', .85); } return o; }, raw);
    if (refs.length) out[ownFigs] = JSON.stringify(figs);
    await page.evaluate(async (b, body, figs, css) => {
      window.__C ||= {}; for (const k in figs) window.__C['d_' + k] = figs[k];
      const html = md(body).replace(/loading="lazy"/g, ''), hs = [...html.matchAll(/<h2 id="[^"]+">(.*?)<\/h2>/g)].map(m => `<p>${m[1]}</p>`).join('');
      document.querySelectorAll('link[href="assets/style.css"]').forEach(l => l.remove());
      document.title = b.title;
      document.body.innerHTML = `<style>${css}</style><h1>${esc(b.title)}</h1><p class="by">${esc(b.author)}</p><p class="mi">${['Study guide', b.category, b.year].filter(Boolean).map(esc).join(' · ')}</p><p class="lead">${esc(b.summary)}</p>${hs ? `<b>Contents</b><div class="toc">${hs}</div>` : ''}${html}`;
      await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode()));
    }, entry, body, figs, CSS);
    const e = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: `<div style="font:7pt Arial;color:#444;width:100%;padding:0 16mm;display:flex;justify-content:space-between"><span>${e(entry.title)}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>` });
    // everything worked: write now
    for (const f in out) if (!fs.existsSync(P(f)) || read(f) !== out[f]) { fs.writeFileSync(P(f), out[f]); changed.add(f); }
    fs.writeFileSync(P('pdf', slug + '.pdf'), pdf); changed.add(`pdf/${slug}.pdf`);
    fs.copyFileSync(cover, P('assets/covers', slug + '.jpg')); changed.add(`assets/covers/${slug}.jpg`);
  } finally { await browser.close(); srv.close(); }
  console.log(`Added ${entry.title}. ${count} of 300.`); console.log([...changed].join('\n'));
})().catch(e => die(e.stack || e));
