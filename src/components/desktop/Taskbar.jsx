import React, { useEffect, useState } from 'react';
import {
  Terminal as TermIcon,
  Volume2,
  VolumeX,
  FolderSearch,
  ShieldAlert,
  Menu,
  CheckCircle2,
} from 'lucide-react';
import { sound } from '../../utils/sound';

export function Taskbar({
  windows,
  activeWindowId,
  onSelectWindow,
  currentChapter,
  chapterTitle,
  evidenceCount,
  totalChapterEvidence,
  objectivesDone,
  objectivesTotal,
  soundEnabled,
  onToggleSound,
  onOpenCaseModal,
  onOpenMenuModal,
}) {
  const [startOpen, setStartOpen] = useState(false);
  const [clock, setClock] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 15000);
    return () => clearInterval(id);
  }, []);

  const openList = Object.values(windows).filter((w) => w.isOpen);

  return (
    <footer className="fixed bottom-0 left-0 right-0 h-10 bg-[#171e1e] border-t-2 border-[#3a4a47] flex items-center justify-between px-2 z-[9000] select-none">
      <div className="flex items-center gap-1.5 min-w-0 flex-1">
        {/* Start / System Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setStartOpen((v) => !v);
            }}
            className="retro-btn px-2.5 h-7 flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#8ce0b5] cursor-pointer"
          >
            <Menu className="w-3.5 h-3.5" />
            <span>NEXUS-OS</span>
          </button>

          {startOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setStartOpen(false)}
              />
              <div className="absolute bottom-9 left-0 w-56 retro-bevel bg-[#182020] p-1 z-50 shadow-2xl">
                <div className="px-2.5 py-1.5 bg-[#1d3530] text-[11px] font-mono-tech text-[#a7d7c0] border-b border-[#0a0d0d] mb-1">
                  INVESTIGATOR SESSION // CH {currentChapter}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStartOpen(false);
                    onOpenCaseModal('briefing');
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-xs hover:bg-[#263834] flex items-center gap-2 cursor-pointer"
                >
                  <FolderSearch className="w-3.5 h-3.5 text-[#74c69d]" />
                  <span>Case Briefing & Hints</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStartOpen(false);
                    onOpenCaseModal('deduction');
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-xs hover:bg-[#263834] flex items-center gap-2 cursor-pointer"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-[#d4a373]" />
                  <span>Submit Chapter Deduction</span>
                </button>
                <div className="my-1 border-t border-[#2d3a37]" />
                <button
                  type="button"
                  onClick={() => {
                    setStartOpen(false);
                    onOpenMenuModal('settings');
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-xs hover:bg-[#263834] cursor-pointer"
                >
                  System Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStartOpen(false);
                    onOpenMenuModal('credits');
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-xs hover:bg-[#263834] text-[#95d5b2] cursor-pointer"
                >
                  Credits &amp; Author
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStartOpen(false);
                    onOpenMenuModal('main_menu');
                  }}
                  className="w-full text-left px-2.5 py-1.5 text-xs hover:bg-[#263834] text-[#e0b384] cursor-pointer"
                >
                  Return to Main Menu
                </button>
              </div>
            </>
          )}
        </div>

        {/* Submit Deduction Quick Action */}
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onOpenCaseModal('deduction');
          }}
          className="retro-btn !bg-[#214237] hover:!bg-[#2a5446] px-2.5 h-7 hidden sm:flex items-center gap-1.5 text-xs text-[#c7eedb] cursor-pointer shrink-0"
          title="Open Chapter Deduction & Objectives"
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[#74c69d]" />
          <span>
            Ch.{currentChapter}: {chapterTitle} ({objectivesDone}/{objectivesTotal})
          </span>
        </button>

        {/* Open Windows */}
        <div className="flex items-center gap-1 overflow-x-auto min-w-0 px-1">
          {openList.map((win) => {
            const Icon = win.icon || TermIcon;
            const active = activeWindowId === win.id && !win.isMinimized;
            return (
              <button
                key={win.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  onSelectWindow(win.id);
                }}
                className={`h-7 px-2.5 flex items-center gap-1.5 text-xs max-w-[155px] truncate cursor-pointer ${
                  active
                    ? 'retro-inset bg-[#243632] text-[#e8f3ed] font-semibold'
                    : 'retro-btn text-[#9fb1a9]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0 text-[#74c69d]" />
                <span className="truncate">{win.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* System Tray */}
      <div className="flex items-center gap-2 pl-2 border-l border-[#2c3835] shrink-0">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onOpenCaseModal('briefing');
          }}
          className="text-[11px] font-mono-tech px-2 py-0.5 bg-[#101616] border border-[#2d3a37] text-[#8bc9a9] hover:border-[#52b788] cursor-pointer"
          title="Discovered Evidence in Current Chapter"
        >
          EV {evidenceCount}/{totalChapterEvidence}
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
          title={soundEnabled ? 'Sound On (Click to Mute)' : 'Muted (Click to Unmute)'}
          className="retro-btn w-7 h-7 flex items-center justify-center cursor-pointer"
        >
          {soundEnabled ? (
            <Volume2 className="w-3.5 h-3.5 text-[#74c69d]" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-[#9e7676]" />
          )}
        </button>

        <div className="hidden md:flex flex-col items-end leading-tight font-mono-tech text-[10px] text-[#9eb0a7] px-1">
          <span>{clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <span>2026-12-01</span>
        </div>
      </div>
    </footer>
  );
}
