/* The Denver Loop v9.10: Plan my day. Uses only events.json rows; never invents times.
   Overlap = next start before previous end. Tight = gap under 30 min at different venues. */
(function(){
var TZ='America/Denver',box=document.getElementById('planBox');if(!box)return;
var isoF=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'});
var tF=new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit'});
var TBA_IDS={'evt-400':1};
function esc(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function dk(ms){return isoF.format(new Date(ms))}
var evs=[],byDay={},chosen={};
function saved(){try{return JSON.parse(localStorage.getItem('tdl.mylist.v1')||'{}')||{}}catch(x){return {}}}
function preset(day){chosen={};var m=saved();(byDay[day]||[]).forEach(function(e){if(m[e.id])chosen[e.id]=true})}
function dirUrl(a,b){return 'https://www.google.com/maps/dir/?api=1&origin='+encodeURIComponent(a)+'&destination='+encodeURIComponent(b)+'&travelmode=driving'}
function where(e){return [e.venue,e.neighborhood].filter(Boolean).join(', ')+', CO'}
function prep(e){var s=Date.parse(e.start);if(isNaN(s))return null;var end=TDLT.endOf(e);if(end===null||end<=Date.now())return null;var tba=TDLT.tba(e);
 return{id:e.id,title:e.title,venue:e.venue||'',where:where(e),day:dk(s),s:s,e:end,hasEnd:!!e.end,allDay:!!e.allDay,tba:tba||!!e.allDay}}
function fmt(ms){return tF.format(new Date(ms))}
function render(){var day=document.getElementById('planDay').value,list=document.getElementById('planList');
 var rows=(byDay[day]||[]).slice().sort(function(a,b){return (a.tba-b.tba)||(a.s-b.s)});
 if(!day){list.innerHTML='<p class="pl-m">Pick a date to see its events.</p>';return}
 if(!rows.length){list.innerHTML='<p class="pl-m">No listed events on this date.</p>';return}
 list.innerHTML=rows.map(function(e){return '<label class="pl-row"><input type="checkbox" value="'+esc(e.id)+'"'+(chosen[e.id]?' checked':'')+'><span><b>'+esc(e.title)+'</b><br><small>'+(e.tba?'Time TBA':e.hasEnd?fmt(e.s)+' – '+fmt(e.e):fmt(e.s))+' · '+esc(e.where)+'</small></span></label>'}).join('');
 list.querySelectorAll('input').forEach(function(i){i.addEventListener('change',function(){chosen[i.value]=i.checked;if(!i.checked)delete chosen[i.value]})})}
function build(){var day=document.getElementById('planDay').value,out=document.getElementById('planOut');
 var sel=(byDay[day]||[]).filter(function(e){return chosen[e.id]});
 if(sel.length<1){out.innerHTML='<p class="pl-m">Select at least one event. Events saved in My List for this date are ticked automatically.</p>';return}
 var timed=sel.filter(function(e){return !e.tba}).sort(function(a,b){return a.s-b.s||a.e-b.e}),tbaL=sel.filter(function(e){return e.tba});
 var h='<ol class="pl-tl">',prev=null,notes=[];
 timed.forEach(function(e,i){
  if(prev){var gap=(e.s-prev.e)/60000;
   if(e.s<prev.e){notes.push('Overlap: '+esc(prev.title)+' and '+esc(e.title)+' overlap in time.')}
   else if(gap<30&&prev.where!==e.where){notes.push('Tight: only '+Math.round(gap)+' min between '+esc(prev.title)+' and '+esc(e.title)+' at different venues.')}
   h+='<li class="pl-leg">'+(prev.where!==e.where?'<a target="_blank" rel="noopener" href="'+dirUrl(prev.where,e.where)+'">Directions to next stop</a>':'Same venue area')+(gap<0?'':' · '+Math.round(gap)+' min gap')+'</li>'}
  h+='<li class="pl-ev"><b>'+(e.hasEnd?fmt(e.s)+' – '+fmt(e.e):fmt(e.s)+' start')+'</b> '+esc(e.title)+'<br><small>'+esc(e.where)+' · <a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(e.where)+'">Get directions</a></small></li>';
  prev=e});
 tbaL.forEach(function(e){h+='<li class="pl-ev"><b>Time TBA</b> '+esc(e.title)+'<br><small>'+esc(e.where)+' · <a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(e.where)+'">Get directions</a></small></li>'});
 h+='</ol>';
 if(notes.length)h='<div class="pl-warn">'+notes.map(function(n){return '<p>'+n+'</p>'}).join('')+'</div>'+h;
 out.innerHTML=h+'<p class="pl-m">Travel times are not estimated. Check the map before you go.</p>'}
var raw=[],sel=document.getElementById('planDay');
function rebuild(){var keep=sel.value;byDay={};evs=[];raw.forEach(function(e){var p=prep(e);if(!p)return;(byDay[p.day]=byDay[p.day]||[]).push(p);evs.push(p)});
 var days=Object.keys(byDay).sort();sel.innerHTML='<option value="">Choose a date</option>'+days.map(function(k){return '<option value="'+k+'">'+k+'</option>'}).join('');
 if(keep&&byDay[keep]){sel.value=keep;render()}else{sel.value='';document.getElementById('planList').innerHTML='<p class="pl-m">Pick a date to see its events.</p>'}}
sel.addEventListener('change',function(){preset(sel.value);render();document.getElementById('planOut').innerHTML=''});
document.getElementById('planBuild').addEventListener('click',build);
setInterval(function(){if(raw.length)rebuild()},60000);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&raw.length)rebuild()});
fetch('/events.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(d){
 raw=Array.isArray(d)?d:(d.events||[]);rebuild();
}).catch(function(){document.getElementById('planList').innerHTML='<p class="pl-m">Events could not load. Try again later.</p>'});
})();
