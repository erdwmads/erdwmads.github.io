import { Box3, Group, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const base = '/assets/data/missions/stardust/';

async function readModel(file, signal) {
  const response = await fetch(base + file, { signal });
  if (!response.ok) throw new Error(`Could not load ${file} (HTTP ${response.status})`);
  return response.arrayBuffer();
}

function assembleCraft(scene) {
  const panels = scene.getObjectByName('shiny_panels');
  const panelBox = new Box3().setFromObject(panels, true);
  // NASA's six solar-panel faces span the long Z axis. The shield extends beyond them.
  const span = panelBox.max.z - panelBox.min.z;
  const center = new Box3().setFromObject(scene, true).getCenter(new Vector3());
  scene.scale.setScalar(1 / span);
  scene.position.copy(center).multiplyScalar(-1 / span);
  const craft = new Group();
  craft.name = 'Stardust';
  craft.userData.spanM = 4.8;
  craft.add(scene);
  craft.updateMatrixWorld(true);
  return craft;
}

function assembleNucleus(scene) {
  const bounds = new Box3().setFromObject(scene);
  const span = bounds.max.x - bounds.min.x;
  scene.traverse(node => {
    if (!node.isMesh) return;
    // Each of the three PDS classes has its own index list and local surface normals.
    node.geometry.computeVertexNormals();
    node.material.flatShading = false;
  });
  // Keep the PDS body-fixed origin and orientation, including +Z toward the positive pole.
  scene.scale.setScalar(1 / span);
  const nucleus = new Group();
  nucleus.name = '81P_Wild_2';
  nucleus.userData.longAxisKm = span / 1000;
  nucleus.add(scene);
  nucleus.updateMatrixWorld(true);
  return nucleus;
}

export async function loadStardustModels(signal) {
  const [craftBytes, nucleusBytes] = await Promise.all([
    readModel('stardust.glb', signal), readModel('wild2.glb', signal)
  ]);
  signal?.throwIfAborted();
  const decoder = new DRACOLoader().setDecoderPath('/assets/data/missions/draco/').setWorkerLimit(2);
  const loader = new GLTFLoader().setDRACOLoader(decoder);
  // Only hand ownership to the caller after both models finish, including pending image decodes.
  const owned = new Set();
  async function parse(bytes) {
    const { scene } = await loader.parseAsync(bytes, base);
    scene.traverse(node => {
      if (!node.isMesh) return;
      owned.add(node.geometry);
      owned.add(node.material);
      const map = node.material.map;
      if (map && !owned.has(map)) {
        owned.add(map);
        if (map.image?.close) map.addEventListener('dispose', () => map.image.close());
      }
    });
    signal?.throwIfAborted();
    return scene;
  }
  try {
    const nucleus = assembleNucleus(await parse(nucleusBytes));
    const sourceCraft = await parse(craftBytes);
    sourceCraft.traverse(node => {
      if (node.isMesh && !node.material.map) throw new Error('A Stardust spacecraft texture failed to load.');
    });
    return { craft: assembleCraft(sourceCraft), nucleus };
  } catch (error) {
    for (const resource of owned) resource.dispose();
    throw error;
  } finally {
    decoder.dispose();
  }
}
