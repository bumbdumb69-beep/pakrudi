// Pak Rudi Mancing: a village pond at golden hour. Dock at ground level (y = 0) so the FLOOR gate holds; water sits below.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import {drawWood} from '../../engine/look/draw';
import {T, cl, ease, shotAt, type V3} from '../../engine/core/clock';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: '02_pak_rudi/voice.wav', bed: '02_pak_rudi/bed.wav'};

// ---- story props the camera frames (see takes.ts PROPS) and shared positions ----
export const RUDI: V3 = [0, 0, -3.0];
export const ROD_HAND: V3 = [0.2, 0.62, -2.82];
export const ROD_TIP: V3 = [1.35, 1.95, -4.7];
export const HOOK_WATER: V3 = [1.55, -0.28, -6.1];
export const BALAI: V3 = [11, 0, -3.1];
export const DOOR_HINGE: V3 = [10.4, 0, -1.07];

export const useSetData = () => useMemo(() => {
  const wood = (c: string, seed: number, rx = 1, ry = 1) => { const t = drawWood(c, {planks: 6, seed}); t.repeat.set(rx, ry); return lookToon({map: t}); };
  const sky = (() => {
    const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d')!;
    const gr = g.createLinearGradient(0, 0, 0, 256);
    [[0, '#5f78c4'], [0.35, '#9b8fc4'], [0.62, '#e8a4a0'], [0.8, '#ffc98a'], [1, '#ffe2b0']].forEach(([s, col]) => gr.addColorStop(s as number, col as string));
    g.fillStyle = gr; g.fillRect(0, 0, 8, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const label = (txt: string, w: number, h: number, bg: string, fg: string, border: string, px: number) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!;
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = border; g.lineWidth = h * 0.09; g.strokeRect(h * 0.07, h * 0.07, w - h * 0.14, h - h * 0.14);
    g.fillStyle = fg; g.font = `bold ${px}px "Archivo Black", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + h * 0.03);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  return {
    grass: lookToon({color: '#7fa24f'}), grassD: lookToon({color: '#5f8a45'}), sand: lookToon({color: '#e0c48a'}),
    water: lookToon({color: '#3a9496', emissive: '#14474c'}), dock: wood('#a87a48', 3, 1, 4), post: wood('#6e3b22', 4),
    trunk: lookToon({color: '#6e4a2e'}), leaf: lookToon({color: '#4f8a3c'}), leaf2: lookToon({color: '#6aa044'}), reed: lookToon({color: '#8aa84a'}),
    wall: lookToon({color: '#f1dcb0'}), roof: lookToon({color: '#b2452a'}), door: wood('#7a4a2a', 9), dark: new THREE.MeshBasicMaterial({color: '#2a1c14'}),
    glow: new THREE.MeshBasicMaterial({color: new THREE.Color(2.0, 1.4, 0.7), transparent: true, opacity: 0.9, depthWrite: false}),
    rod: lookToon({color: '#4a3020'}), line: new THREE.MeshBasicMaterial({color: '#f6efe0'}), magnet: lookToon({color: '#c8432a'}), steel: new THREE.MeshBasicMaterial({color: '#cfd6dc'}),
    crate: wood('#c79a5c', 14), cloth: lookToon({color: '#e8483a'}), hill: lookToon({color: '#86a066'}),
    sign: new THREE.MeshBasicMaterial({map: label('BALAI DESA', 512, 128, '#2f6f4a', '#f6e7b4', '#e9b64a', 64)}),
    notice: new THREE.MeshBasicMaterial({map: label('PENGUMUMAN', 256, 160, '#f4ecd2', '#3a2a22', '#7a3b22', 30)}),
    glass: new THREE.MeshBasicMaterial({color: '#a9d6e8'}), stone: lookToon({color: '#cfc2a6'}), flagR: new THREE.MeshBasicMaterial({color: '#d8352a', side: THREE.DoubleSide}), flagW: new THREE.MeshBasicMaterial({color: '#f6f2ea', side: THREE.DoubleSide}),
    pad: lookToon({color: '#4f9a4a'}), lotus: lookToon({color: '#f2a0b8'}), ripple: new THREE.MeshBasicMaterial({color: '#e8fbff', transparent: true, opacity: 0.55, depthWrite: false}),
    sky: new THREE.MeshBasicMaterial({map: sky, side: THREE.BackSide, fog: false, depthWrite: false}),
  };
}, []);
type D = ReturnType<typeof useSetData>;
type P = {d: D; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

const box = new THREE.BoxGeometry(1, 1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 10), ico = new THREE.IcosahedronGeometry(1, 1), cone4 = new THREE.ConeGeometry(1, 1, 4), plane = new THREE.PlaneGeometry(1, 1), sph = new THREE.SphereGeometry(1, 14, 10);
const Tube: React.FC<{a: V3; b: V3; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh geometry={cyl} material={m} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[r, len, r]} castShadow />;
};
const groundGeo = (() => {
  const s = new THREE.Shape(); s.moveTo(-120, -40); s.lineTo(120, -40); s.lineTo(120, 130); s.lineTo(-120, 130); s.closePath();
  const h = new THREE.Path(); h.absellipse(0, 8, 10, 7.4, 0, Math.PI * 2, true, 0); s.holes.push(h);   // shape y -> world -z: pond centre z = -8
  const g = new THREE.ShapeGeometry(s, 48); g.rotateX(-Math.PI / 2); return g;
})();
const Tree: React.FC<{p: V3; s?: number; d: D}> = ({p, s = 1, d}) => (<group position={p} scale={s}>
  <mesh geometry={cyl} material={d.trunk} position={[0, 1.5, 0]} scale={[0.22, 3, 0.22]} castShadow />
  <mesh geometry={ico} material={d.leaf} position={[0, 3.6, 0]} scale={[1.5, 1.3, 1.5]} castShadow />
  <mesh geometry={ico} material={d.leaf2} position={[0.7, 4.3, 0.2]} scale={[1.1, 1.0, 1.1]} castShadow />
</group>);

export const SetBefore: React.FC<P> = ({d, f}) => {
  const sh = shotAt(f);
  const lift = sh.name === 'hasil' ? ease(cl((f - T('hasil', 'terangkat') * 30) / 26)) : sh.name === 'tutup' ? 1 : 0;
  const open = sh.name === 'hasil' ? ease(cl((f - T('hasil', 'terbuka') * 30) / 22)) : sh.name === 'tutup' ? 1 : 0;
  const hook: V3 = [HOOK_WATER[0] + (1.2 - HOOK_WATER[0]) * lift, HOOK_WATER[1] + (1.5 - HOOK_WATER[1]) * lift, HOOK_WATER[2] + (-4.3 - HOOK_WATER[2]) * lift];
  const tip: V3 = [ROD_TIP[0], ROD_TIP[1] + 0.35 * lift, ROD_TIP[2] + 0.5 * lift];
  const sway = Math.sin(f / 22) * 0.04 * (1 - lift);
  return (<>
    <mesh geometry={sph} material={d.sky} scale={[380, 380, 380]} renderOrder={-10} />
    <mesh geometry={groundGeo} material={d.grass} receiveShadow />
    <mesh geometry={plane} material={d.water} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, -8]} scale={[22, 17, 1]} receiveShadow />
    <mesh geometry={plane} material={d.sand} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 2.6]} scale={[70, 3.2, 1]} receiveShadow />
    {/* dock: flat planks at y = 0, posts */}
    <mesh geometry={box} material={d.dock} position={[0, -0.06, -1.8]} scale={[1.6, 0.12, 5.0]} castShadow receiveShadow />
    {[[-0.75, -4.1], [0.75, -4.1], [-0.75, -0.6], [0.75, -0.6]].map(([x, z], i) => <mesh key={i} geometry={cyl} material={d.post} position={[x, 0.18, z]} scale={[0.07, 0.5, 0.07]} castShadow />)}
    {/* balai desa */}
    <mesh geometry={box} material={d.wall} position={[BALAI[0], 1.5, BALAI[2]]} scale={[6.2, 3.0, 4.0]} castShadow receiveShadow />
    <mesh geometry={cone4} material={d.roof} position={[BALAI[0], 3.75, BALAI[2]]} rotation={[0, Math.PI / 4, 0]} scale={[4.9, 1.5, 3.2]} castShadow />
    <mesh geometry={box} material={d.dark} position={[11, 1.05, -1.08]} scale={[1.2, 2.1, 0.04]} />
    <mesh geometry={plane} material={d.glow} position={[11, 1.05, -1.1]} scale={[1.15, 2.05, 1]} visible={open > 0.05} />
    <group position={DOOR_HINGE} rotation={[0, -open * 1.7, 0]}><mesh geometry={box} material={d.door} position={[0.6, 1.05, 0]} scale={[1.2, 2.1, 0.07]} castShadow /></group>
    {[[9.0, -0.35], [9.7, -0.5], [12.8, -0.4]].map(([x, z], i) => <mesh key={'cr' + i} geometry={box} material={d.crate} position={[x, 0.25, z]} scale={[0.6, 0.5, 0.5]} castShadow />)}

    {/* balai details: sign, windows, steps, porch posts + beam, flag, notice board */}
    <mesh geometry={plane} material={d.sign} position={[11, 2.74, -1.06]} scale={[2.8, 0.62, 1]} />
    {[8.95, 13.05].map((x, i) => <group key={'wn' + i}><mesh geometry={box} material={d.post} position={[x, 1.65, -1.07]} scale={[1.0, 1.0, 0.05]} /><mesh geometry={plane} material={d.glass} position={[x, 1.65, -1.045]} scale={[0.82, 0.82, 1]} /><mesh geometry={box} material={d.post} position={[x, 1.65, -1.03]} scale={[0.06, 0.82, 0.03]} /><mesh geometry={box} material={d.post} position={[x, 1.65, -1.03]} scale={[0.82, 0.06, 0.03]} /></group>)}
    <mesh geometry={box} material={d.stone} position={[11, 0.07, -0.8]} scale={[2.2, 0.14, 0.55]} castShadow receiveShadow /><mesh geometry={box} material={d.stone} position={[11, 0.17, -0.98]} scale={[1.9, 0.06, 0.2]} />
    {[9.75, 12.25].map((x, i) => <mesh key={'pp' + i} geometry={cyl} material={d.post} position={[x, 1.17, -0.72]} scale={[0.09, 2.34, 0.09]} castShadow />)}
    <mesh geometry={box} material={d.post} position={[11, 2.28, -0.72]} scale={[2.9, 0.12, 0.2]} castShadow />
    <mesh geometry={plane} material={d.notice} position={[12.95, 1.1, -1.05]} scale={[0.5, 0.32, 1]} />
    <mesh geometry={cyl} material={d.post} position={[11, 5.1, -3.1]} scale={[0.03, 1.8, 0.03]} />
    <mesh geometry={plane} material={d.flagR} position={[11.38, 5.78, -3.1]} scale={[0.72, 0.22, 1]} /><mesh geometry={plane} material={d.flagW} position={[11.38, 5.56, -3.1]} scale={[0.72, 0.22, 1]} />
    {/* pond life: lily pads, lotus, ripple where the line enters the water */}
    {[[-5.5, -6.0], [-4.2, -9.2], [3.8, -9.5], [5.6, -6.6], [-2.2, -12.2], [6.4, -10.8], [-7.2, -8.2], [2.2, -13.0]].map(([x, z], i) => <group key={'lp' + i}><mesh geometry={cyl} material={d.pad} position={[x, -0.27, z]} scale={[0.42 + (i % 3) * 0.08, 0.02, 0.42 + (i % 3) * 0.08]} />{i % 3 === 0 && <mesh geometry={sph} material={d.lotus} position={[x + 0.1, -0.2, z]} scale={[0.09, 0.07, 0.09]} />}</group>)}
    <mesh geometry={cyl} material={d.ripple} position={[hook[0], -0.28, hook[2]]} scale={[0.25 + 0.12 * ((f % 54) / 54), 0.004, 0.25 + 0.12 * ((f % 54) / 54)]} visible={lift < 0.5} />
    {/* trees, reeds, hills */}
    <Tree p={[-9.2, 0, -1.3]} d={d} /><Tree p={[-6.6, 0, -2.6]} s={0.9} d={d} /><Tree p={[15.5, 0, -1.0]} s={1.1} d={d} /><Tree p={[-14, 0, -6]} s={1.2} d={d} /><Tree p={[-4, 0, -22]} s={1.6} d={d} /><Tree p={[9, 0, -20]} s={1.5} d={d} />
    {Array.from({length: 14}, (_, i) => { const a = (i / 14) * Math.PI * 1.1 + 0.15, x = Math.cos(a) * 10.1 * (i % 2 ? 1 : -1), z = -8 + 7.5 * Math.sin(a) * -1 + 0.2; return <mesh key={'rd' + i} geometry={cone4} material={d.reed} position={[x, 0.45, z]} scale={[0.07, 0.9, 0.07]} />; })}
    <mesh geometry={sph} material={d.hill} position={[-70, -6, -110]} scale={[70, 22, 25]} /><mesh geometry={sph} material={d.hill} position={[60, -6, -120]} scale={[80, 26, 25]} />
    {/* fishing rod, line, magnet, key */}
    <Tube a={ROD_HAND} b={[tip[0] + sway, tip[1], tip[2]]} r={0.018} m={d.rod} />
    <Tube a={[tip[0] + sway, tip[1], tip[2]]} b={hook} r={0.006} m={d.line} />
    <mesh geometry={box} material={d.magnet} position={[hook[0], hook[1] + 0.02, hook[2]]} scale={[0.1, 0.07, 0.07]} />
    {lift > 0.02 && <group position={[hook[0], hook[1] - 0.2, hook[2]]}><mesh geometry={cyl} material={d.steel} position={[0, 0.0, 0]} scale={[0.012, 0.22, 0.012]} /><mesh geometry={box} material={d.steel} position={[0.025, -0.08, 0]} scale={[0.05, 0.018, 0.012]} /><mesh geometry={sph} material={d.steel} position={[0, 0.12, 0]} scale={[0.05, 0.05, 0.012]} /></group>}
    {open > 0.05 && <pointLight position={[11, 1.2, -1.8]} intensity={10 * open} distance={7} color={'#ffd29a'} />}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
