var $id=function(i){var e=document.getElementById(i);if(e)return e;var w=document.createElement('div'),d=document.createElement(i==='fArea'?'select':i==='fBud'?'input':'div');d.id=i;w.appendChild(d);return d};
(function(){
var TZ='America/Denver',SUB='https://thedenverloop.beehiiv.com/subscribe',DAY=864e5,KEY='tdl.mylist.v1';
var ICON={Charity:'i-heart',Motorsports:'i-pin','Car Shows':'i-pin',Music:'i-music',Food:'i-food',Outdoors:'i-mtn',Free:'i-free',Family:'i-fam',Markets:'i-food',Sports:'i-pin',Arts:'i-pin'};
var COL={Charity:'#8a2f3c',Motorsports:'#3a3a3a','Car Shows':'#6b4a1f',Music:'#2a2d3a',Food:'#c9441b',Outdoors:'#5a3440',Free:'#1f3b36',Family:'#7a5a2a',Markets:'#4f6a3a',Sports:'#24364d',Arts:'#5b3a5e'};
function esc(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function safeUrl(u){return /^https?:\/\//i.test(u||'')?u:'#'}
var fmtCache={};function f(d,o){var k=JSON.stringify(o);if(!fmtCache[k])fmtCache[k]=new Intl.DateTimeFormat('en-US',Object.assign({timeZone:TZ},o));return fmtCache[k].format(d)}
var isoF=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'});
function dk(d){return isoF.format(d)} // YYYY-MM-DD in Denver
function addDays(k,n){var d=new Date(k+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function dow(k){return new Date(k+'T12:00:00Z').getUTCDay()}
function kDate(k){return new Date(k+'T19:00:00Z')} // noon Denver, for labels
var TBA_IDS={'evt-400':1};window.TDL_E=function(id){return byId[id]}; // placeholder times shown as Time TBA
function dayEnd(k){var n=addDays(k,1),g=Date.parse(n+'T07:00:00Z');return dk(new Date(g-1))===k?g:Date.parse(n+'T06:00:00Z')} // midnight Denver after day k
// normalize: startMs, endMs (exclusive visibility end), sDay, eDay
function norm(e){var s=Date.parse(e.start);if(isNaN(s))return null;var sd=dk(new Date(s)),ed,end=TDLT.endOf(e);
 if(e.allDay)ed=e.end?dk(new Date(Date.parse(e.end))):sd;else ed=dk(new Date(e.end?Date.parse(e.end):s));
 var tba=TDLT.tba(e);
 return Object.assign({},e,{_s:s,_e:end,_sd:sd,_ed:ed,_tba:tba,_hasEnd:!!e.end})}
function rangeLabel(sd,ed){var a=kDate(sd),b=kDate(ed);if(sd===ed)return f(a,{month:'short',day:'numeric'});
 return f(a,{month:'short',day:'numeric'})+' to '+(sd.slice(0,7)===ed.slice(0,7)?f(b,{day:'numeric'}):f(b,{month:'short',day:'numeric'}))}
function timeLabel(e){if(e._tba)return 'Time TBA';if(e.allDay)return e._sd===e._ed?'All day':rangeLabel(e._sd,e._ed);return f(new Date(e._s),{hour:'numeric',minute:'2-digit'})}
function whenLabel(e){if(e._s<Date.parse(dk(new Date())+'T00:00:00'+(e.start.match(/[+-]\d\d:\d\d$/)||['-07:00'])[0])&&e._e>Date.now()&&e._ed>dk(new Date(e._s)))return 'Now · through '+f(kDate(e._ed),{weekday:'short',month:'short',day:'numeric'});if(e.allDay)return e._sd===e._ed?f(kDate(e._sd),{weekday:'short',month:'short',day:'numeric'})+' · All day':rangeLabel(e._sd,e._ed);
 return f(new Date(e._s),{weekday:'short',month:'short',day:'numeric'})+' · '+(e._tba?'Time TBA':f(new Date(e._s),{hour:'numeric',minute:'2-digit'}))}

/* ---------- my list storage (device only) ---------- */
function load(){try{var v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'?v:{}}catch(x){return{}}}
var mine=load();
function persist(){try{localStorage.setItem(KEY,JSON.stringify(mine))}catch(x){}}
function snap(e){return{t:e.title,s:e.start,e:e.end||null,a:!!e.allDay,v:e.venue||'',h:e.neighborhood||'',u:e.url||'',src:e.source||'',c:e.category||'',done:false,at:Date.now()}}
var byId={};
function toggleSave(id){if(mine[id])delete mine[id];else if(byId[id])mine[id]=snap(byId[id]);persist();syncHearts();renderMine();toast(mine[id]?'Saved to My List':'Removed from My List')}
function heart(e){var on=!!mine[e.id];return '<button class="save" type="button" data-save="'+esc(e.id)+'" aria-pressed="'+on+'" aria-label="'+(on?'Remove from':'Save to')+' My List: '+esc(e.title)+'"><svg aria-hidden="true"><use href="#'+(on?'i-heart':'i-heart-o')+'"/></svg></button>'}
function syncHearts(){document.querySelectorAll('[data-save]').forEach(function(b){var on=!!mine[b.dataset.save];b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',(on?'Remove from':'Save to')+' My List: '+((byId[b.dataset.save]||{}).title||''));b.querySelector('use').setAttribute('href',on?'#i-heart':'#i-heart-o')});
 $id('mlCount').textContent=Object.keys(mine).length}
document.addEventListener('click',function(ev){var b=ev.target.closest('[data-save]');if(b){ev.preventDefault();toggleSave(b.dataset.save)}});
var tEl=$id('toast'),tT;function toast(m){tEl.textContent=m;tEl.classList.add('on');clearTimeout(tT);tT=setTimeout(function(){tEl.classList.remove('on')},1800)}

/* ---------- elements & state ---------- */
var picks=$id('picksGrid'),list=$id('upList'),tk=$id('tk'),badge=$id('dataBadge'),note=$id('fNote'),dFrom=$id('dFrom'),dTo=$id('dTo');
var all=[],cat='',area='',from='',to='',preset='',pick=false;
var qs=new URLSearchParams(location.search);
function okDay(v){return /^\d{4}-\d{2}-\d{2}$/.test(v||'')?v:''}
from=okDay(qs.get('from'));to=okDay(qs.get('to'));cat=(qs.get('cat')||'').slice(0,40);area=(qs.get('area')||'').slice(0,40);if(from&&to&&from>to){var t0=from;from=to;to=t0}
function minPrice(p){if(p==null)return null;var s=String(p).trim().toLowerCase();if(!s)return null;if(/^(free\b|\$?0(\.00)?(?![\d.]))/.test(s)||/pay[- ]what/.test(s)||/^free\b/.test(s))return 0;var m=s.match(/\d+(?:\.\d+)?/g);if(!m||s.indexOf('$')<0&&!/^\d/.test(s))return null;return Math.min.apply(null,m.map(Number))}
var BUD=[0,10,25,50,100,-1],BL=['Free','$10','$25','$50','$100','Any'],bmax=-1,btba=true;
(function(){var q=parseFloat(qs.get('max'));if(!isNaN(q)&&BUD.indexOf(q)>=0)bmax=q;if(qs.get('tba')==='0')btba=false})();
function budOk(e){if(bmax<0)return true;if(e._p==null)return btba;return e._p<=bmax}
function today(){return dk(new Date(Date.now()-3*3600000))} // service day: 1 AM still counts as the night before
function presets(){var t=today(),d=dow(t),fri=d===0?addDays(t,-2):addDays(t,(5-d+7)%7),sun=addDays(fri,2),ws=d===0||d===6?t:(d===5?t:fri);
 return{'Today':[t,t],'This weekend':[ws,sun],'Next 7 days':[t,addDays(t,6)]}}
function syncUrl(){var u=new URL(location.href);['from','to','view','cat','area','max','tba'].forEach(function(k){u.searchParams.delete(k)});if(from)u.searchParams.set('from',from);if(to)u.searchParams.set('to',to);if(cat)u.searchParams.set('cat',cat);if(area)u.searchParams.set('area',area);if(bmax>=0)u.searchParams.set('max',String(bmax));if(bmax>=0&&!btba)u.searchParams.set('tba','0');history.replaceState(null,'',u.pathname+u.search+u.hash)}
function setRange(a,b){from=a||'';to=b||'';if(from&&to&&from>to){var x=from;from=to;to=x}dFrom.value=from;dTo.value=to;if(!from&&!to)pick=false;syncUrl();renderList();renderKids();syncHearts()}
dFrom.addEventListener('change',function(){setRange(okDay(dFrom.value),to||okDay(dFrom.value))});
dTo.addEventListener('change',function(){setRange(from||okDay(dTo.value),okDay(dTo.value))});
function inRange(e){if(!from&&!to)return true;var a=from||'0000-01-01',b=to||'9999-12-31';return e._sd<=b&&e._ed>=a}
function dateChips(){var P=presets(),el=$id('fDate'),cur='Any date';
 Object.keys(P).forEach(function(k){if(P[k][0]===from&&P[k][1]===to)cur=k});if(pick||(cur==='Any date'&&(from||to)))cur='Pick dates';
 $id('fRange').hidden=cur!=='Pick dates';
 el.innerHTML=['Any date'].concat(Object.keys(P),['Pick dates']).map(function(v){return '<button class="chip" type="button" aria-pressed="'+(v===cur)+'" data-v="'+esc(v)+'">'+esc(v)+'</button>'}).join('');
 el.onclick=function(ev){var b=ev.target.closest('button');if(!b)return;var v=b.dataset.v;if(v==='Pick dates'){pick=true;dateChips();dFrom.focus();return}pick=false;if(v==='Any date')setRange('','');else setRange(P[v][0],P[v][1])}}

/* ---------- render ---------- */
var SK={beginner:'Beginner',all:'All levels',advanced:'Advanced'};
function cls(e){if(!e['class'])return '';var k=String(e.skill||'').toLowerCase();return ' <span class="clsb">Class'+(SK[k]?' · '+SK[k]:'')+'</span>'}
function kid(e){return cls(e)+(e.soldOut?' <span class="clsb sold">Sold out</span>':'')+(e.kids?' <span class="kid" title="Made for kids"><svg aria-hidden="true"><use href="#i-kid"/></svg><span class="vh">Made for kids</span></span>':'')}
function meta(e){return whenLabel(e)+' · '+esc(e.venue)+(e.neighborhood?' · '+esc(e.neighborhood):'')}
function imgOk(m){return m&&typeof m.src==='string'&&/^(img\/[\w\/.-]+|https:\/\/[^"'<>\s]+)$/.test(m.src)}
function card(e){var c=COL[e.category]||'#2a2d3a',i=ICON[e.category]||'i-pin',m=e.image;
 var ph='<div class="ph" style="--c:'+c+'"><svg aria-hidden="true"><use href="#'+i+'"/></svg>'+(imgOk(m)?'<img src="'+esc(/^img\//.test(m.src)?'/'+m.src:m.src)+'" alt="'+esc(m.alt||'')+'" loading="lazy" decoding="async" width="800" height="600" onerror="var c=this.nextSibling;if(c)c.remove();this.remove()">'+(m.credit?'<small class="cr">'+(m.sourceUrl?'<a href="'+esc(safeUrl(m.sourceUrl))+'" target="_blank" rel="noopener">'+esc(m.credit)+'</a>':esc(m.credit))+'</small>':''):'')+'</div>';
 return '<article class="pick">'+ph+'<div class="bd">'+heart(e)+'<span class="badge">'+esc(e.category)+(e.price?' · '+esc(e.price):' · Price TBA')+'</span><h3 style="margin-top:12px"><a href="'+esc(safeUrl(e.url))+'" target="_blank" rel="noopener">'+esc(e.title)+'</a>'+kid(e)+'</h3><div class="meta">'+meta(e)+'</div><div class="src">Source: <a href="'+esc(safeUrl(e.url))+'" target="_blank" rel="noopener">'+esc(e.source||'link')+'</a></div>'+(window.TDLG?TDLG.acts(e):'')+'</div></article>'}
function empty(msg){return '<div class="empty" style="grid-column:1/-1">'+msg+' <a href="'+SUB+'" target="_blank" rel="noopener">Get in the Loop</a> for this week\'s picks.</div>'}
var AREAS=[['Downtown & Central',['Downtown','LoDo','Central Platte Valley','Golden Triangle','Capitol Hill','Cheesman Park','City Park','Five Points','Union Station','Ballpark','Uptown','Civic Center']],['North Denver',['RiNo','Globeville','Elyria-Swansea','Sunnyside','Jefferson Park','Commerce City','LoHi','Highlands','Berkeley','Tennyson']],['East & South',['Cherry Creek','Lowry','Belmar','Aurora','South Broadway','Washington Park','Baker','Englewood','Stapleton','Central Park']],['West & Foothills',['Golden','Lakewood','Morrison','Edgewater','Wheat Ridge','Arvada','Standley Lake','Evergreen']],['South Metro',['Littleton','Columbine','Highlands Ranch','Centennial','Lone Tree']],['North Metro',['Westminster','Broomfield','Northglenn','Thornton','Brighton','Dacono','Federal Heights','Erie']],['Boulder County',['Boulder','CU Boulder','Longmont','Lafayette','Louisville','Superior']],['Northern Colorado',['Fort Collins','Loveland','Greeley','Windsor','Berthoud','Estes Park']],['Colorado Springs & Pueblo',['Colorado Springs','Pueblo','Manitou Springs','Monument']],['Mountains',['Steamboat Springs','Breckenridge','Vail','Keystone','Winter Park','Idaho Springs']],['Citywide',['Citywide','Denver']]];
var AREA_X=[['East & South',['Bluebird District','East Colfax','Congress Park','University Park','University of Denver','Overland','Denver/Aurora']],['North Denver',["Sloan's Lake",'Regis','Highland','Sun Valley']],['Downtown & Central',['Auraria','Lincoln Park','La Alma','Santa Fe Arts','Theatre District','16th St']],['South Metro',['Parker','Greenwood Village','Denver Tech Center','DTC','Sheridan']],['West & Foothills',['Lakewood']]];
function areaOf(h){if(!h)return 'Other';for(var i=0;i<AREAS.length;i++){if(AREAS[i][1].indexOf(h)>-1)return AREAS[i][0]}if(/arvada/i.test(h))return 'West & Foothills';var L=AREAS.concat(AREA_X),best='',bl=0;L.forEach(function(a){a[1].forEach(function(n){if(n.length>bl&&h.indexOf(n)>-1&&!(n==='Denver'||n==='Highland'&&/Highlands Ranch/.test(h))){best=a[0];bl=n.length}})});if(best)return best;if(/denver/i.test(h))return 'Citywide';return 'Other'}
function isCom(e){return e.category==='Comedy'||e.comedy===true}
function catOk(e){return !cat||(cat==='Kids'?!!e.kids:cat==='Classes'?!!e['class']:cat==='Comedy'?isCom(e):e.category===cat)}
function chips(el,vals,cur,set){el.innerHTML=vals.map(function(v){return '<button class="chip" type="button" aria-pressed="'+(v===cur)+'" data-v="'+esc(v)+'">'+esc(v)+'</button>'}).join('');
 el.onclick=function(ev){var b=ev.target.closest('button');if(!b)return;set(b.dataset.v===cur?'':b.dataset.v);syncUrl();renderList()}}
(function(){var sel=$id('fArea'),fb=$id('fbar'),tg=$id('fToggle'),nav=document.querySelector('.nav');
 sel.onchange=function(){area=sel.value;syncUrl();renderList()};
 var br=$id('fBud'),bt=$id('fTba');var bq=0;br.oninput=function(){bmax=BUD[+br.value];bsync();if(!bq)bq=requestAnimationFrame(function(){bq=0;syncUrl();renderList()})};bt.onchange=function(){btba=bt.checked;syncUrl();renderList()};bsync();
 $id('fReset').onclick=function(){cat='';area='';pick=false;bmax=-1;btba=true;bsync();setRange('','')};
 tg.onclick=function(){var o=!fb.classList.contains('open');fb.classList.toggle('open',o);tg.setAttribute('aria-expanded',String(o));pad()};
 function top(){fb.style.top=(nav?nav.offsetHeight:0)+'px'}top();addEventListener('resize',top);
 var sent=$id('fSent'),was=null,h0=0;function pad(){fb.style.marginBottom='';if(!fb.classList.contains('stuck'))return;var mb=parseFloat(getComputedStyle(fb).marginBottom)||0,d=h0-fb.offsetHeight;if(d>0)fb.style.marginBottom=(mb+d)+'px'}function chk(){var st=matchMedia('(max-width:700px)').matches&&sent.getBoundingClientRect().top<(nav?nav.offsetHeight:0)-1;if(st===was)return;was=st;if(st)h0=fb.offsetHeight;fb.classList.toggle('stuck',st);if(!st)fb.classList.remove('open');pad();tg.setAttribute('aria-expanded',String(!st||fb.classList.contains('open')))}addEventListener('scroll',chk,{passive:true});addEventListener('resize',chk);chk()})();
function bsync(){var br=$id('fBud'),bt=$id('fTba'),bv=$id('fBudV');if(!br)return;var i=BUD.indexOf(bmax);br.value=String(i);bv.textContent=bmax<0?'Any price':bmax===0?'Free only':'Up to '+BL[i];br.setAttribute('aria-valuetext',bv.textContent);bt.checked=btba;$id('fTbaW').hidden=bmax<0}
var PAGE=15,lim=60,lastSig=null;
function dupSrc(e){var s=String(e.source||'').toLowerCase(),v=String(e.venue||'').toLowerCase();return !!s&&!!v&&(s.indexOf(v)>-1||v.indexOf(s)>-1)}
function moreBox(e){var a=window.TDLG?TDLG.acts(e):'';var src=dupSrc(e)&&e.url?' <a class="act" href="'+esc(safeUrl(e.url))+'" target="_blank" rel="noopener">Official: '+esc(e.source)+'</a>':'';var inner=(a||src)?'<details class="xm"><summary>More<span class="vh"> options for '+esc(e.title)+'</span></summary>'+a+src+'</details>':'';return inner}
function renderList(){
 var cats=[...new Set(all.map(function(e){return e.category}).filter(Boolean))];if(all.some(isCom)&&cats.indexOf('Comedy')<0)cats.push('Comedy');cats.sort();if(all.some(function(e){return e.kids}))cats.push('Kids');if(all.some(function(e){return e['class']}))cats.push('Classes');
 chips($id('fCat'),cats,cat,function(v){cat=v});dateChips();
 ['fCat','fDate'].forEach(function(id){var r=$id(id),b=r.querySelector('[aria-pressed=true]');if(b&&(b.offsetLeft+b.offsetWidth>r.scrollLeft+r.clientWidth||b.offsetLeft<r.scrollLeft))r.scrollLeft=b.offsetLeft-r.offsetLeft-12});
 var cnt={};all.forEach(function(e){if(catOk(e)&&inRange(e)){var a=areaOf(e.neighborhood);cnt[a]=(cnt[a]||0)+1}});
 var names=AREAS.map(function(a){return a[0]}).concat(['Other']).filter(function(a){return cnt[a]||a===area});
 var sel=$id('fArea');sel.innerHTML='<option value="">All areas</option>'+names.map(function(a){return '<option value="'+esc(a)+'"'+(a===area?' selected':'')+'>'+esc(a)+' ('+(cnt[a]||0)+')</option>'}).join('');
 var n=(from||to?1:0)+(cat?1:0)+(area?1:0)+(bmax>=0?1:0);$id('fCount').textContent=n?String(n):'';$id('fToggle').setAttribute('aria-label','Filters'+(n?', '+n+' active':''));$id('fReset').hidden=!n;
 var ev=all.filter(function(e){return catOk(e)&&(!area||areaOf(e.neighborhood)===area)&&inRange(e)&&budOk(e)});
 note.innerHTML=(from||to)?'Showing '+ev.length+' event'+(ev.length===1?'':'s')+' '+(from===to?'on '+f(kDate(from),{weekday:'short',month:'short',day:'numeric'}):'from '+(from?f(kDate(from),{month:'short',day:'numeric'}):'now')+' to '+(to?f(kDate(to),{month:'short',day:'numeric'}):'later'))+'.':'';
 var c=$id('clrD');if(c)c.onclick=function(){setRange('','')};
 if(!ev.length){list.innerHTML=empty(all.length?'No events match those filters.':'No upcoming events listed right now.');return}
 var sig=[cat,area,from,to,bmax,btba].join('|');if(sig!==lastSig){lim=PAGE;lastSig=sig}var total=ev.length;ev=ev.slice(0,lim);
 var t=today(),floor=from&&from>t?from:t,yest=addDays(t,-1),groups={},order=[];
 ev.forEach(function(e){var k=e._sd<floor?(e._sd===yest?e._sd:floor):e._sd;if(!groups[k]){groups[k]=[];order.push(k)}groups[k].push(e)});order.sort();
 list.innerHTML=order.map(function(k){return '<div class="day"><h3>'+f(kDate(k),{weekday:'long',month:'long',day:'numeric'})+'</h3>'+groups[k].map(function(e){
  return '<div class="ev"><div class="t">'+timeLabel(e)+'</div><div><a class="tt" href="'+esc(safeUrl(e.url))+'" target="_blank" rel="noopener">'+esc(e.title)+'</a>'+kid(e)+'<div class="m">'+esc(e.venue)+(e.neighborhood?' · '+esc(e.neighborhood):'')+(e.price?' · '+esc(e.price):' · <span class="tba">Price TBA</span>')+(dupSrc(e)?'':' · <a href="'+esc(safeUrl(e.url))+'" target="_blank" rel="noopener">'+esc(e.source||'source')+'</a>')+'</div>'+moreBox(e)+'</div><span class="badge">'+esc(e.category)+'</span>'+heart(e)+'</div>'}).join('')+'</div>'}).join('')+(total>lim?'<div class="more"><button class="btn btn-s" type="button" id="upMore">Show more events ('+(total-lim)+' left)</button></div>':'');
 var mb=$id('upMore');if(mb)mb.onclick=function(){var sy=window.scrollY,first=lim;lim+=PAGE;renderList();window.scrollTo({top:sy,left:0,behavior:"instant"});var t=document.querySelectorAll('#upList .ev .tt')[first];if(t)t.focus({preventScroll:true});if(typeof syncHearts==='function')syncHearts()}}

/* ---------- kids & families ---------- */
var kFree=$id('kFree'),kMade=$id('kMade'),kNote=$id('kNote');
function kRow(e){return '<div class="ev"><div class="t">'+(e.allDay&&e._sd!==e._ed?timeLabel(e):f(e.allDay?kDate(e._sd):new Date(e._s),{month:'short',day:'numeric'})+'<br>'+timeLabel(e))+'</div><div><a class="tt" href="'+esc(safeUrl(e.url))+'" target="_blank" rel="noopener">'+esc(e.title)+'</a><div class="m">'+esc(e.venue)+(e.neighborhood?' · '+esc(e.neighborhood):'')+' · <a href="'+esc(safeUrl(e.url))+'" target="_blank" rel="noopener">'+esc(e.source||'source')+'</a></div>'+(window.TDLG?TDLG.acts(e):'')+'</div>'+(e.ages?'<span class="badge age">'+esc(e.ages)+'</span>':'<span></span>')+heart(e)+'</div>'}
function renderKids(){var fr=all.filter(function(e){return e.freeDay&&inRange(e)}),md=all.filter(function(e){return e.kids&&!e.freeDay&&inRange(e)});
 kNote.textContent=(from||to)?'Matching your dates above.':'';
 kFree.innerHTML=fr.length?fr.map(kRow).join(''):'<div class="empty">No free museum days listed'+((from||to)?' for these dates':' right now')+'. Check back Thursday.</div>';
 kMade.innerHTML=md.length?md.map(kRow).join(''):'<div class="empty">No kids events listed'+((from||to)?' for these dates':' right now')+'. Check back Thursday.</div>'}

/* ---------- my list ---------- */
var mlBody=$id('mlBody');
function mineEvents(){return Object.keys(mine).map(function(id){var m=mine[id],e=norm({id:id,title:m.t,start:m.s,end:m.e,allDay:m.a,venue:m.v,neighborhood:m.h,url:m.u,source:m.src,category:m.c});return e?Object.assign(e,{done:!!m.done}):null}).filter(Boolean).sort(function(a,b){return a._s-b._s})}
function mi(e){var pa=!e.done&&e._e<=Date.now();return '<div class="mi'+(e.done?' done':'')+(pa?' past':'')+'">'+(pa?'<span class="pastTag">Past</span>':'')+'<label class="chk"><input type="checkbox" data-done="'+esc(e.id)+'"'+(e.done?' checked':'')+'>Been there</label><div><a class="tt" href="'+esc(safeUrl(e.url))+'" target="_blank" rel="noopener">'+esc(e.title)+'</a><div class="when">'+whenLabel(e)+' · '+esc(e.venue)+'</div><button class="lnk" type="button" data-cal="'+esc(e.id)+'">Add to calendar</button></div>'+heart(e)+'</div>'}
function renderMine(){var ev=mineEvents(),now=Date.now(),todo=[],done=[],missed=[];
 ev.forEach(function(e){(e.done?done:e._e<=now?missed:todo).push(e)});
 var n=ev.length,d=done.length;$id('mlProg').textContent=d+' of '+n+' done';$id('mlBar').style.width=(n?Math.round(d/n*100):0)+'%';
 $id('mlCount').textContent=n;
 if(!n){mlBody.innerHTML='<div class="empty">Nothing saved yet. Tap the heart on any event above to build your list.</div>';return}
 function sec(t,a,m){return '<div class="ml-sec"><h3>'+t+' ('+a.length+')</h3>'+(a.length?a.map(mi).join(''):'<p class="mut" style="margin:12px 0 0">'+m+'</p>')+'</div>'}
 mlBody.innerHTML=sec('To do',todo,'All caught up.')+sec('Done',done,'Tick "Been there" after you go.')+(missed.length?sec('Past',missed,''):'')}
mlBody.addEventListener('change',function(ev){var c=ev.target.closest('[data-done]');if(!c||!mine[c.dataset.done])return;mine[c.dataset.done].done=c.checked;persist();renderMine()});

/* ---------- export .ics + share ---------- */
function icsEsc(s){return String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n')}
var VTZ=['BEGIN:VTIMEZONE','TZID:America/Denver','BEGIN:DAYLIGHT','TZOFFSETFROM:-0700','TZOFFSETTO:-0600','TZNAME:MDT','DTSTART:19700308T020000','RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU','END:DAYLIGHT','BEGIN:STANDARD','TZOFFSETFROM:-0600','TZOFFSETTO:-0700','TZNAME:MST','DTSTART:19701101T020000','RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU','END:STANDARD','END:VTIMEZONE'];
var locF=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function den(ms){var p={};locF.formatToParts(new Date(ms)).forEach(function(x){p[x.type]=x.value});return p.year+p.month+p.day+'T'+p.hour+p.minute+p.second}
function buildIcs(ev,name){var L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//The Denver Loop//My List//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:'+icsEsc(name),'X-WR-TIMEZONE:America/Denver'].concat(VTZ);
 ev.forEach(function(e){L.push('BEGIN:VEVENT','UID:'+icsEsc(e.id)+'@thedenverloop.com','DTSTAMP:'+utc(Date.now()));
  if(e.allDay||e._tba){L.push('DTSTART;VALUE=DATE:'+e._sd.replace(/-/g,''),'DTEND;VALUE=DATE:'+addDays(e._ed,1).replace(/-/g,''))}
  else{var thru='';L.push('DTSTART;TZID=America/Denver:'+den(e._s));if(e.end&&!isNaN(Date.parse(e.end))){var ds=den(e._s),de=den(Date.parse(e.end));if(de.slice(0,8)!==ds.slice(0,8)){var de2=ds.slice(0,8)+de.slice(8);if(de2<=ds)de2=ds.slice(0,9)+'235900';L.push('DTEND;TZID=America/Denver:'+de2);var thru='Runs through '+de.slice(4,6)+'/'+de.slice(6,8)+'/'+de.slice(0,4)+'. '}else L.push('DTEND;TZID=America/Denver:'+de)}}
  L.push('SUMMARY:'+icsEsc(e.title),'LOCATION:'+icsEsc(e.venue));if(/^https?:/.test(e.url||''))L.push('URL:'+e.url,'DESCRIPTION:'+icsEsc((typeof thru!=='undefined'&&thru?thru:'')+'Source: '+e.url+' (check details with the organizer before you go)'));L.push('END:VEVENT')});
 L.push('END:VCALENDAR');return L.map(fold).join('\r\n')+'\r\n'}
function download(name,blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000)}
function utc(ms){return new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')}
function fold(l){var o='';while(l.length>74){o+=l.slice(0,74)+'\r\n ';l=l.slice(74)}return o+l}
$id('mlIcs').onclick=function(){var ev=mineEvents().filter(function(x){return x._e>Date.now()});if(!ev.length){toast('No upcoming saved events');return}download('denver-loop-my-list.ics',new Blob([buildIcs(ev,'The Denver Loop - My List')],{type:'text/calendar'}));toast('Calendar file downloaded')};
mlBody.addEventListener('click',function(ev){var b=ev.target.closest('[data-cal]');if(!b)return;var e=mineEvents().filter(function(x){return x.id===b.dataset.cal})[0];if(e)download(e.id+'.ics',new Blob([buildIcs([e],e.title)],{type:'text/calendar'}))});
$id('mlPrint').onclick=function(){if(!Object.keys(mine).length){toast('Save some events first');return}document.body.classList.add('printing');window.print();setTimeout(function(){document.body.classList.remove('printing')},500)};
$id('mlImg').onclick=function(){var ev=mineEvents();if(!ev.length){toast('Save some events first');return}
 var now=Date.now(),W=1080,P=72,rowH=112,rows=ev.length,H=P*2+220+rows*rowH+80,c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
 x.fillStyle='#f7f4ee';x.fillRect(0,0,W,H);x.save();x.translate(P,P);x.scale(.056,.056);x.save();x.translate(500,500);x.rotate(-25*Math.PI/180);x.setLineDash([1800,273]);x.lineCap='round';x.strokeStyle='#e8572a';x.lineWidth=80;x.beginPath();x.arc(0,0,330,0,2*Math.PI);x.stroke();x.restore();x.fillStyle='#e8572a';x.beginPath();x.arc(736,266,40,0,7);x.fill();x.fillStyle='#0b2545';x.strokeStyle='#0b2545';x.lineWidth=26;x.lineJoin='round';x.beginPath();x.moveTo(250,625);x.lineTo(405,420);x.lineTo(468,500);x.lineTo(568,352);x.lineTo(750,625);x.closePath();x.fill();x.stroke();x.restore();x.setLineDash([]);
 x.font='700 40px "Inter Tight",system-ui,sans-serif';x.fillText('The Denver Loop',P+76,P+42);
 x.font='600 64px "Inter Tight",system-ui,sans-serif';x.fillText('My List',P,P+160);
 var d=ev.filter(function(e){return e.done}).length;x.font='500 30px Inter,system-ui,sans-serif';x.fillStyle='#4f5b6e';x.fillText(d+' of '+ev.length+' done',P,P+210);
 ev.forEach(function(e,i){var y=P+250+i*rowH;x.strokeStyle='#e2dcd1';x.lineWidth=2;x.beginPath();x.moveTo(P,y);x.lineTo(W-P,y);x.stroke();
  x.strokeStyle=e.done?'#b3401a':'#4f5b6e';x.lineWidth=3;x.strokeRect(P,y+30,36,36);if(e.done){x.fillStyle='#b3401a';x.fillRect(P,y+30,36,36);x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.moveTo(P+8,y+48);x.lineTo(P+16,y+57);x.lineTo(P+29,y+39);x.stroke()}
  var t=e.title.length>44?e.title.slice(0,43)+'…':e.title;x.fillStyle=e.done?'#4f5b6e':'#0b2545';x.font='600 34px Inter,system-ui,sans-serif';x.fillText(t,P+64,y+52);
  x.fillStyle='#4f5b6e';x.font='400 26px Inter,system-ui,sans-serif';var m=whenLabel(e).replace(/&[a-z#0-9]+;/g,'')+' · '+e.venue+(e._e<now&&!e.done?' · Past':'');x.fillText(m.length>70?m.slice(0,69)+'…':m,P+64,y+92)});
 x.fillStyle='#4f5b6e';x.font='400 24px Inter,system-ui,sans-serif';x.fillText('thedenverloop.com',P,H-P+10);
 c.toBlob(function(b){var file=new File([b],'denver-loop-my-list.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[file]})&&/Mobi|Android|iPhone/i.test(navigator.userAgent)){navigator.share({files:[file],title:'My Denver Loop list'}).catch(function(){download(file.name,b)})}else download(file.name,b);toast('Image saved')},'image/png')};
$id('mlShare').onclick=function(){var ids=Object.keys(mine);if(!ids.length){toast('Save some events first');return}
 var u=new URL(location.href);u.pathname='/my-list/';u.search='';u.hash='';u.searchParams.set('list',ids.join(','));var s=u.toString();
 if(navigator.share){navigator.share({title:'My Denver Loop list',url:s}).catch(function(){})}
 else if(navigator.clipboard){navigator.clipboard.writeText(s).then(function(){toast('Share link copied')},function(){prompt('Copy this link',s)})}else prompt('Copy this link',s)};
function importShared(){var ids=(qs.get('list')||'').split(',').map(function(x){return x.trim()}).filter(function(x){return /^[\w-]{1,64}$/.test(x)});if(!ids.length)return;
 var add=ids.filter(function(id){return byId[id]&&!mine[id]});if(!add.length)return;
 var box=document.createElement('div');box.className='empty';box.style.marginBottom='24px';box.innerHTML='Someone shared '+add.length+' event'+(add.length===1?'':'s')+' with you. <button class="btn btn-p btn-sm" type="button" style="margin-left:8px">Add to My List</button>';
 box.querySelector('button').onclick=function(){add.forEach(function(id){mine[id]=snap(byId[id])});persist();box.remove();syncHearts();renderMine();toast('Added '+add.length+' to My List')};
 mlBody.parentNode.insertBefore(box,mlBody)}

/* ---------- boot ---------- */
var lastData=null;
function rowKey(ev){var t=ev.querySelector('.tt');return t?(t.getAttribute('href')||'')+'|'+t.textContent:''}
/* Re-run the list when the clock moves on. Keeps the reader's place (anchored to the first row on screen) and any open More menus. */
function rerender(){if(!lastData)return;var open={},anchor=null,aTop=0;
 document.querySelectorAll('#upList .ev').forEach(function(ev){var d=ev.querySelector('details.xm[open]');if(d)open[rowKey(ev)]=1;var r=ev.getBoundingClientRect();if(!anchor&&r.bottom>0){anchor=rowKey(ev);aTop=r.top}});
 var sy=window.scrollY;render(lastData);
 document.querySelectorAll('#upList .ev').forEach(function(ev){var k=rowKey(ev);if(open[k]){var d=ev.querySelector('details.xm');if(d)d.open=true}});
 var moved=null;if(anchor)document.querySelectorAll('#upList .ev').forEach(function(ev){if(!moved&&rowKey(ev)===anchor)moved=ev.getBoundingClientRect().top});
 window.scrollTo({top:moved!==null?sy+(moved-aTop):sy,left:0,behavior:'instant'})}
setInterval(rerender,60000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)rerender()});
function render(data){var now=Date.now();byId={};
 var raw=(Array.isArray(data)?data:[]).filter(function(e){return e&&e.title&&e.start}).map(norm).filter(Boolean);
 raw.forEach(function(e){if(e.id)byId[e.id]=e;e._p=minPrice(e.price)});
 Object.keys(mine).forEach(function(id){if(byId[id]){var d=mine[id].done;mine[id]=snap(byId[id]);mine[id].done=d}});persist();
 all=raw.filter(function(e){return e._e>now}).sort(function(a,b){return a._s-b._s});
 var real=all.some(function(e){return !/^TEST\b/.test(e.title)});
 badge.textContent=!all.length?'No events yet':real?'Updated weekly':'Test data · not real events';
 var fe=all.filter(function(e){return e.featured});if(!fe.length)fe=all;fe=fe.slice(0,4);
 picks.innerHTML=fe.length?fe.map(card).join(''):empty('No picks this weekend yet.');
 var t=all.slice(0,12).map(function(e){return '<a href="'+esc(safeUrl(e.url))+'" target="_blank" rel="noopener"><b>'+(e.allDay&&e._sd<today()?'Now':f(new Date(e._s),{weekday:'short'}))+'</b> '+esc(e.title)+'</a>'}).join('');
 if(t){tk.innerHTML=t+t;tk.parentNode.hidden=false}else tk.parentNode.hidden=true;
 dFrom.value=from;dTo.value=to;renderList();renderKids();renderMine();importShared();syncHearts();
 var view=qs.get('view');if(view==='kids'&&!location.hash)$id('kids').scrollIntoView();else if((from||to)&&!location.hash)$id('upcoming').scrollIntoView()}
function getEv(n){return fetch('/events.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json()}).catch(function(e){if(n>0)return new Promise(function(ok){setTimeout(ok,600)}).then(function(){return getEv(n-1)});throw e})}getEv(2).then(function(d){lastData=d;render(d)}).catch(function(){lastData=[];render([])});
})();
if('serviceWorker' in navigator&&location.protocol!=='file:'){addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}
(function(){var ios=/iPhone|iPad|iPod/.test(navigator.userAgent),standalone=navigator.standalone||matchMedia('(display-mode: standalone)').matches,h=$id('a2hs');
 if(!h||standalone)return;try{if(localStorage.getItem('tdl.a2hs'))return}catch(x){}var dp,ok=false,visits=0;try{if(!sessionStorage.getItem('tdl.s')){sessionStorage.setItem('tdl.s','1');localStorage.setItem('tdl.v',String((+localStorage.getItem('tdl.v')||0)+1))}visits=+localStorage.getItem('tdl.v')||0}catch(x){}
 function show(){if(!ok)return;if(ios||dp)h.hidden=false}function arm(){ok=true;show()}if(visits>=2)arm();else addEventListener('scroll',function sc(){if(scrollY>900){removeEventListener('scroll',sc);arm()}},{passive:true});addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;h.querySelector('p').textContent='Install The Denver Loop on your phone for quick access to My List.';h.querySelector('.go').hidden=false;show()});
 h.querySelector('.go').onclick=function(){if(dp){dp.prompt();dp=null;h.hidden=true}};h.querySelector('.x').onclick=function(){h.hidden=true;try{localStorage.setItem('tdl.a2hs','1')}catch(x){}};
 })();
