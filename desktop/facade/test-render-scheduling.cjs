const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.resolve(__dirname,
  '../../src/themes/alfa-glass-home-2026/agm-aluminium-configurator/app.js'), 'utf8');
const app = require('./mirror-build.cjs').extend(source);
assert.ok(!app.includes('renderer.setAnimationLoop('));
const start = app.indexOf('let pendingFrame=');
const end = app.indexOf("orbit.addEventListener('change',invalidate)", start);
assert.ok(start >= 0 && end > start);
for (const framedMirror of [false, true]) {
  const queue = [];
  let builds = 0, frames = 0;
  const context = {
    framedMirror, scene: {}, s: {view:'3d', w:350, h:800},
    orbit: {update() {}}, model: {getObjectByName() {}},
    camera: {near:5, far:50000},
    document: {hidden:false}, productDrag:null,
    light: {shadow:{mapSize:{x:2048,setScalar(size){this.x=size}},radius:1}},
    renderer: {shadowMap:{},render() { frames++; }},
    build() { builds++; },
    requestAnimationFrame: callback => queue.push(callback)
  };
  vm.runInNewContext(app.slice(start, end), context);
  for (let i=0; i<5; i++) context.requestBuild();
  assert.equal(queue.length, 1);
  queue.shift()();
  if (framedMirror) {
    assert.equal(builds, 0);
    context.scene.environment = {};
    context.invalidate();
    queue.shift()();
  }
  assert.deepEqual([builds, frames, queue.length], [1, 1, 0]);
  context.invalidate();
  queue.shift()();
  assert.deepEqual([builds, frames], [1, 2]);
  context.s.view = 'drawing';
  context.requestBuild();
  queue.shift()();
  assert.deepEqual([builds, frames], [1, 2]);
  context.s.view = '3d';
  context.invalidate();
  queue.shift()();
  assert.deepEqual([builds, frames, queue.length], [2, 3, 0]);
  context.productDrag = {};
  context.invalidateShadows();
  queue.shift()();
  assert.equal(context.light.shadow.mapSize.x,1024);
  context.productDrag = null;
  context.invalidateShadows();
  queue.shift()();
  assert.equal(context.light.shadow.mapSize.x,2048);
}
console.log('PASS desktop frame scheduling');
