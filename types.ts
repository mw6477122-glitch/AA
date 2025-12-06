export enum TreeState {
  CHAOS = 'CHAOS',
  FORMED = 'FORMED'
}

export interface HandGesture {
  state: TreeState;
  handPosition: {
    x: number; // -1 to 1
    y: number; // -1 to 1
  };
}

export interface OrnamentData {
  id: number;
  color: string;
  type: 'box' | 'ball' | 'light' | 'photo';
  chaosPos: [number, number, number];
  targetPos: [number, number, number];
  rotation: [number, number, number];
  scale: number;
}
