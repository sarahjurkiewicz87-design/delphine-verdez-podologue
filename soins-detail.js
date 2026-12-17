(() => {
 const nav=document.querySelector('.nav'),menu=nav.querySelector('.mobile-menu');
 const close=()=>{menu.open=false;};
 nav.addEventListener('click',e=>{if(e.target.closest('a'))close();});
 document.addEventListener('click',e=>{if(!nav.contains(e.target))close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){close();menu.querySelector('summary').focus();}});
 const root=document.documentElement,meta=document.querySelector('meta[name="theme-color"]'),mobile=matchMedia('(max-width:760px)');
 const sections=[...document.querySelectorAll('.detail-hero,.detail-content,.detail-book,footer')];
 let pending=false;
 function update(){pending=false;nav.classList.toggle('is-compact',scrollY>12);if(!mobile.matches){root.style.removeProperty('--browser-tint-top');root.style.removeProperty('--browser-tint-bottom');return;}
 const height=window.visualViewport?.height||innerHeight;
 function tint(y){const el=sections.find(el=>{const r=el.getBoundingClientRect();return r.top<=y&&r.bottom>y;});if(!el)return '#56697A';return el.classList.contains('detail-content')?'#f3efe7':getComputedStyle(el).backgroundColor;}
 const a=tint(1),b=tint(height-2);root.style.setProperty('--browser-tint-top',a);root.style.setProperty('--browser-tint-bottom',b);if(meta.content!==a)meta.content=a;}
 function schedule(){if(!pending){pending=true;requestAnimationFrame(update);}}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});window.visualViewport?.addEventListener('resize',schedule,{passive:true});update();
})();
(() => {
 const index=document.querySelector('.detail-index'), heading=index?.querySelector('h2'), links=index?.querySelector('.detail-index-links');
 if(!heading||!links)return;
 const mq=matchMedia('(max-width:760px)'), button=document.createElement('button');
 button.type='button';button.className='detail-index-toggle';button.textContent='Dans cette page';button.hidden=true;
 links.id='detail-index-menu';button.setAttribute('aria-controls',links.id);heading.after(button);
 const setOpen=open=>{button.setAttribute('aria-expanded',String(open));links.hidden=!open;};
 const sync=()=>{heading.hidden=mq.matches;button.hidden=!mq.matches;button.style.display=mq.matches?'':'none';setOpen(!mq.matches);};
 button.addEventListener('click',()=>setOpen(button.getAttribute('aria-expanded')!=='true'));
 links.addEventListener('click',e=>{if(mq.matches&&e.target.closest('a'))setOpen(false);});
 mq.addEventListener('change',sync);sync();
})();
