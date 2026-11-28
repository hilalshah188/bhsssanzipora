'use strict';
document.documentElement.classList.add('js');
const menu=document.querySelector('.mobile-toggle'), nav=document.querySelector('#navigation');
menu.hidden=false;
function closeNav(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(nav.classList.toggle('open'))));
const menus=[...nav.querySelectorAll('details')];
menus.forEach(d=>d.addEventListener('toggle',()=>{if(d.open) menus.filter(x=>x!==d).forEach(x=>x.open=false)}));
document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target)){menus.forEach(x=>x.open=false);closeNav()}});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const open=menus.find(x=>x.open);if(open){open.open=false;open.querySelector('summary').focus()}else if(nav.classList.contains('open')){closeNav();menu.focus()}});
document.querySelectorAll('[data-list]').forEach(list=>{
 const filters=list.querySelector('[data-enhance]');if(!filters)return;
 const items=[...list.querySelectorAll('[data-item]')],input=filters.querySelector('input'),selects=[...filters.querySelectorAll('select')],status=list.querySelector('.status');
 if(!items.length)return;
 filters.hidden=false;
 function apply(){
 const words=input.value.toLocaleLowerCase().trim().split(/\s+/);let n=0;
 items.forEach(i=>{i.hidden=!(words.every(w=>i.textContent.toLowerCase().includes(w))&&selects.every(s=>!s.value||i.dataset[s.dataset.key]===s.value));if(!i.hidden)n++});
 status.textContent=n+' '+(n===1?'entry':'entries');list.querySelector('[data-empty]').hidden=n!==0
 }
 filters.addEventListener('input',apply);filters.addEventListener('change',apply);apply()
});
const q=document.querySelector('#terms');
if(q){const out=document.querySelector('#matches'),info=document.querySelector('#site-search .status');
 function update(){
 out.replaceChildren();const terms=q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
 if(!terms.length){info.textContent='';return}
 const score=r=>terms.reduce((s,w)=>s+(r.title.toLowerCase().includes(w)?4:0)+(r.desc.toLowerCase().includes(w)?2:0),0);
 const matches=(globalThis.schoolSearch||[]).filter(r=>terms.every(w=>(r.title+' '+r.desc+' '+r.text).toLowerCase().includes(w))).sort((a,b)=>score(b)-score(a));
 info.textContent=matches.length?matches.length+' matching pages':'No matching pages. Try a class or subject name.';
 for(const r of matches){const box=document.createElement('article'),heading=document.createElement('h3'),a=document.createElement('a'),p=document.createElement('p');box.className='item';a.href=r.url;a.textContent=r.title;p.textContent=r.desc;heading.append(a);box.append(heading,p);out.append(box)}
 }
 q.addEventListener('input',update)
}
const dlg=document.querySelector('.modal');
if(dlg){document.querySelectorAll('[data-picture]').forEach(a=>a.addEventListener('click',e=>{if(!dlg.showModal)return;e.preventDefault();const i=dlg.querySelector('img');i.src=a.href;i.alt=a.querySelector('img').alt;dlg.querySelector('p').textContent=i.alt;dlg.showModal()}));dlg.querySelector('button').addEventListener('click',()=>dlg.close());dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})}

document.querySelectorAll('[data-school-reel]').forEach(button=>{
  button.hidden=false;
  button.addEventListener('click',()=>{
    const source=new URL(button.dataset.schoolReel);
    if(source.origin!=='https://www.facebook.com'||!/^\/reel\/\d+\/?$/.test(source.pathname))return;
    const player=new URL('https://www.facebook.com/plugins/video.php');
    player.searchParams.set('href',source.href);
    player.searchParams.set('show_text','false');
    const frame=document.createElement('iframe');
    frame.title=button.dataset.title;
    frame.src=player.href;
    frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.className='school-reel';
    button.replaceWith(frame);
    frame.focus();
  },{once:true});
});


;(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced)return;
 const bar=document.createElement('div');bar.className='reading-progress';bar.setAttribute('aria-hidden','true');document.body.append(bar);
 let pending=false;function draw(){const max=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+Math.max(0,Math.min(1,max>0?scrollY/max:0))+')';pending=false}addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(draw)}},{passive:true});draw();
 if(!('IntersectionObserver'in window))return;
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('motion-enter');if(e.target.dataset.count){const el=e.target,n=Number(el.dataset.count),suffix=el.dataset.suffix||'',digits=(el.dataset.count.split('.')[1]||'').length,start=performance.now();function frame(t){const x=Math.min(1,(t-start)/750);el.textContent=(n*(1-Math.pow(1-x,3))).toFixed(digits)+suffix;if(x<1)requestAnimationFrame(frame)}requestAnimationFrame(frame)}}),{threshold:.16});
 document.querySelectorAll('[data-count],.premium-card,.feature-image,.feature-text,.recognition-layout>div,.timeline-new article,.editorial-heading,.journal-list article').forEach(x=>io.observe(x));
})();
