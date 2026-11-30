import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createFlightLighting} from './atmosphere.js';

function setup(){
  const scene=new T.Scene(),key=new T.DirectionalLight(),rim=new T.DirectionalLight();
  scene.background=new T.Color();
  return {scene,key,rim,set:createFlightLighting(scene,key,rim)};
}

for(const mission of ['hayabusa2','osiris-rex','stardust'])for(const kind of ['launch','landing']){
  test(`${mission} ${kind}: sky and haze vary continuously through 30 km`,()=>{
    const {scene,set}=setup();
    const sample=alt=>{
      set(mission,kind,alt);
      if(scene.fog)assert(scene.fog.color.equals(scene.background),'distant haze matches the sky');
      return {sky:scene.background.clone().convertLinearToSRGB().toArray(),fog:scene.fog?.density||0};
    };
    const lower=sample(29.5),upper=sample(30.1);
    for(let ch=0;ch<3;ch++)assert(Math.abs(lower.sky[ch]-upper.sky[ch])<3/255,'no visible single-frame sky switch');
    assert(lower.fog>upper.fog&&upper.fog>0,'haze thins through the former switch');
    const ground=sample(0),middle=sample(20),space=sample(120);
    assert(ground.fog>middle.fog&&middle.fog>upper.fog&&space.fog===0);
    assert.notDeepEqual(middle.sky,ground.sky);assert.notDeepEqual(middle.sky,space.sky);
    assert.deepEqual(sample(29.5),lower,'scrubbing both ways produces the same sky');
  });
}

test('predawn landings retain inspection light and daylight launches and Utah arrival restore the normal light',()=>{
  const {scene,set,key,rim}=setup();
  for(const mission of ['hayabusa2','stardust']){
    set(mission,'landing',0);
    assert(scene.background.clone().convertLinearToSRGB().g<.17);
    assert(key.intensity>.1&&key.intensity<.6&&rim.intensity>.1&&scene.environmentIntensity>.05);
    set(mission,'launch',0);
    assert(scene.background.clone().convertLinearToSRGB().g>.5&&key.intensity>1.5);
  }
  set('osiris-rex','landing',0);
  assert(scene.background.clone().convertLinearToSRGB().g>.5&&key.intensity>1.5);
  set(); // Earth overview and non-atmospheric chapters
  assert.equal(scene.background.getHex(),0x050d15);assert.equal(scene.fog,null);
  assert.equal(key.intensity,2.1);assert.equal(rim.intensity,.85);assert.equal(scene.environmentIntensity,.28);
});
