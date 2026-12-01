import React, { useRef } from 'react';
import { Link2, Sparkles, Clock, GripVertical } from 'lucide-react';

export function EvidenceCard({
  item,
  position,
  isSelected,
  isLinkSource,
  onSelect,
  onMove,
  onStartLink,
  onCompleteLink,
}) {
  const dragRef = useRef(null);
  const dragStart = useRef(null);

  const handlePointerDown = (e) => {
    if (e.button !== 0) return;
    if (e.target.closest('button[data-link-btn]')) return;
    e.stopPropagation();
    onSelect(item.id);
    dragStart.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: position.x,
      origY: position.y,
    };
    dragRef.current?.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragStart.current || !dragRef.current?.hasPointerCapture(e.pointerId)) return;
    const nextX = Math.max(8, dragStart.current.origX + (e.clientX - dragStart.current.startX));
    const nextY = Math.max(8, dragStart.current.origY + (e.clientY - dragStart.current.startY));
    onMove(item.id, nextX, nextY);
  };

  const handleLostCapture = () => {
    dragStart.current = null;
  };

  return (
    <div
      data-evidence-card-id={item.id}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: '210px',
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (isLinkSource) {
          onSelect(item.id);
        } else {
          onCompleteLink(item.id);
        }
      }}
      className={`absolute select-none bg-[#1a2222] border shadow-lg transition-shadow ${
        isLinkSource
          ? 'border-[#e9c46a] ring-2 ring-[#e9c46a]/50 z-30'
          : isSelected
          ? 'border-[#52b788] ring-1 ring-[#52b788]/60 z-20'
          : 'border-[#3a4a47] hover:border-[#5b756f] z-10'
      }`}
    >
      {/* Card Header / Drag Handle */}
      <div
        ref={dragRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onLostPointerCapture={handleLostCapture}
        className={`flex items-center justify-between px-2 py-1 border-b border-[#293533] cursor-grab active:cursor-grabbing ${
          item.bonus ? 'bg-[#332a19]' : 'bg-[#202d2a]'
        }`}
      >
        <div className="flex items-center gap-1 min-w-0">
          <GripVertical className="w-3 h-3 text-[#6f857c] shrink-0" />
          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-[#9ad1b5] truncate">
            CH.{item.chapter} // {item.category || 'CLUE'}
          </span>
        </div>
        {item.bonus && (
          <span title="Optional Bonus Evidence" className="text-[#e9c46a] shrink-0">
            <Sparkles className="w-3 h-3" />
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="p-2.5 space-y-1.5">
        <div className="text-xs font-bold text-[#ebf3ef] leading-snug">{item.title}</div>
        <p className="text-[11px] text-[#9fb1a8] leading-snug line-clamp-3">
          {item.summary}
        </p>

        <div className="flex items-center justify-between pt-1.5 border-t border-[#26312e]">
          <span className="flex items-center gap-1 text-[10px] font-mono-tech text-[#d4a373]">
            <Clock className="w-2.5 h-2.5" />
            {item.timestamp || 'Unknown'}
          </span>

          <button
            type="button"
            data-link-btn="true"
            onPointerDown={(e) => {
              e.stopPropagation();
              onStartLink(item.id, e);
            }}
            onClick={(e) => {
              e.stopPropagation();
              onStartLink(item.id, e);
            }}
            className={`px-1.5 py-0.5 text-[10px] border flex items-center gap-1 cursor-pointer ${
              isLinkSource
                ? 'bg-[#d4a373] text-[#141414] border-[#f2d0a4] font-bold'
                : 'bg-[#141a1a] text-[#98d4b7] border-[#354844] hover:bg-[#1f2e2a]'
            }`}
            title="Drag to another card or click two cards to link"
          >
            <Link2 className="w-2.5 h-2.5" />
            <span>{isLinkSource ? 'Pick Target' : 'Link'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
