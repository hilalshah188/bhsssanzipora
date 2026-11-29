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


;(() => {
  'use strict';
  const main=document.querySelector('main');
  if(!main)return;
  const path=location.pathname.replace(/index\.html$/,'').replace(/\/?$/,'/');
  const groups=['school','results','notices','materials','media','news','downloads','pages'];
  const read=async name=>{try{const r=await fetch('/content/cms/'+name+'.json',{cache:'no-cache'});if(!r.ok)return null;const j=await r.json();return j&&typeof j==='object'?j:null;}catch{return null;}};
  const items=x=>Array.isArray(x?.items)?x.items.filter(v=>v&&typeof v==='object'):[];
  const clean=v=>typeof v==='string'?v.trim():'';
  const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;};
  const safeAsset=(value,kind)=>{if(!clean(value))return null;try{const u=new URL(value,location.origin);if(u.origin!==location.origin||!/^\/(?:uploads|assets\/recognition|assets\/photographs|documents)\//.test(u.pathname)||u.search||u.hash)return null;const ext=kind==='image'?/\.(?:jpe?g|png|webp|gif|avif)$/i:/\.pdf$/i;return ext.test(u.pathname)?u.pathname:null;}catch{return null;}};
  const safeLink=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}};
  const link=(href,label)=>{const a=el('a',label,'cms-link');a.href=href;return a;};
  const paragraph=value=>el('p',clean(value),'cms-copy');
  const picture=(value,alt)=>{const src=safeAsset(value,'image');if(!src)return null;const a=link(src,'');a.className='cms-image-link';const img=el('img');img.src=src;img.alt=clean(alt);img.loading='lazy';img.decoding='async';a.append(img);return a;};
  const setImage=(img,value,alt)=>{const src=safeAsset(value,'image');if(!img||!src)return;if(new URL(img.src,location.origin).pathname!==src){img.removeAttribute('srcset');img.removeAttribute('sizes');img.src=src;}if(clean(alt))img.alt=clean(alt);};
  const setText=(selector,value,root=document)=>{const node=root.querySelector(selector);if(node&&clean(value))node.textContent=clean(value);};
  const sorted=arr=>[...arr].sort((a,b)=>clean(b.date).localeCompare(clean(a.date)));
  const slugify=value=>clean(value).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const eventSlug=r=>slugify(clean(r.slug)||clean(r.title));
  const eventUrl=r=>'/events/'+eventSlug(r)+'/';
  const article=(r,href)=>{const a=el('article',undefined,'item cms-card');const meta=[r.date,r.class?'Class '+r.class:'',r.subject,r.category].map(clean).filter(Boolean).join(' · ');if(meta)a.append(el('div',meta,'meta'));const h=el('h3');if(href)h.append(link(href,clean(r.title)||'School update'));else h.textContent=clean(r.title)||'School update';a.append(h);const img=picture(r.image,r.alt||r.title);if(img)a.append(img);if(clean(r.description))a.append(paragraph(r.description));const pdf=safeAsset(r.pdf,'pdf'),url=safeLink(r.link);if(pdf)a.append(link(pdf,'Open PDF ↗'));if(url)a.append(link(url,'Open source / video ↗'));return a;};
  const section=(label,rows,opts={})=>{if(!rows.length)return null;const s=el('section',undefined,'cms-section');s.append(el('h2',label));const grid=el('div',undefined,opts.gallery?'cms-grid':'cms-list');const cards=rows.map(r=>article(r,opts.eventLinks&&eventSlug(r)?eventUrl(r):null));if(opts.search){const lab=el('label','Search '+label.toLowerCase(),'cms-search');const input=el('input');input.type='search';input.placeholder='Type a subject or title';lab.append(input);s.append(lab);const status=el('p','','cms-status');status.setAttribute('aria-live','polite');s.append(status);input.addEventListener('input',()=>{const terms=input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);let count=0;cards.forEach(c=>{c.hidden=!terms.every(t=>c.textContent.toLowerCase().includes(t));if(!c.hidden)count++;});status.textContent=count+' matching entries';});}grid.append(...cards);s.append(grid);return s;};
  const placement=(s,top=false)=>{if(!s)return;const col=main.querySelector('.maincol');if(col){top?col.prepend(s):col.append(s);return;}s.classList.add('wrap','editorial-section');const first=main.querySelector('.service-strip,.page-intro,.inside');if(top&&first)first.after(s);else main.append(s);};
  const addEventNavigation=rows=>{const updates=[...document.querySelectorAll('#navigation details')].find(d=>d.querySelector('summary')?.textContent.trim()==='Updates');const dropdown=updates?.querySelector('.dropdown');if(!dropdown)return;const valid=sorted(rows).filter(r=>clean(r.title)&&eventSlug(r));for(const r of valid){const href=eventUrl(r);if([...dropdown.querySelectorAll('a')].some(a=>a.getAttribute('href')===href))continue;dropdown.append(link(href,clean(r.title)));}};
  const renderEventPage=rows=>{const slug=path.split('/').filter(Boolean).pop();const r=rows.find(x=>eventSlug(x)===slug);main.replaceChildren();if(!r){const wrap=el('div',undefined,'wrap editorial-section');wrap.append(el('p','School event','label'),el('h1','Event not found'),paragraph('This event page is not available. It may have been renamed or removed from the school dashboard.'),link('/news/','Back to school news'));main.append(wrap);return;}document.title=clean(r.title)+' | PM SHRI BHSS Sanzipora';const meta=document.querySelector('meta[name="description"]');if(meta&&clean(r.description))meta.content=clean(r.description).slice(0,155);const head=el('div',undefined,'inside editor-head');const grid=el('div',undefined,'wrap editor-grid');const copy=el('div');const crumb=el('nav',undefined,'crumb');crumb.setAttribute('aria-label','Breadcrumb');crumb.append(link('/','Home'),document.createTextNode(' / '),link('/news/','School news'));copy.append(crumb,el('p','School event','label'),el('h1',clean(r.title)));const details=[clean(r.date),clean(r.category)].filter(Boolean).join(' · ');if(details)copy.append(el('p',details,'meta'));if(clean(r.description))copy.append(el('p',clean(r.description),'intro'));grid.append(copy);const pic=picture(r.image,r.alt||r.title);if(pic){pic.className='editor-image';grid.append(pic);}head.append(grid);const layout=el('div',undefined,'wrap layout');const col=el('div',undefined,'maincol');const report=el('article',undefined,'item cms-card');if(clean(r.date)||clean(r.category))report.append(el('div',[clean(r.date),clean(r.category)].filter(Boolean).join(' · '),'meta'));if(clean(r.description))report.append(paragraph(r.description));if(pic===null&&safeAsset(r.image,'image')){const image=picture(r.image,r.alt||r.title);if(image)report.append(image);}const pdf=safeAsset(r.pdf,'pdf'),url=safeLink(r.link);if(pdf)report.append(link(pdf,'Open event document (PDF) ↗'));if(url)report.append(link(url,'View related source / video ↗'));col.append(report);const side=el('aside',undefined,'side');side.append(el('p','Explore further','label'));const list=el('ul',undefined,'linklist');for(const [href,label] of [['/news/','All school news and events'],['/gallery/','School photo gallery'],['/','School homepage']]){const li=el('li');li.append(link(href,label));list.append(li);}side.append(list);layout.append(col,side);main.append(head,layout);};
  const renderSchool=d=>{if(!d)return;if(path==='/'){const h=main.querySelector('#hero-title');if(h&&clean(d.hero_title)&&clean(d.hero_subtitle)){h.replaceChildren(document.createTextNode(d.hero_title),el('br'),el('em',d.hero_subtitle));}setText('.flagship-copy > p',d.hero_intro,main);setText('.photo-caption',d.hero_caption,main);setImage(main.querySelector('.flagship-photo img'),d.hero_image,d.hero_alt);}
    if(path==='/about/'){const s=[...main.querySelectorAll('section')].find(s=>s.querySelector('h2')?.textContent.trim()==='School leadership');if(s)setText('p',d.leadership,s);}
    if(path==='/contact/'){const sections=[...main.querySelectorAll('.maincol section')];const addr=sections.find(s=>s.querySelector('h2')?.textContent.trim()==='Visit the school office');if(addr&&clean(d.address)){const ps=addr.querySelectorAll('p');if(ps[1])ps[1].textContent=d.address;}const office=sections.find(s=>s.querySelector('a[href^="mailto:"]'));if(office){const a=office.querySelector('a[href^="mailto:"]');if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(d.email))){a.href='mailto:'+d.email;a.textContent=d.email;}if(/^[+\d][\d\s().-]{5,24}$/.test(clean(d.phone))){const p=el('p','School office phone: ');p.append(link('tel:'+d.phone.replace(/[^\d+]/g,''),d.phone));office.append(p);}}}
  };
  const renderResults=d=>{if(!d)return;const rows=items(d);const current=Number(d.enrolment),base=Number(d.baseline),valid=Number.isInteger(current)&&current>=0&&Number.isInteger(base)&&base>0;const growth=valid?((current-base)*100/base).toFixed(2):null;const date=clean(d.enrolment_date),year=String(d.enrolment_year||'');
    if(path==='/'){const stats=[...main.querySelectorAll('.impact-stat-grid article')];const replace=(i,number,label)=>{if(!stats[i]||!number)return;const old=stats[i].querySelector('strong');if(old&&old.dataset.count&&old.dataset.count+(old.dataset.suffix||'')===number){setText('small',label,stats[i]);return;}const n=el('strong',number);if(old)old.replaceWith(n);setText('small',label,stats[i]);};if(valid){replace(0,String(current),'Students · '+date);replace(1,growth+'%','Enrolment change since 2023');}for(const [i,cls] of [[2,'X'],[3,'XII']]){const r=rows.find(x=>x.class===cls);if(r)replace(i,clean(r.headline),'Class '+cls+' result · '+clean(r.session));}}
    if(path!=='/academic-excellence/')return;
    const grid=main.querySelector('.result-grid');if(grid&&rows.length){grid.replaceChildren(...rows.map(r=>{const a=el('article');a.append(el('span','CLASS '+clean(r.class)+' · '+clean(r.session)),el('strong',clean(r.headline)),paragraph(r.description));if(clean(r.highest))a.append(el('p','Highest score: '+r.highest));return a;}));}
    if(valid){const first=grid?.parentElement;if(first){const h=[...first.querySelectorAll('h2')].find(x=>x.textContent==='Growing opportunity');if(h?.nextElementSibling)h.nextElementSibling.textContent='Enrolment changed from '+base+' in 2023 to '+current+' in '+date+', a change of '+growth+'%.';const p=h?.nextElementSibling?.nextElementSibling;if(p)p.textContent='Source: school-supplied results and enrolment records.';}
      const panel=main.querySelector('.enrolment-panel');if(panel){const max=Math.max(base,current,1);const chart=el('div',undefined,'cms-enrolment');for(const [label,n] of [['2023',base],[year||date,current]]){const row=el('div',undefined,'cms-enrolment-row');const prog=el('progress');prog.max=max;prog.value=n;prog.setAttribute('aria-label',label+' enrolment: '+n);row.append(el('span',label),prog,el('strong',String(n)));chart.append(row);}panel.replaceChildren(el('span','ENROLMENT · SCHOOL RECORD','kicker'),el('h2',current>=base?(current-base)+' more students since 2023':(base-current)+' fewer students since 2023'),chart);}}
    const posters=main.querySelector('.result-poster-grid');if(posters){posters.replaceChildren(...rows.filter(r=>safeAsset(r.image,'image')||safeAsset(r.pdf,'pdf')).map(r=>{const a=el('article',undefined,'result-poster');a.append(el('span','Class '+clean(r.class)+' · '+clean(r.session),'kicker'),el('h3','Class '+clean(r.class)+' achievement record'));if(clean(r.caption))a.append(paragraph(r.caption));const pic=picture(r.image,r.alt);if(pic){pic.className='result-poster-image';a.append(pic,link(safeAsset(r.image,'image'),'View full-size poster ↗'));}if(safeAsset(r.pdf,'pdf'))a.append(link(safeAsset(r.pdf,'pdf'),'Open result PDF ↗'));return a;}));const note=main.querySelector('.result-poster-note');if(note){const original=rows.some(r=>r.image==='/assets/recognition/class-xi-merit-2025-26.webp');note.replaceChildren(document.createTextNode((original?'The original Class XI poster contains a position-label printing error. ':'')+'Result records are supplied by the school. For corrections or removal requests, '),link('/contact/','contact the school office'),document.createTextNode('.'));}}
  };
  const renderPages=d=>{const r=items(d).find(x=>x.page===path);if(!r)return;setText('h1',r.heading,main);if(clean(r.intro)){const intro=main.querySelector('.intro,.flagship-copy > p');if(intro)intro.textContent=r.intro;else{const h=main.querySelector('h1');if(h)h.after(paragraph(r.intro));}}if(safeAsset(r.hero_image,'image')){const img=main.querySelector('.flagship-photo img,.editor-image img,.feature-image img');if(img)setImage(img,r.hero_image,r.hero_alt);else{const pic=picture(r.hero_image,r.hero_alt);if(pic){const s=el('section',undefined,'cms-section wrap');s.append(pic);placement(s,true);}}}const overrides=Array.isArray(r.existing_sections)?r.existing_sections:[];for(const edit of overrides){if(!edit||!clean(edit.current_heading))continue;const heading=[...main.querySelectorAll('h2,h3')].find(h=>h.textContent.trim()===edit.current_heading.trim());if(!heading)continue;const box=heading.closest('article,section')||heading.parentElement;if(!box)continue;if(clean(edit.new_heading))heading.textContent=edit.new_heading;if(clean(edit.new_text)){const para=box.querySelector('p');if(para)para.textContent=edit.new_text;else heading.after(paragraph(edit.new_text));}if(safeAsset(edit.image,'image')){const img=box.querySelector('img');if(img){setImage(img,edit.image,edit.alt);const anchor=img.closest('a');if(anchor&&safeAsset(anchor.getAttribute('href'),'image'))anchor.href=safeAsset(edit.image,'image');}else{const pic=picture(edit.image,edit.alt||heading.textContent);if(pic)box.append(pic);}}if(safeAsset(edit.pdf,'pdf'))box.append(link(safeAsset(edit.pdf,'pdf'),'Open PDF ↗'));if(safeLink(edit.link))box.append(link(safeLink(edit.link),'Learn more ↗'));}const blocks=Array.isArray(r.blocks)?r.blocks:[];for(const block of blocks){if(!block||!clean(block.title))continue;const s=el('section',undefined,'cms-section');s.append(el('h2',block.title));const pic=picture(block.image,block.alt||block.title);if(pic)s.append(pic);if(clean(block.description))s.append(paragraph(block.description));if(safeAsset(block.pdf,'pdf'))s.append(link(safeAsset(block.pdf,'pdf'),'Open PDF ↗'));if(safeLink(block.link))s.append(link(safeLink(block.link),'Learn more ↗'));placement(s);}};
  Promise.all(groups.map(read)).then(values=>{const [school,results,notices,materials,media,news,downloads,pages]=values;
    renderSchool(school);renderResults(results);renderPages(pages);
    const n=sorted(items(notices)), m=items(materials), g=sorted(items(media)), events=sorted(items(news)), docs=sorted(items(downloads));
    if(path==='/notices/'&&n.length){const old=main.querySelector('.maincol [data-list]');if(old&&old.querySelectorAll('[data-item]').length===0)old.hidden=true;placement(section('School notices',n,{search:true}),true);}
    addEventNavigation(events);
    if(path.startsWith('/events/'))renderEventPage(events);
    if(path==='/'){placement(section('Latest school notices',n.slice(0,3)),true);placement(section('Recent school news',events.slice(0,3),{eventLinks:true}),true);}
    if(path==='/resources/')placement(section('Recently uploaded learning materials',m.slice(-12).reverse(),{search:true}),true);
    const cls=path.match(/^\/resources\/class-(vi|vii|viii|ix|x|xi|xii)\/$/i)?.[1]?.toUpperCase();if(cls)placement(section('School-uploaded study resources',m.filter(r=>r.class===cls),{search:true}),true);
    if(path==='/downloads/')placement(section('School-uploaded documents',[...docs,...m.filter(r=>safeAsset(r.pdf,'pdf'))],{search:true}),true);
    if(path==='/examinations/')placement(section('Latest examination documents',[...docs.filter(r=>['Examination documents','Date sheet'].includes(r.category)),...m.filter(r=>['Syllabus','Previous-year papers','Model papers'].includes(r.category)),...n.filter(r=>['Examinations','Practical examinations'].includes(r.category))],{search:true}),true);
    if(path==='/gallery/')placement(section('Latest gallery additions',g,{gallery:true,search:true}),true);
    if(path==='/news/')placement(section('Latest school reports',events,{search:true,eventLinks:true}),true);
    else if(path!=='/'&&!path.startsWith('/events/'))placement(section('School updates',events.filter(r=>r.page===path),{search:true}),true);
    if(path==='/search/'){const entries=[...n.map(x=>({...x,url:'/notices/'})),...m.map(x=>({...x,url:'/resources/class-'+clean(x.class).toLowerCase()+'/'})),...events.map(x=>({...x,url:eventUrl(x)})),...docs.map(x=>({...x,url:'/downloads/'})),...g.map(x=>({...x,url:'/gallery/'}))];if(Array.isArray(globalThis.schoolSearch)){globalThis.schoolSearch.push(...entries.filter(x=>clean(x.title)).map(x=>({title:x.title,desc:clean(x.description),text:[x.category,x.subject,x.class].map(clean).join(' '),url:x.url})));const input=document.querySelector('#terms');if(input?.value)input.dispatchEvent(new Event('input'));}}
  }).catch(e=>console.warn('School content could not be displayed',e));
})();

/* Website development credit, shared by all public pages. */
(() => {
  const bar = document.querySelector('.utility');
  if (!bar || bar.querySelector('.developer-credit')) return;
  const credit = document.createElement('p');
  credit.className = 'developer-credit';
  credit.textContent = "Website Designed & Developed by Er. Hilal Ahmad Shah";
  bar.append(credit);
})();
