import * as THREE from 'three';
import { OrnamentData } from './types';

// Helper to generate random point in sphere
export const randomInSphere = (radius: number): [number, number, number] => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  const x = r * Math.sin(phi) * Math.cos(theta);
  const y = r * Math.sin(phi) * Math.sin(theta);
  const z = r * Math.cos(phi);
  return [x, y, z];
};

// Helper to generate point on a cone (Christmas Tree shape)
export const randomOnCone = (height: number, maxRadius: number, yOffset: number): [number, number, number] => {
  const y = Math.random() * height; // 0 to height
  const radiusAtY = maxRadius * (1 - y / height);
  const angle = Math.random() * Math.PI * 2;
  const r = Math.sqrt(Math.random()) * radiusAtY; // Uniform distribution on disk
  const x = r * Math.cos(angle);
  const z = r * Math.sin(angle);
  return [x, y + yOffset, z];
};

export const generateOrnaments = (count: number): OrnamentData[] => {
  const items: OrnamentData[] = [];
  const palette = ['#FFD700', '#C41E3A', '#FFFFFF', '#046307']; // Gold, Red, White, Deep Green

  for (let i = 0; i < count; i++) {
    const isPhoto = Math.random() < 0.1; // 10% are polaroids
    const type = isPhoto 
      ? 'photo' 
      : Math.random() > 0.7 ? 'box' : Math.random() > 0.4 ? 'ball' : 'light';
    
    const color = palette[Math.floor(Math.random() * palette.length)];
    const chaos = randomInSphere(15);
    const target = randomOnCone(12, 5, -2); // Height 12, Base Rad 5, Offset Y

    // Push lights slightly out
    if (type === 'light') {
        target[0] *= 1.05;
        target[2] *= 1.05;
    }

    items.push({
      id: i,
      color,
      type,
      chaosPos: chaos,
      targetPos: target,
      rotation: [Math.random() * Math.PI, Math.random() * Math.PI, 0],
      scale: type === 'photo' ? 1.5 : (Math.random() * 0.5 + 0.3),
    });
  }
  return items;
};

// Generate foliage particles
export const generateFoliageParticles = (count: number) => {
  const chaosPositions = new Float32Array(count * 3);
  const targetPositions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const c1 = new THREE.Color('#046307'); // Deep Emerald
  const c2 = new THREE.Color('#0f4d0f'); // Darker Green
  const c3 = new THREE.Color('#FFD700'); // Gold accent

  for (let i = 0; i < count; i++) {
    const chaos = randomInSphere(18);
    chaosPositions[i * 3] = chaos[0];
    chaosPositions[i * 3 + 1] = chaos[1];
    chaosPositions[i * 3 + 2] = chaos[2];

    const target = randomOnCone(12, 5.5, -2);
    targetPositions[i * 3] = target[0];
    targetPositions[i * 3 + 1] = target[1];
    targetPositions[i * 3 + 2] = target[2];

    // Mix colors
    const rand = Math.random();
    const col = rand > 0.9 ? c3 : (rand > 0.5 ? c1 : c2);
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  return { chaosPositions, targetPositions, colors };
};
