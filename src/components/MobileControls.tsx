import { useCallback, useEffect, useRef, type MutableRefObject, type PointerEvent } from 'react';
import { ChevronUp } from 'lucide-react';
import { joystickInput, type MovementInput } from '../scene/movementInput';

export function MobileControls({ inputRef }: { inputRef: MutableRefObject<MovementInput> }) {
  const drag = useRef<{ id: number; x: number; y: number; radius: number } | null>(null);
  const pad = useRef<HTMLDivElement>(null);

  const reset = useCallback(() => {
    drag.current = null;
    inputRef.current.strength = 0;
    pad.current?.classList.remove('is-active');
    pad.current?.style.removeProperty('--stick');
  }, [inputRef]);

  useEffect(() => {
    window.addEventListener('blur', reset);
    window.addEventListener('resize', reset);
    window.addEventListener('pagehide', reset);
    document.addEventListener('visibilitychange', reset);
    return () => {
      window.removeEventListener('blur', reset);
      window.removeEventListener('resize', reset);
      window.removeEventListener('pagehide', reset);
      document.removeEventListener('visibilitychange', reset);
      reset();
    };
  }, [reset]);

  function steer(event: PointerEvent<HTMLDivElement>) {
    const origin = drag.current;
    if (!origin || event.pointerId !== origin.id) return;
    const x = event.clientX - origin.x;
    const y = event.clientY - origin.y;
    const scale = origin.radius / Math.max(origin.radius, Math.hypot(x, y));
    inputRef.current = joystickInput(x / origin.radius, y / origin.radius);
    event.currentTarget.style.setProperty('--stick', `translate(${x * scale}px, ${y * scale}px)`);
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId === drag.current?.id) reset();
  }

  return (
    <div className="mobile-controls" role="group" aria-label="Cat movement controls" ref={pad}
      onPointerDown={event => {
        if (drag.current || event.button !== 0) return;
        const el = event.currentTarget;
        const box = el.getBoundingClientRect();
        el.setPointerCapture(event.pointerId);
        drag.current = { id: event.pointerId, x: box.left + box.width / 2,
          y: box.top + box.height / 2, radius: box.width / 2 - 26 };
        el.classList.add('is-active');
        steer(event);
      }}
      onPointerMove={steer} onPointerUp={release} onPointerCancel={release}
      onLostPointerCapture={release} onContextMenu={event => event.preventDefault()}>
      {[0, 90, 180, 270].map(angle => (
        <ChevronUp key={angle} size={17} aria-hidden="true"
          style={{ transform: `rotate(${angle}deg) translateY(var(--rim))` }} />
      ))}
      <span className="stick-thumb" />
    </div>
  );
}
