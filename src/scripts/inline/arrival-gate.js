// Inline after the entrance dialog (CosmicArrival.astro); soft navigation never re-runs it (data-arrival-gate).
(()=>{
  const gate=document.querySelector('#cosmic-arrival');
  let played=false,disabled=false;
  try{played=sessionStorage.getItem('mads-cosmic-arrival-v1')==='done';disabled=localStorage.getItem('madsAmbientFxEnabled')==='0';}catch{}
  if(gate.dataset.home!=='true'||location.hash||played||disabled||navigator.connection?.saveData||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  // Skip takes the focus without the ring until the visitor uses the keyboard (entry.js does the same when it reopens).
  gate.showModal();const skip=document.querySelector('#arrival-skip');skip?.blur();skip?.focus({preventScroll:true,focusVisible:false});gate.dataset.state='preparing';document.documentElement.classList.add('cosmic-arrival-active');window.cosmicArrivalOpened=performance.now();
  // The entrance always leads into Space (the owner: arriving in Light after it felt wrong). The page under the
  // opaque dialog takes Space now and keeps it as the saved choice, so every page of the visit agrees; theme.js, deferred,
  // finishes the switch (the toggle's words, the ground). A switch to Light after the entrance stands for the session.
  try{localStorage.setItem('mads-theme','space');}catch{}
  const root=document.documentElement;root.setAttribute('data-theme','space');root.setAttribute('data-theme-space','');root.classList.add('theme-preloaded-space');root.style.backgroundColor='';
  // A failed or slow module must never leave the page behind a modal or a scroll lock; entry.js uses the same 3 s cap.
  // As in entry.js, the class comes off before close(), so one restyle covers both.
  const release=()=>{document.documentElement.classList.remove('cosmic-arrival-active');gate.close();};
  window.cosmicArrivalFallback=setTimeout(()=>{release();gate.dataset.state='complete';},3000);
  // However the dialog closes (Skip or Back before the module has loaded), release the scroll lock at once.
  gate.addEventListener('close',()=>{if(gate.open)return;clearTimeout(window.cosmicArrivalFallback);document.documentElement.classList.remove('cosmic-arrival-active');});
  document.querySelector('#arrival-skip')?.addEventListener('click',release);
})();
