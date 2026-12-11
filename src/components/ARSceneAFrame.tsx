// @ts-nocheck
import React, { useMemo, useEffect, useRef, useState } from 'react';
import 'aframe';
import 'mind-ar/dist/mindar-image-aframe.prod.js';
import '../aframe-components'; // Import our custom dynamic-sprite component
import { useTimer } from '../context/TimerContext';

export const ARSceneAFrame: React.FC = () => {
  const { companionState, triggerCompanionReaction, setIsTargetFound } = useTimer();
  const targetRef = useRef<any>(null);
  const sceneRef = useRef<any>(null);
  const [isArReady, setIsArReady] = useState(false);

  useEffect(() => {
    const sceneEl = sceneRef.current;
    if (!sceneEl) return;

    const onArReady = () => {
      setIsArReady(true);
    };

    sceneEl.addEventListener('arReady', onArReady);
    // Fallback timeout in case arReady event is missed
    const fallbackTimer = window.setTimeout(() => setIsArReady(true), 3500);

    return () => {
      sceneEl.removeEventListener('arReady', onArReady);
      window.clearTimeout(fallbackTimer);
    };
  }, []);

  useEffect(() => {
    const targetElement = targetRef.current;
    if (!targetElement) return;

    const onTargetFound = () => {
      console.log('Target found!');
      setIsTargetFound(true);
    };

    const onTargetLost = () => {
      console.log('Target lost!');
      setIsTargetFound(false);
    };

    targetElement.addEventListener('targetFound', onTargetFound);
    targetElement.addEventListener('targetLost', onTargetLost);

    return () => {
      targetElement.removeEventListener('targetFound', onTargetFound);
      targetElement.removeEventListener('targetLost', onTargetLost);
    };
  }, [setIsTargetFound]);

  const activeTexturePath = useMemo(() => {
    if (companionState === 'happy') return '/IMG_6057.PNG';
    if (companionState === 'sad') return '/IMG_6055.PNG';
    if (companionState === 'angry') return '/IMG_6056.PNG';
    return '/IMG_6054.PNG'; // idle
  }, [companionState]);

  return (
    <div className="ar-container" onClick={triggerCompanionReaction}>
      {!isArReady && (
        <div style={{
          position: 'fixed',
          top: '38%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 5,
          background: '#FFF9E6',
          border: '3px solid #5C4033',
          borderRadius: '20px',
          padding: '14px 22px',
          boxShadow: '0 4px 0 #5C4033',
          color: '#5C4033',
          fontWeight: 800,
          fontSize: '0.95rem',
          textAlign: 'center',
          pointerEvents: 'none',
          whiteSpace: 'nowrap'
        }}>
          📷 正在喚醒小怪獸的眼睛...
        </div>
      )}
      <a-scene 
        ref={sceneRef}
        mindar-image="imageTargetSrc: /targets.mind; uiScanning: no; uiLoading: no;" 
        color-space="sRGB" 
        renderer="colorManagement: true, physicallyCorrectLights" 
        vr-mode-ui="enabled: false" 
        device-orientation-permission-ui="enabled: false"
      >
        <a-camera position="0 0 0" look-controls="enabled: false"></a-camera>
        
        <a-entity ref={targetRef} mindar-image-target="targetIndex: 0">
        </a-entity>
      </a-scene>
    </div>
  );
};
