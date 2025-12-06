import React, { useEffect, useRef, useState } from 'react';
import { analyzeGesture } from '../services/geminiService';
import { HandGesture, TreeState } from '../types';

interface GestureControlProps {
  onUpdate: (gesture: HandGesture) => void;
}

const GestureControl: React.FC<GestureControlProps> = ({ onUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Camera access denied or failed", err);
      }
    };

    startCamera();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    // Poll Gemini every 600ms to balance cost/latency
    intervalRef.current = window.setInterval(async () => {
      if (isProcessing || !videoRef.current || !canvasRef.current) return;
      
      // Only process if video is ready
      if (videoRef.current.readyState !== 4) return;

      setIsProcessing(true);
      try {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          ctx.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
          const base64 = canvasRef.current.toDataURL('image/jpeg', 0.6); // Low quality for speed
          
          const result = await analyzeGesture(base64);
          onUpdate(result);
        }
      } catch (e) {
        console.error("Processing loop error", e);
      } finally {
        setIsProcessing(false);
      }
    }, 600); 

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isProcessing, onUpdate]);

  return (
    <div className="fixed bottom-4 right-4 z-50 opacity-80 pointer-events-none hidden md:block">
       <div className="relative border-2 border-yellow-500 rounded-lg overflow-hidden shadow-[0_0_15px_rgba(255,215,0,0.5)]">
        <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className="w-32 h-24 object-cover transform scale-x-[-1]" // Mirror effect
        />
        <canvas ref={canvasRef} width={320} height={240} className="hidden" />
        <div className="absolute top-0 left-0 bg-black/50 text-yellow-400 text-[10px] px-1 font-mono">
            VISION LINK {isProcessing ? 'SCANNING...' : 'READY'}
        </div>
      </div>
    </div>
  );
};

export default GestureControl;
