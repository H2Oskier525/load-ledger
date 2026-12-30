import { useEffect, useRef, useState } from 'react';

/**
 * Full-screen look at a target photo. Photos stay on the phone; this only reads the stored blob.
 * Tap the photo to switch between fit-to-screen and a zoomed view that can be panned.
 */
export function PhotoViewer({ blob, onClose }: { blob: Blob; onClose: () => void }) {
  const [zoom, setZoom] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const u = URL.createObjectURL(blob);
    if (img.current) img.current.src = u;
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  useEffect(() => {
    const el = box.current;
    if (!zoom || !el) return;
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
  }, [zoom]);
  return (
    <div className="photo-view" role="dialog" aria-modal="true" aria-label="Target photo">
      <div className="photo-bar">
        <span className="muted small">{zoom ? 'Tap photo to fit the screen' : 'Tap photo to zoom in'}</span>
        <button type="button" className="btn small" onClick={onClose}>Close</button>
      </div>
      <div className="photo-scroll" ref={box}>
        <img
          ref={img}
          alt="Target"
          onClick={() => setZoom(!zoom)}
          style={zoom ? { width: '240%', maxWidth: 'none', cursor: 'zoom-out' } : { maxWidth: '100%', maxHeight: '100%', cursor: 'zoom-in' }}
        />
      </div>
    </div>
  );
}
