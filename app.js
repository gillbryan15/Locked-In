const TYPES={assignment:['Assignment','#7aa2f7'],self:['Self-development','#98c379'],fitness:['Fitness','#e06c75'],study:['Study','#e2b714'],personal:['Personal','#c678dd']};
const POOLS=[["It’s time to lock in bro!"],["One down. The light at the end of the tunnel is getting brighter bro…","Good start. Don’t stop now."],["You are a beast!!!","Dude is in flow state!","Keep stacking wins."],["Absolutely unstoppable. 🔥","Who is this guy?! Locked in!","The tunnel is basically all light now."]];
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let tasks=[];try{tasks=JSON.parse(localStorage.getItem('lockin.v1')||'[]')}catch(e){}
let lastMsg='',filter='all',shown=5;
const save=()=>{try{localStorage.setItem('lockin.v1',JSON.stringify(tasks))}catch(e){}};
const dkey=d=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const todayCount=()=>tasks.filter(t=>t.doneAt&&dkey(t.doneAt)===dkey(Date.now())).length;
const dueDate=t=>t.date?new Date(t.date+'T'+(t.time||'23:59')):null;
function pickMsg(){const n=todayCount();const p=POOLS[n===0?0:n===1?1:n<=3?2:3];return p[Math.floor(Math.random()*p.length)]}
function fmt(t){const d=dueDate(t);if(!d)return'no due date';return d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})+(t.time?', '+t.time:'')}
function render(){
 const open=tasks.filter(t=>!t.doneAt&&(filter==='all'||t.type===filter)).sort((a,b)=>(dueDate(a)||1e15)-(dueDate(b)||1e15));
 $('#todo').innerHTML=open.length?open.slice(0,shown).map(t=>{const ty=TYPES[t.type]||TYPES.personal,d=dueDate(t),late=d&&d<new Date();
  return `<div class="task" style="--c:${ty[1]}"><div><div class="nm">${esc(t.name)}</div>${t.course?`<div class="crs">${esc(courseLabel(t.course))}</div>`:''}<div class="meta ${late?'late':''}"><span class="due">${late?'overdue · ':''}${fmt(t)}</span><span class="chip"><i class="dot"></i>${ty[0]}</span></div></div><div class="acts"><button class="ok" data-a="done" data-id="${t.id}">done</button><button data-a="edit" data-id="${t.id}">edit</button><button class="danger" data-a="del" data-id="${t.id}">✕</button></div></div>`}).join(''):'<div class="empty">'+(tasks.length?'Nothing due. Suspiciously free…':'Welcome! Click “try sample data” above to see how Lock In works, or import your iTel calendar export.')+'</div>';
 const m=$('#more'),rem=open.length-shown;
 if(rem>0){m.style.display='block';m.textContent=`▾ show ${Math.min(5,rem)} more (${rem} left)`;m.dataset.m='more'}
 else if(open.length>5){m.style.display='block';m.textContent='▴ show less';m.dataset.m='less'}
 else m.style.display='none';
 const dn=tasks.filter(t=>t.doneAt).sort((a,b)=>b.doneAt-a.doneAt);
 $('#done').innerHTML=dn.length?dn.slice(0,12).map(t=>`<div class="done-row" data-a="undo" data-id="${t.id}" title="click to restore"><span>✓</span><span class="n">${esc(t.name)}</span></div>`).join(''):'<div class="empty">Nothing yet.</div>';
 $('#tc').textContent=todayCount();if(!lastMsg||todayCount()===0)lastMsg=pickMsg();$('#msg').textContent=lastMsg;
 const pct=tasks.length?Math.round(dn.length/tasks.length*100):0;$('#pb').style.width=pct+'%';$('#pt').textContent=`${dn.length} of ${tasks.length} total tasks done (${pct}%)`;
 heat();
}
function heat(){
 const c={};tasks.forEach(t=>{if(t.doneAt){const k=dkey(t.doneAt);c[k]=(c[k]||0)+1}});
 const now=new Date();now.setHours(0,0,0,0);const start=new Date(now);start.setDate(start.getDate()-start.getDay()-16*7);
 let h='',mo='',pm=-1;
 for(let w=0;w<17;w++){let col='';const first=new Date(start);first.setDate(first.getDate()+w*7);const m=first.getMonth();mo+=`<span>${m!==pm?first.toLocaleDateString('en',{month:'short'}):''}</span>`;pm=m;
  for(let d=0;d<7;d++){const x=new Date(start);x.setDate(x.getDate()+w*7+d);const n=c[dkey(x)]||0;const l=n?Math.min(4,n):0;col+=`<b class="${l?'l'+l:''} ${x>now?'fut':''}" title="${dkey(x)}: ${n}"></b>`}
  h+=`<div>${col}</div>`}
 $('#heat').innerHTML=h;$('#mo').innerHTML=mo;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b)return;const t=tasks.find(x=>x.id===b.dataset.id),a=b.dataset.a;
 if(a==='done'){wink();t.doneAt=Date.now();lastMsg='';save();render();lastMsg=pickMsg();$('#msg').textContent=lastMsg}
 else if(a==='undo'){delete t.doneAt;save();render()}
 else if(a==='del'){tasks=tasks.filter(x=>x!==t);save();render()}
 else if(a==='edit')form(t);
});
let curType='assignment';
function form(t){
 curType=t?t.type:'assignment';
 $('#modal').innerHTML=`<h3>${t?'Edit task':'Add task'}</h3><label>Task name</label><input id="fn" value="${t?esc(t.name):''}" placeholder="e.g. Workout"><label>Course (optional)</label><input id="fc" value="${t?esc(t.course||''):''}" placeholder="e.g. Cloud Computing">
 <div class="two"><div><label>Due date</label><input type="date" id="fd" value="${t?t.date||'':dkey(Date.now())}"></div><div><label>Time</label><input type="time" id="ft" value="${t?t.time||'':'16:00'}"></div></div>
 <label>Type</label><div class="sel" id="fs"></div><div class="foot"><button id="cx">cancel</button><button class="pri" id="sv">save</button></div>`;
 sel();$('#ov').classList.add('show');$('#fn').focus();
 $('#cx').onclick=close;
 $('#sv').onclick=()=>{const name=$('#fn').value.trim();if(!name){$('#fn').style.borderColor='var(--err)';return}
  const o={name,course:$('#fc').value.trim(),date:$('#fd').value,time:$('#ft').value,type:curType};
  if(t)Object.assign(t,o);else tasks.push({id:'t'+Date.now()+Math.random().toString(36).slice(2,6),...o});
  save();close();render()};
}
function sel(){const s=$('#fs'),ty=TYPES[curType];
 s.style.setProperty('--c',ty[1]);s.innerHTML=`<i class="dot"></i><span>${ty[0]}</span><span style="margin-left:auto;color:var(--sub)">▾</span><div class="opts">${Object.entries(TYPES).map(([k,v])=>`<div data-k="${k}" style="--c:${v[1]}"><i class="dot"></i>${v[0]}</div>`).join('')}</div>`;
 s.onclick=e=>{const o=e.target.closest('[data-k]');if(o){curType=o.dataset.k;sel();return}s.classList.toggle('open')}}
