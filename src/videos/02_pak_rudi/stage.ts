// Pak Rudi Mancing staging: who / what is where per frame (identity warp: old frame = real frame).
import {TOTAL, shotAt, T, sm01, cl, lerp3, SHOT_REAL, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

// cast: rancher = Pak Rudi (TODO: caping hat), shopper2 = warga 1, youngman = warga 2, woman = Bu Sari, kid = anak
const RUDI: V3 = [0, 0, -3.0];
const W1: V3 = [-2.0, 0, 2.2], W2: V3 = [-0.7, 0, 1.3], BS: V3 = [1.9, 0, 2.1], KD: V3 = [2.9, 0, 2.7];
/** walk from a to b starting at local frame t0 over dur frames; returns [position, walking?] */
const go = (a: V3, b: V3, lf: number, t0: number, dur: number): [V3, boolean] => { const u = cl((lf - t0) / dur); const v = lerp3(a, b, sm01(u)); return [[v.x, v.y, v.z], u > 0 && u < 1]; };

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], K: CarP[] = [], Mt: MeterP[] = [];
  const rudi = (seqList: Parameters<typeof seq>[1]): PersonP => ({who: 'rancher', p: RUDI, ...seq(lf, seqList), gaze: 'cam'});
  switch (s.name) {
    case 'hook': P.push(rudi([[0, 'idle', 'tired']])); break;
    case 'ejek': {
      const [p1, w1] = go([-6.0, 0, 2.3], W1, lf, 0, 90), [p2, w2] = go([-6.4, 0, 1.2], W2, lf, 10, 90);
      P.push(rudi([[0, 'idle', 'tired'], [150, 'lookSide', 'worried']]));
      P.push({who: 'shopper2', p: p1, ...seq(lf, [[0, 'walk', 'neutral'], [90, 'talk', 'grin']]), gaze: [RUDI[0], 1, RUDI[2]]});
      P.push({who: 'youngman', p: p2, ...seq(lf, [[0, 'walk', 'neutral'], [100, 'bounce', 'happy']]), gaze: [RUDI[0], 1, RUDI[2]]});
      break; }
    case 'makin': {
      const [p3, w3] = go([6.0, 0, 2.2], BS, lf, 0, 80), [p4, w4] = go([7.2, 0, 3.0], KD, lf, 10, 80);
      P.push(rudi([[0, 'idle', 'tired'], [Math.round((T('makin', 'pak') - SHOT_REAL.makin) * 30), 'pull', 'neutral']]));
      P.push({who: 'shopper2', p: W1, act: 'talk', expr: 'smug', gaze: [RUDI[0], 1, RUDI[2]]});
      P.push({who: 'youngman', p: W2, act: 'bounce', expr: 'grin', gaze: [RUDI[0], 1, RUDI[2]]});
      P.push({who: 'woman', p: p3, ...seq(lf, [[0, 'walk', 'smug'], [80, 'talk', 'smug']]), gaze: [RUDI[0], 1, RUDI[2]]});
      P.push({who: 'kid', p: p4, ...seq(lf, [[0, 'walk', 'grin'], [90, 'bounce', 'grin']]), gaze: [RUDI[0], 1, RUDI[2]]});
      break; }
    case 'balik':
      P.push(rudi([[0, 'talk', 'proud']]));
      P.push({who: 'shopper2', p: W1, act: 'idle', expr: 'worried', gaze: [RUDI[0], 1, RUDI[2]]});
      P.push({who: 'youngman', p: W2, act: 'idle', expr: 'surprised', gaze: [RUDI[0], 1, RUDI[2]]});
      P.push({who: 'woman', p: BS, act: 'idle', expr: 'worried', gaze: [RUDI[0], 1, RUDI[2]]});
      P.push({who: 'kid', p: KD, act: 'idle', expr: 'surprised', gaze: [RUDI[0], 1, RUDI[2]]});
      break;
    case 'hasil': {
      const tl = Math.round((T('hasil', 'terangkat') - SHOT_REAL.hasil) * 30);
      P.push(rudi([[0, 'idle', 'proud'], [tl, 'pull', 'grin'], [tl + 40, 'cheer', 'grin']]));
      P.push({who: 'shopper2', p: W1, ...seq(lf, [[0, 'idle', 'surprised'], [tl + 30, 'cheer', 'happy']]), gaze: [RUDI[0], 1, RUDI[2]]});
      P.push({who: 'youngman', p: W2, ...seq(lf, [[0, 'idle', 'surprised'], [tl + 30, 'cheer', 'grin']]), gaze: [RUDI[0], 1, RUDI[2]]});
      P.push({who: 'woman', p: BS, ...seq(lf, [[0, 'idle', 'surprised'], [tl + 40, 'shrug', 'worried']]), gaze: [RUDI[0], 1, RUDI[2]]});
      P.push({who: 'kid', p: KD, ...seq(lf, [[0, 'idle', 'surprised'], [tl + 30, 'bounce', 'grin']]), gaze: [RUDI[0], 1, RUDI[2]]});
      break; }
    case 'tutup': {
      const [p5, w5] = go(BS, [1.35, 0, -0.45], lf, 20, 120);
      P.push(rudi([[0, 'cheer', 'grin'], [40, 'idle', 'smug'], [Math.round((T('tutup', 'pak') - SHOT_REAL.tutup) * 30), 'talk', 'smirk']]));
      P.push({who: 'shopper2', p: [4.2, 0, 1.2], act: 'idle', expr: 'smug', gaze: [RUDI[0], 1, RUDI[2]]});
      P.push({who: 'woman', p: p5, ...seq(lf, [[0, 'idle', 'worried'], [20, 'walk', 'worried'], [140, 'talk', 'worried']]), gaze: [RUDI[0], 1, RUDI[2]]});
      P.push({who: 'kid', p: KD, act: 'bounce', expr: 'grin', gaze: [RUDI[0], 1, RUDI[2]]});
      break; }
  }
  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: K, meters: Mt, things: {}, clock: 17, nStoryCars: 0};
}
