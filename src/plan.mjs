// Where everything sits on the board. Shared by the router (layout.mjs) and the 3D scene (board.js).
export const B = { x0: -10.8, x1: 90, z0: -13.2, z1: 33.6 };
export const P = { hero: [0, 0], mittens: [19.5, 0], talkable: [39, 0], openlive: [58.5, 0], toktop: [78.9, 11.1], '8th': [58.5, 22.2], stickers: [39, 22.2], flashpad: [19.5, 22.2], port: [0, 22.2] };
export const PITCH = 0.6; // pin pitch, and distance between bus lines
export const HALF = 7.4; // half the width of a module's printed frame

// The bus is a daisy chain: five lines enter each module's connector and five leave for the next one.
const enter = ([x, z], d) => [[x - 3.1 * d, z + 7], [x - 1.5 * d, z + 5.4], [x - 1.5 * d, z + 3.1]];
const leave = ([x, z], d) => [[x + 1.5 * d, z + 3.1], [x + 1.5 * d, z + 5.4], [x + 3.1 * d, z + 7]];
export const chain = ['mittens', 'talkable', 'openlive', 'toktop', '8th', 'stickers', 'flashpad', 'port'];
const [M, T, O, K, E, S, F, X] = chain.map((k) => P[k]);
export const segs = [
  [[5.4, 2.7], [7.2, 2.7], [11.5, 7], ...enter(M, 1)],
  [...leave(M, 1), ...enter(T, 1)],
  [...leave(T, 1), ...enter(O, 1)],
  [...leave(O, 1), [65.4, 7], [68.7, 10.3], [68.7, 15.7], [71.1, 18.1], ...enter(K, 1)],
  [...leave(K, 1), [83.4, 18.1], [86.7, 21.4], [86.7, 25.9], [83.4, 29.2], ...enter(E, -1)],
  [...leave(E, -1), ...enter(S, -1)],
  [...leave(S, -1), ...enter(F, -1)],
  [...leave(F, -1), ...enter(X, -1)],
];
