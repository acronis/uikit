import * as React from 'react';

const MIN_WIDTH = 384;
const KEY_STEP = 16;

interface SheetResizeHandleProps {
  label: string;
  controls: string;
  onWidthChange: (width: number) => void;
}

export function SheetResizeHandle({
  label,
  controls,
  onWidthChange,
}: SheetResizeHandleProps) {
  const handleRef = React.useRef<HTMLDivElement>(null);
  const drag = React.useRef<{
    pointerId: number;
    startX: number;
    width: number;
    moved: boolean;
  } | null>(null);
  const [geometry, setGeometry] = React.useState({
    width: MIN_WIDTH,
    max: MIN_WIDTH,
  });

  React.useLayoutEffect(() => {
    const sheet = handleRef.current?.parentElement;
    if (!sheet) return;
    const measure = () => {
      const max = sheet.ownerDocument.defaultView?.innerWidth ?? 0;
      const width = sheet.getBoundingClientRect().width;
      if (max > 0 && width > 0) {
        setGeometry((previous) =>
          previous.width === width && previous.max === max
            ? previous
            : { width, max }
        );
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(sheet);
    sheet.ownerDocument.defaultView?.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      sheet.ownerDocument.defaultView?.removeEventListener('resize', measure);
    };
  }, []);

  const resizeTo = (next: number) => {
    const max = handleRef.current?.ownerDocument.defaultView?.innerWidth ?? 0;
    if (max <= 0) return;
    const width = Math.max(Math.min(MIN_WIDTH, max), Math.min(next, max));
    setGeometry({ width, max });
    onWidthChange(width);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const width =
      event.currentTarget.parentElement?.getBoundingClientRect().width ?? 0;
    if (width <= 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      width,
      moved: false,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const delta = event.clientX - current.startX;
    if (delta !== 0) current.moved = true;
    if (current.moved) resizeTo(current.width - delta);
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId === event.pointerId) drag.current = null;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const width =
      event.currentTarget.parentElement?.getBoundingClientRect().width ?? 0;
    resizeTo(width + (event.key === 'ArrowLeft' ? KEY_STEP : -KEY_STEP));
  };

  return (
    <div
      ref={handleRef}
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-controls={controls}
      aria-valuemin={Math.min(MIN_WIDTH, geometry.max)}
      aria-valuemax={geometry.max}
      aria-valuenow={Math.min(geometry.width, geometry.max)}
      tabIndex={0}
      className="absolute left-0 top-0 z-10 h-full w-2 touch-none cursor-ew-resize focus-visible:outline-2 focus-visible:outline-[var(--ui-focus-primary)]"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onLostPointerCapture={finishDrag}
      onKeyDown={handleKeyDown}
    />
  );
}
