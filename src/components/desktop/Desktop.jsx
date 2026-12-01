import React, { useMemo, useState } from 'react';
import {
  Globe,
  Mail,
  FolderOpen,
  Terminal as TermIcon,
  Network,
  BookOpen,
  ShieldAlert,
  Sparkles,
  Volume2,
  Monitor,
} from 'lucide-react';
import { Window } from './Window';
import { Taskbar } from './Taskbar';
import { CasePanelModal } from './CasePanelModal';
import { Browser } from '../browser/Browser';
import { EmailClient } from '../email/EmailClient';
import { FileExplorer } from '../explorer/FileExplorer';
import { Terminal } from '../terminal/Terminal';
import { EvidenceBoard } from '../evidence/EvidenceBoard';
import { Notebook } from '../notebook/Notebook';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { CreditsModal } from '../common/CreditsModal';
import {
  getAvailableEvidence,
  getBonusEvidenceProgress,
  getValidConnectionPairs,
} from '../../game/engine/evidenceManager';
import {
  buildWorldData,
  getChapterObjectivesStatus,
} from '../../game/engine/progression';
import { buildVirtualFilesystem } from '../../game/filesystem/virtualFilesystem';
import { sound } from '../../utils/sound';

const INITIAL_WINDOWS = {
  browser: {
    id: 'browser',
    title: 'NetArchive Browser',
    icon: Globe,
    isOpen: true,
    isMinimized: false,
    isMaximized: false,
    zIndex: 12,
    bounds: { x: 118, y: 24, width: 760, height: 500 },
  },
  mail: {
    id: 'mail',
    title: 'NexusMail v2.4',
    icon: Mail,
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 11,
    bounds: { x: 150, y: 48, width: 740, height: 480 },
  },
  explorer: {
    id: 'explorer',
    title: 'Virtual File Explorer',
    icon: FolderOpen,
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 10,
    bounds: { x: 182, y: 68, width: 730, height: 470 },
  },
  terminal: {
    id: 'terminal',
    title: 'Forensic Terminal',
    icon: TermIcon,
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 9,
    bounds: { x: 214, y: 92, width: 650, height: 400 },
  },
  evidence: {
    id: 'evidence',
    title: 'Evidence Board',
    icon: Network,
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 8,
    bounds: { x: 130, y: 36, width: 820, height: 520 },
  },
  notebook: {
    id: 'notebook',
    title: 'Investigation Notebook',
    icon: BookOpen,
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 7,
    bounds: { x: 245, y: 74, width: 640, height: 440 },
  },
};

