// 30-second moving storyboard: "What If You Wore 1,000-Pound Weights Since Birth?"
// Chapter 1 hook — school hallway, age 6. Narration: voice/ch01.mp3, first 32 s (vo.wav).
// No captions. Hard cuts only. Flat 2D people in a lit 3D hallway. 24 fps, 1920x1080, 16:9.
import {F, P, act, ramp, ease, HD, ITEM, sin, PI, fc, say, fist, open, point, who, me, walk, sits, gab, cam, bang, day, TINT, dust, director, makeFilm} from '../engine/kit.js';
const {L, S} = director(), OUT = PI;
const HALL = {set: 'hallway'};
const HERO = [0.3, 0, -1.6]; // hero's firm spot, against the lockers
// two open palms flat on the hero's chest (hero chest height in Marcus's units is ~-380).
// Marcus stands 0.65 m from the hero so both palms land on the pink chest and his head stays clear of the hero's.
const SHOVE = [open(-320, -380, {rot: -0.2, over: true}), open(-240, -380, {rot: 0.2, over: true})];
const HIDE = ({s}) => s.crack(0), SHOW = ({s}) => s.crack(1);

// 1 — Wide. Tiny 6-year-old walks into the big hallway. (hook image)
S(0.0, 'You are six years old.', {...HALL, cam: cam([0.3, 1.2, 2.4], [0.3, 0.8, -1.2], 36), U: HIDE,
  C: (t, T) => [walk('hero6', T, [[0, [1.8, 0, -0.6]], [1.5, [0.3, 0, -1.0]]], {}, fc(F.deadpan, t, .4))]});
// 2 — Close-up. The hero's deadpan, determined face. Slow push-in.
S(1.5, '', {...HALL, cam: cam([0.3, 1.0, 0.4], [0.3, 0.95, -1.0], 30, [0.3, 0.98, 0.25], [0.3, 0.95, -1.0], 29), dof: 10, U: HIDE,
  C: (t, T) => [who('hero6', [0.3, 0, -1.0], 0, fc(F.deadpan, t, .4))]});
// 3 — Medium. Marcus strides in from the right toward the hero.
S(2.45, 'A boy twice your size shoves you against the wall of the school hallway.', {...HALL, cam: cam([0.8, 1.2, 2.6], [0.8, 0.8, -1.0], 36), U: HIDE,
  C: (t, T) => [who('hero6', [0.3, 0, -1.0], 0.3, fc(F.deadpan, t, .4)),
    walk('marcus', T, [[2.45, [2.4, 0, 0.2]], [3.85, [1.1, 0, -1.3]]], {end: -PI / 2 + 0.3}, fc(F.annoyed, t, .5))]});
// 4 — THE SHOVE. Front view, both facing the camera: clear gap, both palms flat on the hero's chest.
// The hero is pushed back to the lockers and does not fall.
S(3.85, '', {...HALL, cam: cam([0.65, 1.05, 2.1], [0.65, 0.8, -1.5], 34), U: HIDE,
  C: (t, T) => [who('hero6', [0.3, 0, -1.0], 0.15, fc(F.deadpan, t, .4),
      {pos: [0.3, 0, -1.0 - 0.6 * ramp(T, 3.95, 4.2)], ground: 0, lean: -0.06 * ramp(T, 3.95, 4.2)}),
    who('marcus', [0.95, 0, -1.5], -0.15, fc(act(T, [[3.85, F.annoyed], [3.95, F.effort]]), t, .5),
      {lean: 0.06 * ramp(T, 3.9, 4.05), hands: HD('marcus', T, [[3.85, [{}, {}]], [3.95, SHOVE], [5.6, SHOVE], [6.0, [{}, {}]]])})]});
// 5 — Close-up. Marcus, smug: his name.
S(6.0, 'His name is Marcus.', {...HALL, cam: cam([1.2, 1.15, 0.3], [1.2, 1.1, -1.45], 28), dof: 10, U: HIDE,
  C: (t, T) => [who('marcus', [1.2, 0, -1.45], -0.3, fc(F.smug, t, .5))]});
// 6 — Medium, front. He shoves AGAIN — the hero does not move at all this time.
S(8.3, 'And he has been doing this every day for a month.', {...HALL, cam: cam([0.65, 1.1, 2.3], [0.65, 0.8, -1.5], 36), U: HIDE,
  C: (t, T) => [who('hero6', HERO, 0.15, fc(F.deadpan, t, .4)),
    who('marcus', [0.95, 0, -1.5], -0.15, fc(F.effort, t, .5),
      {lean: 0.06, hands: HD('marcus', T, [[8.3, [{}, {}]], [8.55, SHOVE], [10.0, SHOVE], [10.5, [{}, {}]]])})]});
