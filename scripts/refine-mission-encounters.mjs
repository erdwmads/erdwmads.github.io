import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { sampleTrack } from '../src/scripts/sample-missions/proximity.js';
import { packEphemeris, packJourney } from './mission-data-pack.mjs';

// Final generation step after fetch-mission-ephemeris and fetch-mission-journey.
// Limit published rows to the knots needed to follow these two Horizons solutions.
const dir = new URL('../public/assets/data/missions/', import.meta.url);
const cache = process.env.MISSION_REFINEMENT_CACHE || join(tmpdir(), 'mission-encounter-refinements');
await mkdir(cache, {recursive:true});
const ephemeris = JSON.parse(await readFile(new URL('ephemeris.json', dir), 'utf8'));
const journey = JSON.parse(await readFile(new URL('journey.json', dir), 'utf8'));
const distance = (a,b) => Math.hypot(...a.map((x,i) => x-b[i]));
const utc = ms => new Date(ms).toISOString().replace('.000Z','Z');
const windows = [
 {id:'hayabusa2', phase:'earthFlyby', craft:'-37', center:'@399', start:'2015-12-03 09:53', stop:'2015-12-03 10:23'},
 {id:'osiris-rex', phase:'depart', craft:'-64', center:'@2101955', start:'2021-05-10 19:50', stop:'2021-05-10 20:20'}
];

async function grid(command, center, window) {
 const {start,stop} = window;
 const first = Date.parse(start.replace(' ','T')+':00Z'), last = Date.parse(stop.replace(' ','T')+':00Z');
 // A unitless Horizons step is the number of equal subdivisions, including sub-minute intervals.
 const settings = {COMMAND:command,CENTER:center,MAKE_EPHEM:'YES',OBJ_DATA:'YES',EPHEM_TYPE:'VECTORS',START_TIME:start,
  STOP_TIME:stop,STEP_SIZE:(last-first)/1000,REF_PLANE:'FRAME',REF_SYSTEM:'ICRF',OUT_UNITS:'KM-S',VEC_TABLE:'2',
  VEC_CORR:'NONE',TIME_TYPE:'UT',TIME_DIGITS:'FRACSEC',CSV_FORMAT:'YES'};
 const params = new URLSearchParams({format:'text'});
 for (const [k,v] of Object.entries(settings)) params.set(k,`'${v}'`);
 const source = 'https://ssd.jpl.nasa.gov/api/horizons.api?' + params;
 const path = join(cache, createHash('sha256').update(source).digest('hex') + '.txt');
 let text;
 try { text = await readFile(path, 'utf8'); } catch (error) {
  if (error.code !== 'ENOENT') throw error;
  const response = await fetch(source);
  if (!response.ok) throw Error('Horizons HTTP ' + response.status);
  text = await response.text();
  if (text.includes('$$EOE')) await writeFile(path, text);
 }
 for (const label of ['Reference frame : ICRF','Calendar Date (UT','GEOMETRIC cartesian states','Output units    : KM-S','$$SOE','$$EOE'])
  if (!text.includes(label)) throw Error('Missing Horizons metadata ' + label + ' for ' + source);
 const rows = text.split('$$SOE')[1].split('$$EOE')[0].trim().split('\n');
 if (rows.length !== settings.STEP_SIZE + 1) throw Error('Incomplete Horizons response for ' + source);
 const samples = rows.map((line,i) => {
  const fields = line.split(','), ms = first + 1000*i, state = fields.slice(2,8).map(Number);
  const jdMs = (Number(fields[0])-2440587.5)*86400000;
  if (!Number.isFinite(jdMs) || Math.abs(jdMs-ms)>1 || state.length!==6 || !state.every(Number.isFinite)) throw Error('Invalid Horizons row: '+line);
  return {time:utc(ms),position:state.slice(0,3),velocity:state.slice(3)};
 });
 return {samples,source};
}

