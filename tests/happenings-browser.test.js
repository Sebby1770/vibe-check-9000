import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {DOG_PAY, OWNERS, DROP} from '../js/happenings.js';
import {GOAL_PAY} from '../js/ledger.js';
const url=process.env.VIBE_TEST_URL||'http://127.0.0.1:8000',session=process.env.VIBE_TEST_SESSION||'happenings-40',out='/tmp/vibe-happenings';mkdirSync(out,{recursive:true});
const cli=(...args)=>execFileSync('npx',['--yes','agent-browser@0.37.1','--session',session,...args],{encoding:'utf8',timeout:120000,maxBuffer:64*1024*1024});
const ev=s=>JSON.parse(cli('eval',s).trim());
const state=()=>ev('__vibeInspect.snapshot()'),games=()=>ev('__vibeInspect.games()'),hap=()=>ev('__vibeInspect.happenings()');
const wallet=()=>state().commerce.life.wallet;
const tap=k=>ev(`window.dispatchEvent(new KeyboardEvent('keydown',{key:'${k}'}));window.dispatchEvent(new KeyboardEvent('keyup',{key:'${k}'}));true`);
const frames=(n=6)=>ev(`(async()=>{for(let i=0;i<${n};i++)await new Promise(r=>requestAnimationFrame(r));return true})()`);
const place=(x,z,lx,lz)=>{ev(`__vibeInspect.place(${x},${z},${lx},${lz});true`);frames(4);};
try{
 cli('open',url+'/?inspect=1');cli('wait','--fn','!!window.__vibeInspect');
 cli('click','#enterBtn');cli('wait','--fn',"document.body.dataset.phase==='explore'");
 ev("document.getElementById('recapClose')?.click();true");

 // --- Lost dog: the offer, the owner, the search, the walk home.
 const kap=OWNERS[0];
 let w0=wallet();
 assert.deepEqual(ev("__vibeInspect.offerHappening('dog','kaplan')"),{kind:'dog',id:'kaplan'});frames();
 let h=hap();
 assert.equal(h.job.phase,'offer');assert.equal(h.bar,true);assert.match(h.barText,/LOST DOG · BISCUIT.*Mrs\. Kaplan is calling for Biscuit/);
 assert.equal(h.dest,'Mrs. Kaplan · West Avenue');assert.deepEqual(h.pins,['job']);
 assert.match(games().card,/BISCUIT'S SLIPPED HER LEAD/);
 place(kap.x,kap.z+0.8,kap.x,kap.z);
 h=hap();assert.equal(h.job.phase,'live','asking the owner starts the search');assert.deepEqual(h.pins,['jobzone']);assert.equal(h.dest,'Search for Biscuit');
 const dog=h.job.dog;
 place(dog.x+1.4,dog.z,dog.x-6,dog.z);
 h=hap();assert.equal(h.job.dog.with,true,'found her');assert.match(h.line.line,/Biscuit is with you/);
 // Walk a dozen metres along the pavement: she trots behind.
 const walked=ev(`(async()=>{const f=()=>new Promise(r=>requestAnimationFrame(r));for(let k=0;k<100;k++){__vibeInspect.place(${dog.x+1.4}-k*0.12,${dog.z},${dog.x-20},${dog.z});await f();await f();}for(let i=0;i<40;i++)await f();const h=__vibeInspect.happenings(),p=__vibeInspect.snapshot().position;return Math.hypot(h.job.dog.x-p.x,h.job.dog.z-p.z)})()`);
 assert.ok(walked>0.8&&walked<2.6,`walk a dozen metres at walking pace and stop: she settles ${walked.toFixed(1)} m behind you`);
 cli('screenshot',out+'/dog.png');
 place(kap.x+1.6,kap.z,kap.x,kap.z);
 h=hap();
 assert.equal(h.job,null);assert.equal(h.done,1);
 let g=games();
 assert.match(g.card,/BISCUIT IS HOME.*\+\$30 from Mrs\. Kaplan/);
 assert.ok(g.ledger.includes('good-dog'));assert.equal(g.stats.happenings,1);
 assert.equal(wallet(),w0+DOG_PAY+GOAL_PAY,'$30 from Mrs. Kaplan and $10 for the ledger line');
 console.log('ok  lost dog: ask the owner, find her in the circle, she follows you home; $30 and Good Dog');

 // --- The scoop: a press camera, the viewfinder, the photograph, the late edition.
 w0=wallet();
 ev("__vibeInspect.offerHappening('scoop','star')");frames();
 h=hap();assert.equal(h.camera,true,'the Gazette lends a camera');assert.match(h.barText,/THE SCOOP · A FILM STAR AT THE ASTORIA/);
 place(27.6,25,27.6,15.8);
 ev('__vibeInspect.look(27.6,1.6,15.8);true');frames(16);ev('__vibeInspect.look(27.6,1.6,15.8);true');frames(2);
 const check=ev('__vibeInspect.scoopCheck()');
 assert.equal(check.blocked,false,'nothing taller than a car between the street and the carpet');assert.equal(check.frame.inFrame,true);
 assert.equal(ev('__vibeInspect.lateEdition().finder'),'in','the viewfinder says in frame');
 // Looking away: not in the picture.
 ev('__vibeInspect.look(40,1.6,40);true');frames(16);
 assert.equal(ev('__vibeInspect.lateEdition().finder'),'aim');
 ev('__vibeInspect.look(27.6,1.6,15.8);true');frames(2);
 tap('c');frames(8);
 h=hap();assert.equal(h.job,null,'sold');
 g=games();const scoopPay=wallet()-w0-GOAL_PAY;
 assert.ok(scoopPay>=25&&scoopPay<=40,`$${scoopPay} for the photograph`);
 assert.match(g.card,/FRONT PAGE.*A FILM STAR AT THE ASTORIA.*read it at the Gazette rack/);
 assert.ok(g.ledger.includes('front-page'));
 const le=ev('__vibeInspect.lateEdition()');
 assert.equal(le.saved.scoop,'star');assert.equal(le.run.headline,'A FILM STAR AT THE ASTORIA');assert.equal(le.run.image,true,'with your photograph');
 // At the newsstand, the late edition leads the paper.
 place(-10.6,15.3,-11.8,14.9);ev('__vibeInspect.look(-11.8,1.05,14.9);true');frames(2);
 assert.equal(state().target,'gazette');
 tap('e');frames(6);
 const paper=ev("(()=>{const f=document.getElementById('paperLate');return {phase:document.body.dataset.phase,late:!f.hidden,img:document.getElementById('paperLateImg').naturalWidth>0,head:document.getElementById('paperLateHead').textContent}})()");
 assert.deepEqual(paper,{phase:'paper',late:true,img:true,head:'A FILM STAR AT THE ASTORIA'});
 cli('screenshot',out+'/late-edition.png');
 cli('click','#paperClose');frames();
 assert.equal(state().phase,'explore');
 console.log(`ok  the scoop: viewfinder, a $${scoopPay} photograph, Front Page, and it leads the late edition at the newsstand`);

 // --- Rush delivery: load Sid's crate in a car and get it to the back door.
 w0=wallet();
 place(14.4,16.6,14.4,18.85);tap('f');frames();
 assert.equal(ev('__vibeInspect.drive().car?.kind'),'checker');
 ev("__vibeInspect.offerHappening('rush','garment')");frames();
 assert.equal(hap().job.phase,'offer');
 ev('__vibeInspect.moveCar(-176,-110,Math.PI)');frames(20);
 h=hap();assert.equal(h.job.phase,'live','loaded at the dock');assert.equal(h.roof,true,'the crate rides on the roof');assert.equal(h.dest,"Sid's crate → the club's back door");
 cli('screenshot',out+'/crate.png');
 ev(`__vibeInspect.moveCar(${DROP.x},${DROP.z-3},Math.PI/2)`);frames(20);
 h=hap();g=games();
 assert.equal(h.job,null);assert.equal(h.roof,false,'unloaded');
 assert.match(g.card,/SID · THE CLUB.*inside par/);
 assert.ok(g.ledger.includes('special-delivery'));assert.equal(g.stats.happenings,3);
 assert.ok(wallet()-w0>=20+GOAL_PAY,'paid for the crate and the ledger line');
 console.log('ok  rush delivery: loaded at the dock, on the roof, delivered inside par; Special Delivery');

 // --- Everything kept: ledger lines, the count, and tonight's late edition.
 cli('wait','800');cli('reload');cli('wait','--fn','!!window.__vibeInspect');
 cli('click','#enterBtn');cli('wait','--fn',"document.body.dataset.phase==='explore'");
 g=games();
 for(const id of ['good-dog','front-page','special-delivery'])assert.ok(g.ledger.includes(id),`${id} kept`);
 assert.equal(g.stats.happenings,3);
 assert.equal(ev('__vibeInspect.lateEdition().run?.headline'),'A FILM STAR AT THE ASTORIA','the late edition survives a reload');
 assert.equal(cli('errors').trim(),'');
 console.log('ok  ledger lines, the happenings count and the late edition survive a reload; no browser errors');
}finally{try{cli('close');}catch{}}
