import test from 'node:test';
import assert from 'node:assert/strict';
import { UAV_SUBSYSTEMS as systems } from '../src/data/engineeringData.js';

test('the explorer can select each subsystem unambiguously', () => {
  assert.ok(systems.some(s => s.id === 'fc'), 'Reset needs a flight controller');
  for (const key of ['id', 'code']) {
    assert.equal(new Set(systems.map(s => s[key])).size, systems.length, key);
  }
});

for (const system of systems) {
  test(system.id + ' has usable details, connections and a 3D anchor', () => {
    for (const key of ['id', 'code', 'name', 'functionText', 'purpose', 'interactions']) {
      assert.ok(system[key].trim(), key);
    }
    for (const key of ['inputs', 'outputs']) {
      const list = system[key];
      assert.ok(Array.isArray(list) && list.length > 0, key);
      assert.equal(new Set(list).size, list.length, key);
      for (const label of list) assert.ok(label.trim(), key);
    }
    assert.equal(system.hotspotCoord.length, 3);
    assert.ok(system.hotspotCoord.every(Number.isFinite));
  });
}
