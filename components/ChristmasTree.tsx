import React, { useMemo, useRef, useState, useEffect } from 'react';
import { useFrame, extend } from '@react-three/fiber';
import * as THREE from 'three';
import { Instance, Instances, useTexture } from '@react-three/drei';
import { OrnamentData, TreeState } from '../types';
import { generateFoliageParticles, generateOrnaments } from '../utils';

// --- Custom Shader for Foliage ---
const FoliageMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uFactor: { value: 1 }, // 0 = Chaos, 1 = Formed
    uColorBase: { value: new THREE.Color('#046307') },
  },
  vertexShader: `
    uniform float uTime;
    uniform float uFactor;
    attribute vec3 aChaosPos;
    attribute vec3 aTargetPos;
    attribute vec3 aColor;
    varying vec3 vColor;
    
    // Simplex noise function (simplified)
    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
    float snoise(vec3 v) {
      const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
      const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
      vec3 i  = floor(v + dot(v, C.yyy) );
      vec3 x0 = v - i + dot(i, C.xxx) ;
      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min( g.xyz, l.zxy );
      vec3 i2 = max( g.xyz, l.zxy );
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;
      i = mod289(i); 
      vec4 p = permute( permute( permute( 
                 i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
               + i.y + vec4(0.0, i1.y, i2.y, 1.0 )) 
               + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
      float n_ = 0.142857142857;
      vec3  ns = n_ * D.wyz - D.xzx;
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_ );
      vec4 x = x_ *ns.x + ns.yyyy;
      vec4 y = y_ *ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      vec4 b0 = vec4( x.xy, y.xy );
      vec4 b1 = vec4( x.zw, y.zw );
      vec4 s0 = floor(b0)*2.0 + 1.0;
      vec4 s1 = floor(b1)*2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
      vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
      vec3 p0 = vec3(a0.xy,h.x);
      vec3 p1 = vec3(a0.zw,h.y);
      vec3 p2 = vec3(a1.xy,h.z);
      vec3 p3 = vec3(a1.zw,h.w);
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
      p0 *= norm.x;
      p1 *= norm.y;
      p2 *= norm.z;
      p3 *= norm.w;
      vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
      m = m * m;
      return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), 
                                    dot(p2,x2), dot(p3,x3) ) );
    }

    void main() {
      vColor = aColor;
      
      // Interpolate position
      vec3 pos = mix(aChaosPos, aTargetPos, uFactor);
      
      // Add subtle wind movement only when formed
      float noise = snoise(pos * 0.5 + uTime * 0.5);
      pos += noise * 0.1 * uFactor;

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mvPosition;
      
      // Size attenuation
      gl_PointSize = (40.0 * uFactor + 5.0) * (1.0 / -mvPosition.z);
    }
  `,
  fragmentShader: `
    varying vec3 vColor;
    void main() {
      if (length(gl_PointCoord - vec2(0.5, 0.5)) > 0.5) discard;
      gl_FragColor = vec4(vColor, 1.0);
    }
  `
};

