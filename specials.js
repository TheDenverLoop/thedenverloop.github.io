var $id=function(i){var e=document.getElementById(i);if(e)return e;var w=document.createElement('div'),d=document.createElement(i==='fArea'?'select':i==='fBud'?'input':'div');d.id=i;w.appendChild(d);return d};
/* Bar Specials & Deals. Reads specials.json; falls back to specials.sample.json (dev only, shown with a SAMPLE banner). */
(function(){
var TZ='America/Denver',DN=['sun','mon','tue','wed','thu','fri','sat'],DL={sun:'Sun',mon:'Mon',tue:'Tue',wed:'Wed',thu:'Thu',fri:'Fri',sat:'Sat'};
var TYPES={'happy-hour':'Happy hour',trivia:'Trivia','deal-night':'Deal night',brunch:'Brunch',other:'Other'};
var TI={'happy-hour':'i-food',trivia:'i-music','deal-night':'i-free',brunch:'i-food',other:'i-pin'};
var rows=[],isSample=false,fDay='today',fArea='',fType='';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function safe(u){return /^https?:\/\//i.test(u||'')?u:'#'}
function now(){var p={};new Intl.DateTimeFormat('en-US',{timeZone:TZ,weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});
 return{d:DN.indexOf(p.weekday.toLowerCase().slice(0,3)),m:(+p.hour%24)*60+(+p.minute)}}
function mins(t){var m=/^(\d{1,2}):(\d{2})/.exec(t||'');return m?+m[1]*60+ +m[2]:null}
function days(r){var s={};(r.days||[]).forEach(function(d){d=String(d).toLowerCase();if(/daily|every/.test(d))DN.forEach(function(x){s[x]=1});else if(/weekday/.test(d))DN.slice(1,6).forEach(function(x){s[x]=1});else if(/weekend/.test(d)){s.sat=s.sun=1}else if(DN.indexOf(d.slice(0,3))>-1)s[d.slice(0,3)]=1});return s}
function on(r,di){return !!days(r)[DN[di]]}
function t12(t){var m=mins(t);if(m==null)return '';var h=Math.floor(m/60)%24,mm=m%60;return (h%12||12)+(mm?':'+(mm<10?'0':'')+mm:'')+(h<12?' AM':' PM')}
function span(r){var a=mins(r.startTime),b=mins(r.endTime);if(a==null)return null;if(b==null)b=26*60;if(b<=a)b+=1440;return[a,b]}
function liveNow(r,n){var s=span(r);if(!s)return false;if(on(r,n.d)&&n.m>=s[0]&&n.m<s[1])return true;var y=(n.d+6)%7;return on(r,y)&&s[1]>1440&&n.m<s[1]-1440}
function tonight(r,n){var s=span(r);return s&&on(r,n.d)&&s[0]>=900&&s[1]>n.m&&!liveNow(r,n)}
function dayTxt(r){var s=days(r),k=DN.filter(function(d){return s[d]});if(k.length===7)return 'Daily';var wd=['mon','tue','wed','thu','fri'];if(k.length===5&&wd.every(function(d){return s[d]}))return 'Mon to Fri';if(k.length===2&&s.sat&&s.sun)return 'Sat and Sun';return k.map(function(d){return DL[d]}).join(', ')}
function vdate(d){var t=Date.parse(d+'T12:00:00');return isNaN(t)?esc(d):new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'}).format(new Date(t))}
function card(r,n){var live=liveNow(r,n);
 return '<article class="spc"><div class="sp-top"><span class="badge">'+esc(TYPES[r.type]||'Special')+'</span>'+(live?'<span class="sp-live">Happening now</span>':'')+'</div>'+
 '<h3>'+esc(r.venue)+'</h3><p class="sp-deal">'+esc(r.deal)+'</p>'+
 '<div class="meta">'+esc(dayTxt(r))+(r.startTime?' · '+t12(r.startTime)+(r.endTime?' to '+t12(r.endTime):' to close'):'')+(r.neighborhood?' · '+esc(r.neighborhood):'')+'</div>'+
 '<div class="src">Verified '+vdate(r.lastVerified)+' · <a href="'+esc(safe(r.url))+'" target="_blank" rel="noopener">Source</a></div></article>'}
function mini(r,n){var s=span(r);return '<li><b>'+esc(r.venue)+'</b> <span>'+esc(r.deal)+'</span> <em>'+(liveNow(r,n)?(r.endTime?'until '+t12(r.endTime):'until close'):t12(r.startTime))+(r.neighborhood?' · '+esc(r.neighborhood):'')+'</em></li>'}
function teaser(){var el=$id('spTeaser');if(!el)return;var n=now();
 var a=rows.filter(function(r){return liveNow(r,n)}),b=rows.filter(function(r){return tonight(r,n)}).sort(function(x,y){return mins(x.startTime)-mins(y.startTime)});
 function col(t,l,e){return '<div class="sp-col"><h3>'+t+' <span class="sp-n">'+l.length+'</span></h3>'+(l.length?'<ul>'+l.slice(0,4).map(function(r){return mini(r,n)}).join('')+'</ul>':'<p class="mut">'+e+'</p>')+'</div>'}
 el.innerHTML=col('Happening now',a,'Nothing on right now. Check tonight\'s list.')+col('Tonight\'s specials',b,'No more specials listed for tonight.')}
function chips(id,opts,cur,set){var el=$id(id);el.innerHTML=opts.map(function(o){return '<button class="chip" type="button" aria-pressed="'+(o[0]===cur)+'" data-v="'+esc(o[0])+'">'+esc(o[1])+'</button>'}).join('');
 el.onclick=function(e){var b=e.target.closest('button');if(!b)return;set(b.dataset.v===cur&&cur!=='today'&&cur!==''?'':b.dataset.v)}}
function list(){var n=now(),el=$id('spList');
 chips('spDay',[['today','Today'],['now','Now']].concat(DN.slice(1).concat(['sun']).map(function(d){return[d,DL[d]]})).concat([['any','Any day']]),fDay,function(v){fDay=v||'today';list()});
 chips('spType',[['','All']].concat(Object.keys(TYPES).filter(function(t){return rows.some(function(r){return r.type===t})}).map(function(t){return[t,TYPES[t]]})),fType,function(v){fType=v;list()});
 var sel=$id('spArea'),ar=rows.map(function(r){return r.neighborhood}).filter(Boolean).filter(function(v,i,a){return a.indexOf(v)===i}).sort();
 sel.innerHTML='<option value="">All neighborhoods</option>'+ar.map(function(a){return '<option'+(a===fArea?' selected':'')+'>'+esc(a)+'</option>'}).join('');sel.onchange=function(){fArea=sel.value;list()};
 var di=fDay==='today'?n.d:DN.indexOf(fDay);
 var out=rows.filter(function(r){return(!fType||r.type===fType)&&(!fArea||r.neighborhood===fArea)&&(fDay==='any'||(fDay==='now'?liveNow(r,n):on(r,di)))})
  .sort(function(x,y){return (liveNow(y,n)-liveNow(x,n))||(mins(x.startTime)-mins(y.startTime))||String(x.venue).localeCompare(y.venue)});
 var rs=$id('spReset');rs.hidden=!(fType||fArea||fDay!=='today');rs.onclick=function(){fType='';fArea='';fDay='today';list()};
 el.innerHTML=out.length?out.map(function(r){return card(r,n)}).join(''):'<div class="empty" style="grid-column:1/-1">No specials match these filters yet.</div>'}
function render(){var b=$id('spSample');if(b)b.hidden=!isSample;
 var sec=$id('specials'),tz=$id('spHome');
 if(!rows.length){if(sec)sec.hidden=true;if(tz)tz.hidden=true;document.querySelectorAll('a[href="#specials"]').forEach(function(a){a.parentNode.tagName==='LI'?a.parentNode.hidden=true:a.hidden=true});return}
 teaser();list()}
function load(u,n){return fetch(u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).catch(function(e){if((n||0)<3)return new Promise(function(ok){setTimeout(ok,600*((n||0)+1))}).then(function(){return load(u,(n||0)+1)});throw e})}
function ok(a){return (Array.isArray(a)?a:[]).filter(function(r){return r&&r.venue&&r.deal&&r.days})}
load('/specials.json').then(function(a){rows=ok(a).filter(function(r){return !r.sample})}).catch(function(){
 return load('/specials.sample.json').then(function(a){rows=ok(a);isSample=rows.length>0}).catch(function(){rows=[]})
}).then(render);
setInterval(function(){if(rows.length){teaser();if(fDay==='now'||fDay==='today')list()}},60000);
})();
