import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { MobileControls } from '../../components/MobileControls';
import { NavOverlay } from '../../components/NavOverlay';
import { ReducedMotionFallback } from '../../components/ReducedMotionFallback';
import { navNodes, type NavNode } from '../../data/navNodes';
import {
  nextCatCoat,
  readCatCoat,
  writeCatCoat,
  type CatCoat,
} from '../../scene/catCoat';
import { createMovementInput } from '../../scene/movementInput';
import type { ScreenRect } from '../../scene/popupPlacement';

const DiscoveryScene = lazy(() =>
  import('../../scene/DiscoveryScene').then((module) => ({ default: module.DiscoveryScene })),
);

function getLocalStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

class RoomBoundary extends Component<PropsWithChildren> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <ReducedMotionFallback reason="scene_loading" /> : this.props.children;
  }
}

function Room() {
  const [activeId, setActiveId] = useState<NavNode['id'] | null>(null);
  const [catCoat, setCatCoat] = useState<CatCoat>(() =>
    readCatCoat(typeof window === 'undefined' ? null : getLocalStorage()),
  );
  const [phase, setPhase] = useState<'waiting' | 'dots' | 'links' | 'revealing' | 'ready'>('waiting');
  const ready = phase === 'ready';
  const onFrame = useCallback(() => {
    setPhase(current => current === 'ready' ? current : 'revealing');
  }, []);
  const mobileInput = useRef(createMovementInput());
  const catScreenBounds = useRef<ScreenRect | null>(null);

  const toggleCatCoat = useCallback(() => {
    setCatCoat((current) => {
      const next = nextCatCoat(current);
      writeCatCoat(getLocalStorage(), next);
      return next;
    });
  }, []);

  useEffect(() => {
    if (phase === 'waiting' || phase === 'dots') {
      const timer = window.setTimeout(() => setPhase(phase === 'waiting' ? 'dots' : 'links'),
        phase === 'waiting' ? 600 : 9400);
      return () => window.clearTimeout(timer);
    }
    if (phase === 'revealing') {
      // Also release controls if the browser suppresses animation events.
      const timer = window.setTimeout(() => setPhase('ready'), 900);
      return () => window.clearTimeout(timer);
    }
  }, [phase]);

  return (
    <>
      <Suspense fallback={null}>
        <DiscoveryScene
          activeId={activeId}
          catCoat={catCoat}
          catScreenBounds={catScreenBounds}
          mobileInput={mobileInput}
          nodes={navNodes}
          onCatCoatToggle={toggleCatCoat}
          onSelect={setActiveId}
          onFrame={onFrame}
          ready={ready}
        />
      </Suspense>
      {!ready && (
        <div className="room-loader" data-phase={phase}
          onAnimationEnd={event => {
            if (event.animationName === 'room-reveal') setPhase('ready');
          }}>
          <div role="status">
            {phase === 'dots' && <span className="room-status">Loading room</span>}
            <span className="room-dots" aria-hidden="true"><i /><i /><i /></span>
          </div>
          {phase === 'links' && <ReducedMotionFallback reason="scene_loading" />}
        </div>
      )}
      {ready && <MobileControls inputRef={mobileInput} />}
      {ready && <NavOverlay activeId={activeId} nodes={navNodes} catScreenBounds={catScreenBounds} />}
    </>
  );
}

export function Home() {
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(media.matches);

    updatePreference();
    media.addEventListener('change', updatePreference);

    return () => media.removeEventListener('change', updatePreference);
  }, []);

  return (
    <main className="home-page">
      {reducedMotion ? (
        <ReducedMotionFallback reason="reduced_motion" />
      ) : (
        <RoomBoundary><Room /></RoomBoundary>
      )}
    </main>
  );
}
