import React, { useMemo, useState } from 'react';
import {
  Folder,
  FileText,
  FileCode2,
  Image as ImageIcon,
  Lock,
  Unlock,
  ArrowUp,
  Search,
  Eye,
  EyeOff,
  HardDrive,
  CheckCircle2,
} from 'lucide-react';
import {
  getNodeAtPath,
  listDirectory,
  normalizePath,
  searchFiles,
} from '../../game/filesystem/virtualFilesystem';
import { sound } from '../../utils/sound';

function RetroDiagramImage({ node }) {
  return (
    <div className="space-y-3">
      <div className="bg-[#0b1010] border border-[#334440] p-4 flex flex-col items-center">
        <svg viewBox="0 0 420 210" className="w-full max-w-md border border-[#243330] bg-[#070b0b]">
          {/* Subtle grid */}
          <defs>
            <pattern id="echoGrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#13221f" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="420" height="210" fill="url(#echoGrid)" />
          <text x="14" y="22" fill="#74c69d" fontSize="11" fontFamily="monospace">
            NEXUS TOPOLOGY // ECHO-RELAY SCHEMATIC (REV 2009-11)
          </text>
          {/* Nodes */}
          <rect x="24" y="54" width="96" height="44" fill="#132622" stroke="#52b788" strokeWidth="1.5" />
          <text x="34" y="74" fill="#d8e2dc" fontSize="10" fontFamily="monospace">CORE-WEB-01</text>
          <text x="34" y="88" fill="#84a99a" fontSize="9" fontFamily="monospace">SHUTDOWN NOV 09</text>

          <rect x="162" y="54" width="96" height="44" fill="#132622" stroke="#d4a373" strokeWidth="1.5" />
          <text x="172" y="74" fill="#f2dfc4" fontSize="10" fontFamily="monospace">VAULT-PROXY</text>
          <text x="172" y="88" fill="#d4a373" fontSize="9" fontFamily="monospace">10.44.0.9:8443</text>

          <rect x="300" y="54" width="96" height="44" fill="#2a1919" stroke="#e07a5f" strokeWidth="1.5" strokeDasharray="4 2" />
          <text x="310" y="74" fill="#fbd5cb" fontSize="10" fontFamily="monospace">ECHO-NODE-04</text>
          <text x="310" y="88" fill="#e07a5f" fontSize="9" fontFamily="monospace">STATUS: ACTIVE</text>

          <line x1="120" y1="76" x2="162" y2="76" stroke="#52b788" strokeWidth="1.5" />
          <line x1="258" y1="76" x2="300" y2="76" stroke="#e07a5f" strokeWidth="1.5" strokeDasharray="4 3" />

          {/* Embedded LSB / watermarks clue inside schematic */}
          <rect x="24" y="126" width="372" height="62" fill="#0d1715" stroke="#2d443e" />
          <text x="34" y="146" fill="#74c69d" fontSize="10" fontFamily="monospace">
            WATERMARK_HEX: {node.imageHexNote || '50 52 4f 4a 45 43 54 20 45 43 48 4f'}
          </text>
          <text x="34" y="164" fill="#9fb5ac" fontSize="9.5" fontFamily="monospace">
            OPERATOR_TAG: {node.imageOperatorNote || 'v.krell // keepalive_cron'}
          </text>
          <text x="34" y="179" fill="#d4a373" fontSize="9" fontFamily="monospace">
            [PIXEL CHANNEL COMMENT: {node.imageComment || 'Check /srv/nexus/.echo_staging'}]
          </text>
        </svg>
      </div>
      {node.metadataText && (
        <pre className="p-3 bg-[#0c1111] border border-[#2a3734] font-mono-tech text-xs text-[#9ed4b8] whitespace-pre-wrap">
          {node.metadataText}
        </pre>
      )}
    </div>
  );
}