export function Desktop({
  chapters,
  gameState,
  onUpdateState,
  onReturnToMenu,
  onUpdateSettings,
  onSolvePuzzle,
  onAdvanceChapter,
  onSubmitChapter5Ending,
}) {
  const [windows, setWindows] = useState(INITIAL_WINDOWS);
  const [topZ, setTopZ] = useState(20);
  const [activeWindowId, setActiveWindowId] = useState('browser');
  const [caseModal, setCaseModal] = useState({ open: true, tab: 'briefing' });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const currentChapterObj =
    chapters.find((c) => c.id === gameState.currentChapter) || chapters[0];

  const world = useMemo(
    () => buildWorldData(chapters, gameState.currentChapter),
    [chapters, gameState.currentChapter]
  );

  const fsRoot = useMemo(
    () => buildVirtualFilesystem(world.fsLayers),
    [world.fsLayers]
  );

  const availableEvidence = useMemo(
    () => getAvailableEvidence(chapters, gameState.currentChapter),
    [chapters, gameState.currentChapter]
  );

  const validConnectionPairs = useMemo(
    () => getValidConnectionPairs(chapters, gameState.currentChapter),
    [chapters, gameState.currentChapter]
  );

  const objectives = useMemo(
    () => getChapterObjectivesStatus(currentChapterObj, gameState),
    [currentChapterObj, gameState]
  );

  const bonusProgress = useMemo(
    () => getBonusEvidenceProgress(chapters, gameState.discoveredEvidence),
    [chapters, gameState.discoveredEvidence]
  );

  const bookmarks = useMemo(() => {
    const list = [];
    for (const [url, pg] of Object.entries(world.pages)) {
      if (pg.bookmark) {
        list.push({ url, label: pg.bookmark });
      }
    }
    return list;
  }, [world.pages]);

  const pushToast = (title, detail) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, detail }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const discoverEvidence = (evId) => {
    if (!evId) return;
    if (gameState.discoveredEvidence.includes(evId)) return;
    const ev = availableEvidence.find((item) => item.id === evId);
    sound.playNotify();
    onUpdateState((prev) => ({
      ...prev,
      discoveredEvidence: prev.discoveredEvidence.includes(evId)
        ? prev.discoveredEvidence
        : [...prev.discoveredEvidence, evId],
    }));
    pushToast(
      ev?.bonus ? 'Bonus Evidence Discovered!' : 'New Evidence Logged',
      ev ? ev.title : evId
    );
  };

  const openOrFocusWindow = (id) => {
    sound.playOpen();
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setActiveWindowId(id);
    setWindows((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        isOpen: true,
        isMinimized: false,
        zIndex: nextZ,
      },
    }));
  };

  const focusWindow = (id) => {
    if (activeWindowId === id) return;
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setActiveWindowId(id);
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], zIndex: nextZ },
    }));
  };

  const handleTaskbarSelect = (id) => {
    const win = windows[id];
    if (!win) return;
    if (win.isMinimized || activeWindowId !== id) {
      openOrFocusWindow(id);
    } else {
      setWindows((prev) => ({
        ...prev,
        [id]: { ...prev[id], isMinimized: true },
      }));
    }
  };

  const handleMoveWindow = (id, x, y) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], bounds: { ...prev[id].bounds, x, y } },
    }));
  };

  const handleResizeWindow = (id, width, height) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], bounds: { ...prev[id].bounds, width, height } },
    }));
  };

  const handleMinimizeWindow = (id) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMinimized: true },
    }));
  };

  const handleToggleMaximize = (id) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMaximized: !prev[id].isMaximized },
    }));
    focusWindow(id);
  };

  const handleCloseWindow = (id) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isOpen: false, isMinimized: false },
    }));
  };

  const currentChapterEvidence = availableEvidence.filter(
    (e) => e.chapter === gameState.currentChapter && !e.bonus
  );
  const discoveredInCurrent = currentChapterEvidence.filter((e) =>
    gameState.discoveredEvidence.includes(e.id)
  );

  const desktopIcons = [
    { id: 'browser', label: 'Browser', icon: Globe, color: 'text-[#8ecae6]' },
    { id: 'mail', label: 'Mail', icon: Mail, color: 'text-[#d4a373]' },
    { id: 'explorer', label: 'File Explorer', icon: FolderOpen, color: 'text-[#e9c46a]' },
    { id: 'terminal', label: 'Terminal', icon: TermIcon, color: 'text-[#74c69d]' },
    { id: 'evidence', label: 'Evidence Board', icon: Network, color: 'text-[#95d5b2]' },
    { id: 'notebook', label: 'Notebook', icon: BookOpen, color: 'text-[#b5c7bf]' },
  ];

  const discoveredItemsList = availableEvidence.filter((e) =>
    gameState.discoveredEvidence.includes(e.id)
  );

  return (
    <div className="relative w-screen h-screen overflow-hidden desktop-surface select-none">
      {/* Desktop Shortcut Grid */}
      <div className="p-3 flex flex-col flex-wrap gap-2 max-h-[calc(100vh-48px)] w-28">
        {desktopIcons.map((app) => {
          const Icon = app.icon;
          return (
            <button
              key={app.id}
              type="button"
              onClick={() => openOrFocusWindow(app.id)}
              className="w-24 p-2 flex flex-col items-center gap-1.5 rounded-sm hover:bg-[#1e2d2a]/75 border border-transparent hover:border-[#3c5952] cursor-pointer text-center"
            >
              <div className="w-10 h-10 retro-bevel bg-[#182120] flex items-center justify-center">
                <Icon className={`w-5 h-5 ${app.color}`} />
              </div>
              <span className="text-[11px] font-medium text-[#dde8e2] drop-shadow leading-tight">
                {app.label}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setCaseModal({ open: true, tab: 'deduction' });
          }}
          className="w-24 p-2 flex flex-col items-center gap-1.5 rounded-sm hover:bg-[#2a2719]/80 border border-transparent hover:border-[#8a6a35] cursor-pointer text-center"
        >
          <div className="w-10 h-10 retro-bevel bg-[#292316] flex items-center justify-center">
            <ShieldAlert className="w-5 h-5 text-[#e9c46a]" />
          </div>
          <span className="text-[11px] font-semibold text-[#f3dfb8] leading-tight">
            Case Deduction
          </span>
        </button>
      </div>

      {/* Subtle Desktop Case Watermark */}
      <div className="fixed bottom-12 right-4 text-right pointer-events-none opacity-45 font-mono-tech text-[11px] text-[#7ea191] hidden sm:block">
        <div>DEAD INTERNET DETECTIVE // CH.{gameState.currentChapter}</div>
        <div>CASE ARCHIVE: NEXUS SYSTEMS (2009)</div>
      </div>

      {/* Toast Notifications */}
      <div className="fixed top-3 right-3 z-[9500] space-y-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="w-72 retro-bevel bg-[#172822] border-[#52b788] p-2.5 shadow-xl pointer-events-auto"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-mono-tech text-[#8ee0b7]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.title}</span>
            </div>
            <div className="text-xs font-semibold text-[#eef7f2] mt-0.5">{t.detail}</div>
          </div>
        ))}
      </div>

      {/* Windows */}
      <Window
        {...windows.browser}
        isFocused={activeWindowId === 'browser'}
        onFocus={focusWindow}
        onMove={handleMoveWindow}
        onResize={handleResizeWindow}
        onMinimize={handleMinimizeWindow}
        onToggleMaximize={handleToggleMaximize}
        onClose={handleCloseWindow}
      >
        <Browser
          pages={world.pages}
          bookmarks={bookmarks}
          discoveredEvidence={gameState.discoveredEvidence}
          onVisitPage={(url, page) => {
            onUpdateState((prev) => ({
              ...prev,
              visitedPages: prev.visitedPages.includes(url)
                ? prev.visitedPages
                : [...prev.visitedPages, url],
            }));
            if (page?.autoEvidenceId) {
              discoverEvidence(page.autoEvidenceId);
            }
          }}
          onInspectSource={(url, page) => {
            onUpdateState((prev) => ({
              ...prev,
              viewedSource: prev.viewedSource.includes(url)
                ? prev.viewedSource
                : [...prev.viewedSource, url],
            }));
            if (page?.sourceEvidenceId) {
              discoverEvidence(page.sourceEvidenceId);
            }
          }}
          onCollectEvidence={discoverEvidence}
        />
      </Window>

      <Window
        {...windows.mail}
        isFocused={activeWindowId === 'mail'}
        onFocus={focusWindow}
        onMove={handleMoveWindow}
        onResize={handleResizeWindow}
        onMinimize={handleMinimizeWindow}
        onToggleMaximize={handleToggleMaximize}
        onClose={handleCloseWindow}
      >
        <EmailClient
          emails={world.emails}
          readEmails={gameState.readEmails}
          discoveredEvidence={gameState.discoveredEvidence}
          onReadEmail={(mail) => {
            onUpdateState((prev) => ({
              ...prev,
              readEmails: prev.readEmails.includes(mail.id)
                ? prev.readEmails
                : [...prev.readEmails, mail.id],
            }));
            if (mail.autoEvidenceId) {
              discoverEvidence(mail.autoEvidenceId);
            }
          }}
          onCollectEvidence={discoverEvidence}
        />
      </Window>

      <Window
        {...windows.explorer}
        isFocused={activeWindowId === 'explorer'}
        onFocus={focusWindow}
        onMove={handleMoveWindow}
        onResize={handleResizeWindow}
        onMinimize={handleMinimizeWindow}
        onToggleMaximize={handleToggleMaximize}
        onClose={handleCloseWindow}
      >
        <FileExplorer
          fsRoot={fsRoot}
          unlockedFiles={gameState.unlockedFiles}
          discoveredEvidence={gameState.discoveredEvidence}
          onInspectFile={(_path, node) => {
            if (node?.autoEvidenceId) {
              discoverEvidence(node.autoEvidenceId);
            }
          }}
          onUnlockFile={(path, node) => {
            onUpdateState((prev) => ({
              ...prev,
              unlockedFiles: prev.unlockedFiles.includes(path)
                ? prev.unlockedFiles
                : [...prev.unlockedFiles, path],
            }));
            if (node?.evidenceId) discoverEvidence(node.evidenceId);
            if (node?.autoEvidenceId) discoverEvidence(node.autoEvidenceId);
            pushToast('File Decrypted', path);
          }}
          onCollectEvidence={discoverEvidence}
        />
      </Window>

      <Window
        {...windows.terminal}
        isFocused={activeWindowId === 'terminal'}
        onFocus={focusWindow}
        onMove={handleMoveWindow}
        onResize={handleResizeWindow}
        onMinimize={handleMinimizeWindow}
        onToggleMaximize={handleToggleMaximize}
        onClose={handleCloseWindow}
      >
        <Terminal
          fsRoot={fsRoot}
          unlockedFiles={gameState.unlockedFiles}
          terminalHistory={gameState.terminalHistory}
          onCommandExecuted={(cmd) => {
            onUpdateState((prev) => ({
              ...prev,
              terminalHistory: [...prev.terminalHistory.slice(-49), cmd],
            }));
          }}
          onDiscoverEvidence={discoverEvidence}
          onUnlockFile={(path) => {
            onUpdateState((prev) => ({
              ...prev,
              unlockedFiles: prev.unlockedFiles.includes(path)
                ? prev.unlockedFiles
                : [...prev.unlockedFiles, path],
            }));
            pushToast('File Decrypted via Terminal', path);
          }}
        />
      </Window>

      <Window
        {...windows.evidence}
        isFocused={activeWindowId === 'evidence'}
        onFocus={focusWindow}
        onMove={handleMoveWindow}
        onResize={handleResizeWindow}
        onMinimize={handleMinimizeWindow}
        onToggleMaximize={handleToggleMaximize}
        onClose={handleCloseWindow}
      >
        <EvidenceBoard
          availableEvidence={availableEvidence}
          discoveredEvidence={gameState.discoveredEvidence}
          evidenceConnections={gameState.evidenceConnections}
          evidencePositions={gameState.evidencePositions}
          validConnectionPairs={validConnectionPairs}
          onMoveCard={(id, x, y) => {
            onUpdateState((prev) => ({
              ...prev,
              evidencePositions: {
                ...prev.evidencePositions,
                [id]: { x, y },
              },
            }));
          }}
          onResetLayout={(cards) => {
            const nextPos = {};
            cards.forEach((c, idx) => {
              nextPos[c.id] = {
                x: 20 + (idx % 3) * 235,
                y: 20 + Math.floor(idx / 3) * 160,
              };
            });
            onUpdateState((prev) => ({ ...prev, evidencePositions: nextPos }));
          }}
          onAddConnection={(conn) => {
            onUpdateState((prev) => ({
              ...prev,
              evidenceConnections: [...prev.evidenceConnections, conn],
            }));
          }}
        />
      </Window>

      <Window
        {...windows.notebook}
        isFocused={activeWindowId === 'notebook'}
        onFocus={focusWindow}
        onMove={handleMoveWindow}
        onResize={handleResizeWindow}
        onMinimize={handleMinimizeWindow}
        onToggleMaximize={handleToggleMaximize}
        onClose={handleCloseWindow}
      >
        <Notebook
          notes={gameState.notes}
          questions={gameState.questions}
          discoveredEvidenceItems={discoveredItemsList}
          objectives={objectives}
          currentChapter={gameState.currentChapter}
          onAddNote={(chapterNum) => {
            const note = {
              id: `note_${Date.now()}`,
              title: `Observation #${gameState.notes.length + 1}`,
              content: '',
              chapter: chapterNum,
              pinned: false,
              updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };
            onUpdateState((prev) => ({ ...prev, notes: [note, ...prev.notes] }));
            return note;
          }}
          onUpdateNote={(id, patch) => {
            onUpdateState((prev) => ({
              ...prev,
              notes: prev.notes.map((n) =>
                n.id === id
                  ? {
                      ...n,
                      ...patch,
                      updatedAt: new Date().toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      }),
                    }
                  : n
              ),
            }));
          }}
          onDeleteNote={(id) => {
            onUpdateState((prev) => ({
              ...prev,
              notes: prev.notes.filter((n) => n.id !== id),
            }));
          }}
          onAddQuestion={(text) => {
            onUpdateState((prev) => ({
              ...prev,
              questions: [
                ...prev.questions,
                { id: `q_${Date.now()}`, text, resolved: false },
              ],
            }));
          }}
          onToggleQuestion={(id) => {
            onUpdateState((prev) => ({
              ...prev,
              questions: prev.questions.map((q) =>
                q.id === id ? { ...q, resolved: !q.resolved } : q
              ),
            }));
          }}
          onDeleteQuestion={(id) => {
            onUpdateState((prev) => ({
              ...prev,
              questions: prev.questions.filter((q) => q.id !== id),
            }));
          }}
        />
      </Window>

      {/* Taskbar */}
      <Taskbar
        windows={windows}
        activeWindowId={activeWindowId}
        onSelectWindow={handleTaskbarSelect}
        currentChapter={gameState.currentChapter}
        chapterTitle={currentChapterObj.title}
        evidenceCount={discoveredInCurrent.length}
        totalChapterEvidence={currentChapterEvidence.length}
        objectivesDone={objectives.filter((o) => o.completed).length}
        objectivesTotal={objectives.length}
        soundEnabled={gameState.settings.soundEnabled}
        onToggleSound={() =>
          onUpdateSettings({ soundEnabled: !gameState.settings.soundEnabled })
        }
        onOpenCaseModal={(tab) => setCaseModal({ open: true, tab })}
        onOpenMenuModal={(mode) => {
          if (mode === 'settings') setSettingsOpen(true);
          else if (mode === 'credits') setCreditsOpen(true);
          else if (mode === 'main_menu') onReturnToMenu();
        }}
      />

      {/* Chapter Briefing & Deduction Modal */}
      <CasePanelModal
        key={`${currentChapterObj.id}-${caseModal.tab}-${caseModal.open}`}
        open={caseModal.open}
        initialTab={caseModal.tab}
        onClose={() => setCaseModal((prev) => ({ ...prev, open: false }))}
        chapter={currentChapterObj}
        objectives={objectives}
        solvedPuzzles={gameState.solvedPuzzles}
        revealedHints={gameState.revealedHints}
        bonusProgress={bonusProgress}
        endingAchieved={gameState.endingAchieved}
        onRevealHint={(puzzleId, level) => {
          onUpdateState((prev) => ({
            ...prev,
            revealedHints: {
              ...prev.revealedHints,
              [puzzleId]: Math.max(prev.revealedHints[puzzleId] || 0, level),
            },
          }));
        }}
        onSolvePuzzle={onSolvePuzzle}
        onAdvanceChapter={() => {
          onAdvanceChapter();
          setCaseModal({ open: true, tab: 'briefing' });
          pushToast('Chapter Unlocked', `Welcome to Chapter ${gameState.currentChapter + 1}`);
        }}
        onSubmitChapter5Ending={onSubmitChapter5Ending}
      />

      {/* Desktop Settings Modal */}
      <Modal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="SYSTEM SETTINGS"
      >
        <div className="space-y-3 text-xs">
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
              <span>Computer-Room Ambient Hum</span>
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
          <div className="flex justify-end pt-2">
            <Button onClick={() => setSettingsOpen(false)}>Close</Button>
          </div>
        </div>
      </Modal>

      {/* Credits Modal */}
      <CreditsModal open={creditsOpen} onClose={() => setCreditsOpen(false)} />
    </div>
  );
}
