var $id=function(i){var e=document.getElementById(i);if(e)return e;var w=document.createElement('div'),d=document.createElement(i==='fArea'?'select':i==='fBud'?'input':'div');d.id=i;w.appendChild(d);return d};
/* The Denver Loop: Deals & Bundles. Reads deals.json. No affiliate links. */
(function(){
var HIDE={'deal-059':1}; // Opera Colorado subscriptions: URL returns 404 (checked 2026-12-28)
var TYPES={groupon:'Groupon',bundle:'Bundle',pass:'Pass',membership:'Membership','discount-night':'Discount night',other:'Other'};
var BUD=[['','Any price'],['0','Free'],['10','Up to $10'],['25','Up to $25'],['50','Up to $50'],['100','Up to $100']];
var all=[],type='',area='',max='';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function safe(u){return /^https?:\/\//i.test(u||'')?u:'#'}
function today(){var p=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Denver',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()),o={};p.forEach(function(x){o[x.type]=x.value});return o.year+'-'+o.month+'-'+o.day}
function day(s){var d=/^(\d{4})-(\d{2})-(\d{2})/.exec(s||'');if(!d)return '';return new Date(+d[1],d[2]-1,+d[3]).toLocaleDateString('en-US',{month:'short',day:'numeric',year:d[1]!==today().slice(0,4)?'numeric':undefined})}
function minPrice(p){if(p==null)return null;var s=String(p).trim().toLowerCase();if(!s)return null;if(/^(free\b|\$?0(\.00)?(?![\d.]))/.test(s))return 0;var m=s.match(/\d+(?:\.\d+)?/g);if(!m||s.indexOf('$')<0)return null;return Math.min.apply(null,m.map(Number))}
function card(d){
 var ends=d.validUntil?'<span class="dl-end">Ends '+esc(day(d.validUntil))+'</span>':'';
 var price=d.price?'<p class="dl-price"><b>'+esc(d.price)+'</b>'+(d.regularPrice&&d.regularPrice!==d.price?' <s aria-label="regular price">'+esc(d.regularPrice)+'</s>':'')+'</p>':'';
 var meta=[d.neighborhood?esc(d.neighborhood):'',d.lastVerified?'Verified '+esc(day(d.lastVerified)):''].filter(Boolean).join(' · ');
 return '<article class="spc dl"><div class="sp-top"><span class="badge">'+esc(TYPES[d.type]||'Deal')+'</span>'+ends+'</div>'+
  '<h3>'+esc(d.business||d.title)+'</h3><p class="sp-deal">'+esc(d.deal||d.title)+'</p>'+price+
  (meta?'<p class="mut dl-meta">'+meta+'</p>':'')+
  '<p class="dl-src"><a href="'+esc(safe(d.url))+'" target="_blank" rel="noopener nofollow">'+esc(d.source||'Source')+' ↗</a></p></article>'}
function chips(el,list,cur,set){el.innerHTML=list.map(function(x){return '<button type="button" class="chip" aria-pressed="'+(x[0]===cur)+'" data-v="'+esc(x[0])+'">'+esc(x[1])+'</button>'}).join('');
 el.onclick=function(e){var b=e.target.closest('button');if(!b)return;set(b.getAttribute('data-v'));render()}}
function ok(d){if(type&&d.type!==type)return false;if(area&&(d.neighborhood||'Other')!==area)return false;if(max!==''){var p=minPrice(d.price);if(p==null||p>+max)return false}return true}
function render(){
 var tl=[['','All']].concat(Object.keys(TYPES).filter(function(k){return all.some(function(d){return d.type===k})}).map(function(k){return [k,TYPES[k]]}));
 chips($id('dlType'),tl,type,function(v){type=v});
 chips($id('dlBud'),BUD,max,function(v){max=v});
 var cnt={};all.forEach(function(d){var a=d.neighborhood||'Other';cnt[a]=(cnt[a]||0)+1});
 var sel=$id('dlArea');sel.innerHTML='<option value="">All areas</option>'+Object.keys(cnt).sort(function(a,b){return a==='Other'?1:b==='Other'?-1:a.localeCompare(b)}).map(function(a){return '<option value="'+esc(a)+'"'+(a===area?' selected':'')+'>'+esc(a)+' ('+cnt[a]+')</option>'}).join('');
 sel.onchange=function(){area=sel.value;render()};
 var rs=$id('dlReset');rs.hidden=!(type||area||max!=='');rs.onclick=function(){type='';area='';max='';render()};
 var ev=all.filter(ok);
 $id('dlList').innerHTML=ev.length?ev.map(card).join(''):'<p class="mut">No deals match those filters.</p>';
}
function teaser(){var el=$id('dlTeaser');if(!el)return;
 var t=all.slice().sort(function(a,b){var x=a.validUntil||'9999',y=b.validUntil||'9999';return x<y?-1:x>y?1:0}).slice(0,4);
 el.innerHTML=t.map(card).join('');$id('dlHome').hidden=!t.length}
fetch('/deals.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(data){var t=today();
 all=(Array.isArray(data)?data:[]).filter(function(d){return d&&d.id&&!HIDE[d.id]&&(d.business||d.title)&&(!d.validUntil||d.validUntil>=t)});
 render();teaser()}).catch(function(){var l=$id('dlList');if(l)l.innerHTML='<p class="mut">Deals could not load. Try again later.</p>'});
})();
