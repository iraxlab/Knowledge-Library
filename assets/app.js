const CONFIG = { name: window.SITE==='man'?'Vision Lab':'Knowledge Library' };
const $ = s => document.querySelector(s);
const esc = s => String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const slugify = s => s.toLowerCase().replace(/<[^>]+>/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
let BOOKS = [], LIST = [], INDEX = {}, current = '';
const GUIDE = '00-how-this-library-works';
const footLink = () => `<a class="foot" href="#${GUIDE}">How this library works</a>`;

function inline(s){
  s = esc(s);
  s = s.replace(/`([^`]+)`/g,'<code>$1</code>');
  s = s.replace(/\*\*((?:[^*]|\*(?!\*)|\*(?=\*\*(?!\*)))+?)\*\*(?!\*)/g,'<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g,'$1<em>$2</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(m,t,u)=>`<a href="${u}"${/^https?:/.test(u)?' target="_blank" rel="noopener"':''}>${t}</a>`);
  return s;
}
function list(L,i){
  const first = L[i].match(/^(\s*)([-*]|\d+)[.]?\s/);
  const base = first[1].length, ord = /^\s*\d+\./.test(L[i]);
  const start = ord ? parseInt(L[i].match(/\d+/)[0],10) : 1;
  let html = '';
  while(i < L.length){
    let l = L[i];
    if(!l.trim()){ let j=i; while(j<L.length && !L[j].trim()) j++; if(j<L.length && /^\s*([-*]|\d+\.)\s/.test(L[j]) && L[j].match(/^\s*/)[0].length>=base){ i=j; l=L[i]; } else break; }
    const m = l.match(/^(\s*)([-*]|\d+\.)\s+(.*)/);
    if(!m) { if(/^\s{2,}\S/.test(l) && html){ html = html.replace(/<\/li>$/,' '+inline(l.trim())+'</li>'); i++; continue; } break; }
    const ind = m[1].length;
    if(ind < base) break;
    if(ind > base){ const [h,j] = list(L,i); html = html.replace(/<\/li>$/,h+'</li>'); i=j; continue; }
    let t = m[3], cls = '';
    const c = t.match(/^\[( |x)\]\s+(.*)/i);
    if(c){ t = `<input type="checkbox" disabled ${c[1]!==' '?'checked':''}> `+inline(c[2]); cls=' class="task"'; } else t = inline(t);
    html += `<li${cls}>${t}</li>`; i++;
  }
  return [`<${ord?'ol'+(start>1?` start="${start}"`:''):'ul'}>${html}</${ord?'ol':'ul'}>`, i];
}
const cells = r => r.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
let FIGWAIT = false; // true while a book's diagrams are still on their way
const figSrc = n => window.__C && window.__C['d_'+n] ? `src="${window.__C['d_'+n]}"` : FIGWAIT ? `data-fig="${n}"` : `src="assets/diagrams/${n}.jpg"`;
function md(src){
  const L = src.replace(/\r/g,'').split('\n'); const out = []; let i = 0, m;
  const block = l => /^(#{1,4}\s|```|>|---+\s*$|\s*([-*]|\d+\.)\s)/.test(l) || /^\|/.test(l);
  while(i < L.length){
    const l = L[i];
    if(!l.trim()){ i++; continue; }
    if(/^```/.test(l)){ const b=[]; i++; while(i<L.length && !/^```/.test(L[i])) b.push(L[i++]); i++; out.push('<pre><code>'+esc(b.join('\n'))+'</code></pre>'); continue; }
    if((m = l.match(/^(#{1,4})\s+(.*)/))){ out.push(`<h${m[1].length} id="${slugify(m[2])}">${inline(m[2])}</h${m[1].length}>`); i++; continue; }
    if((m = l.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/))){ out.push(`<figure class="fig"><img ${figSrc(m[2])} alt="${esc(m[1])}" loading="lazy"><figcaption>${esc(m[1])}</figcaption></figure>`); i++; continue; }
    if(/^---+\s*$/.test(l)){ out.push('<hr>'); i++; continue; }
    if(/^>/.test(l)){ const b=[]; while(i<L.length && /^>/.test(L[i])) b.push(L[i++].replace(/^>\s?/,'')); out.push('<blockquote>'+md(b.join('\n'))+'</blockquote>'); continue; }
    if(/^\|/.test(l) && /^\|?\s*:?-{2,}/.test(L[i+1]||'')){
      const head = cells(l); i += 2; const rows = [];
      while(i<L.length && /^\|/.test(L[i])) rows.push(cells(L[i++]));
      out.push('<div class="tw"><table><thead><tr>'+head.map(h=>`<th>${inline(h)}</th>`).join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>`<td>${inline(c)}</td>`).join('')+'</tr>').join('')+'</tbody></table></div>'); continue;
    }
    if(/^\s*([-*]|\d+\.)\s+/.test(l)){ const [h,j] = list(L,i); out.push(h); i=j; continue; }
    const p=[]; while(i<L.length && L[i].trim() && !block(L[i])) p.push(L[i++].trim());
    if(!p.length){ p.push(L[i++]); }
    out.push('<p>'+inline(p.join(' '))+'</p>');
  }
  return out.join('\n');
}
function front(t){
  const m = t.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
  return m ? t.slice(m[0].length) : t;
}

