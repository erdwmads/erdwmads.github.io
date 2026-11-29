let leave=()=>{};
// A photograph that fails to load (2026-11-29: photo 5 once showed the broken-image icon on the live site, a request that
// failed in transit) is asked for once more, its URLs marked here so no cached failure answers (the markup's URLs stay as
// committed); if that fails too, its tile turns quiet ([data-photo-missing], pages/photography.css): the print's ground
// with its plate number and description, the image kept, unseen, for its alt text.
const retried=new WeakSet();
function failed(img){
 const tile=img.closest('.photo-tile');if(!tile)return;
 if(retried.has(img)){tile.setAttribute('data-photo-missing','');return;}
 retried.add(img);const mark=url=>url+(url.includes('?')?'&':'?')+'retry=1';
 if(img.srcset)img.srcset=img.srcset.split(',').map(candidate=>{const [url,...size]=candidate.trim().split(/\s+/);return [mark(url),...size].join(' ');}).join(', ');
 img.src=mark(img.getAttribute('src'));
}
function watchPhotographs(root,signal){
 const wall=root.querySelector('.photo-wall');if(!wall)return;
 wall.addEventListener('error',event=>{if(event.target instanceof HTMLImageElement)failed(event.target);},{capture:true,signal});
 // One that failed before this module ran: complete, with nothing decoded.
 for(const img of wall.querySelectorAll('img'))if(img.complete&&!img.naturalWidth&&img.getAttribute('src'))failed(img);
}
function enter(){
 const root=document.querySelector('[data-photo-experience]');if(!root||root.dataset.layoutReady)return;leave();
 const controls=root.querySelector('[data-photo-layout-controls]');if(!controls)return;
 const abort=new AbortController();let storage;try{storage=sessionStorage;}catch{}
 function select(layout){
  if(!['gallery','contact'].includes(layout))layout='gallery';root.dataset.photoLayout=layout;
  controls.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.photoLayout===layout)));
  try{storage?.setItem('mads:photo-layout',layout);}catch{}
 }
 let saved;try{saved=storage?.getItem('mads:photo-layout');}catch{}select(saved);
 controls.addEventListener('click',event=>{const button=event.target.closest('button[data-photo-layout]');if(button)select(button.dataset.photoLayout);},{signal:abort.signal});
 watchPhotographs(root,abort.signal);
 root.dataset.layoutReady='true';controls.hidden=false;
 leave=()=>{abort.abort();delete root.dataset.layoutReady;};
}
window.addEventListener('mads:soft-nav-before-swap',()=>leave());window.addEventListener('mads:soft-nav-content',enter);window.addEventListener('mads:soft-nav-end',enter);
window.addEventListener('pagehide',()=>leave());window.addEventListener('pageshow',enter);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enter,{once:true});else enter();