// 7 — Medium. Marcus steps back, confused: he expected a fall.
S(10.5, 'He expects you to fall.', {...HALL, cam: cam([0.75, 1.1, 2.0], [0.75, 0.8, -1.5], 34), U: HIDE,
  C: (t, T) => [who('hero6', HERO, 0.4, fc(F.deadpan, t, .4)),
    walk('marcus', T, [[10.5, [0.95, 0, -1.5]], [11.3, [1.5, 0, -1.0]]], {end: -0.6}, fc(F.worried, t, .5))]});
// 8 — Medium-wide. The hallway: everyone expects him to fall. He stands.
S(12.9, 'Everyone expects you to fall.', {...HALL, cam: cam([0.5, 1.25, 2.4], [0.5, 0.8, -1.4], 38), U: HIDE,
  C: (t, T) => [who('hero6', HERO, 0, fc(F.deadpan, t, .4)),
    who('marcus', [1.8, 0, -0.8], -0.5, fc(F.annoyed, t, .5), {hands: [point(-150, -500, {rot: -0.3}), {}]})]});
// 9 — Low angle. The hero stands firm, feet planted. He does not fall.
S(15.6, 'You do not fall.', {...HALL, cam: cam([0.3, 0.5, 0.8], [0.3, 0.9, -1.6], 32, [0.3, 0.55, 0.6], [0.3, 0.9, -1.6], 30), U: HIDE,
  C: (t, T) => [who('hero6', HERO, 0, fc(F.deadpan, t, .4))]});
// 10 — Medium, front. Marcus strains with both hands on the hero's chest. The hero is a statue.
S(17.7, 'You do not even move.', {...HALL, cam: cam([0.65, 1.05, 1.9], [0.65, 0.8, -1.5], 32), U: HIDE,
  C: (t, T) => [who('hero6', HERO, 0.15, fc(F.deadpan, t, .4)),
    who('marcus', [0.95, 0, -1.5], -0.15, fc(F.effort, t, .5), {lean: 0.08, hands: SHOVE})]});
// 11 — THE CRACK. Low detail shot: the floor under the hero's feet splits open. Dust at 21.33 s.
S(20.2, 'The floor cracks under your feet.', {...HALL, cam: cam([0.3, 0.35, 0.6], [0.3, 0.15, -1.6], 36, [0.3, 0.3, 0.4], [0.3, 0.2, -1.6], 34),
  shake: t => (t > 1.1 && t < 1.5) ? 0.5 : 0,
  U: ({s, add}, T) => { s.crack(T >= 21.3 ? 1 : 0); dust(add, T, 21.33, {x: 0.3, z: -1.6, col: '#d8c8a8', n: 18, r: .55}); },
  C: (t, T) => [who('hero6', HERO, 0, fc(F.deadpan, t, .4))]});
// 12 — Close-up. Marcus looks DOWN at the crack, shocked.
S(23.0, 'Marcus stares at the crack.', {...HALL, cam: cam([1.15, 1.05, 0.3], [1.15, 1.0, -1.45], 30), dof: 10, U: SHOW,
  C: (t, T) => [who('marcus', [1.2, 0, -1.45], -0.2, fc(F.wide, t, .5), {headPitch: 0.18})]});
// 13 — Two-shot. Marcus stares at the hero; the hero stares back, calm.
S(25.5, 'Then he stares at you.', {...HALL, cam: cam([0.75, 1.15, 1.9], [0.75, 0.85, -1.5], 34), dof: 6, U: SHOW,
  C: (t, T) => [who('hero6', HERO, 0.4, fc(F.deadpan, t, .4)),
    who('marcus', [1.2, 0, -1.45], -0.6, fc(F.wide, t, .5))]});
// 14 — Close-up. Marcus backs away facing the hero (and the camera), scared. Sweat.
S(27.8, 'And for the first time in his life,', {...HALL, cam: cam([-0.2, 1.05, -1.25], [1.6, 1.05, -1.35], 30), dof: 10, U: SHOW,
  C: (t, T) => [walk('marcus', T, [[27.8, [1.2, 0, -1.45]], [29.5, [2.0, 0, -1.3]]], {back: true, end: 0.2}, fc(F.wide, t, .5, 0, {sweat: 1}))]});
// 15 — Close-up. The hero's calm face. Slow push-in. Hold to the end.
S(30.4, 'he is afraid of you.', {...HALL, cam: cam([0.3, 1.0, 0.0], [0.3, 0.95, -1.6], 26, [0.3, 0.98, -0.3], [0.3, 0.95, -1.6], 24), dof: 10, U: SHOW,
  C: (t, T) => [who('hero6', HERO, 0, fc(F.deadpan, t, .4))]});

export const film = makeFilm(L, {format: '16:9', end: 33, audio: 'vo.wav', sfx: 'sfx.wav', title: 'Weights — 30s storyboard'});
