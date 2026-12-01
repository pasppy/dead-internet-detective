import React, { useEffect, useRef, useState } from 'react';
import {
  executeTerminalCommand,
  listDirectory,
} from '../../game/filesystem/virtualFilesystem';
import { sound } from '../../utils/sound';

export function Terminal({
  fsRoot,
  unlockedFiles,
  terminalHistory = [],
  onCommandExecuted,
  onDiscoverEvidence,
  onUnlockFile,
}) {
  const [cwd, setCwd] = useState('/srv/nexus');
  const [input, setInput] = useState('');
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [lines, setLines] = useState([
    {
      type: 'sys',
      text: 'NEXUS-FORENSIC SHELL v1.9 (read-only virtual mirror mounted at /srv/nexus)',
    },
    {
      type: 'sys',
      text: "Type 'help' for commands, 'ls -la' to list hidden files, or 'find /srv/nexus' to scan.",
    },
  ]);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const runCommand = (rawCmd) => {
    const trimmed = rawCmd.trim();
    const promptLine = `investigator@nexus:${cwd}$ ${rawCmd}`;

    if (!trimmed) {
      setLines((prev) => [...prev, { type: 'cmd', text: promptLine }]);
      return;
    }

    const result = executeTerminalCommand({
      rawInput: trimmed,
      cwd,
      root: fsRoot,
      unlockedFiles,
      history: terminalHistory,
    });

    if (result.clear) {
      setLines([]);
    } else {
      const additions = [{ type: 'cmd', text: promptLine }];
      if (result.output) {
        additions.push({
          type: result.output.includes('command not found') || result.output.includes('ACCESS DENIED')
            ? 'err'
            : 'out',
          text: result.output,
        });
      }
      setLines((prev) => [...prev, ...additions]);
    }

    if (result.output.includes('command not found') || result.output.includes('Incorrect passphrase')) {
      sound.playError();
    } else if (result.unlockedFilePath) {
      sound.playSolve();
    } else {
      sound.playClick();
    }

    setCwd(result.cwd);
    setHistoryIndex(-1);
    onCommandExecuted(trimmed);

    if (result.unlockedFilePath) {
      onUnlockFile(result.unlockedFilePath);
    }
    if (result.discoveredEvidenceIds?.length) {
      result.discoveredEvidenceIds.forEach((evId) => onDiscoverEvidence(evId));
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const cmd = input;
      setInput('');
      runCommand(cmd);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (terminalHistory.length === 0) return;
      const nextIdx =
        historyIndex === -1 ? terminalHistory.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInput(terminalHistory[nextIdx] || '');
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx >= terminalHistory.length) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        setHistoryIndex(nextIdx);
        setInput(terminalHistory[nextIdx] || '');
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const parts = input.split(/\s+/);
      const last = parts[parts.length - 1] || '';
      const entries = listDirectory(fsRoot, cwd, true) || [];
      const matches = entries.filter((item) => item.name.startsWith(last));
      if (matches.length === 1) {
        parts[parts.length - 1] =
          matches[0].type === 'dir' ? `${matches[0].name}/` : matches[0].name;
        setInput(parts.join(' '));
      }
    }
  };

  return (
    <div
      className="flex flex-col h-full bg-[#090d0c] text-[#74c69d] font-mono-tech text-xs"
      onClick={() => inputRef.current?.focus()}
    >
      {/* Quick Reference Bar */}
      <div className="flex flex-wrap items-center gap-1.5 px-2.5 py-1 bg-[#111816] border-b border-[#21302b] text-[11px]">
        <span className="text-[#5e8572]">Quick:</span>
        {['help', 'ls -la', 'cd /srv/nexus', 'find /srv/nexus', 'pwd'].map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              runCommand(cmd);
            }}
            className="px-1.5 py-0.5 bg-[#17231f] border border-[#283d36] text-[#95d5b2] hover:bg-[#1f312b] cursor-pointer"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Output Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-1 leading-5">
        {lines.map((line, i) => (
          <pre
            key={i}
            className={`m-0 whitespace-pre-wrap break-words font-mono-tech ${
              line.type === 'cmd'
                ? 'text-[#cdeae0]'
                : line.type === 'err'
                ? 'text-[#e78a7c]'
                : line.type === 'sys'
                ? 'text-[#89ab9a]'
                : 'text-[#74c69d]'
            }`}
          >
            {line.text}
          </pre>
        ))}

        {/* Active Prompt */}
        <div className="flex items-center gap-1.5 pt-1">
          <span className="text-[#95d5b2] shrink-0">investigator@nexus:{cwd}$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => {
              sound.playKey();
              setInput(e.target.value);
            }}
            onKeyDown={handleKeyDown}
            aria-label="Terminal command input"
            autoFocus
            spellCheck={false}
            autoComplete="off"
            className="flex-1 bg-transparent border-none text-[#e5f5ec] focus:outline-none font-mono-tech caret-[#74c69d]"
          />
        </div>
      </div>
    </div>
  );
}