let VIEW = 'theme';
let CATF = '';
const initials = n => n.split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const badge = n => `<i class="av">${esc(initials(n))}</i>`;
const byAuthor = (a,b) => (a.author||'').localeCompare(b.author||'') || a.title.localeCompare(b.title);
const grp = (arr,k) => arr.reduce((g,b)=>((g[b[k]||'Unknown'] ||= []).push(b),g),{});

const coverSrc = s => (window.__C && window.__C[s]) || `assets/covers/${s}.jpg`;
// covers can be grouped in covers/NN.json (manifest "cv"), because an artifact holds at most 512 files; a group loads when one of its covers comes near the screen
const cov = (b,c) => b.cv && !(window.__C && window.__C[b.slug]) ? `<img class="${c}" data-cv="${b.slug}" data-cf="${b.cv}" alt="" onerror="this.remove()">` : `<img class="${c}" src="${coverSrc(b.slug)}" alt="" loading="lazy" onerror="this.remove()">`;
const loadCover = async i => { const get = () => getText(i.dataset.cf); try{ const d = await get().catch(get); Object.assign(window.__C ||= {}, d); if(!i.dataset.cv) return; i.src = d[i.dataset.cv]; i.removeAttribute('data-cv'); }catch(e){ i.remove(); } };
const coverEye = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ coverEye.unobserve(e.target); loadCover(e.target); } }), {rootMargin:'500px'});
new MutationObserver(ms => { if(ms.some(m => m.addedNodes.length)) document.querySelectorAll('img[data-cv]').forEach(i => coverEye.observe(i)); }).observe(document.documentElement, {childList:true, subtree:true});

const tile = b => `<a class="tile" href="#${b.slug}"><span class="art">${cov(b,'tb')}${cov(b,'tc')}<i class="ph">${esc(initials(b.title))}</i></span><b class="tn">${esc(b.title)}</b><span class="ta">${esc(b.author||'')}</span></a>`;
const rk = (a,b) => (a.rank-b.rank) || a.title.localeCompare(b.title);

function home(){
  const q = $('#q').value;
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hit = b => !terms.length || terms.every(t => (INDEX[b.slug]||b.title.toLowerCase()).includes(t));
  const HERE = terms.length ? LIST : LIST.filter(b=>!isYt(b)); // YouTube books have their own section; a search still finds them
  const cbest = c => Math.min(...LIST.filter(b=>b.category===c).map(b=>b.rank));
  const cats = [...new Set(LIST.filter(b=>!isYt(b)).map(b=>b.category||'Unknown'))].sort((x,y)=>cbest(x)-cbest(y)||x.localeCompare(y));
  if(CATF && !cats.includes(CATF)) CATF = '';
  const found = HERE.filter(b => hit(b) && (!CATF || b.category===CATF));
  let html = `<div class="home"><div class="hero"><h1>${esc(CONFIG.name)}</h1><p class="hcount">${LIST.filter(b=>!b.own).length} books</p></div>`+
    `<div class="seg" role="tablist"><button data-v="theme" class="${VIEW==='theme'?'on':''}">By theme</button><button data-v="author" class="${VIEW==='author'?'on':''}">By author</button></div>`+
    `<div class="flt cf" role="group" aria-label="Filter books by section"><button data-c="" class="${CATF?'':'on'}">All</button>${cats.map(c=>`<button data-c="${esc(c)}" class="${CATF===c?'on':''}">${esc(c)}</button>`).join('')}</div>`;
  if(!found.length) html += '<p class="none">No book matches that search.</p>';
  else if(VIEW==='theme'){
    const g = grp(found,'category');
    const best = c => Math.min(...g[c].map(b=>b.rank));
    html += Object.keys(g).sort((x,y)=>best(x)-best(y)||x.localeCompare(y)).map(c=>`<section class="shelf"><h2>${esc(c)}<span>${g[c].length}</span></h2><div class="grid">${g[c].sort(rk).map(tile).join('')}</div></section>`).join('');
  } else {
    const g = grp(found,'by');
    const best = a => Math.min(...g[a].map(b=>b.rank));
    html += Object.keys(g).sort((x,y)=>best(x)-best(y)||x.localeCompare(y)).map(a=>`<section class="shelf"><h2 class="sa">${badge(a)}${esc(a)}<span>${g[a].length}</span></h2><div class="grid">${g[a].sort(rk).map(tile).join('')}</div></section>`).join('');
  }
  $('#main').innerHTML = html + footLink() + '</div>';
}


