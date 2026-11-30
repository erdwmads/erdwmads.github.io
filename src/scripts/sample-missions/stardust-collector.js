import * as T from 'three';
import {smooth,clampProgress} from './motion.js';

// PDS SRC instrument description: a hinged clamshell, a deployable aluminium
// grid and silica aerogel cells. Hinge angles and tile layout are illustrative.
export function collectorPose(stage,p){
  const t=stage==='collector-seal'?1-clampProgress(p):clampProgress(p);
  return {lid:smooth(t/.32),shoulder:smooth((t-.32)/.36),wrist:smooth((t-.68)/.32)};
}

// The capture is a magnified single-grain example. The encounter clock belongs
// to the spacecraft; the microscopic stopping time is expanded for inspection.
export function captureSection(progress){
  const t=clampProgress((progress-.44)/.27);
  const depth=1-(1-t)**3;
  return {depth,approach:clampProgress(progress/.44),
    phase:t===0?'Incoming grain':t===1?'Grain retained':'Track forming'};
}

export function createCollector(){
  const group=new T.Group(),lidHinge=new T.Group(),arm=new T.Group(),grid=new T.Group();
  const metal=(color,roughness,metalness)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const aluminium=metal(0xacb9be,.34,.68),ceramic=metal(0x55505a,.83,.08);
  const liner=metal(0x50483b,.57,.42),rim=metal(0xc4ae87,.45,.67);
  const gel=new T.MeshPhysicalMaterial({color:0xa0cbd5,roughness:.35,metalness:.06,clearcoat:.45});
  function part(parent,geometry,material,x,y,z){
    const mesh=new T.Mesh(geometry,material);
    mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  function shell(parent,profile,material,z=0){
    const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),72);
    const mesh=part(parent,geo,material,0,0,z);return mesh;
  }
  function seal(parent,r,y,z,material,width){
    const ring=part(parent,new T.TorusGeometry(r,width,8,72),material,0,y,z);
    ring.rotation.x=Math.PI/2;return ring;
  }
  // Two opposing pivots keep the collector clear of the open backshell.
  group.add(lidHinge,arm);lidHinge.position.z=-1.04;arm.position.set(0,.045,.75);grid.position.set(0,.02,-1.06);arm.add(grid);
  shell(group,[[.001,-.56],[.42,-.51],[.82,-.32],[1.04,-.12],[1.05,0],[1.00,.02],[.87,-.09],[.001,-.13]],ceramic);
  part(group,new T.CylinderGeometry(.90,.89,.025,64),liner,0,-.105,0);
  seal(group,1.02,.012,0,rim,.028);
  const lid=shell(lidHinge,[[.001,.37],[.49,.32],[.90,.16],[1.04,.048],[1.035,.02],[.91,.08],[.46,.20],[.001,.22]],ceramic,1.04);
  lid.material.side=T.DoubleSide;
  seal(lidHinge,1.025,.03,1.04,aluminium,.024);
  const wrist=part(arm,new T.CylinderGeometry(.062,.062,.38,18),rim,0,0,0);wrist.rotation.z=Math.PI/2;
  part(arm,new T.BoxGeometry(.088,.05,1.06),aluminium,0,.012,-.53);
  const axle=part(grid,new T.CylinderGeometry(.052,.052,.24,18),aluminium,0,0,0);axle.rotation.z=Math.PI/2;
  const plate=part(grid,new T.CylinderGeometry(1,1,.047,72),aluminium,0,.02,.62);
  plate.scale.set(.66,1,.70);
  const positions=[],stepX=.125,stepZ=.134;
  for(let row=-4;row<=4;row++)for(let col=-4;col<=4;col++){
    const x=col*stepX,z=row*stepZ;
    if(((Math.abs(x)+stepX*.48)/.65)**2+((Math.abs(z)+stepZ*.48)/.69)**2<1)positions.push([x,z]);
  }
  const cells=new T.InstancedMesh(new T.BoxGeometry(stepX*.92,.034,stepZ*.93),gel,positions.length*2);
  cells.name='silica-cells';grid.add(cells);
  const transform=new T.Matrix4(),tint=new T.Color();
  for(let i=0;i<positions.length;i++){
    const [x,z]=positions[i];
    for(let side=0;side<2;side++){
      const index=i+side*positions.length;
      cells.setMatrixAt(index,transform.makeTranslation(x,side?.062:-.022,z+.62));
      cells.setColorAt(index,tint.setHSL(.515+(i%3)*.007,.22,.63+(i%5)*.025));
    }
  }
  seal(grid,.66,.035,.62,aluminium,.017).scale.y=.70/.66;
  const anchor=new T.Vector3(0,.065,.62);
  return {group,update(stage,progress){
    const pose=collectorPose(stage,progress);
    lidHinge.rotation.x=-pose.lid*1.96;arm.rotation.x=pose.shoulder*1.55;grid.rotation.x=-pose.wrist*Math.PI;
    group.updateMatrixWorld(true);
    return [{text:pose.shoulder>.02?'Aerogel collector':'Sample vault',point:grid.localToWorld(anchor.clone())},
      {text:pose.lid>.01?'Capsule cover':'Sealed capsule',point:lid.localToWorld(new T.Vector3(.58,.18,0))}];
  }};
}
// A cut through one tile, viewed from the side. Its time is driven entirely
// by the chapter scrubber, including keyboard input and reverse scrubbing.
export function drawCaptureSection(figure,p){
  if(!figure.firstElementChild){
    figure.innerHTML='<svg viewBox="0 0 400 75" role="img" aria-label="A comet grain enters silica aerogel and leaves a tapering track">'+
      '<g fill="currentColor"><path opacity=".10" d="M82 18 101 8h282l-18 10z"/><path opacity=".16" d="M365 18 383 8v44l-18 12z"/><path opacity=".12" d="M82 18h283v46H82z"/></g>'+
      '<path d="M82 18h283M82 18v46h283" fill="none" stroke="currentColor" opacity=".6"/>'+
      '<path data-track fill="currentColor" opacity=".65"/><path data-grain d="m-4 0 3-3 4 1 1 3-4 2z" fill="currentColor"/></svg>'+
      '<figcaption><strong data-capture-phase></strong> · Silica aerogel, magnified section. One illustrative grain shares the flyby slider. Its stopping time is expanded for viewing.</figcaption>';
  }
  const {depth,approach,phase}=captureSection(p),entry=82,end=entry+227*depth;
  const grain=figure.querySelector('[data-grain]');
  const x=depth===0?13+(entry-13)*approach:end;
  const y=40+depth*6;
  grain.setAttribute('transform','translate('+x+' '+y+')');
  figure.querySelector('[data-track]').setAttribute('d',depth===0?'':'M82 40 Q'+(entry+24*depth)+' '+(40-14*depth)+' '+end+' '+y+' Q'+(entry+22*depth)+' '+(40+13*depth)+' 82 40Z');
  const caption=figure.querySelector('[data-capture-phase]');
  if(caption.textContent!==phase)caption.textContent=phase;
}

