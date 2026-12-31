/* The Denver Loop v9.8: share + add-to-calendar for every event.
   Same past / Time TBA rules as app.js (norm). Exposes window.TDLG. */
(function(){
var TZ='America/Denver',BASE='https://thedenverloop.com',TBA_IDS={'evt-400':1};
var isoF=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'});
var locF=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function dk(d){return isoF.format(d)}
function addDays(k,n){var d=new Date(k+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function dayEnd(k){var n=addDays(k,1),g=Date.parse(n+'T07:00:00Z');return dk(new Date(g-1))===k?g:Date.parse(n+'T06:00:00Z')}
function norm(e){var s=Date.parse(e.start);if(isNaN(s))return null;var sd=dk(new Date(s)),ed,end;
 if(e.allDay){ed=e.end?dk(new Date(Date.parse(e.end))):sd;end=Date.parse(addDays(ed,1)+'T07:00:00Z')}
 else{end=e.end?Date.parse(e.end):dayEnd(sd);ed=dk(new Date(e.end?Date.parse(e.end):s))}
 if(isNaN(end))end=dayEnd(sd);
 var tba=!e.allDay&&!!(e.timeTBA||TBA_IDS[e.id]||/T00:00(:00)?([+-]|Z|$)/.test(e.start));if(tba&&!e.end)end=dayEnd(sd);
 var o={};for(var k in e)o[k]=e[k];o._s=s;o._e=end;o._sd=sd;o._ed=ed;o._tba=tba;return o}
function den(ms){var p={};locF.formatToParts(new Date(ms)).forEach(function(x){p[x.type]=x.value});return p.year+p.month+p.day+'T'+p.hour+p.minute+p.second}
function utc(ms){return new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')}
function icsEsc(s){return String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n')}
function fold(l){var o='';while(l.length>74){o+=l.slice(0,74)+'\r\n ';l=l.slice(74)}return o+l}
var VTZ=['BEGIN:VTIMEZONE','TZID:America/Denver','BEGIN:DAYLIGHT','TZOFFSETFROM:-0700','TZOFFSETTO:-0600','TZNAME:MDT','DTSTART:19700308T020000','RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU','END:DAYLIGHT','BEGIN:STANDARD','TZOFFSETFROM:-0600','TZOFFSETTO:-0700','TZNAME:MST','DTSTART:19701101T020000','RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU','END:STANDARD','END:VTIMEZONE'];
function isPast(e){return e._e<=Date.now()}
/* times: all-day or TBA -> date only; timed -> Denver wall time; multi-day timed -> same-day end (as My List export) */
function span(e){if(e.allDay||e._tba)return{date:true,a:e._sd.replace(/-/g,''),b:addDays(e._ed,1).replace(/-/g,'')};
 var ds=den(e._s),de=null,thru='';if(e.end&&!isNaN(Date.parse(e.end))){de=den(Date.parse(e.end));if(de.slice(0,8)!==ds.slice(0,8)){thru='Runs through '+de.slice(4,6)+'/'+de.slice(6,8)+'/'+de.slice(0,4)+'. ';de=ds.slice(0,8)+de.slice(8);if(de<=ds)de=ds.slice(0,9)+'235900'}}
 return{date:false,a:ds,b:de,thru:thru}}
function loc(e){return [e.venue,e.neighborhood].filter(Boolean).join(', ')+', CO'}
function ics(e){var t=span(e),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//The Denver Loop//Event//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-TIMEZONE:America/Denver'].concat(VTZ);
 L.push('BEGIN:VEVENT','UID:'+icsEsc(e.id)+'@thedenverloop.com','DTSTAMP:'+utc(Date.now()));
 if(t.date)L.push('DTSTART;VALUE=DATE:'+t.a,'DTEND;VALUE=DATE:'+t.b);else{L.push('DTSTART;TZID=America/Denver:'+t.a);if(t.b)L.push('DTEND;TZID=America/Denver:'+t.b)}
 L.push('SUMMARY:'+icsEsc(e.title+(e._tba?' (time TBA)':'')),'LOCATION:'+icsEsc(loc(e)));
 if(/^https?:/.test(e.url||''))L.push('URL:'+e.url,'DESCRIPTION:'+icsEsc((t.thru||'')+'Source: '+e.url+' (check details with the organizer before you go). More: '+pageUrl(e.id)));
 L.push('END:VEVENT','END:VCALENDAR');return L.map(fold).join('\r\n')+'\r\n'}
function gcal(e){var t=span(e),b=t.b;if(!t.date&&!b)b=den(e._s+2*36e5);
 var det=(e._tba?'Time TBA. ':'')+(t.thru||'')+(/^https?:/.test(e.url||'')?'Source: '+e.url+' (check details with the organizer before you go). ':'')+'More: '+pageUrl(e.id);
 return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(e.title)+'&dates='+t.a+'/'+b+(t.date?'':'&ctz=America%2FDenver')+'&location='+encodeURIComponent(loc(e))+'&details='+encodeURIComponent(det)}
function pageUrl(id,src,med){return BASE+'/e/?id='+encodeURIComponent(id)+(src?'&utm_source='+src+'&utm_medium='+med+'&utm_campaign=event':'')}
function download(name,text){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/calendar'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000)}
function toast(m){var t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(toast.k);toast.k=setTimeout(function(){t.classList.remove('on')},1800)}
function copy(s){if(navigator.clipboard&&window.isSecureContext)return navigator.clipboard.writeText(s);return new Promise(function(ok,no){var x=document.createElement('textarea');x.value=s;x.setAttribute('readonly','');x.style.position='fixed';x.style.opacity='0';document.body.appendChild(x);x.select();var r=false;try{r=document.execCommand('copy')}catch(z){}x.remove();r?ok():no()})}
var phone=matchMedia('(pointer:coarse)').matches||/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
function share(e){if(navigator.share&&phone){navigator.share({title:e.title,text:e.title+' · The Denver Loop',url:pageUrl(e.id,'share','native')}).catch(function(){});return}
 var u=pageUrl(e.id,'share','copy');copy(u).then(function(){toast('Link copied')},function(){window.prompt('Copy this link:',u)})}
var cache={};function find(id){if(cache[id])return cache[id];var r=window.TDL_E&&window.TDL_E(id);return r?norm(r):null}
function acts(e){if(!e||!e.id)return '';var id=String(e.id).replace(/[^\w-]/g,''),n=norm(e);var past=n&&isPast(n);
 return '<div class="acts">'+(past?'<span class="pastTag">Past</span>':'<button type="button" class="act" data-ics="'+id+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 2v3M17 2v3M3 9h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/></svg>Add to calendar</button><a class="act" target="_blank" rel="noopener" href="'+gcal(n).replace(/&/g,'&amp;')+'" aria-label="Add '+String(e.title).replace(/[&<>"]/g,'')+' to Google Calendar">Google</a>')+'<button type="button" class="act" data-share="'+id+'"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>Share</button>'+dirLink(e)+'<a class="act" href="/e/?id='+id+'">Details</a></div>'}
function dirLink(e){var q=loc(e);if(!e.venue)return '';return '<a class="act" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination='+encodeURIComponent(q)+'" aria-label="Get directions to '+String(e.venue).replace(/[&<>"]/g,'')+'">Get directions</a>'}
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-share],[data-ics]');if(!b)return;var id=b.getAttribute('data-share')||b.getAttribute('data-ics'),e=find(id);if(!e)return;
 if(b.hasAttribute('data-share'))share(e);else{if(isPast(e)){toast('This event has passed');return}download(String(e.id)+'.ics',ics(e));toast('Calendar file downloaded')}});
var css='.acts{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:8px;font-size:14px}.act{display:inline-flex;align-items:center;gap:5px;min-height:32px;padding:0;background:none;border:0;font:inherit;font-weight:600;color:var(--acc-d,#b3401a);cursor:pointer;text-decoration:underline;text-underline-offset:3px}.act svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.act:focus-visible{outline:2px solid currentColor;outline-offset:2px}.acts .pastTag{font-size:13px;font-weight:600;color:#5a6270}'+
 '.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#0b2545;color:#fff;padding:12px 18px;border-radius:999px;font-size:15px;z-index:50;opacity:0;transition:opacity .2s;pointer-events:none}.toast.on{opacity:1}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
window.TDLG={norm:norm,acts:acts,ics:ics,gcal:gcal,share:share,pageUrl:pageUrl,isPast:isPast,remember:function(e){if(e&&e.id)cache[e.id]=norm(e)}};
})();