/* ---------- Manifestation section ---------- */
let MAN = null;
const MTABS = [['fill','Start & answer'],['vision','My vision'],['prompts','Image prompts'],['daily','Every day'],['exercises','Exercises']];
const TEAMTABS = [['team','Overview'],['areas','Areas'],['methods','Methods'],['sources','Sources'],['todo','To distill']];
const isTeam = k => TEAMTABS.some(t=>t[0]===k);
const TAGN = {visual:'visual',feeling:'feeling',release:'release',number:'number',date:'date',action:'action',quality:'quality'};
const pct = (n,d) => d ? Math.round(n/d*100) : 0;
const bar = (n,max) => `<span class="bar"><i style="width:${Math.min(100,pct(n,max))}%"></i></span>`;
const srcT = id => (MAN.sources.find(x=>x.id===id)||{title:id}).title;
const srcLink = id => { const x = MAN.sources.find(y=>y.id===id); return x && x.library_slug ? `<a href="#${x.library_slug}">${esc(x.title)}</a>` : esc(srcT(id)); };
const mtabs = cur => { const T=isTeam(cur)?TEAMTABS:MTABS; return `<nav class="mt" aria-label="Manifestation sections">${T.map(([k,l])=>`<a href="#/manifestation${k?'/'+k:''}" class="${cur===k?'on':''}">${l}</a>`).join('')}</nav>`; };
const mhead = (cur,title,lead) => `${isTeam(cur)?'<a class="back" href="#/manifestation">&larr; Back to the vision lab</a><p class="eyebrow">Team view</p>':'<p class="eyebrow">Vision lab</p>'}<h1>${esc(title)}</h1>${lead?`<p class="lead">${lead}</p>`:''}${mtabs(cur)}`;

