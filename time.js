/* The Denver Loop v9.13: one shared rule for when an event is over.
   All times in America/Denver, whatever the visitor's device time zone.
   1) timed with end: over at the end (can run past midnight)
   2) timed, no end: over 3 hours after start (never written to data or shown)
   3) all-day or Time TBA: over at midnight after the last day (00:00 next day)
   4) multi-day: last day comes from end
   5) recurring: each row is its own occurrence, so only the finished one drops */
(function(){
var TZ='America/Denver',H3=3*3600000,TBA_IDS={'evt-400':1};
var hF=new Intl.DateTimeFormat('en-US',{timeZone:TZ,hour:'numeric',hourCycle:'h23'});
var isoF=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'});
function dk(ms){return isoF.format(new Date(ms))}
function addDays(k,n){var d=new Date(k+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
/* midnight Denver after day k (handles MST and MDT) */
function dayEnd(k){var n=addDays(k,1),g=Date.parse(n+'T07:00:00Z');return dk(g-1)===k?g:Date.parse(n+'T06:00:00Z')}
function tba(e){return !e.allDay&&!!(e.timeTBA||TBA_IDS[e.id]||/T00:00(:00)?([+-]|Z|$)/.test(e.start))}
/* ms when the event stops being listed, or null if the start is unreadable */
function endOf(e){var s=Date.parse(e.start);if(isNaN(s))return null;var sd=dk(s);
 if(e.allDay)return dayEnd(e.end?dk(Date.parse(e.end)):sd);
 if(tba(e)&&!e.end)return dayEnd(sd);
 var t=e.end?Date.parse(e.end):NaN;if(!isNaN(t))return t;
 /* no end: starts 5 PM or later run to 2 AM next day (or 3 h after start if later); earlier starts run 3 h */
 if(denverHour(s)>=17){var n=Date.parse(addDays(sd,1)+'T09:00:00Z');if(denverHour(n)!==2)n-=3600000;return Math.max(n,s+H3)}
 return s+H3}
function denverHour(ms){return parseInt(hF.format(new Date(ms)),10)%24}
window.TDLT={endOf:endOf,dayEnd:dayEnd,dk:dk,tba:tba,H3:H3,denverHour:denverHour};
})();
