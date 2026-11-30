import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3,PerspectiveCamera,Vector3} from 'three';
import {missions} from './data.js';
import {missionStory} from './story.js';
import {viewURL,parseViewHash} from './view-state.js';
import {collectorPose,captureSection,createCollector} from './stardust-collector.js';
import {missionShot} from './camera.js';

test('deployment and stow clear the open cover before the collector moves',()=>{
  const opened=collectorPose('collector-open',1),closed=collectorPose('collector-seal',1);
  assert.deepEqual(opened,{lid:1,shoulder:1,wrist:1});assert.deepEqual(closed,{lid:0,shoulder:0,wrist:0});
  for(let i=0;i<=100;i++){
    const a=collectorPose('collector-open',i/100),b=collectorPose('collector-seal',1-i/100);
    assert(Math.abs(a.shoulder-b.shoulder)<1e-8 && Math.abs(a.wrist-b.wrist)<1e-8 && Math.abs(a.lid-b.lid)<1e-8);
    if(a.shoulder>0)assert.equal(a.lid,1);
    if(a.wrist>0)assert.equal(a.shoulder,1);
  }
  const rig=createCollector();rig.update('collector-open',1);
  assert(rig.group.getObjectByName('silica-cells').isInstancedMesh);
  assert(missionShot('collector',.5,'stardust').position.every(Number.isFinite));
});

test('the full collector remains in frame throughout deployment on wide and narrow screens',()=>{
  const rig=createCollector();
  for(const aspect of [.78,1.48,2.1]){
    const shot=missionShot('collector',0,'stardust',aspect);
    const camera=new PerspectiveCamera(shot.fov,aspect,.05,150);
    camera.position.fromArray(shot.position);camera.lookAt(...shot.target);camera.updateMatrixWorld();
    for(const p of [0,.35,.6,.85,1]){
      rig.update('collector-open',p);
      rig.group.traverse(part=>{
        if(!part.isMesh)return;
        const bounds=new Box3().setFromObject(part,true);
        for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
          const screen=new Vector3(x,y,z).project(camera);
          assert(Math.abs(screen.x)<1 && Math.abs(screen.y)<1,'deployment '+p+' at aspect '+aspect);
        }
      });
    }
  }
});

test('a rewound flyby also rewinds its illustrative aerogel track',()=>{
  const start=captureSection(0),mid=captureSection(.52),finish=captureSection(1);
  assert.equal(start.depth,0);assert(mid.depth>0 && mid.depth<1);assert.equal(finish.depth,1);
  assert.equal(finish.phase,'Grain retained');
  assert.deepEqual(captureSection(0),start);
});

test('all seven Stardust chapters have stable deep links and a chronological overview',()=>{
  const expected=['launch','earth-gravity-assist','collector-open','wild-2-flyby','collector-seal','capsule-release','recovery'];
  assert.deepEqual(missionStory(missions.stardust).flatMap(p=>p.chapters.map(c=>c.stage.id)),expected);
  for(const chapter of expected){
    const hash=new URL(viewURL('https://example.org/ryugu-bennu.html',{mission:'stardust',chapter,progress:.6})).hash;
    assert.equal(parseViewHash(hash).chapter,chapter);
  }
});
