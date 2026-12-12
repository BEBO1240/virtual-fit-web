import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
const A='/home/claude/proj/fe/Front-end/Virtufit/src/assets/images/';
const b=await puppeteer.launch({args:[...chromium.args,'--no-sandbox'],executablePath:await chromium.executablePath(),headless:true});
const p=await b.newPage(); await p.setViewport({width:1280,height:900});
const logs=[]; p.on('console',m=>logs.push(m.type()+': '+m.text())); p.on('pageerror',e=>logs.push('PAGEERROR '+e.message));
p.on('requestfailed',r=>logs.push('REQFAIL '+r.url()+' '+r.failure()?.errorText));
const calls=[]; p.on('response',r=>{if(r.url().includes(':8000'))calls.push(r.status()+' '+r.request().method()+' '+r.url().replace('http://127.0.0.1:8000','')) });
await p.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle0'});
console.log('title:',await p.title());
await p.click('[data-nav="studio"]'); await new Promise(r=>setTimeout(r,500));
await p.click('#btn-load-sample'); await new Promise(r=>setTimeout(r,800));
const inp=await p.$('#clothing-file-input'); await inp.uploadFile(A+'garment_ivory_shirt_1795475615569.jpg');
await new Promise(r=>setTimeout(r,500));
console.log('clothing preview visible:',await p.$eval('#clothing-preview',e=>!e.hidden));
await p.click('#btn-try-on');
const seen=new Set(); const t0=Date.now(); let done=false;
while(Date.now()-t0<60000){
  const st=await p.$eval('#try-on-status',e=>e.textContent); if(!seen.has(st)){seen.add(st);console.log(((Date.now()-t0)/1000).toFixed(1)+'s status:',st);}
  const err=await p.$eval('#try-on-error',e=>e.textContent).catch(()=> ''); if(err.trim()){console.log('ERROR NOTE:',err);break;}
  if(await p.$eval('#try-on-result-wrap',e=>!e.hidden)){done=true;break;}
  await new Promise(r=>setTimeout(r,500));
}
if(done){ const d=await p.$eval('#try-on-result',e=>({src:e.src.slice(0,5),w:e.naturalWidth,h:e.naturalHeight,ok:e.complete})); console.log('RESULT IMAGE:',d); await (await p.$('#try-on-result-wrap')).screenshot({path:'result.png'}); }
await p.screenshot({path:'studio.png',fullPage:false});
console.log('API calls:',[...new Set(calls)].join(' | '));
console.log('console problems:',logs.filter(l=>/error|PAGEERROR|REQFAIL/i.test(l)).slice(0,5));
await b.close(); console.log(done?'E2E PASS':'E2E FAIL');
