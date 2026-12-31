import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('the bundled drone has a complete glTF 2 container and scene', async () => {
  const data = await readFile(new URL('../public/models/aerovex-drone.glb', import.meta.url));
  assert.equal(data.toString('ascii', 0, 4), 'glTF', 'Expected a binary model, not a pointer or HTML');
  assert.equal(data.readUInt32LE(4), 2);
  assert.equal(data.readUInt32LE(8), data.length, 'Truncated GLB');
  assert.equal(data.toString('ascii', 16, 20), 'JSON');
  const end = 20 + data.readUInt32LE(12);
  const model = JSON.parse(data.toString('utf8', 20, end));
  const scene = model.scenes[model.scene ?? 0];
  assert.ok(scene.nodes.length > 0);
  for (const index of scene.nodes) assert.ok(model.nodes[index]);
  assert.ok(model.meshes.some(mesh => mesh.primitives.length > 0));
  if (!model.buffers[0].uri) {
    assert.equal(data.readUInt32LE(end + 4), 0x004e4942, 'Expected BIN chunk');
    const length = data.readUInt32LE(end);
    assert.ok(end + 8 + length <= data.length);
    assert.ok(model.buffers[0].byteLength <= length);
  }
  for (const [index, view] of model.bufferViews.entries()) {
    const limit = model.buffers[view.buffer].byteLength;
    assert.ok((view.byteOffset ?? 0) + view.byteLength <= limit, 'Invalid buffer view ' + index);
  }
});
