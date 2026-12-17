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