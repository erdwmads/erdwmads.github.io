import {preview} from '../scene-preview.js';
import {descriptions} from './descriptions.js';

// Chapter reading stays available before, and independently of, the 3D scene.
export function createChapterReader(root,initial,signal){
  const $=selector=>root.querySelector(selector);
  let state={...initial},onSelect;
  function render(){
    const data=descriptions[state.stage];
    preview($('[data-scene-poster]'),state.stage ? 'origins-'+(state.stage+1) : 'origins');
    if (!onSelect) {
      const percent = Math.round(state.progress * 100) + '%';
      $('#progress').value=state.progress;
      $('#progress').setAttribute('aria-valuetext',percent);
      $('#progress-value').textContent=percent;
      $('#play').setAttribute('aria-pressed','false');
      $('#play').setAttribute('aria-label','Play');
      $('#play').title='Play';
    }
    const guide=$('#fragment-guide');if(guide)guide.hidden=true;
    // The fallback can outlive WebGL. Keep both layouts on the chosen chapter
    // without leaving a simulated current step on an inactive timeline.
    if (!onSelect) {
      for (const [name,index] of [['growth',1],['reaction',2],['inheritance',3]]) {
        for (const suffix of ['sequence','strip']) {
          const list=$('#'+name+'-'+suffix);
          if (!list) continue;
          list.hidden=state.stage!==index;
          for (const step of list.querySelectorAll('li')) step.removeAttribute('aria-current');
        }
      }
    }
    const budget=$('#mineral-budget');if(budget)budget.hidden=state.stage!==2;
    // The 3D scene reveals the locator once its image exists; reading alone only hides it.
    const locator=$('#section-locator');if(locator&&state.stage!==2)locator.hidden=true;
    for(const key of ['eyebrow','title','description','scale','environment'])$('#'+key).textContent=data[key];
    root.querySelectorAll('[data-stage]').forEach(button=>{
      button.disabled=false;
      if(Number(button.dataset.stage)===state.stage)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
    });
    $('#scene-counter').textContent=String(state.stage+1).padStart(2,'0')+' / 04';
    $('#legend').innerHTML=data.legend.map(([color,label])=>`<span><i style="--swatch:${color}"></i>${label}</span>`).join('');
  }
  function select(stage,progress=.05){state={...state,stage,progress};render();onSelect?.(stage,progress);}
  function fallback(current=state){
    state={...current,paused:true};onSelect=undefined;render();
    const locator=$('#section-locator');if(locator)locator.hidden=true;
    root.querySelectorAll('.observatory button:not(#retry-scene),.observatory input').forEach(control=>control.disabled=true);
    $('#legend').hidden=false;$('#material-note').hidden=true;$('#moment').textContent='Chapter context';
  }
  root.querySelectorAll('[data-stage]').forEach(button=>button.addEventListener('click',()=>select(Number(button.dataset.stage)),{signal}));
  fallback();
  // Initial playback preference still belongs to the successful scene mount.
  state={...initial};
  return{select,fallback,connect(listener){onSelect=listener;},get state(){return{...state};}};
}
