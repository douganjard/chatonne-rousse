import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { NavNode } from '../data/navNodes';
import { trackEvent } from '../lib/telemetry';
import type { ScreenRect } from '../scene/popupPlacement';
import { useSpotifyNowPlaying } from '../spotify/useSpotifyNowPlaying';
import { SpotifyNowPlayingCard } from './SpotifyNowPlayingCard';
import { usePopupPosition } from './usePopupPosition';

type NavOverlayProps = {
  activeId: NavNode['id'] | null;
  nodes: NavNode[];
  catScreenBounds: MutableRefObject<ScreenRect | null>;
};

export function NavOverlay({ activeId, nodes, catScreenBounds }: NavOverlayProps) {
  const [dismissedId, setDismissedId] = useState<NavNode['id'] | null>(null);
  const activeNode = nodes.find(node => node.id === activeId && node.id !== dismissedId);
  const spotify = useSpotifyNowPlaying(activeNode?.kind === 'spotify');
  const [displayedNode, setDisplayedNode] = useState<NavNode | undefined>(activeNode);
  const [isVisible, setIsVisible] = useState(false);
  const overlay = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLElement>(null);
  usePopupPosition(overlay, popup, catScreenBounds, displayedNode?.id);

  useEffect(() => setDismissedId(null), [activeId]);

  const dismiss = useCallback(() => {
    if (popup.current?.contains(document.activeElement)) {
      document.querySelector<HTMLCanvasElement>('canvas')?.focus({ preventScroll: true });
    }
    setDismissedId(activeId);
  }, [activeId]);

  useEffect(() => {
    if (!activeNode) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeNode, dismiss]);

  useEffect(() => {
    if (activeNode) {
      trackEvent('destination_popup_opened', { destination: activeNode.id, object: activeNode.objectLabel });
    }
  }, [activeNode]);

  useEffect(() => {
    if (activeNode) {
      setIsVisible(false);
      setDisplayedNode(activeNode);
      let revealFrame = 0;
      const mountFrame = window.requestAnimationFrame(() => {
        revealFrame = window.requestAnimationFrame(() => setIsVisible(true));
      });
      return () => {
        window.cancelAnimationFrame(mountFrame);
        window.cancelAnimationFrame(revealFrame);
      };
    }
    setIsVisible(false);
    const timeout = window.setTimeout(() => setDisplayedNode(undefined), 180);
    return () => window.clearTimeout(timeout);
  }, [activeNode]);

  const label = displayedNode?.navLabel ?? displayedNode?.label;
  const Icon = displayedNode?.Icon;
  const content = displayedNode && Icon && (
    <>
      <Icon className="popup-icon" size={26} aria-hidden="true" />
      <span className="popup-copy">
        <span className="popup-label">{label}</span>
        <span className="popup-description">{displayedNode.tagline}</span>
      </span>
      <ArrowRight className="popup-arrow" size={22} aria-hidden="true" />
    </>
  );
  const handleOpen = () => displayedNode && trackEvent('route_opened_from_scene', { destination: displayedNode.id });

  return (
    <div className="nav-overlay" ref={overlay} aria-live="polite">
      {displayedNode && (
        <section ref={popup} className={`discovery-popup${isVisible ? ' is-visible' : ''}`}
          aria-label={`${label} preview`} aria-hidden={!isVisible} inert={!isVisible}>
          <div className="popup-dismiss-row">
            <button type="button" className="popup-close" onClick={dismiss}
              aria-label={`Dismiss ${label} preview`} title="Dismiss preview">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          {displayedNode.kind === 'spotify' ? (
            <SpotifyNowPlayingCard className="popup-content spotify-popup" {...spotify} />
          ) : displayedNode.external ? (
            <a className="popup-content" href={displayedNode.path} target="_blank" rel="noreferrer"
              aria-label={`${label} destination (opens in a new tab)`} onClick={handleOpen}>{content}</a>
          ) : (
            <Link className="popup-content" to={displayedNode.path}
              aria-label={`${label} destination`} onClick={handleOpen}>{content}</Link>
          )}
        </section>
      )}
    </div>
  );
}
