import { CLICK_MARK } from '@/lib/thelotter'

// Marks a play link the moment someone clicks, taps or presses a key on it, so /go/ sends them straight on to
// theLotter. Crawlers mostly copy the address and open it, without the mark (see app/go/[...path]/route.ts).
// It's written into the page rather than run by React, so it also works while the page is still loading.
const SCRIPT = `(function(){
  function mark(e){
    if(!e.isTrusted||!e.target.closest)return;
    var a=e.target.closest('a[href]');
    if(!a||a.host!==location.host||a.pathname.indexOf('/go/')!==0)return;
    var u=new URL(a.href);
    u.searchParams.set('${CLICK_MARK}','1');
    a.href=u.href;
  }
  ['pointerdown','touchstart','keydown','click','auxclick','contextmenu'].forEach(function(name){
    document.addEventListener(name,mark,{capture:true,passive:true});
  });
})()`

export function PlayLinkMark() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
}
