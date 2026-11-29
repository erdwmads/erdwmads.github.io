import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { loadDracoDecoder, decodeDracoMesh } from './draco-sequential-encoder.mjs';

const directory = new URL('../public/assets/data/missions/stardust/', import.meta.url);
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
async function glb(name) {
  const bytes = await readFile(new URL(name, directory));
  assert.equal(bytes.readUInt32LE(8), bytes.length);
  const end = 20 + bytes.readUInt32LE(12);
  const doc = JSON.parse(bytes.subarray(20, end));
  const buffer = bytes.subarray(end + 8);
  return { doc, view(index) {
    const { byteOffset = 0, byteLength } = doc.bufferViews[index];
    return buffer.subarray(byteOffset, byteOffset + byteLength);
  } };
}

test('Stardust retains the 14 original NASA Draco streams and five WebP images verbatim', async () => {
  const { doc, view } = await glb('stardust.glb');
  const decoder = await loadDracoDecoder();
  const streams = [];
  let faces = 0;
  for (const mesh of doc.meshes) for (const primitive of mesh.primitives) {
    const extension = primitive.extensions.KHR_draco_mesh_compression;
    const bytes = view(extension.bufferView);
    streams.push(bytes);
    const shape = decodeDracoMesh(decoder, bytes, extension.attributes);
    assert.equal(shape.POSITION.length, shape.points * 3);
    assert.equal(shape.TEXCOORD_0.length, shape.points * 2);
    faces += shape.faces;
  }
  assert.equal(streams.length, 14);
  assert.equal(faces, 14456);
  assert.equal(digest(Buffer.concat(streams)), 'a373bac5e1ca64ef6aecdef4ccc6e91ad42a3ba73de50eb1ee4325df2fb84e2c');
  assert.equal(doc.images.length, 5);
  assert(doc.images.every(image => image.mimeType === 'image/webp'));
  const images = await Promise.all(doc.images.map(image => {
    assert.match(image.uri, /^[\w-]+\.webp$/); // Same origin under the page's connect-src policy.
    return readFile(new URL(image.uri, directory));
  }));
  assert.equal(digest(Buffer.concat(images)), '4f45de25aa9df12e6bccc48302c4e26524b1c0935eea62669fa7ecf768ff3244');
  for (const texture of doc.textures) {
    assert.equal(texture.source, undefined);
    assert(doc.images[texture.extensions.EXT_texture_webp.source]);
  }
});

test('Wild 2 keeps PDS metre coordinates, outward winding and every plate in its source class', async () => {
  const { doc, view } = await glb('wild2.glb');
  const position = doc.accessors[0];
  assert.equal(position.count, 8761);
  assert.equal(position.componentType, 5126);
  assert.equal(digest(view(position.bufferView)), '20814c0a0bf8c832ade7b5c92331f4be076bad03d95b52404932db58ec1c589b');
  const expected = [
    ['Wild2_observed', 12364, '84082f7f90586bce297bc2093c2298bf348a2402e70f65fb0e16a0580664f5df'],
    ['Wild2_ellipsoid', 4338, '4440538101863e98e1b57e670a5d125422a5d187d07dd38d59349073494b4cb2'],
    ['Wild2_join', 816, 'ddffec0cbcc001e89f402bf1d9a8c9dc944d85fd5566b143b6c1770114551116'],
  ];
  for (const [flag, [name, count, hash]] of expected.entries()) {
    const node = doc.nodes.find(node => node.name === name);
    assert.equal(node.extras.pdsPlateFlag, flag);
    const primitive = doc.meshes[node.mesh].primitives[0];
    assert.equal(primitive.attributes.POSITION, 0);
    const indices = doc.accessors[primitive.indices];
    assert.equal(indices.count, count * 3);
    assert.equal(indices.componentType, 5123);
    assert.equal(digest(view(indices.bufferView)), hash);
  }
});
