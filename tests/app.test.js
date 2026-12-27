// Browser check with a simulated MIDI keyboard. Needs Playwright: node tests/app.test.js
const {chromium}=require('playwright');const A=require('assert');
(async()=>{const b=await chromium.launch();const errs=[];
const ctx=await b.newContext({viewport:{width:390,height:664},hasTouch:true,isMobile:true});
await ctx.addInitScript(()=>{window.inp={state:'connected',name:'Test 61'};navigator.requestMIDIAccess=async()=>(window.acc={inputs:new Map([['a',inp]])})});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const url=require('url').pathToFileURL(require('path').join(__dirname,'../index.html')).href;await p.goto(url);await p.waitForTimeout(500);
// theory table
const r=await p.evaluate(()=>{const o=[];const P=__piano;for(const q in P.KEYS)for(const r in P.KEYS[q]){for(const h of 'RL'){const s=P.build('scale',r,q,h);
 s.forEach((n,i)=>{if(n.f=='1'&&![0,2,4,5,7,9,11].includes(n.m%12))o.push('THUMB '+r+q+h+i);if(n.m<36||n.m>96||Math.abs(n.acc)>1)o.push('BAD '+r+q)});
 for(let i=1;i<8;i++){const a=+s[i-1].f,c=+s[i].f,d=h=='R'?c-a:a-c;if(!(d==1||(h=='R'?c==1:a==1)))o.push('FING '+r+q+h+i)}}
 const s=P.build('scale',r,q,'R');o.push(r+q+' '+s.map(P.nm).join(' ')+' sig'+P.sigOf(r,q)+' chord '+P.build('chord',r,q,'L').map(P.full).join(' '))}return o});
A(!r.some(x=>/THUMB|BAD|FING/.test(x)));

const cls=m=>p.$eval(`[data-m="${m}"]`,e=>e.className);
// touch wrong + right
await p.selectOption('#pick','G:maj');
await p.tap('[data-m="69"]');A(/bad/.test(await cls(69)));A(await p.$('#staff .kbad'));
await p.tap('[data-m="67"]');A(/ok/.test(await cls(67)));A(await p.$('#staff .kok'));
// MIDI quiz
await p.click('#midi');await p.click('[data-v=quiz]');A.equal(await p.textContent('#midi'),'Connected');
const mid=(m,v=90)=>p.evaluate(([m,v])=>inp.onmidimessage({data:[0x90,m,v]}),[m,v]);
A.equal((await p.$$('#staff .kink path, #staff [class*=knext]')).length,0);
for(const m of[55,57,59,60,62,64,66,67]){await mid(m);await mid(m,0)}  // octave lower
console.log(await p.textContent('#msg'));A(/1 of 3/.test(await p.textContent('#msg')));
await p.click('[data-tab=chord]');await p.selectOption('#pick','D:min');await p.click('[data-v=L]');
await p.click('#hint');await p.click('#next');
await mid(50);await mid(53);await mid(56);A(/bad/.test(await cls(56)));await mid(57);
for(const m of[50,53,56,57])await mid(m,0);
A(/dot/.test(await p.textContent('#msg')));
await p.click('[data-tab=read]');await p.click('[data-v=R]');
for(let i=0;i<6;i++){const m=await p.evaluate(()=>__piano.Q.notes[0].m);A(m>=60&&m<=67);await mid(m);await mid(m,0);await p.click('#next')}
await p.click('#beg');await p.selectOption('#level','3');await p.check('#acc');
for(let i=0;i<40;i++){await p.click('#next');const y=await p.evaluate(()=>__piano.Q.notes[0].m);A(y>=36&&y<=96)}
await p.click('#hint');
await p.click('[data-tab=scale]');await p.click('[data-v=show]');await p.selectOption('#pick','F#:maj');
await p.selectOption('#pick','Eb:min');await p.click('[data-v=L]');
A.equal(await p.$$eval('#pick option',o=>o.length),25);await p.click('#beg');A.equal(await p.$$eval('#pick option',o=>o.length),7);
await p.click('[data-tab=prog]');await p.reload();await p.waitForTimeout(300);A.equal(await p.$$eval('.cells button',o=>o.length),48);
A(/8/.test(await p.textContent('.sum div:nth-child(2) b')));
await p.click('[data-go="chord|C:maj"]');
for(const [w,h,n] of[[844,360,'10'],[360,640,'11'],[1280,800,'12']]){await p.setViewportSize({width:w,height:h});await p.click('[data-v=show]');await p.waitForTimeout(200);
 console.log(w,h,await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight]));}
await p.emulateMedia({colorScheme:'dark'});await p.setViewportSize({width:390,height:664});await p.waitForTimeout(200);await p.click('#gear');A.deepEqual(errs,[]);console.log('PASS');await b.close()})().catch(e=>{console.error(e);process.exit(1)})
