// Pak Rudi: solid set geometry for the checkers: [x0, x1, y0, y1, z0, z1, name]. Waivers need a reason the user accepted.
type Box = [number, number, number, number, number, number, string];
// pond water: people may only stand on the dock (x -0.8..0.8) -> two water slabs left and right of the dock + beyond its end
export const SOLIDS: Box[] = [
  [-11, -0.95, -1, -0.25, -15, -0.7, 'water L'], [0.95, 11, -1, -0.25, -15, -0.7, 'water R'], [-0.95, 0.95, -1, -0.25, -15, -4.2, 'water end'],
  [8.0, 14.2, 0, 3.6, -5.2, -1.1, 'bldg balai'],
  [9.65, 9.85, 0, 2.6, -0.82, -0.62, 'post P1'], [12.15, 12.35, 0, 2.6, -0.82, -0.62, 'post P2'], [9.9, 12.1, 0, 0.2, -1.1, -0.5, 'steps'],
  [-9.5, -8.9, 0, 4.5, -1.6, -1.0, 'tree 1'], [-6.9, -6.3, 0, 4.0, -2.9, -2.3, 'tree 2'],
];
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