function close(){$('#ov').classList.remove('show')}
$('#ov').addEventListener('mousedown',e=>{if(e.target===$('#ov'))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
$('#add').onclick=()=>form();
function wink(){const l=$('#logo');l.classList.remove('wink');void l.getBoundingClientRect();l.classList.add('wink')}
// ICS import
function unesc(s){return s.replace(/\\n/gi,' ').replace(/\\([,;\\])/g,'$1')}
function cleanCourse(s){return unesc(s).replace(/&amp;/g,'&').replace(/&\s*(?=\d)/,'& ').replace(/\s*\[[^\]]*\]\s*$/,'').trim()}
function courseLabel(c){const m=String(c||'').match(/^([A-Z]{2}\d{5})/),n=m&&COURSES[m[1]];return n?m[1]+' · '+n:c}
function pdate(v){const m=v.match(/(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?)?(Z)?/);if(!m)return null;
 const[,y,mo,d,h,mi,,z]=m;let dt=h===undefined?new Date(+y,mo-1,+d,23,59):z?new Date(Date.UTC(+y,mo-1,+d,+h,+mi)):new Date(+y,mo-1,+d,+h,+mi);return dt}
function parseICS(txt){txt=txt.replace(/\r?\n[ \t]/g,'');const out=[];
 txt.split('BEGIN:VEVENT').slice(1).forEach(b=>{b=b.split('END:VEVENT')[0];
  const g=k=>{const m=b.match(new RegExp('^'+k+'[^:\\r\\n]*:(.*)$','m'));return m?m[1].replace(/\r/g,'').trim():''};
  const d=pdate(g('DUE')||g('DTSTART')||g('DTEND'));const raw=unesc(g('SUMMARY'));let name=raw.replace(/\s+(is due|closes)$/i,'').trim();if(!name)return;
  out.push({uid:g('UID')||name,name,opens:/\bopens\)?$/i.test(raw),course:cleanCourse(g('CATEGORIES')),date:d?dkey(d):'',time:d?String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'):''})});return out}
$('#imp').onclick=()=>{
 $('#modal').innerHTML=`<h3>Import from iTel</h3><p class="hint">Open your iTel calendar export link in your browser, save the .ics file, then upload it here or paste its contents. Existing tasks are updated, not duplicated, and your completed ones stay completed.</p>
 <label>Upload .ics file</label><input type="file" id="if" accept=".ics,text/calendar"><label>…or paste contents</label><textarea id="it" placeholder="BEGIN:VCALENDAR…"></textarea><label style="display:flex;gap:8px;align-items:center;cursor:pointer;color:var(--text)"><input type="checkbox" id="isk" checked style="width:auto"> Skip “opens” events (keep only deadlines)</label><div class="foot"><button id="cx">cancel</button><button class="pri" id="sv">import</button></div>`;
 $('#ov').classList.add('show');$('#cx').onclick=close;
 $('#if').onchange=e=>{const f=e.target.files[0];if(f)f.text().then(t=>$('#it').value=t)};
 $('#sv').onclick=()=>{let ev=parseICS($('#it').value);if($('#isk').checked)ev=ev.filter(e=>!e.opens);if(!ev.length){$('#it').style.borderColor='var(--err)';return}
  let add=0,upd=0;ev.forEach(e=>{const ex=tasks.find(t=>t.uid===e.uid);if(ex){Object.assign(ex,{name:e.name,date:e.date,time:e.time,course:e.course||ex.course||''});upd++}else{tasks.push({id:'t'+Date.now()+Math.random().toString(36).slice(2,6),uid:e.uid,name:e.name,course:e.course,date:e.date,time:e.time,type:'assignment'});add++}});
  save();close();render();lastMsg=`Imported ${add} new${upd?`, updated ${upd}`:''}. Let’s clear them.`;$('#msg').textContent=lastMsg}};
// sample data (fictional; dates are relative to today so it never goes stale)
// [name, course code, type, due in N days, time, completed N days ago or null]
const SAMPLE=[
 ['Lab Reflection Form','KK34502','assignment',-1,'23:59',null],
 ['Workout','','fitness',0,'18:00',null],
 ['Read 30 pages of a book','','self',1,'21:00',null],
 ['Business Model Canvas','KT34302','assignment',2,'23:59',null],
 ['Quiz 2 Revision','KK34302','study',3,'10:00',null],
 ['Cloud Lab 3 Report','KK34702','assignment',4,'17:00',null],
 ['Short Essay Draft','GB30403','assignment',5,'23:59',null],
 ['MVP Demo Slides','KT34302','assignment',9,'23:59',null],
 ['Group Project Proposal','KK34102','assignment',12,'23:55',null],
 ['Idea Validation Task','KT34302','assignment',-3,'23:59',3],
 ['Gym session','','fitness',-3,'18:00',3],
 ['Read 20 pages','','self',-2,'21:00',2],
 ['Parallel Programming Quiz','KK34302','study',-6,'12:00',6],
 ['Industry Research Notes','KT34302','assignment',-8,'23:59',8],
 ['Cloud Lab 2 Report','KK34702','assignment',-10,'17:00',10],
 ['Workout','','fitness',-12,'18:00',12],
 ['Web Engineering Quiz','KK34703','study',-15,'10:00',15],
 ['Short Essay 1','GB30403','assignment',-20,'23:59',20],
 ['Revision session','','study',-27,'20:00',27]];
function toggleSample(){
 if(tasks.some(t=>t.sample))tasks=tasks.filter(t=>!t.sample);
 else SAMPLE.forEach(([name,course,type,due,time,done],i)=>{
  const d=new Date();d.setDate(d.getDate()+due);const x={id:'s'+i+Date.now(),sample:true,name,course,type,date:dkey(d),time};
  if(done!=null){const c=new Date();c.setDate(c.getDate()-done);c.setHours(19,0,0,0);x.doneAt=c.getTime()}
  tasks.push(x)});
 save();lastMsg='';shown=5;render();updSample()}
function updSample(){$('#smp').textContent=tasks.some(t=>t.sample)?'clear sample data':'try sample data'}
$('#smp').onclick=toggleSample;
// timer sound: three rising notes via Web Audio, scheduled ahead on the audio clock
// so it still rings on time even when the browser throttles this tab in the background
let ac=null,notes=[];
function ring(inSec){if(!ac)return;const t0=ac.currentTime+inSec;[659,784,988].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=t0+i*.22;o.type='sine';o.frequency.value=f;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.45);o.start(t);o.stop(t+.5);notes.push(o)})}
function cancelRing(){notes.forEach(o=>{try{o.stop()}catch(e){}});notes=[]}
// timer: based on a fixed end time, so it stays accurate even if the tab is in the background
let iv=null,endAt=0,total=1500,left=1500;
const mmss=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const mins=()=>Math.max(1,Math.min(180,+$('#mins').value||25))*60;
function tick(){const f=1-left/total;$('#hand').setAttribute('transform',`rotate(${f*360} 50 50)`);$('#ring').style.strokeDashoffset=289*f;$('#tm').textContent=mmss(left);document.title=iv?mmss(left)+' · lock in':'lock in'}
function stop(){clearInterval(iv);iv=null;cancelRing()}
function update(){left=Math.max(0,Math.ceil((endAt-Date.now())/1000));
 if(left<=0){stop();$('#go').textContent='start';left=total;tick();$('#tm').textContent='Time’s up. Nice focus!';return}tick()}
$('#mins').oninput=()=>{if(!iv){total=left=mins();tick()}};
$('#go').onclick=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
 if(iv){left=Math.max(1,Math.ceil((endAt-Date.now())/1000));stop();$('#go').textContent='resume';tick();return}
 if(left<=0||left===total)total=left=mins();
 endAt=Date.now()+left*1000;ring(left);$('#go').textContent='pause';iv=setInterval(update,250);update()};
$('#rst').onclick=()=>{stop();$('#go').textContent='start';total=left=mins();tick()};
document.addEventListener('visibilitychange',()=>{if(iv)update()});
$('#more').onclick=()=>{shown=$('#more').dataset.m==='more'?shown+5:5;render()};
// filter dropdown
function filt(){const s=$('#flt'),ty=TYPES[filter];
 s.innerHTML=`<i class="dot" style="--c:${ty?ty[1]:'var(--sub)'}"></i><span>${ty?ty[0]:'All types'}</span><span style="margin-left:auto;color:var(--sub)">▾</span><div class="opts"><div data-k="all" style="--c:var(--sub)"><i class="dot"></i>All types</div>${Object.entries(TYPES).map(([k,v])=>`<div data-k="${k}" style="--c:${v[1]}"><i class="dot"></i>${v[0]}</div>`).join('')}</div>`}
$('#flt').onclick=e=>{const o=e.target.closest('[data-k]');if(o){filter=o.dataset.k;shown=5;filt();$('#flt').classList.remove('open');render();return}$('#flt').classList.toggle('open')};
document.addEventListener('click',e=>{if(!e.target.closest('#flt'))$('#flt').classList.remove('open')});
tick();filt();render();updSample();