// --- Needles Component ---
const Needles = ({ stateFactor }: { stateFactor: number }) => {
  const count = 15000;
  const { chaosPositions, targetPositions, colors } = useMemo(() => generateFoliageParticles(count), []);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      materialRef.current.uniforms.uFactor.value = THREE.MathUtils.lerp(
        materialRef.current.uniforms.uFactor.value,
        stateFactor,
        0.05 // Smooth transition speed
      );
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={chaosPositions} itemSize={3} />
        <bufferAttribute attach="attributes-aChaosPos" count={count} array={chaosPositions} itemSize={3} />
        <bufferAttribute attach="attributes-aTargetPos" count={count} array={targetPositions} itemSize={3} />
        <bufferAttribute attach="attributes-aColor" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <shaderMaterial 
        ref={materialRef} 
        args={[FoliageMaterial]} 
        transparent 
        depthWrite={false} 
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

// --- Single Ornament Instance ---
const Ornament = ({ data, stateFactor, texture }: { data: OrnamentData, stateFactor: number, texture: THREE.Texture | null }) => {
  const ref = useRef<any>(null);
  const [currentPos] = useState(new THREE.Vector3());
  const chaosVec = useMemo(() => new THREE.Vector3(...data.chaosPos), [data]);
  const targetVec = useMemo(() => new THREE.Vector3(...data.targetPos), [data]);
  
  useFrame(() => {
    if (!ref.current) return;
    
    // Lerp position
    currentPos.lerpVectors(chaosVec, targetVec, stateFactor);
    
    // Add some floating noise when in chaos
    if (stateFactor < 0.9) {
       currentPos.y += Math.sin(Date.now() * 0.001 + data.id) * 0.01;
    }

    ref.current.position.copy(currentPos);
    
    // Rotate slightly
    ref.current.rotation.x += 0.002;
    ref.current.rotation.y += 0.005;

    // Scale effect: Grow when forming tree
    const targetScale = data.scale * (0.5 + 0.5 * stateFactor);
    ref.current.scale.setScalar(targetScale);
  });

  return (
    <group ref={ref}>
        {data.type === 'photo' && texture ? (
             <mesh>
                 <planeGeometry args={[1, 1.2]} />
                 <meshBasicMaterial map={texture} side={THREE.DoubleSide} />
                 {/* Border */}
                 <mesh position={[0,0,-0.01]}>
                    <planeGeometry args={[1.1, 1.35]} />
                    <meshStandardMaterial color="#FFF" roughness={0.8} />
                 </mesh>
             </mesh>
        ) : (
            <mesh>
                {data.type === 'box' ? <boxGeometry /> : <sphereGeometry args={[1, 16, 16]} />}
                <meshStandardMaterial 
                    color={data.color} 
                    emissive={data.type === 'light' ? data.color : '#000'}
                    emissiveIntensity={data.type === 'light' ? 2 : 0}
                    roughness={0.2}
                    metalness={0.8}
                />
            </mesh>
        )}
    </group>
  );
};


interface ChristmasTreeProps {
  appState: TreeState;
}

const ChristmasTree: React.FC<ChristmasTreeProps> = ({ appState }) => {
  const ornaments = useMemo(() => generateOrnaments(200), []);
  
  // We handle the visual lerp factor here in parent to sync everyone roughly, 
  // but individual components can also have their own spring logic if needed.
  // Using a ref to hold the current lerp value to pass down or use globally.
  const [factor, setFactor] = useState(0);

  // Load a few textures for polaroids
  const polaroidTextures = useTexture([
      'https://picsum.photos/id/1011/200/300',
      'https://picsum.photos/id/1015/200/300',
      'https://picsum.photos/id/1025/200/300',
      'https://picsum.photos/id/106/200/300',
  ]);

  useFrame((state, delta) => {
    const target = appState === TreeState.FORMED ? 1 : 0;
    // Standard lerp for smooth transition
    const newFactor = THREE.MathUtils.damp(factor, target, 2, delta);
    setFactor(newFactor);
  });

  return (
    <group>
      <Needles stateFactor={factor} />
      
      {/* 
         For performance with 200 items, individual meshes are acceptable in R3F.
         If we had 2000, we'd use <Instances>.
         Photos need specific textures so they are separate or need a texture atlas.
      */}
      <group>
        {ornaments.map((ornament) => (
          <Ornament 
            key={ornament.id} 
            data={ornament} 
            stateFactor={factor}
            texture={ornament.type === 'photo' ? polaroidTextures[ornament.id % polaroidTextures.length] : null}
          />
        ))}
      </group>

      {/* Star on top - only visible when formed mostly */}
      <mesh position={[0, 10.5, 0]} scale={factor * 1.5}>
          <octahedronGeometry />
          <meshBasicMaterial color="#FFD700" />
          <pointLight intensity={factor * 5} color="#FFD700" distance={10} />
      </mesh>
    </group>
  );
};

export default ChristmasTree;
