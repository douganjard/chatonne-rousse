import { useLayoutEffect, type RefObject } from 'react';
import { placePopup, type ScreenRect } from '../scene/popupPlacement';

export function usePopupPosition(
  overlay: RefObject<HTMLDivElement | null>, popup: RefObject<HTMLElement | null>,
  catBounds: RefObject<ScreenRect | null>, destination: string | undefined,
) {
  useLayoutEffect(() => {
    const panel = popup.current;
    const container = overlay.current;
    if (!panel || !container) return;
    panel.classList.remove('is-compact');
    // Retain full-content height so the compact card does not toggle itself back open.
    let expandedHeight = 128;
    function position() {
      if (!panel || !container) return;
      const cat = catBounds.current;
      const box = container.getBoundingClientRect();
      const padding = getComputedStyle(container);
      const viewport = window.visualViewport;
      const header = document.querySelector('.site-header')?.getBoundingClientRect();
      const dock = document.querySelector('.mobile-controls')?.getBoundingClientRect();
      const safe = {
        left: Math.max(box.left, viewport?.offsetLeft ?? 0) + parseFloat(padding.paddingLeft),
        right: Math.min(box.right, (viewport?.offsetLeft ?? 0) + (viewport?.width ?? box.width)) - parseFloat(padding.paddingRight),
        top: Math.max(box.top, header?.bottom ?? 0, viewport?.offsetTop ?? 0) + parseFloat(padding.paddingTop),
        bottom: Math.min(box.bottom, (viewport?.offsetTop ?? 0) + (viewport?.height ?? box.height)) - parseFloat(padding.paddingBottom),
      };
      if (!panel.classList.contains('is-compact')) expandedHeight = Math.max(128, panel.scrollHeight);
      const placement = cat && placePopup(cat, safe, dock?.width ? dock : null, expandedHeight);
      panel.style.visibility = placement ? '' : 'hidden';
      if (placement) {
        const currentWidth = parseFloat(panel.style.width);
        const widthChanged = !Number.isFinite(currentWidth) || Math.abs(currentWidth - placement.width) > 0.5;
        panel.classList.toggle('is-compact', !widthChanged && placement.maxHeight < expandedHeight);
        panel.style.left = `${placement.left}px`;
        panel.style.top = `${placement.top}px`;
        panel.style.width = `${placement.width}px`;
        panel.style.maxHeight = `${placement.maxHeight}px`;
      }
    }
    position();
    // Only an open preview samples layout; animation frames never schedule React updates.
    const timer = window.setInterval(position, 80);
    const observer = new ResizeObserver(position);
    observer.observe(panel);
    window.visualViewport?.addEventListener('resize', position);
    window.visualViewport?.addEventListener('scroll', position);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
      window.visualViewport?.removeEventListener('resize', position);
      window.visualViewport?.removeEventListener('scroll', position);
    };
  }, [destination, overlay, popup, catBounds]);
}
