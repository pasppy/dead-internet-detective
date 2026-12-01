import React, { useState } from 'react';
import {
  Play,
  RotateCcw,
  FolderOpen,
  Settings,
  Info,
  Terminal,
  AlertTriangle,
  Volume2,
  Monitor,
} from 'lucide-react';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

export function MainMenu({
  hasSavedProgress,
  gameState,
  chapters,
  onContinue,
  onNewGame,
  onResetProgress,
  onUpdateSettings,
}) {
  const [modalMode, setModalMode] = useState(null); // 'cases' | 'settings' | 'credits' | 'confirm_reset' | 'confirm_new'

  const completedSet = new Set(gameState.completedChapters || []);

  return (
    <div className="min-h-screen desktop-surface flex items-center justify-center p-4">
      <div className="w-full max-w-3xl retro-bevel bg-[#161c1c] shadow-2xl overflow-hidden">
        {/* Retro Title Strip */}
        <div className="px-4 py-2 bg-[#1d3530] border-b border-[#0a0d0d] flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono-tech text-xs text-[#9ee3c0]">
            <Terminal className="w-4 h-4" />
            <span>FORENSIC_ENV // NEXUS_ARCHIVE_2009.IMG</span>
          </div>
          <span className="font-mono-tech text-[11px] text-[#80a998]">v1.0 // LOCAL</span>
        </div>

        <div className="p-6 md:p-8 grid md:grid-cols-[1.35fr_1fr] gap-6">
          {/* Left: Story Introduction */}
          <div className="space-y-4">
            <div>
              <div className="font-mono-tech text-xs tracking-widest text-[#d4a373] mb-1">
                CASE #2026-09 // DIGITAL ARCHAEOLOGY MYSTERY
              </div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#edf5f0] font-mono-tech">
                DEAD INTERNET DETECTIVE
              </h1>
            </div>

            <div className="p-4 bg-[#101515] retro-inset text-xs md:text-sm leading-relaxed text-[#c6d6ce] space-y-3">
              <p>
                <strong>2026.</strong> An encrypted package arrives from an anonymous sender.
                Inside is an offline mirror of <code className="text-[#8ee0b7]">nexus-systems.local</code> —
                the website of a software company that officially shut down in November 2009.
              </p>
              <p>
                Router telemetry tells a different story: servers in the NEXUS subnet kept
                transmitting packets for months after the doors were locked.
              </p>
              <p className="text-[#e2be8a]">
                Inspect the archived web pages, emails, file systems, and source code. Connect the
                evidence and uncover who hid the truth.
              </p>
            </div>

            {gameState.endingAchieved && (
              <div className="px-3 py-2 bg-[#172f26] border border-[#52b788] text-xs text-[#cdeee0] font-mono-tech">
                LAST ENDING ACHIEVED: {gameState.endingAchieved.toUpperCase()}
              </div>
            )}
          </div>

          {/* Right: Menu Controls */}
          <div className="flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              {hasSavedProgress && (
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full justify-start"
                  onClick={onContinue}
                >
                  <Play className="w-4 h-4" />
                  <span>Continue Investigation (Ch. {gameState.currentChapter})</span>
                </Button>
              )}

              <Button
                variant={hasSavedProgress ? 'default' : 'primary'}
                size="lg"
                className="w-full justify-start"
                onClick={() => {
                  if (hasSavedProgress) {
                    setModalMode('confirm_new');
                  } else {
                    onNewGame();
                  }
                }}
              >
                <Terminal className="w-4 h-4" />
                <span>New Investigation</span>
              </Button>

              <Button
                size="lg"
                className="w-full justify-start"
                onClick={() => setModalMode('cases')}
              >
                <FolderOpen className="w-4 h-4 text-[#d4a373]" />
                <span>Case Files ({completedSet.size}/5 Solved)</span>
              </Button>

              <Button
                size="lg"
                className="w-full justify-start"
                onClick={() => setModalMode('settings')}
              >
                <Settings className="w-4 h-4 text-[#8ecae6]" />
                <span>Settings</span>
              </Button>

              <Button
                size="lg"
                className="w-full justify-start"
                onClick={() => setModalMode('credits')}
              >
                <Info className="w-4 h-4 text-[#95d5b2]" />
                <span>Credits</span>
              </Button>
            </div>

            {hasSavedProgress && (
              <Button
                variant="danger"
                size="sm"
                className="w-full justify-center"
                onClick={() => setModalMode('confirm_reset')}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Saved Progress</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Case Files Modal */}
      <Modal
        open={modalMode === 'cases'}
        onClose={() => setModalMode(null)}
        title="CASE FILES // CHAPTER ARCHIVE"
      >
        <div className="space-y-2.5">
          {chapters.map((ch) => {
            const unlocked = ch.id <= gameState.currentChapter;
            const solved = completedSet.has(ch.id);
            return (
              <div
                key={ch.id}
                className={`p-3 border text-xs ${
                  unlocked
                    ? 'bg-[#121818] border-[#354844]'
                    : 'bg-[#101414] border-[#222b29] opacity-60'
                }`}
              >
                <div className="flex items-center justify-between font-bold mb-1">
                  <span className="text-[#e7f3ec]">
                    Chapter {ch.id}: {ch.title}
                  </span>
                  <span className="font-mono-tech text-[11px] text-[#95d5b2]">
                    {solved ? 'SOLVED' : unlocked ? 'ACTIVE' : 'LOCKED'}
                  </span>
                </div>
                <p className="text-[#9cb0a7]">
                  {unlocked ? ch.shortSummary : 'Solve the preceding chapter to decrypt this dossier.'}
                </p>
              </div>
            );
          })}
        </div>
      </Modal>

      {/* Settings Modal */}
      <Modal
        open={modalMode === 'settings'}
        onClose={() => setModalMode(null)}
        title="SYSTEM SETTINGS"
      >
        <div className="space-y-4 text-xs">
          <label className="flex items-center justify-between p-3 bg-[#121717] border border-[#2d3a37] cursor-pointer">
            <span className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-[#74c69d]" />
              <span>UI & Investigation Sound Effects</span>
            </span>
            <input
              type="checkbox"
              checked={gameState.settings.soundEnabled}
              onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
              className="accent-[#52b788]"
            />
          </label>

          <label className="flex items-center justify-between p-3 bg-[#121717] border border-[#2d3a37] cursor-pointer">
            <span className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-[#d4a373]" />
              <span>Subtle Computer-Room Ambient Hum</span>
            </span>
            <input
              type="checkbox"
              checked={gameState.settings.ambientEnabled}
              onChange={(e) => onUpdateSettings({ ambientEnabled: e.target.checked })}
              className="accent-[#52b788]"
            />
          </label>

          <label className="flex items-center justify-between p-3 bg-[#121717] border border-[#2d3a37] cursor-pointer">
            <span className="flex items-center gap-2">
              <Monitor className="w-4 h-4 text-[#8ecae6]" />
              <span>CRT Scanlines Overlay</span>
            </span>
            <input
              type="checkbox"
              checked={gameState.settings.scanlinesEnabled}
              onChange={(e) => onUpdateSettings({ scanlinesEnabled: e.target.checked })}
              className="accent-[#52b788]"
            />
          </label>
        </div>
      </Modal>

      {/* Credits Modal */}
      <Modal
        open={modalMode === 'credits'}
        onClose={() => setModalMode(null)}
        title="CREDITS // DEAD INTERNET DETECTIVE"
      >
        <div className="space-y-3 text-xs leading-relaxed text-[#c6d6ce]">
          <p className="font-bold text-[#95d5b2] text-sm">Dead Internet Detective</p>
          <p>
            A browser-based digital archaeology mystery built with React, Vite, Tailwind CSS,
            Lucide icons, procedural Web Audio synthesis, and LocalStorage persistence.
          </p>
          <p className="text-[#94a89f]">
            All websites, emails, servers, logs, and organizations in this game are fictional and
            execute purely inside a client-side sandbox.
          </p>
        </div>
      </Modal>

      {/* Reset / New Confirmation Modal */}
      <Modal
        open={modalMode === 'confirm_reset' || modalMode === 'confirm_new'}
        onClose={() => setModalMode(null)}
        title="CONFIRM PROGRESS RESET"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-start gap-2.5 p-3 bg-[#2e1c1c] border border-[#6e3a3a] text-[#f5d2cf]">
            <AlertTriangle className="w-5 h-5 shrink-0 text-[#e07a5f]" />
            <p>
              This will permanently erase your saved chapter progress, collected evidence, board
              connections, and investigation notes in LocalStorage.
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setModalMode(null)}>Cancel</Button>
            <Button
              variant="danger"
              onClick={() => {
                setModalMode(null);
                if (modalMode === 'confirm_new') {
                  onResetProgress();
                  onNewGame();
                } else {
                  onResetProgress();
                }
              }}
            >
              Confirm Erase & Reset
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