export function FileExplorer({
  fsRoot,
  unlockedFiles = [],
  discoveredEvidence = [],
  onUnlockFile,
  onInspectFile,
  onCollectEvidence,
}) {
  const [cwd, setCwd] = useState('/srv/nexus');
  const [showHidden, setShowHidden] = useState(false);
  const [selectedPath, setSelectedPath] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [unlockError, setUnlockError] = useState('');

  const unlockedSet = useMemo(() => new Set(unlockedFiles), [unlockedFiles]);
  const evidenceSet = useMemo(() => new Set(discoveredEvidence), [discoveredEvidence]);

  const entries = useMemo(() => {
    return listDirectory(fsRoot, cwd, showHidden) || [];
  }, [fsRoot, cwd, showHidden]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return null;
    return searchFiles(fsRoot, searchQuery, '/srv/nexus');
  }, [fsRoot, searchQuery]);

  const selectedNode = useMemo(() => {
    if (!selectedPath) return null;
    return getNodeAtPath(fsRoot, selectedPath);
  }, [fsRoot, selectedPath]);

  const isLocked =
    selectedNode?.locked && !unlockedSet.has(selectedPath);

  const navigateTo = (nextPath) => {
    sound.playClick();
    setCwd(normalizePath(nextPath, '/'));
    setSelectedPath(null);
    setPasswordInput('');
    setUnlockError('');
  };

  const handleOpenEntry = (entry, overridePath = null) => {
    const fullPath = overridePath || normalizePath(entry.name, cwd);
    if (entry.type === 'dir') {
      navigateTo(fullPath);
      return;
    }
    sound.playOpen();
    setSelectedPath(fullPath);
    setPasswordInput('');
    setUnlockError('');
    if (!entry.locked || unlockedSet.has(fullPath)) {
      onInspectFile(fullPath, entry);
    }
  };

  const handleAttemptUnlock = (e) => {
    e.preventDefault();
    if (!selectedNode || !selectedPath) return;
    const accepted = (selectedNode.acceptedPasswords || [selectedNode.password]).map((p) =>
      String(p).toLowerCase()
    );
    if (accepted.includes(passwordInput.trim().toLowerCase())) {
      sound.playSolve();
      setUnlockError('');
      setPasswordInput('');
      onUnlockFile(selectedPath, selectedNode);
    } else {
      sound.playError();
      setUnlockError('Invalid passphrase. Check clues in related files or source code.');
    }
  };

  const breadcrumbs = cwd === '/' ? ['/'] : ['/', ...cwd.split('/').filter(Boolean)];

  return (
    <div className="flex flex-col h-full bg-[#141a1a] text-[#dce6e0]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 bg-[#1b2323] border-b border-[#0c1010]">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigateTo(cwd === '/' ? '/' : normalizePath('..', cwd))}
            disabled={cwd === '/'}
            className="retro-btn px-2 py-1 text-xs flex items-center gap-1 cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span>Up</span>
          </button>
          <button
            type="button"
            onClick={() => navigateTo('/srv/nexus')}
            className="retro-btn px-2 py-1 text-xs flex items-center gap-1 cursor-pointer"
          >
            <HardDrive className="w-3.5 h-3.5 text-[#74c69d]" />
            <span>/srv/nexus</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setShowHidden((v) => !v);
            }}
            className={`retro-btn px-2 py-1 text-xs flex items-center gap-1 cursor-pointer ${
              showHidden ? '!bg-[#214237] text-[#bfead4]' : ''
            }`}
            title="Toggle hidden dotfiles"
          >
            {showHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Hidden Files</span>
          </button>
        </div>

        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-[#7d9188] absolute left-2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search /srv/nexus..."
            className="pl-7 pr-2.5 py-1 bg-[#0d1212] retro-inset text-xs text-[#dce6e0] w-48 focus:outline-none"
          />
        </div>
      </div>

      {/* Breadcrumb bar */}
      <div className="flex items-center gap-1 px-3 py-1 bg-[#101515] border-b border-[#283330] font-mono-tech text-xs overflow-x-auto">
        {breadcrumbs.map((crumb, idx) => {
          const target =
            idx === 0 ? '/' : '/' + breadcrumbs.slice(1, idx + 1).join('/');
          return (
            <React.Fragment key={target}>
              {idx > 1 && <span className="text-[#5e7168]">/</span>}
              <button
                type="button"
                onClick={() => navigateTo(target)}
                className="text-[#8bc9a9] hover:underline cursor-pointer"
              >
                {crumb === '/' ? 'root/' : crumb}
              </button>
            </React.Fragment>
          );
        })}
      </div>

      {/* Split Pane: File List + Preview */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row">
        {/* File List */}
        <div className="md:w-1/2 border-b md:border-b-0 md:border-r border-[#2b3634] overflow-y-auto max-h-56 md:max-h-none">
          {searchResults ? (
            <div className="p-2 space-y-1">
              <div className="text-[11px] text-[#8da198] px-1 mb-1">
                Search results ({searchResults.length})
              </div>
              {searchResults.map((res) => (
                <button
                  key={res.path}
                  type="button"
                  onClick={() => handleOpenEntry(res.node, res.path)}
                  className="w-full text-left px-2 py-1.5 text-xs hover:bg-[#1e2828] flex items-center justify-between gap-2 border-b border-[#202927] cursor-pointer"
                >
                  <span className="font-mono-tech text-[#bfead4] truncate">{res.path}</span>
                  <span className="text-[10px] text-[#83968d] uppercase">{res.matchType}</span>
                </button>
              ))}
              {searchResults.length === 0 && (
                <div className="p-3 text-xs text-[#788b82] italic">No files matched.</div>
              )}
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#182020] text-[#8ea299] sticky top-0 border-b border-[#2b3634]">
                <tr>
                  <th className="p-2">Name</th>
                  <th className="p-2">Size</th>
                  <th className="p-2">Modified</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => {
                  const fullPath = normalizePath(entry.name, cwd);
                  const entryLocked = entry.locked && !unlockedSet.has(fullPath);
                  const active = selectedPath === fullPath;
                  return (
                    <tr
                      key={entry.name}
                      onClick={() => handleOpenEntry(entry)}
                      className={`border-b border-[#1d2624] cursor-pointer ${
                        active ? 'bg-[#213631]' : 'hover:bg-[#1a2222]'
                      }`}
                    >
                      <td className="p-2 flex items-center gap-2 font-mono-tech">
                        {entry.type === 'dir' ? (
                          <Folder className="w-3.5 h-3.5 text-[#d4a373] shrink-0" />
                        ) : entryLocked ? (
                          <Lock className="w-3.5 h-3.5 text-[#e07a5f] shrink-0" />
                        ) : entry.kind === 'image' ? (
                          <ImageIcon className="w-3.5 h-3.5 text-[#8ecae6] shrink-0" />
                        ) : entry.kind === 'code' ? (
                          <FileCode2 className="w-3.5 h-3.5 text-[#74c69d] shrink-0" />
                        ) : (
                          <FileText className="w-3.5 h-3.5 text-[#b5c7bf] shrink-0" />
                        )}
                        <span className={entry.name.startsWith('.') ? 'text-[#e2be8a]' : ''}>
                          {entry.type === 'dir' ? `${entry.name}/` : entry.name}
                        </span>
                      </td>
                      <td className="p-2 font-mono-tech text-[#899d94]">
                        {entry.type === 'dir' ? '<DIR>' : entry.size || '1 KB'}
                      </td>
                      <td className="p-2 font-mono-tech text-[#899d94] whitespace-nowrap">
                        {entry.modified || '2009-11-14'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* File Preview & Metadata */}
        <div className="md:w-1/2 bg-[#0f1414] overflow-y-auto p-3 flex flex-col gap-3">
          {!selectedNode ? (
            <div className="h-full flex items-center justify-center text-xs text-[#73867d] text-center p-4">
              Select a file to inspect its contents and metadata.
              <br />
              Tip: Toggle "Hidden Files" to reveal dot-prefixed directories and logs.
            </div>
          ) : (
            <>
              {/* Metadata Header */}
              <div className="p-2.5 bg-[#171f1f] border border-[#2b3734] text-xs font-mono-tech space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#a7e3c5] truncate">{selectedPath}</span>
                  {selectedNode.evidenceId && !isLocked && (
                    <button
                      type="button"
                      onClick={() => onCollectEvidence(selectedNode.evidenceId)}
                      disabled={evidenceSet.has(selectedNode.evidenceId)}
                      className="retro-btn px-2 py-0.5 text-[11px] flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3 text-[#74c69d]" />
                      <span>
                        {evidenceSet.has(selectedNode.evidenceId) ? 'Logged' : 'Log Evidence'}
                      </span>
                    </button>
                  )}
                </div>
                <div className="text-[11px] text-[#8da198] flex flex-wrap gap-x-4 gap-y-0.5">
                  <span>Owner: {selectedNode.owner || 'nexus'}</span>
                  <span>Perms: {selectedNode.permissions || '-rw-r--r--'}</span>
                  <span>
                    Modified: <strong className="text-[#e2be8a]">{selectedNode.modified}</strong>
                  </span>
                </div>
              </div>

              {isLocked ? (
                <form
                  onSubmit={handleAttemptUnlock}
                  className="p-4 bg-[#171e1e] border border-[#523232] space-y-3"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#eb9b88]">
                    <Lock className="w-4 h-4" />
                    <span>Encrypted File — Passphrase Required</span>
                  </div>
                  <p className="text-xs text-[#aab9b2]">
                    {selectedNode.unlockHint ||
                      'Locate the passphrase hidden in related logs, hex strings, or developer notes.'}
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter passphrase..."
                      className="flex-1 px-2.5 py-1.5 bg-[#0c1010] retro-inset font-mono-tech text-xs text-[#dce6e0] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="retro-btn !bg-[#234d3e] px-3 py-1.5 text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      <span>Decrypt</span>
                    </button>
                  </div>
                  {unlockError && (
                    <div className="text-xs text-[#f28482]">{unlockError}</div>
                  )}
                </form>
              ) : selectedNode.kind === 'image' ? (
                <RetroDiagramImage node={selectedNode} />
              ) : (
                <div className="bg-[#0b0f0f] border border-[#26322f] p-2.5 font-mono-tech text-xs leading-5 overflow-x-auto">
                  {(selectedNode.content || '').split('\n').map((line, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="w-6 text-right text-[#4e6159] select-none shrink-0">
                        {i + 1}
                      </span>
                      <pre className="m-0 whitespace-pre-wrap break-all text-[#cde3d7]">
                        {line}
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
