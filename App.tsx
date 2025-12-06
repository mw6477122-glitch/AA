import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';

import ChristmasTree from './components/ChristmasTree';
import GestureControl from './components/GestureControl';
import { HandGesture, TreeState } from './types';

// Camera Controller that reacts to hand position
const CameraRig = ({ handX, handY }: { handX: number, handY: number }) => {
  const { camera } = useThree();
  const vec = new THREE.Vector3();

  useFrame((state) => {
    // Smoothly interpolate camera position based on hand inputs
    // handX/Y are -1 to 1.
    // Base position is [0, 4, 20]
    const targetX = handX * 10; 
    const targetY = 4 + (handY * 5);
    
    // Look at center
    camera.position.lerp(vec.set(targetX, targetY, 20), 0.05);
    camera.lookAt(0, 5, 0);
  });
  return null;
};

const App: React.FC = () => {
  const [gestureData, setGestureData] = useState<HandGesture>({
    state: TreeState.FORMED,
    handPosition: { x: 0, y: 0 }
  });

  const handleGestureUpdate = (newData: HandGesture) => {
    // Smooth out the state changes to avoid flickering if API misses a frame
    setGestureData(prev => ({
        state: newData.state,
        // Simple smoothing for position
        handPosition: {
            x: prev.handPosition.x * 0.8 + newData.handPosition.x * 0.2,
            y: prev.handPosition.y * 0.8 + newData.handPosition.y * 0.2
        }
    }));
  };

  return (
    <div className="w-full h-screen bg-[#050505] text-gold font-serif overflow-hidden relative">
      
      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-8 z-10 pointer-events-none flex justify-between items-start">
        <div>
            <h1 className="text-4xl md:text-6xl text-[#FFD700] drop-shadow-[0_0_10px_rgba(255,215,0,0.8)] tracking-wider uppercase font-bold">
            Grand Luxury
            </h1>
            <h2 className="text-xl md:text-3xl text-emerald-400 mt-2 tracking-widest border-b border-emerald-800 pb-2 inline-block">
            INTERACTIVE CHRISTMAS
            </h2>
        </div>
        
        <div className="text-right text-[#FFD700] border border-[#FFD700]/30 p-4 bg-black/40 backdrop-blur-md rounded-lg">
            <p className="text-sm uppercase tracking-widest mb-2 opacity-70">Control Status</p>
            <div className="flex items-center justify-end gap-3">
                <span className={`w-3 h-3 rounded-full ${gestureData.state === TreeState.CHAOS ? 'bg-red-500 shadow-[0_0_10px_red]' : 'bg-emerald-500 shadow-[0_0_10px_emerald]'}`}></span>
                <span className="font-bold text-lg">{gestureData.state === TreeState.CHAOS ? 'UNLEASHED' : 'FORMED'}</span>
            </div>
            <p className="text-xs mt-2 text-white/50">Open Hand: Chaos | Closed Hand: Form</p>
            <p className="text-xs text-white/50">Move hand to rotate view</p>
        </div>
      </div>

      <GestureControl onUpdate={handleGestureUpdate} />

      <Canvas shadows dpr={[1, 2]} gl={{ antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}>
        <PerspectiveCamera makeDefault position={[0, 4, 25]} fov={50} />
        
        <CameraRig handX={gestureData.handPosition.x} handY={gestureData.handPosition.y} />

        {/* Lighting */}
        <ambientLight intensity={0.2} color="#001100" />
        <spotLight position={[10, 20, 10]} angle={0.5} penumbra={1} intensity={2} color="#FFD700" castShadow />
        <pointLight position={[-10, 10, -10]} intensity={1} color="#C41E3A" />
        
        {/* Environment */}
        <Environment preset="lobby" background={false} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        {/* Main Object */}
        <ChristmasTree appState={gestureData.state} />

        {/* Floor Reflection */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
          <planeGeometry args={[100, 100]} />
          <meshStandardMaterial 
            color="#050505" 
            roughness={0.1} 
            metalness={0.8} 
          />
        </mesh>

        {/* Post Processing */}
        <EffectComposer disableNormalPass>
            <Bloom luminanceThreshold={0.8} mipmapBlur intensity={1.5} radius={0.4} />
            <Noise opacity={0.05} />
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>
      </Canvas>
    </div>
  );
};

export default App;
