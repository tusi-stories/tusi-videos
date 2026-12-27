// School hallway set for the weights story: lockers along the back wall,
// tiled floor, clock, posters, pendant lights. The floor crack is a handle:
// s.crack(1) shows it, s.crack(0) hides it (set it in every shot that needs it).
import * as THREE from 'three'; import * as P from './props.js'; import * as T from './textures.js'; import * as I from './interior.js';
const {at, TM, M, mesh, box, rbox} = P;

function lockerBank(g, x0, x1, z) {
  const cols = ['#2f8f8a', '#2f6fb0', '#d8402f', '#4f9a5a', '#e9a83f', '#7a5aa8'];
  const n = Math.floor((x1 - x0) / 0.48);
  for (let i = 0; i < n; i++) {
    const x = x0 + 0.24 + i * 0.48, col = cols[i % cols.length];
    g.add(rbox(0.44, 2.0, 0.36, 0.02, M(col, {roughness: .55}), x, 1.0, z));
    for (let v = 0; v < 3; v++) g.add(box(0.3, 0.03, 0.02, M('#20262c', {roughness: .6}), x, 1.72 - v * 0.07, z + 0.19));
    g.add(box(0.05, 0.12, 0.03, M('#d8d2c2', {metalness: .4, roughness: .4}), x + 0.12, 1.05, z + 0.19));
  }
}

function wallClock(x, y, z) {
  const g = P.group(
    mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 32).rotateX(Math.PI / 2), M('#2c2c34'), 0, 0, 0),
    mesh(new THREE.CircleGeometry(0.27, 32), M('#fffaf0'), 0, 0, 0.025)
  );
  const hourGeo = new THREE.BoxGeometry(0.035, 0.15, 0.012); hourGeo.translate(0, 0.075, 0);
  const hour = mesh(hourGeo, M('#1a1a1a'), 0, 0, 0.03); hour.rotation.z = -((8 + 5 / 60) * Math.PI / 6);
  const minGeo = new THREE.BoxGeometry(0.025, 0.22, 0.012); minGeo.translate(0, 0.11, 0);
  const min = mesh(minGeo, M('#1a1a1a'), 0, 0, 0.03); min.rotation.z = -(5 * Math.PI / 30);
  g.add(hour, min, mesh(new THREE.SphereGeometry(0.02, 10, 8), M('#1a1a1a'), 0, 0, 0.035));
  g.position.set(x, y, z);
  return g;
}

function floorCrack(x, z) {
  const g = P.group();
  const mat = M('#141416', {roughness: 1});
  const R = T.rng(11);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + R() * 0.4;
    const len = 0.45 + R() * 0.8;
    const shard = box(0.05 + R() * 0.05, 0.012, len, mat, Math.cos(a) * len * 0.5, 0, Math.sin(a) * len * 0.5);
    shard.rotation.y = Math.PI / 2 - a;
    g.add(shard);
  }
  g.add(mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.014, 12), mat, 0, 0, 0));
  for (let i = 0; i < 4; i++) {
    const a = R() * Math.PI * 2, d = 0.3 + R() * 0.5;
    const chip = box(0.16, 0.02, 0.12, M('#c9bda6', {roughness: .8}), Math.cos(a) * d, 0.012, Math.sin(a) * d);
    chip.rotation.y = R() * 3; chip.rotation.z = (R() - .5) * .3;
    g.add(chip);
  }
  g.position.set(x, 0.018, z);
  g.visible = false;
  return g;
}

export function hallway() {
  const g = new THREE.Group();
  const {g: room} = I.room2({w: 14, d: 5, h: 3.2,
    wall: TM(I.paper('#dfe9ee', '#8fb0c0', 'stripe'), 8, 1.6),
    low: M('#3f6f8f', {roughness: .6}), lowH: 1.0,
    floor: TM(I.tiles('#e9e4d6', '#d9d3c3', 4), 4, 4), floorT: 2,
    trim: '#fffaf0', ceil: '#f7f2e8'});
  g.add(room);
  lockerBank(g, -6.5, 6.5, -2.3);
  g.add(box(13.2, 0.22, 0.42, M('#e8e0cc'), 0, 2.16, -2.3));
  g.add(wallClock(0, 2.62, -2.42));
  g.add(at(P.frame(0.8, 0.6, '#ffe3b0', '#d8602c', '#d8352a'), -6.93, 1.9, 1.5, Math.PI / 2));
  g.add(at(P.frame(0.8, 0.6, '#bfe3ef', '#3f8f6a', '#ffd045'), 6.93, 1.9, 0.5, -Math.PI / 2));
  for (const x of [-4, 0, 4]) g.add(at(I.pendant('#f3c66a', 0.7, true), x, 3.15, 1));
  const crack = floorCrack(0.3, -1.6);
  g.add(crack);
  return {group: g, crack: v => { crack.visible = v > 0; }, interior: true,
    sky: ['#f7f2e8', '#f7f2e8', '#f7f2e8'],
    sun: {dir: [2, 6, 5], color: '#fff2d8', i: 2.0},
    hemi: ['#fff6e6', '#d8c8a8', 2.6]};
}
