// Pak Rudi Mancing camera: one continuous take per beat, moves land on narration words. Subjects: people ('rancher' = Pak Rudi) or PROPS.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {
  rod: [[0.8, 1.2, -3.8], 0.9], magnet: [[1.55, 0.0, -6.0], 0.45], pond: [[0, 0, -7], 5.5], balai: [[11, 1.4, -0.3], [3.0, 1.6, 0.5]], door: [[11, 1.0, -0.5], [0.9, 1.0, 0.3]],
};
export const TAKES: Take[] = [
  {name: 'hook', why: 'close on Pak Rudi, arc to the empty hook, pull back to the whole pond', keys: [
    K(R.hook, 'rancher', 'MCU', 0, 4, 34, {push: 1.06}),
    K(T('hook', 'tepi'), 'rancher', 'MS', 20, 6, 40, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.04}),
    K(T('hook', 'kail'), 'prop:rod', 'MCU', -25, 8, 38, {move: 'pullpush', lead: 0.25, dur: 0.8, push: 1.08}),
    K(T('hook', 'umpan'), 'prop:pond', 'WS', 10, 12, 46, {move: 'dolly', lead: 0.2, dur: 0.9}),
    K(T('hook', 'tidak'), 'rancher', 'MS', -15, 5, 40, {move: 'arc', lead: 0.25, dur: 0.9, push: 1.04}),
    K(T('hook', 'menatap'), 'rancher', 'CU', 5, 3, 34, {move: 'pullpush', lead: 0.2, dur: 0.9, push: 1.08})]},
  {name: 'ejek', why: 'villagers walk in and laugh; whip back to Pak Rudi on the insult', keys: [
    K(R.ejek, ['shopper2', 'youngman'], 'FS', -12, 6, 44, {push: 1.05}),
    K(T('ejek', 'menertawakan'), 'shopper2', 'MCU', 15, 3, 38, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.06}),
    K(T('ejek', 'ikannya'), 'rancher', 'MS', -8, 5, 40, {move: 'whip', lead: 0.1, dur: 0.45}),
    K(T('ejek', 'menunjuk'), ['shopper2', 'youngman'], 'MS', -10, 4, 40, {move: 'arc', lead: 0.25, dur: 0.8, push: 1.04}),
    K(T('ejek', 'tersenyum'), 'rancher', 'MCU', 8, 3, 36, {move: 'pullpush', lead: 0.2, dur: 0.9, push: 1.07})]},
  {name: 'makin', why: 'it gets worse: Bu Sari and the kids join in, camera drifts back to Pak Rudi pulling the line', keys: [
    K(R.makin, 'woman', 'MCU', -10, 3, 38, {push: 1.05}),
    K(T('makin', 'mancing'), ['woman', 'kid'], 'MS', 12, 4, 42, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.05}),
    K(T('makin', 'melempar'), 'kid', 'MCU', 10, 3, 36, {move: 'arc', lead: 0.25, dur: 0.8, push: 1.05}),
    K(T('makin', 'pak'), 'rancher', 'MCU', -5, 3, 36, {move: 'pullpush', lead: 0.2, dur: 0.9, push: 1.07}),
    K(T('makin', 'lima'), 'arms:rancher', 'MCU', 20, 6, 36, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.05}),
    K(T('makin', 'menunggu'), 'rancher', 'MS', 8, 6, 42, {move: 'pullpush', lead: 0.2, dur: 0.9, push: 1.05})]},
  {name: 'balik', why: 'the turn: Pak Rudi, balai, pond, then the magnet', keys: [
    K(R.balik, 'rancher', 'MS', 0, 3, 40, {push: 1.04}),
    K(T('balik', 'balai'), 'prop:balai', 'MS', 0, 6, 42, {move: 'whip', lead: 0.1, dur: 0.5}),
    K(T('balik', 'kolam'), 'prop:pond', 'WS', 8, 10, 44, {move: 'pullpush', lead: 0.2, dur: 0.8}),
    K(T('balik', 'kuncinya'), 'rancher', 'MCU', 10, 3, 36, {move: 'arc', lead: 0.25, dur: 0.8, push: 1.05}),
    K(T('balik', 'besok'), 'prop:balai', 'MS', -6, 6, 42, {move: 'whip', lead: 0.1, dur: 0.5}),
    K(T('balik', 'ujung'), 'prop:magnet', 'CU', 0, 10, 36, {move: 'dolly', lead: 0.25, dur: 0.9, push: 1.08})]},
  {name: 'hasil', why: 'result: key rises, door opens', keys: [
    K(R.hasil, 'prop:magnet', 'MCU', 0, 10, 38, {push: 1.06}),
    K(T('hasil', 'tarikan'), 'arms:rancher', 'MCU', 15, 5, 38, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.05}),
    K(T('hasil', 'terangkat'), 'rancher', 'MS', -10, 6, 50, {move: 'pullpush', lead: 0.2, dur: 0.8, push: 1.0}),
    K(T('hasil', 'pintu'), 'prop:door', 'MS', 0, 6, 42, {move: 'whip', lead: 0.1, dur: 0.5, push: 1.05}),
    K(T('hasil', 'tepat'), 'prop:balai', 'WS', 6, 3, 40, {move: 'pullpush', lead: 0.2, dur: 0.9}),
    K(T('hasil', 'terdiam'), 'woman', 'MCU', -10, 3, 36, {move: 'arc', lead: 0.25, dur: 0.8, push: 1.05})]},
  {name: 'tutup', why: 'punchline: Bu Sari walks up and asks to borrow the rod', keys: [
    K(R.tutup, 'woman', 'FS', -8, 6, 44, {push: 1.04}),
    K(T('tutup', 'wajahnya'), 'woman', 'MCU', -10, 3, 36, {move: 'pullpush', lead: 0.2, dur: 0.8, push: 1.06}),
    K(T('tutup', 'pak'), ['woman', 'rancher'], 'MS', -28, 5, 42, {move: 'arc', lead: 0.25, dur: 0.9, push: 1.05}),
    K(T('tutup', 'kunci'), 'woman', 'MCU', -10, 3, 36, {move: 'pullpush', lead: 0.2, dur: 0.8, push: 1.07}),
    K(T('tutup', 'tersenyum'), 'rancher', 'MCU', 0, 3, 36, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.06}),
    K(T('tutup', 'pancingnya', 2), ['woman', 'rancher', 'shopper2'], 'WS', 8, 8, 46, {move: 'dolly', lead: 0.2, dur: 0.9})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
