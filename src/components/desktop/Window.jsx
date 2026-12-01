import React, { useRef, useState } from 'react';
import { Minus, Square, Copy, X, GripHorizontal } from 'lucide-react';
import { sound } from '../../utils/sound';

const TASKBAR_HEIGHT = 40;
const MIN_WIDTH = 340;
const MIN_HEIGHT = 240;

export function Window({
  id,
  title,
  icon: Icon,
  isOpen,
  isMinimized,
  isMaximized,
  isFocused,
  zIndex,
  bounds,
  onFocus,
  onMove,
  onResize,
  onMinimize,
  onToggleMaximize,
  onClose,
  children,
}) {
  const handleRef = useRef(null);
  const resizeRef = useRef(null);
  const dragState = useRef(null);
  const resizeState = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  if (!isOpen || isMinimized) return null;

  const clampPos = (x, y, w, h) => {
    const maxX = Math.max(0, window.innerWidth - Math.min(w, window.innerWidth));
    const maxY = Math.max(0, window.innerHeight - TASKBAR_HEIGHT - Math.min(h, 80));
    return {
      x: Math.max(0, Math.min(x, maxX)),
      y: Math.max(0, Math.min(y, maxY)),
    };
  };

  const handleDragPointerDown = (e) => {
    if (e.button !== 0 || isMaximized) return;
    onFocus(id);
    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: bounds.x,
      origY: bounds.y,
    };
    handleRef.current?.setPointerCapture(e.pointerId);
  };

  const handleDragPointerMove = (e) => {
    if (!dragState.current || !handleRef.current?.hasPointerCapture(e.pointerId)) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    if (!dragging && Math.hypot(dx, dy) > 3) {
      setDragging(true);
    }
    const clamped = clampPos(
      dragState.current.origX + dx,
      dragState.current.origY + dy,
      bounds.width,
      bounds.height
    );
    onMove(id, clamped.x, clamped.y);
  };

  const handleDragLostCapture = () => {
    dragState.current = null;
    setDragging(false);
  };

  const handleDragKeyDown = (e) => {
    if (isMaximized) return;
    const step = 15;
    let dx = 0;
    let dy = 0;
    let dir = '';
    if (e.key === 'ArrowLeft') { dx = -step; dir = 'left'; }
    else if (e.key === 'ArrowRight') { dx = step; dir = 'right'; }
    else if (e.key === 'ArrowUp') { dy = -step; dir = 'up'; }
    else if (e.key === 'ArrowDown') { dy = step; dir = 'down'; }
    else return;

    e.preventDefault();
    const clamped = clampPos(bounds.x + dx, bounds.y + dy, bounds.width, bounds.height);
    onMove(id, clamped.x, clamped.y);
    setLiveAnnouncement(`${title} moved ${dir}`);
  };

  const handleResizePointerDown = (e) => {
    if (e.button !== 0 || isMaximized) return;
    e.stopPropagation();
    onFocus(id);
    resizeState.current = {
      startX: e.clientX,
      startY: e.clientY,
      origW: bounds.width,
      origH: bounds.height,
    };
    resizeRef.current?.setPointerCapture(e.pointerId);
  };

  const handleResizePointerMove = (e) => {
    if (!resizeState.current || !resizeRef.current?.hasPointerCapture(e.pointerId)) return;
    const maxW = Math.max(MIN_WIDTH, window.innerWidth - bounds.x);
    const maxH = Math.max(MIN_HEIGHT, window.innerHeight - TASKBAR_HEIGHT - bounds.y);
    const nextW = Math.max(MIN_WIDTH, Math.min(maxW, resizeState.current.origW + (e.clientX - resizeState.current.startX)));
    const nextH = Math.max(MIN_HEIGHT, Math.min(maxH, resizeState.current.origH + (e.clientY - resizeState.current.startY)));
    onResize(id, nextW, nextH);
  };

  const handleResizeLostCapture = () => {
    resizeState.current = null;
  };

  const style = isMaximized
    ? {
        left: 0,
        top: 0,
        width: '100vw',
        height: `calc(100vh - ${TASKBAR_HEIGHT}px)`,
        zIndex,
      }
    : {
        left: `${Math.min(bounds.x, Math.max(0, window.innerWidth - 280))}px`,
        top: `${Math.min(bounds.y, Math.max(0, window.innerHeight - TASKBAR_HEIGHT - 120))}px`,
        width: `${Math.min(bounds.width, window.innerWidth - 8)}px`,
        height: `${Math.min(bounds.height, window.innerHeight - TASKBAR_HEIGHT - 8)}px`,
        zIndex,
      };

  return (
    <section
      aria-label={title}
      onMouseDown={() => onFocus(id)}
      style={style}
      className="fixed flex flex-col bg-[#161c1c] retro-bevel shadow-2xl overflow-hidden"
    >
      <div className="visually-hidden" aria-live="polite">
        {liveAnnouncement}
      </div>

      {/* Title Bar */}
      <div
        className={`flex items-center justify-between px-2 py-1 border-b border-[#0a0d0d] select-none ${
          isFocused
            ? 'bg-gradient-to-r from-[#1b3a33] to-[#244c42] text-[#eff7f3]'
            : 'bg-[#222929] text-[#95a69f]'
        }`}
        onDoubleClick={() => onToggleMaximize(id)}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {!isMaximized && (
            <button
              ref={handleRef}
              type="button"
              aria-label={`${title} window drag handle. Use arrow keys to move.`}
              onPointerDown={handleDragPointerDown}
              onPointerMove={handleDragPointerMove}
              onLostPointerCapture={handleDragLostCapture}
              onKeyDown={handleDragKeyDown}
              className={`drag-handle p-0.5 rounded hover:bg-black/20 text-[#9fc5b6] focus:outline-none focus:ring-1 focus:ring-[#52b788] ${
                dragging ? 'dragging' : ''
              }`}
              title="Drag window or use arrow keys"
            >
              <GripHorizontal className="w-3.5 h-3.5" />
            </button>
          )}
          {Icon && <Icon className="w-3.5 h-3.5 shrink-0 text-[#74c69d]" />}
          <span
            onPointerDown={handleDragPointerDown}
            onPointerMove={handleDragPointerMove}
            onLostPointerCapture={handleDragLostCapture}
            className="text-xs font-semibold tracking-wide truncate flex-1 cursor-default"
          >
            {title}
          </span>
        </div>

        <div className="flex items-center gap-1 ml-2 shrink-0">
          <button
            type="button"
            aria-label={`Minimize ${title}`}
            onClick={(e) => {
              e.stopPropagation();
              sound.playClick();
              onMinimize(id);
            }}
            className="retro-btn w-5 h-5 flex items-center justify-center cursor-pointer"
            title="Minimize"
          >
            <Minus className="w-3 h-3" />
          </button>
          <button
            type="button"
            aria-label={isMaximized ? `Restore ${title}` : `Maximize ${title}`}
            onClick={(e) => {
              e.stopPropagation();
              sound.playClick();
              onToggleMaximize(id);
            }}
            className="retro-btn w-5 h-5 flex items-center justify-center cursor-pointer"
            title={isMaximized ? 'Restore' : 'Maximize'}
          >
            {isMaximized ? <Copy className="w-2.5 h-2.5" /> : <Square className="w-2.5 h-2.5" />}
          </button>
          <button
            type="button"
            aria-label={`Close ${title}`}
            onClick={(e) => {
              e.stopPropagation();
              sound.playClick();
              onClose(id);
            }}
            className="retro-btn !bg-[#4a2222] hover:!bg-[#662d2d] w-5 h-5 flex items-center justify-center cursor-pointer"
            title="Close"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Window Content */}
      <div className="flex-1 min-h-0 overflow-hidden bg-[#131818] relative">
        {children}
      </div>

      {/* Bottom-Right Resize Grip */}
      {!isMaximized && (
        <button
          ref={resizeRef}
          type="button"
          aria-label={`Resize ${title}`}
          onPointerDown={handleResizePointerDown}
          onPointerMove={handleResizePointerMove}
          onLostPointerCapture={handleResizeLostCapture}
          className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize z-30 opacity-60 hover:opacity-100 flex items-end justify-end p-0.5 bg-transparent border-0"
          title="Drag to resize"
        >
          <span className="w-2.5 h-2.5 border-r-2 border-b-2 border-[#6e857d] block" />
        </button>
      )}
    </section>
  );
}
