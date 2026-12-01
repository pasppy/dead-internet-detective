import React, { useMemo, useRef, useState } from 'react';
import { Link2, LayoutGrid, Sparkles, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import { EvidenceCard } from './EvidenceCard';
import { validateEvidenceConnection } from '../../game/engine/evidenceManager';
import { sound } from '../../utils/sound';

const CARD_W = 210;
const CARD_H = 128;

export function EvidenceBoard({
  availableEvidence = [],
  discoveredEvidence = [],
  evidenceConnections = [],
  evidencePositions = {},
  validConnectionPairs = [],
  onMoveCard,
  onResetLayout,
  onAddConnection,
}) {
  const boardRef = useRef(null);
  const [selectedId, setSelectedId] = useState(null);
  const [linkSourceId, setLinkSourceId] = useState(null);
  const [dragLine, setDragLine] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const discoveredSet = useMemo(() => new Set(discoveredEvidence), [discoveredEvidence]);

  const cards = useMemo(() => {
    return availableEvidence.filter((ev) => discoveredSet.has(ev.id));
  }, [availableEvidence, discoveredSet]);

  const getPos = (id, index) => {
    if (evidencePositions[id]) return evidencePositions[id];
    const col = index % 3;
    const row = Math.floor(index / 3);
    return {
      x: 20 + col * 240,
      y: 20 + row * 165,
    };
  };

  const posMap = useMemo(() => {
    const map = {};
    cards.forEach((c, idx) => {
      map[c.id] = getPos(c.id, idx);
    });
    return map;
  }, [cards, evidencePositions]);

  const selectedCard = cards.find((c) => c.id === selectedId) || null;
  const bonusFound = cards.filter((c) => c.bonus).length;

  const tryConnect = (fromId, toId) => {
    if (!fromId || !toId || fromId === toId) {
      setLinkSourceId(null);
      return;
    }

    const alreadyLinked = evidenceConnections.some(
      (c) =>
        (c.from === fromId && c.to === toId) ||
        (c.from === toId && c.to === fromId)
    );
    if (alreadyLinked) {
      setFeedback({ type: 'info', text: 'These two evidence items are already linked.' });
      setLinkSourceId(null);
      return;
    }

    const result = validateEvidenceConnection(fromId, toId, validConnectionPairs);
    if (result.valid) {
      sound.playSolve();
      onAddConnection({
        from: fromId,
        to: toId,
        label: result.label,
        insight: result.insight,
      });
      setFeedback({
        type: 'success',
        text: `Verified Link (${result.label}): ${result.insight}`,
      });
    } else {
      sound.playError();
      setFeedback({ type: 'error', text: result.reason });
    }
    setLinkSourceId(null);
  };

  const handleStartLink = (id, e) => {
    sound.playClick();
    if (linkSourceId && linkSourceId !== id) {
      tryConnect(linkSourceId, id);
      setDragLine(null);
      return;
    }
    setLinkSourceId(id);
    setSelectedId(id);

    if (e?.type === 'pointerdown' && boardRef.current) {
      const rect = boardRef.current.getBoundingClientRect();
      const srcPos = posMap[id] || { x: 20, y: 20 };
      setDragLine({
        fromId: id,
        x1: srcPos.x + CARD_W / 2,
        y1: srcPos.y + CARD_H / 2,
        x2: e.clientX - rect.left + boardRef.current.scrollLeft,
        y2: e.clientY - rect.top + boardRef.current.scrollTop,
      });
    }
  };

  const handleBoardPointerMove = (e) => {
    if (!dragLine || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    setDragLine((prev) =>
      prev
        ? {
            ...prev,
            x2: e.clientX - rect.left + boardRef.current.scrollLeft,
            y2: e.clientY - rect.top + boardRef.current.scrollTop,
          }
        : null
    );
  };

  const handleBoardPointerUp = (e) => {
    if (!dragLine) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const targetCard = el?.closest('[data-evidence-card-id]');
    const targetId = targetCard?.getAttribute('data-evidence-card-id');
    if (targetId && targetId !== dragLine.fromId) {
      tryConnect(dragLine.fromId, targetId);
    }
    setDragLine(null);
  };

  return (
    <div className="flex flex-col h-full bg-[#121717] text-[#dce6e0]">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#1a2222] border-b border-[#0d1111]">
        <div className="flex items-center gap-3 text-xs">
          <span className="font-semibold text-[#95d5b2]">
            EVIDENCE BOARD ({cards.length} collected)
          </span>
          <span className="text-[#8ea198] font-mono-tech">
            Verified Links: {evidenceConnections.length}/{validConnectionPairs.length}
          </span>
          {bonusFound > 0 && (
            <span className="flex items-center gap-1 text-[#e9c46a] font-mono-tech">
              <Sparkles className="w-3.5 h-3.5" />
              Bonus Clues: {bonusFound}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {linkSourceId && (
            <button
              type="button"
              onClick={() => {
                setLinkSourceId(null);
                setDragLine(null);
              }}
              className="retro-btn !bg-[#47341f] px-2 py-1 text-xs cursor-pointer"
            >
              Cancel Link
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onResetLayout(cards);
            }}
            className="retro-btn px-2 py-1 text-xs flex items-center gap-1 cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Auto-Arrange</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`px-3 py-1.5 text-xs flex items-center gap-2 border-b ${
            feedback.type === 'success'
              ? 'bg-[#173328] border-[#3d7a60] text-[#c7f0dc]'
              : feedback.type === 'error'
              ? 'bg-[#331c1c] border-[#753c3c] text-[#f4c0bd]'
              : 'bg-[#1e2726] border-[#3a4a47] text-[#c4d4cd]'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#74c69d]" />
          ) : feedback.type === 'error' ? (
            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-[#e07a5f]" />
          ) : (
            <Info className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Main Board + Inspector Split */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* Corkboard Canvas */}
        <div
          ref={boardRef}
          onPointerMove={handleBoardPointerMove}
          onPointerUp={handleBoardPointerUp}
          onClick={() => {
            setSelectedId(null);
            if (!dragLine) setLinkSourceId(null);
          }}
          className="flex-1 relative overflow-auto bg-[#0f1514]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(82, 183, 136, 0.12) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        >
          <div className="relative min-w-[780px] min-h-[540px] w-full h-full">
            {/* Connection Lines SVG */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
              {evidenceConnections.map((conn, idx) => {
                const p1 = posMap[conn.from];
                const p2 = posMap[conn.to];
                if (!p1 || !p2) return null;
                const x1 = p1.x + CARD_W / 2;
                const y1 = p1.y + CARD_H / 2;
                const x2 = p2.x + CARD_W / 2;
                const y2 = p2.y + CARD_H / 2;
                const mx = (x1 + x2) / 2;
                const my = (y1 + y2) / 2;
                return (
                  <g key={`${conn.from}-${conn.to}-${idx}`}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="#52b788"
                      strokeWidth="2"
                      strokeDasharray="5 3"
                    />
                    <rect
                      x={mx - 65}
                      y={my - 10}
                      width="130"
                      height="20"
                      rx="2"
                      fill="#13251f"
                      stroke="#52b788"
                      strokeWidth="1"
                    />
                    <text
                      x={mx}
                      y={my + 4}
                      textAnchor="middle"
                      fill="#cdeee0"
                      fontSize="9.5"
                      fontFamily="monospace"
                    >
                      {conn.label.slice(0, 20)}
                    </text>
                  </g>
                );
              })}

              {dragLine && (
                <line
                  x1={dragLine.x1}
                  y1={dragLine.y1}
                  x2={dragLine.x2}
                  y2={dragLine.y2}
                  stroke="#e9c46a"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
              )}
            </svg>

            {cards.length === 0 ? (
              <div className="p-8 text-xs text-[#7c9087] max-w-md">
                No evidence collected yet. Inspect websites in the Browser, read emails in NexusMail,
                or examine files in File Explorer and Terminal to collect clues onto the board.
              </div>
            ) : (
              cards.map((card) => (
                <EvidenceCard
                  key={card.id}
                  item={card}
                  position={posMap[card.id]}
                  isSelected={selectedId === card.id}
                  isLinkSource={linkSourceId === card.id}
                  onSelect={(id) => setSelectedId(id)}
                  onMove={onMoveCard}
                  onStartLink={handleStartLink}
                  onCompleteLink={(targetId) => {
                    if (linkSourceId && linkSourceId !== targetId) {
                      tryConnect(linkSourceId, targetId);
                    } else {
                      setSelectedId(targetId);
                    }
                  }}
                />
              ))
            )}
          </div>
        </div>

        {/* Side Details Panel */}
        <aside className="lg:w-64 bg-[#161d1d] border-t lg:border-t-0 lg:border-l border-[#2b3634] p-3 overflow-y-auto shrink-0 space-y-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#95d5b2] mb-1.5 flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5" />
              <span>How to Connect</span>
            </h3>
            <p className="text-[11px] text-[#9eb0a7] leading-relaxed">
              Drag cards to organize your timeline. Drag from a card&apos;s <strong>Link</strong>{' '}
              button onto another card (or click Link on two cards) to test a causal connection.
            </p>
          </div>

          {selectedCard && (
            <div className="p-2.5 bg-[#111717] border border-[#32433f] space-y-1.5">
              <div className="text-xs font-bold text-[#e7f3ec]">{selectedCard.title}</div>
              <div className="text-[10px] font-mono-tech text-[#d4a373]">
                Timestamp: {selectedCard.timestamp || 'N/A'}
              </div>
              <p className="text-xs text-[#b7c7bf] leading-relaxed whitespace-pre-line">
                {selectedCard.details || selectedCard.summary}
              </p>
            </div>
          )}

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#95d5b2] mb-2">
              Confirmed Connections
            </h3>
            {evidenceConnections.length === 0 ? (
              <div className="text-[11px] text-[#758a80] italic">No verified links yet.</div>
            ) : (
              <div className="space-y-2">
                {evidenceConnections.map((conn, i) => (
                  <div
                    key={i}
                    className="p-2 bg-[#121a18] border border-[#2d4d40] text-[11px] space-y-0.5"
                  >
                    <div className="font-semibold text-[#a5e2c3]">{conn.label}</div>
                    <div className="text-[#9cb1a7]">{conn.insight}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