function selectKnots(samples) {
 const indices = [0];
 let maxPositionKm = 0, maxVelocityKmS = 0;
 function split(a,b) {
  const segment = {samples:[samples[a], samples[b]]};
  let positionError = 0, velocityError = 0;
  for (let i=a+1; i<b; i++) {
   const estimated = sampleTrack(segment, (i-a)/(b-a));
   positionError = Math.max(positionError, distance(estimated.position,samples[i].position));
   velocityError = Math.max(velocityError, distance(estimated.velocity,samples[i].velocity));
  }
  if (positionError>.0005 || velocityError>.00005) {
   const middle = Math.floor((a+b)/2);
   split(a,middle);
   split(middle,b);
  } else {
   maxPositionKm = Math.max(maxPositionKm,positionError);
   maxVelocityKmS = Math.max(maxVelocityKmS,velocityError);
   indices.push(b);
  }
 }
 for (let i=0; i<samples.length-1; i+=300) split(i,i+300);
 return {indices,maxPositionKm,maxVelocityKmS};
}

for (const window of windows) {
 const {id,phase,craft,center} = window, track = ephemeris[id][phase];
 const {samples,source} = await grid(craft,center,window);
 const {indices,maxPositionKm,maxVelocityKmS} = selectKnots(samples);
 const start = samples[0].time, end = samples.at(-1).time;
 const anchors = new Map(track.samples.map(row => [row.time,row]));
 for (let i=0; i<samples.length; i+=300) {
  const original = anchors.get(samples[i].time);
  if (!original || distance(original.position,samples[i].position)>.000001 || distance(original.velocity,samples[i].velocity)>1e-9)
   throw Error('Horizons solution differs from the archived track at '+samples[i].time);
 }
 track.samples = [...track.samples.filter(s=>s.time<start), ...indices.map(i=>samples[i]), ...track.samples.filter(s=>s.time>end)];
 delete track.stepSeconds;
 track.baseStepSeconds = 300;
 track.refinement = {start,end,referenceStepSeconds:1,source,maxPositionKm,maxVelocityKmS};
 console.log(id, indices.length, 'knots;', maxPositionKm*1000, 'm;', maxVelocityKmS*1000, 'm/s');

 if (phase === 'earthFlyby') {
  const m = journey.missions[id], refined = new Map();
  const earth = await grid('399','@10',window), target = await grid('162173;','@10',window), direct = await grid(craft,'@10',window);
  let maxDirect = m.flybyTranslation.maximumDifferenceFromDirectHorizonsKm;
  for (const i of indices.filter(i => i%300 !== 0)) {
   const relative = [...samples[i].position,...samples[i].velocity];
   const earthRow = [...earth.samples[i].position,...earth.samples[i].velocity];
   const craftRow = relative.map((x,j)=>x+earthRow[j]);
   maxDirect = Math.max(maxDirect,distance(craftRow.slice(0,3),direct.samples[i].position));
   refined.set(Date.parse(samples[i].time),{earth:earthRow,craft:craftRow,target:[...target.samples[i].position,...target.samples[i].velocity]});
  }
  const original = new Map(m.times.map((t,i)=>[t,i]));
  const first = Date.parse(start), last = Date.parse(end);
  const baseTimes = m.times.filter(t => t<first || t>last || (t-first)%300000===0);
  const times = [...baseTimes,...refined.keys()].sort((a,b)=>a-b);
  for (const body of ['earth','craft','target']) m[body] = times.map(t => refined.get(t)?.[body] ?? m[body][original.get(t)]);
  m.times = times;
  m.flybyTranslation.maximumDifferenceFromDirectHorizonsKm = maxDirect;
  m.flybyTranslation.refinementSources = {earth:earth.source,target:target.source,directCraft:direct.source};
 }
}
journey.sampling = 'Daily cruise; hourly near departure, flyby and arrival; all Earth-flyby source epochs included.';
const outputs = [['ephemeris.json',JSON.stringify(ephemeris)+'\n'],['journey.json',JSON.stringify(journey)+'\n'],
 ['ephemeris.packed.json',packEphemeris(ephemeris)],['journey.packed.json',packJourney(journey,ephemeris)]];
for (const [name,text] of outputs) await writeFile(new URL(name,dir), text);

