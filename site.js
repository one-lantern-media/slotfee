(function(){
function pg(){try{var s=history.state&&history.state.page;if(s&&s.props)return s;var a=document.getElementById('app');return a?JSON.parse(a.getAttribute('data-page')):null}catch(e){return null}}
function fm(n){return '$'+Number(n).toLocaleString('en-US')}
function rc(){
 var ap=document.getElementById('app');if(!ap||!ap.__vue_app__){run();return}
 var w=document.querySelector('.custom-fields-wrap:not(.sf-rc)');if(!w)return;
 var p=pg(),it=p&&p.props&&p.props.item;if(!it)return;
 w.classList.add('sf-rc');
 var cf={};(it.custom_fields||[]).forEach(function(c){cf[c.slug]=c.value});
 var price=Number(cf['ad-price']||0),subs=Number(cf.subscribers||0),book=cf['sponsor-booking-link'];
 var m=(it.updated_at||'').match(/^([A-Za-z]{3})[a-z]* \d+, (\d{4})/);
 var h=document.createElement('div');h.className='sf-rc-head';
 h.innerHTML='<span>RATE CARD</span><span>'+(m?'CHECKED '+m[1].toUpperCase()+' '+m[2]:'')+'</span>';
 w.insertBefore(h,w.firstChild);
 if(![].some.call(w.querySelectorAll('dt'),function(d){return d.textContent.trim()==='Estimated Ad Price'})){var src=w.querySelector('dt');if(src){var nr=src.parentElement.cloneNode(true);nr.querySelector('dt').lastChild.textContent=' Estimated Ad Price';w.insertBefore(nr,h.nextSibling)}}
 [].forEach.call(w.querySelectorAll('dt'),function(dt){
  var t=dt.textContent.trim(),row=dt.parentElement,dd=row.querySelector('dd');
  if(t==='Estimated Ad Price'){
   dt.lastChild.textContent=' Flat rate from';row.classList.add('sf-rc-big');
   var fx=(it.introduction||'').match(/(CA\$|A\$|£|€)\s?[\d,]+/);dd.textContent=price>0?(fx?fx[0]:fm(price)):'Rates on request';if(fx&&price>0){var al=document.createElement('span');al.style.cssText='display:block;font-size:14px;font-weight:500;color:#4A544D;margin-top:4px';al.textContent='about '+fm(price)+' (USD, approx.)';dd.appendChild(al)}
   if(price>0&&subs>0){var r=row.cloneNode(true);r.classList.remove('sf-rc-big');r.querySelector('dt').lastChild.textContent=fx?' Per 1,000 subs (USD, approx.)':' Per 1,000 subs';r.querySelector('dd').textContent='$'+(price/subs*1000).toFixed(2);row.parentNode.insertBefore(r,row.nextSibling)}
  }
  if(t==='Estimated Subscribers'){dt.lastChild.textContent=' Subscribers (publisher-reported)';if(subs)dd.textContent=subs.toLocaleString('en-US')}
 });
 if(book){var cta=document.querySelector('a[href="'+(it.cta||'#')+'"].font-semibold');
  var b=document.createElement('a');b.href=book;b.textContent='Book with the publisher';
  b.className=(cta?cta.className:'')+' sf-rc-book';b.style.padding='0 16px';w.appendChild(b)}
 var n=document.createElement('p');n.className='sf-note';n.style.margin='8px 0 6px';
 n.textContent="Rates and audience figures are the publisher's own, from its booking page or media kit."+(/(CA\$|A\$|£|€)\s?[\d,]+/.test(it.introduction||'')?" USD figures are approximate (ECB rate, 27 Nov 2026).":"")+" Confirm the current rate before you pay.";w.appendChild(n);
}
var t;function run(){clearTimeout(t);t=setTimeout(rc,120)}
document.addEventListener('inertia:finish',run);
new MutationObserver(run).observe(document.body,{childList:true,subtree:true});run();
})();
(function(){function init(){var ap=document.getElementById('app');if(!ap||!ap.__vue_app__){setTimeout(init,150);return}
document.querySelectorAll('.sfc').forEach(function(car){if(car.getAttribute('aria-roledescription'))return;car.setAttribute('aria-roledescription','carousel');car.setAttribute('aria-label','From SlotFee');
var trk=car.querySelector('.sfc-trk'),sl=trk.children,n=sl.length;if(n<2)return;[].forEach.call(sl,function(s,i){s.setAttribute('role','group');s.setAttribute('aria-roledescription','slide');s.setAttribute('aria-label',(i+1)+' of '+n)});
var pb=document.createElement('button');pb.type='button';pb.className='sfc-pause';car.appendChild(pb);var dots=document.createElement('div');dots.className='sfc-dots';
for(var i=0;i<n;i++){var b=document.createElement('button');b.type='button';b.className='sfc-dot';b.setAttribute('aria-label','Show slide '+(i+1)+' of '+n);(function(k){b.onclick=function(e){e.preventDefault();go(k)}})(i);dots.appendChild(b)}car.appendChild(dots);
function idx(){return Math.round(trk.scrollLeft/trk.clientWidth)}function paint(){var k=idx();[].forEach.call(dots.children,function(d,j){d.classList.toggle('on',j===k);if(j===k)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current')})}
function go(k){trk.scrollTo({left:k*trk.clientWidth,behavior:'smooth'})}trk.addEventListener('scroll',function(){clearTimeout(trk._t);trk._t=setTimeout(paint,80)});paint();
var hold=false,stop=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;function setStop(v){stop=v;pb.textContent=v?'Play':'Pause';pb.setAttribute('aria-pressed',v?'true':'false')}setStop(stop);pb.onclick=function(){setStop(!stop)};
setInterval(function(){if(!hold&&!stop&&!document.hidden)go((idx()+1)%n)},6500);
car.addEventListener('mouseenter',function(){hold=true});car.addEventListener('mouseleave',function(){hold=false});car.addEventListener('focusin',function(){hold=true});car.addEventListener('focusout',function(){hold=false})})}
if(document.readyState!=='loading')setTimeout(init,60);else document.addEventListener('DOMContentLoaded',function(){setTimeout(init,60)});document.addEventListener('inertia:finish',function(){setTimeout(init,60)});document.addEventListener('inertia:navigate',function(){setTimeout(init,60)});window.addEventListener('popstate',function(){setTimeout(init,120)});new MutationObserver(function(){if(document.querySelector('.sfc:not([aria-roledescription])'))setTimeout(init,60)}).observe(document.body,{childList:true,subtree:true})})();