function manOverview(){
  const A = MAN.areas, T = MAN.target;
  const sum = k => A.reduce((a,x)=>a+x.counts[k],0);
  const stats = [[MAN.sources.length-1,'books distilled'],[sum('total').toLocaleString(),'questions'],[sum('area').toLocaleString(),'area-specific'],[sum('aff').toLocaleString(),'affirmations'],[MAN.exercises.length,'exercises'],[MAN.principles.length,'principles']];
  const rows = A.map(a=>`<tr><td><a href="#/manifestation/area/${a.id}">${esc(a.name)}</a></td><td>${a.counts.area}${bar(a.counts.area,T.min)}</td><td>${a.counts.shared}</td><td>${a.counts.total}${bar(a.counts.total,T.min)}</td><td>${a.counts.visual} <small>(${pct(a.counts.visual,a.counts.total)}%)</small></td><td>${a.counts.aff}</td></tr>`).join('');
  const low = [...A].sort((x,y)=>x.counts.area-y.counts.area).slice(0,3).map(a=>a.name).join(', ');
  const next = MAN.backlog.filter(b=>b.status==='next');
  return mhead('team','Manifestation: team view','Answer the questions on <a href="#/manifestation/fill">Fill in</a>, see your declaration, image prompts and vision board on <a href="#/manifestation/vision">My vision</a>, and keep going with <a href="#/manifestation/daily">Daily practice</a>. Behind it is the knowledge base: every book in this library is checked for questions, affirmations, exercises and principles. This page shows what is in and what is still missing.')+
  `<div class="stats">${stats.map(([n,l])=>`<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>
  <h2>Coverage by area</h2>
  <p class="mute">Target: ${T.min} to ${T.max} questions per area. <b>Area-specific</b> questions are written for that one area. <b>Shared</b> questions are the same method questions asked in every area. The bars show progress toward ${T.min}.</p>
  <div class="tw"><table><thead><tr><th>Area</th><th>Area-specific</th><th>Shared</th><th>Total</th><th>Visual</th><th>Affirmations</th></tr></thead><tbody>${rows}</tbody></table></div>
  <h2>What is needed next</h2>
  <ol>
   <li><b>More area-specific questions.</b> Every area has the full set of shared method questions, but only ${Math.min(...A.map(a=>a.counts.area))} to ${Math.max(...A.map(a=>a.counts.area))} written for the area itself. The founder sample (Love) sets the depth: age, build, routine, money, home, release, promises. Thinnest now: ${esc(low)}.</li>
   <li><b>More visual questions.</b> The target is at least 25 percent per area. Every area is below it (${Math.min(...A.map(a=>pct(a.counts.visual,a.counts.total)))} to ${Math.max(...A.map(a=>pct(a.counts.visual,a.counts.total)))} percent).</li>
   <li><b>Books waiting to be distilled:</b> ${next.length?next.map(b=>`<a href="#${b.slug}">${esc(b.title)}</a>`).join(', '):'none flagged'}. See <a href="#/manifestation/todo">To distill</a>.</li>
   <li><b>Check the auto tags.</b> Only <i>visual</i> was set by hand. The other tags (feeling, release, number, date, action, quality) were assigned by keyword and need a human pass.</li>
  </ol>
  <h2>The book check (every new book)</h2>
  <ol>
   <li><b>Intake:</b> title, author, year, a one-line verdict, and which of the ${A.length} areas it serves.</li>
   <li><b>Triage:</b> keep methods, exercises, questions, affirmations, rules and checklists. Drop stories and filler. Mark shaky science "verify".</li>
   <li><b>Extract four buckets:</b> questions (one job each, tagged), affirmations (I am · I do · I love), exercises (3 to 8 steps with time), principles (one or two lines).</li>
   <li><b>Own words.</b> Never copy passages. Credit "Based on [Title], [Author]".</li>
   <li><b>Merge and clean:</b> remove duplicates across books.</li>
   <li><b>Add</b> to the contribution file for the book, then rebuild. Counts update here.</li>
   <li><b>Report:</b> what was kept and dropped, counts added, anything to confirm, running totals per area.</li>
  </ol>`;
}
function manAreas(){
  return mhead('areas','Areas','Fourteen areas of life. Each one has its own question blocks, affirmations and source books.')+
  `<div class="cards">${MAN.areas.map((a,i)=>`<a class="card ac" href="#/manifestation/area/${a.id}"><p class="eyebrow">${String(i+1).padStart(2,'0')}</p><h2>${esc(a.name)}</h2><p class="mute">${esc(a.scene)}</p><p class="mute"><b>${a.counts.total}</b> questions, <b>${a.counts.area}</b> area-specific<br><b>${a.counts.aff}</b> affirmations</p></a>`).join('')}</div>`;
}
function manArea(id){
  const A = MAN.areas, i = A.findIndex(a=>a.id===id); if(i<0) return manAreas();
  const a = A[i], prev = A[i-1], next = A[i+1];
  const used = [...new Set(a.blocks.map(b=>b.src))];
  const tagsAll = Object.keys(TAGN).filter(t=>a.blocks.some(b=>b.q.some(q=>q.tags.includes(t))));
  let n = 0;
  const blocks = a.blocks.map(b=>`<details class="blk"><summary><b>${esc(b.name)}</b><span>${b.q.length} · ${b.scope==='area'?'area-specific':'shared'} · ${esc(srcT(b.src))}</span></summary><ol class="qs" style="counter-reset:s ${n}">${b.q.map(q=>{n++;return `<li data-tags="${q.tags.join(' ')}">${esc(q.t)}${q.tags.map(t=>`<em class="tg t-${t}">${t}</em>`).join('')}</li>`}).join('')}</ol></details>`).join('');
  const aff = ['am','do','lv'].map((k,j)=>`<div><h3>${['I am','I do','I love'][j]}</h3><ul>${a.aff[k].map(x=>`<li>${esc(x.t)}</li>`).join('')}</ul></div>`).join('');
  return mhead('areas',a.name,esc(a.scene.charAt(0).toUpperCase()+a.scene.slice(1)))+
  (a.note?`<blockquote><p>${esc(a.note)}</p></blockquote>`:'')+
  `<div class="stats"><div><b>${a.counts.total}</b><span>questions</span></div><div><b>${a.counts.area}</b><span>area-specific</span></div><div><b>${a.counts.visual}</b><span>visual (${pct(a.counts.visual,a.counts.total)}%)</span></div><div><b>${a.counts.aff}</b><span>affirmations</span></div></div>
  <p class="mute">From: ${used.map(srcT).map(esc).join(' · ')}</p>
  <div class="flt" role="group" aria-label="Filter questions by tag"><button class="on" data-f="">All</button>${tagsAll.map(t=>`<button data-f="${t}">${t}</button>`).join('')}<button class="open" data-open="1">Open all</button></div>
  <h2>Questions</h2>${blocks}
  <h2>Affirmations</h2><div class="g3">${aff}</div>
  <div class="pn">${prev?`<a href="#/manifestation/area/${prev.id}"><small>Previous</small>${esc(prev.name)}</a>`:'<span></span>'}${next?`<a href="#/manifestation/area/${next.id}"><small>Next</small>${esc(next.name)}</a>`:''}</div>`;
}
function manExercises(){
  const by = {}; MAN.exercises.forEach(x=>(by[x.src] ||= []).push(x));
  const nm = x => x.areas==='all' ? 'All areas' : x.areas.split(',').map(i=>(MAN.areas.find(a=>a.id===i)||{name:i}).name).join(', ');
  return mhead('exercises','Exercises',`${MAN.exercises.length} short exercises with clear steps and the time each takes. Pick any one.`)+
  Object.keys(by).map(id=>`<h2>Based on ${esc(srcT(id))}</h2><div class="cards">${by[id].map(x=>`<div class="card"><h2>${esc(x.name)} <span>${esc(x.time)}</span></h2><p class="mute">${esc(x.why)}</p><ol>${x.steps.map(t=>`<li>${esc(t)}</li>`).join('')}</ol><p class="mute"><small>${esc(nm(x))}</small></p></div>`).join('')}</div>`).join('')+manPrinciplesBody();
}
function manPrinciplesBody(){
  const by = {}; MAN.principles.forEach(x=>(by[x.src] ||= []).push(x));
  return `<h2>Ideas to use today</h2><p class="mute">${MAN.principles.length} short ideas. Each is one thought and how to use it today.</p>`+
  Object.keys(by).map(id=>`<h2>${esc(srcT(id))}</h2><div class="cards">${by[id].map(x=>`<div class="card"><h2>${esc(x.name)}</h2><p>${esc(x.text)}</p></div>`).join('')}</div>`).join('');
}
function manMethods(){
  return mhead('methods','Methods','The core methods the whole site is built on.')+
  `<div class="cards">${MAN.methods.map(x=>`<div class="card"><h2>${esc(x.name)}</h2><p>${esc(x.text)}</p></div>`).join('')}</div>`;
}
function manSources(){
  const rows = MAN.sources.map(s=>`<tr><td>${srcLink(s.id)}</td><td>${esc(s.author||'')}</td><td>${esc(s.year||'')}</td><td>${esc(s.verdict||'')}</td><td>${s.counts.questions}</td><td>${s.counts.affirmations}</td><td>${s.counts.exercises}</td><td>${s.counts.principles}</td><td>${s.library_slug?'<a href="#/'+s.library_slug+'">Yes</a>':'Not yet'}</td></tr>`).join('');
  return mhead('sources','Sources','Every book that has been checked for this section, with what it gave. All wording is our own. Counts are across all areas.')+
  `<div class="tw"><table><thead><tr><th>Source</th><th>Author</th><th>Year</th><th>Verdict</th><th>Questions</th><th>Affirm.</th><th>Exercises</th><th>Principles</th><th>Library entry</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function manTodo(){
  const L = {done:'Done',next:'Next',later:'Later',skip:'Skip (proposed)',check:'Not checked'};
  const ord = ['next','check','later','done','skip'];
  const rows = [...MAN.backlog].sort((a,b)=>ord.indexOf(a.status)-ord.indexOf(b.status)).map(b=>`<tr><td><a href="#${b.slug}">${esc(b.title)}</a><br><small>${esc(b.author)}</small></td><td><em class="st s-${b.status}">${L[b.status]||b.status}</em></td><td>${esc(b.note)}</td><td>${esc(b.areas==='all'?'All areas':b.areas.split(',').filter(Boolean).map(i=>(MAN.areas.find(a=>a.id===i)||{name:i}).name).join(', '))}</td></tr>`).join('');
  return mhead('todo','To distill','Every book in the library, and where it stands for this section. "Skip" and "Later" are proposals. Tell me to change any of them.')+
  `<div class="tw"><table><thead><tr><th>Book</th><th>Status</th><th>What it can give</th><th>Areas</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
async function man(slug, keep){
  const main = $('#main'); const parts = slug.split('/'); const sub = parts[1]||'';
  if(!MAN){
    try{ MAN = await (await fetch('manifestation/data.json')).json(); }
    catch(e){ main.innerHTML = '<div class="doc"><h1>Manifestation data missing</h1><p>Run <code>python build.py</code>.</p></div>'; return; }
  }
  if(typeof GKD==='undefined'||GKD===null){ try{ window.GKD = await (await fetch('manifestation/genekeys.json')).json(); }catch(e){ window.GKD={spheres:[],areas:{},thread:[],gifts:{}}; } }
  if(typeof SAMP==='undefined'||SAMP===null){ try{ window.SAMP = await (await fetch('manifestation/samples.json')).json(); }catch(e){ window.SAMP={}; } }
  document.title = `Manifestation · ${CONFIG.name}`;
  let html;
  if(sub==='area') html = manArea(parts[2]);
  else if(sub==='fill') html = manFill(parts);
  else if(sub==='keys') html = manKeys();
  else if(sub==='vision') html = manVision(parts);
  else if(sub==='preview') html = manPreview();
  else if(sub==='daily') html = manDaily();
  else if(sub==='prompts') html = manPrompts();
  else html = ({'':manStart,team:manOverview,areas:manAreas,exercises:manExercises,principles:manExercises,methods:manMethods,sources:manSources,todo:manTodo}[sub]||manStart)();
  main.innerHTML = `<article class="doc man">${html}${/^(fill|vision|daily|)$/.test(sub)&&typeof backupBar==='function'?backupBar():''}${footLink()}${isTeam(sub||'')||sub==='area'?'':'<a class="foot" href="#/manifestation/team">Team view</a>'}</article>`;
  if(/^(fill)$/.test(sub)&&parts[2]&&typeof MS!=='undefined'){ const D=MS.load(), h='#/'+slug; if(D.last!==h){ D.last=h; MS.save(); } }
  if(!keep){ window.scrollTo(0,0); main.focus({preventScroll:true}); }
  if(sub==='vision' && !parts[2] && typeof renderSay==='function') renderSay();
}

/* ---------- prayers: prayers.json, each with its own one-page PDF ---------- */
let PRAY = null;
const isPray = s => /^prayers\/?$/.test(s);
async function prayers(){
  const main = $('#main'); document.title = `Prayers · ${CONFIG.name}`;
  try{ PRAY ||= await (await fetch('prayers.json')).json(); }
  catch(e){ main.innerHTML = '<div class="doc"><h1>Prayers did not load</h1><p>Check your connection and reload the page.</p></div>'; return; }
  if(!isPray(current)) return;
  PRAY.forEach(p=>{ const k = 'prayer-'+p.slug; if(!PDFS.has(k)) PDFS.set(k,{data:new Blob([Uint8Array.from(atob(p.pdf),c=>c.charCodeAt(0))],{type:'application/pdf'}),title:p.title}); });
  const text = p => p.text.split('\n\n').map(s=>`<p>${esc(s).split('\n').map(l=>`<span class="ln">${l}</span>`).join('')}</p>`).join('')+(p.tip?`<p class="tip">${esc(p.tip)}</p>`:'');
  main.innerHTML = `<div class="home"><div class="hero"><h1>Prayers</h1></div><div class="prays">${PRAY.map(p=>`<article class="pray"><div class="pb"><h2>${esc(p.title)}</h2>${text(p)}</div><div class="pdfw" hidden><button class="pdf" type="button" data-pdf="prayer-${p.slug}">Download PDF to print</button><p class="pdfn" role="status"></p></div></article>`).join('')}</div>${footLink()}</div>`;
  canSave().then(ok=>main.querySelectorAll('.pdfw').forEach(w=>w.hidden=!ok));
  window.scrollTo(0,0); main.focus({preventScroll:true});
}

/* ---------- YouTube channels: every book with a "channel" in manifest.json, grouped by channel ---------- */
const isYt = b => !!b.channel || b.category==='YouTube Channels';
const isYtPage = s => /^youtube\/?$/.test(s);
function youtube(){
  const main = $('#main'); document.title = `YouTube channels · ${CONFIG.name}`;
  const g = grp(LIST.filter(isYt).map(b=>({...b, ch:b.channel||b.author.replace(/\s*\(.*/,'')})),'ch'); // no known channel address: grouped by name, without a link
  const best = c => Math.min(...g[c].map(b=>b.rank));
  main.innerHTML = `<div class="home"><div class="hero"><h1>YouTube channels</h1></div>${Object.keys(g).sort((x,y)=>best(x)-best(y)||x.localeCompare(y)).map(c=>`<section class="shelf"><h2 class="sa">${badge(g[c][0].author.replace(/\(.*/,''))}${esc(g[c][0].author.replace(/\s*\(.*/,''))}${g[c][0].channel?`<a class="yt" href="https://www.youtube.com/${encodeURI(c)}" target="_blank" rel="noopener">${esc(c)}</a>`:''}</h2><div class="grid">${g[c].sort(rk).map(tile).join('')}</div></section>`).join('')}${footLink()}</div>`;
  window.scrollTo(0,0); main.focus({preventScroll:true});
}

/* ---------- printable PDF of a book: pdf/<slug>.pdf ---------- */
const CLAUDE = !!(window.claude && window.claude.use);
let SAVER = null, SAVER_API = null;
// on claude.ai a file can only be saved through the page's download permission; elsewhere a normal link works
const canSave = () => CLAUDE ? (SAVER ||= window.claude.use('downloads').catch(()=>null)).then(x=>!!(SAVER_API=x)) : Promise.resolve(true);
// the PDF is loaded as soon as the book opens, so that a press on the button saves it at once
const PDFS = new Map();
// book texts are grouped in texts/*.json (manifest "file"); without that field each book is read from books/<slug>.md
const TEXTS = {};
const getText = u => TEXTS[u] || (TEXTS[u] = fetch(u).then(r=>{ if(!r.ok) throw 0; return r; }).catch(e=>{ delete TEXTS[u]; throw e; }).then(r=>u.endsWith('.json')?r.json():r.text()));
const bookText = async b => { if(!b.file) return getText(`books/${b.slug}.md`); const t = (await getText(b.file))[b.slug]; if(!t) throw 0; return t; };
// diagrams are grouped in figs/<slug>.json (manifest "figs"); without that field each one is read from assets/diagrams
const loadFigs = async b => { if(!b.figs) return; const get = () => getText(b.figs); try{ const d = await get().catch(get); const C = window.__C ||= {}; for(const k in d) C['d_'+k] = d[k]; }catch(e){} };
const getPdf = slug => { if(!PDFS.has(slug)){ const e = {data:null}; e.wait = fetch(`pdf/${slug}.pdf`).then(r=>{ if(!r.ok) throw {code:'missing'}; return r.arrayBuffer(); }).then(x=>e.data=new Blob([x],{type:'application/pdf'})).catch(()=>{ PDFS.delete(slug); throw {code:'missing'}; }); e.wait.catch(()=>{}); PDFS.set(slug,e); } return PDFS.get(slug); };
const PDF_ERR = {
  declined:'Nothing was saved. Press the button again, then press the save or download button in the box that Claude opens.',
  rate_limited:'A download box may already be open. Answer it, or wait a minute and press the button again.',
  host_unavailable:'This app can’t save files. Open the library in a web browser on a computer.',
  missing:'The PDF did not load. Check your connection and press the button again.',
};
async function savePdf(btn){
  const slug = btn.dataset.pdf, note = btn.parentElement.querySelector('.pdfn'), b = BOOKS.find(x=>x.slug===slug) || PDFS.get(slug);
  const filename = b.title.replace(/[^\p{L}\p{N} ,'()-]+/gu,' ').replace(/\s+/g,' ').trim().slice(0,90).replace(/[ ,]+$/,'') + '.pdf';
  btn.disabled = true;
  try{
    const e = getPdf(slug);
    if(!e.data){ note.textContent = 'Preparing the PDF…'; await e.wait; }
    const data = e.data;
    if(CLAUDE){ note.textContent = 'If a box opens, press its save or download button.'; await SAVER_API.save({filename, data}); }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href), 60000); }
    note.textContent = `Sent to your browser. Look in your Downloads folder for “${filename}”.`;
  }catch(e){ const c = e && e.code || 'unknown'; note.textContent = PDF_ERR[c] || `The PDF was not saved (reason: ${c}). Reload the page and try again.`; }
  btn.disabled = false;
}

async function show(){
  const slug = location.hash.replace(/^#\/?/,'');
  current = slug;
  const isM=/^manifestation(\/|$)/.test(slug);
  if(window.SITE==='man'&&!isM){ location.replace('#/manifestation'); return; }
  if(window.SITE==='books'&&isM){ location.replace('#/'); return; }
  if(/^manifestation(\/|$)/.test(slug)){ document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('on',a.dataset.t==='m')); return man(slug); }
  document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('on',a.dataset.t===(isPray(slug)?'p':isYtPage(slug)||isYt(BOOKS.find(b=>b.slug===slug)||{})?'y':'b')));
  if(isPray(slug)) return prayers();
  if(isYtPage(slug)) return youtube();
  const main = $('#main');
  const idx = BOOKS.findIndex(b=>b.slug===slug);
  if(idx < 0){ document.title = CONFIG.name; home(); window.scrollTo(0,0); return; }
  const b = BOOKS[idx];
  document.title = `${b.title} · ${CONFIG.name}`;
  try{
    const figs = loadFigs(b), text = front(await bookText(b));
    FIGWAIT = !!b.figs; let html; try{ html = md(text); } finally { FIGWAIT = false; }
    figs.then(()=>document.querySelectorAll('img[data-fig]').forEach(i=>{ const u = (window.__C||{})['d_'+i.dataset.fig]; if(u){ i.src = u; i.removeAttribute('data-fig'); } }));
    const heads = [...html.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)];
    const toc = heads.length >= 3 ? `<nav class="toc" aria-label="On this page"><strong>On this page</strong><ol>${heads.map(h=>`<li><a href="#${h[1]}" data-jump="${h[1]}">${h[2]}</a></li>`).join('')}</ol></nav>` : '';
    const meta = [b.author&&`<span class="by">${badge(b.author)}<b>${esc(b.author)}</b></span>`, b.credit&&`<span class="mi">${esc(b.credit)}</span>`, b.year&&`<span class="mi">${esc(b.year)}</span>`, `<span class="mi">${esc(b.category)}</span>`].filter(Boolean).join('');
    const near = b.own ? [] : LIST.filter(x=>!x.own && isYt(x)===isYt(b)), li = near.findIndex(x=>x.slug===slug);
    const prev = li>0?near[li-1]:null, next = li>=0?near[li+1]:null;
    main.innerHTML = `<article class="doc"><a class="back" href="#${isYt(b)?'/youtube':''}">&larr; ${isYt(b)?'YouTube channels':'All books'}</a><header class="bh">${cov(b,'cover')}<div class="bt"><h1>${esc(b.title)}</h1><p class="meta">${meta}</p>`+
      (b.tags.length?`<div class="tags">${b.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`:'')+`<div class="pdfw" hidden><button class="pdf" type="button" data-pdf="${b.slug}">Download PDF to print</button><p class="pdfn" role="status">${b.slug==='mind-techniques-manual'?'All the sheets in one file, in their own colors.':['inna-marunina','ira-x-lab','andrey-kuznetsov','gleb-kuzminov','tatiana-chertushova','compassion-mirror-gazing-study'].includes(b.slug)?'This page first, then the original pages in color.':'Black text on white, no color, to save ink.'}</p></div>`+`</div></header>`+
      (b.summary?`<p class="lead">${esc(b.summary)}</p>`:'')+toc+html+
      `<div class="pn">${prev?`<a href="#${prev.slug}"><small>Previous</small>${esc(prev.title)}</a>`:'<span></span>'}${next?`<a href="#${next.slug}"><small>Next</small>${esc(next.title)}</a>`:''}</div>${footLink()}</article>`;
    canSave().then(ok=>{ const w=main.querySelector('.pdfw'); if(w){ w.hidden = !ok || b.category==='Start here'; if(!w.hidden) getPdf(b.slug); } });
  }catch(e){ main.innerHTML = '<div class="doc"><h1>Book not found</h1><p>The file for this book is missing. Check that <code>books/'+esc(slug)+'.md</code> exists, then run <code>python build.py</code>.</p></div>'; }
  window.scrollTo(0,0); main.focus({preventScroll:true});
}

document.addEventListener('click', e => {
  const pb = e.target.closest('[data-pdf]'); if(pb){ savePdf(pb); return; }
  const fb = e.target.closest('[data-f]');
  if(fb){ const f = fb.dataset.f; fb.parentElement.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x===fb));
    document.querySelectorAll('.qs li').forEach(li=>{ li.hidden = !!f && !(li.dataset.tags||'').split(' ').includes(f); });
    document.querySelectorAll('.blk').forEach(d=>{ const any = [...d.querySelectorAll('li')].some(li=>!li.hidden); d.hidden = !any; if(f&&any) d.open = true; });
    return; }
  const op = e.target.closest('[data-open]');
  if(op){ const o = op.dataset.open==='1'; document.querySelectorAll('.blk').forEach(d=>d.open=o); op.dataset.open = o?'0':'1'; op.textContent = o?'Close all':'Open all'; return; }
  const sv = e.target.closest('[data-v]'); if(sv){ VIEW = sv.dataset.v; home(); return; }
  const cf = e.target.closest('[data-c]'); if(cf){ CATF = cf.dataset.c; home(); return; }
  const j = e.target.closest('[data-jump]');
  if(j){ e.preventDefault(); document.getElementById(j.dataset.jump)?.scrollIntoView({behavior:'smooth'}); }
});
if($('#q')) $('#q').addEventListener('input', () => { if(current){ location.hash='#/'; } else home(); });
window.addEventListener('hashchange', show);

(async () => {
  $('#brand').textContent = CONFIG.name;
  try{
    BOOKS = await (await fetch('manifest.json')).json();
    (await (await fetch('search-index.json')).json()).forEach(x => INDEX[x.slug] = x.t);
  }catch(e){ $('#main').innerHTML = '<div class="doc"><h1>Library index missing</h1><p>Run <code>python build.py</code> to create <code>manifest.json</code>, and serve the folder from a web server or GitHub Pages (opening index.html directly from disk blocks file loading).</p></div>'; return; }
  LIST = BOOKS.filter(b=>b.category!=='Start here');
  $('#count').textContent = LIST.filter(b=>!b.own).length + ' books'; // own manuals (manifest "own") are shown first and are not counted as books
  show();
})();

/* back-to-top button: shows after scrolling down, scrolls the page (and any scrolled panel) to the top */
(function(){
  try{
    const b=document.createElement('button'); b.id='toTop'; b.type='button'; b.setAttribute('aria-label','Back to top'); b.title='Back to top'; b.textContent='↑';
    document.body.appendChild(b);
    let last=null;
    const pos=()=>Math.max(window.pageYOffset||0, document.documentElement.scrollTop||0, last?last.scrollTop:0);
    const upd=()=>b.classList.toggle('on', pos()>500);
    document.addEventListener('scroll',e=>{ const t=e.target; if(t&&t!==document&&t.scrollTop>0) last=t; else if(t&&t!==document&&t===last&&t.scrollTop===0) last=null; upd(); },true);
    window.addEventListener('hashchange',()=>{ last=null; upd(); });
    b.addEventListener('click',()=>{ window.scrollTo({top:0,behavior:'smooth'}); if(last&&last.isConnected) last.scrollTo({top:0,behavior:'smooth'}); document.querySelectorAll('main,.main,#app,#view').forEach(el=>{ if(el.scrollTop>0) el.scrollTo({top:0,behavior:'smooth'}); }); });
  }catch(e){}
})();
