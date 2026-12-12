const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1600,height:1200}});
 await p.goto('file://' + process.cwd() + '/og.html', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
 for (const [id, f] of [['og','og-default.png'],['av','avatar.png'],['bn','banner.png']]) await (await p.$('#'+id)).screenshot({path:f});
 for (const [s,f] of [[32,'favicon-32.png'],[180,'apple-touch-icon.png']]) { const q = await b.newPage({viewport:{width:s,height:s}}); await q.setContent(`<img src="file://${process.cwd()}/logo-mark.svg" style="width:${s}px;height:${s}px;display:block;margin:0">`); await q.waitForTimeout(200); await q.screenshot({path:f}); }
 await b.close(); })();
