import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Trash2,
  Pin,
  HelpCircle,
  CheckSquare,
  Square,
  ListChecks,
  Binary,
} from 'lucide-react';
import { sound } from '../../utils/sound';

export function Notebook({
  notes = [],
  questions = [],
  discoveredEvidenceItems = [],
  objectives = [],
  currentChapter,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onAddQuestion,
  onToggleQuestion,
  onDeleteQuestion,
}) {
  const [tab, setTab] = useState('notes');
  const [selectedNoteId, setSelectedNoteId] = useState(notes[0]?.id || null);
  const [newQuestion, setNewQuestion] = useState('');
  const [decoderMode, setDecoderMode] = useState('hex');
  const [decoderInput, setDecoderInput] = useState('');

  const decodeValue = () => {
    const raw = decoderInput.trim();
    if (!raw) return '';
    try {
      if (decoderMode === 'hex') {
        const cleaned = raw.replace(/[^0-9a-fA-F]/g, '');
        if (cleaned.length % 2 !== 0 || cleaned.length === 0) return '[Invalid hex byte sequence]';
        let out = '';
        for (let i = 0; i < cleaned.length; i += 2) {
          out += String.fromCharCode(parseInt(cleaned.slice(i, i + 2), 16));
        }
        return out;
      }
      const bytes = Uint8Array.from(atob(raw), (c) => c.charCodeAt(0));
      return new TextDecoder().decode(bytes);
    } catch {
      return '[Unable to decode input — verify format]';
    }
  };

  const activeNote = notes.find((n) => n.id === selectedNoteId) || notes[0] || null;

  const handleCreateNote = () => {
    sound.playClick();
    const created = onAddNote(currentChapter);
    if (created) setSelectedNoteId(created.id);
  };

  return (
    <div className="flex flex-col h-full bg-[#151b1b] text-[#dce6e0]">
      {/* Tab Bar */}
      <div className="flex items-center gap-1 px-2.5 py-1.5 bg-[#1b2323] border-b border-[#0d1111]">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setTab('notes');
          }}
          className={`retro-btn px-2.5 py-1 text-xs flex items-center gap-1.5 cursor-pointer ${
            tab === 'notes' ? '!bg-[#214237] text-[#dff5ea]' : ''
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Field Notes ({notes.length})</span>
        </button>
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setTab('questions');
          }}
          className={`retro-btn px-2.5 py-1 text-xs flex items-center gap-1.5 cursor-pointer ${
            tab === 'questions' ? '!bg-[#214237] text-[#dff5ea]' : ''
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Open Questions ({questions.filter((q) => !q.resolved).length})</span>
        </button>
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setTab('evidence');
          }}
          className={`retro-btn px-2.5 py-1 text-xs flex items-center gap-1.5 cursor-pointer ${
            tab === 'evidence' ? '!bg-[#214237] text-[#dff5ea]' : ''
          }`}
        >
          <ListChecks className="w-3.5 h-3.5" />
          <span>Case Log ({discoveredEvidenceItems.length})</span>
        </button>
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setTab('decoder');
          }}
          className={`retro-btn px-2.5 py-1 text-xs flex items-center gap-1.5 cursor-pointer ${
            tab === 'decoder' ? '!bg-[#214237] text-[#dff5ea]' : ''
          }`}
        >
          <Binary className="w-3.5 h-3.5" />
          <span>Forensic Decoder</span>
        </button>
      </div>

      {/* Tab Content */}
      {tab === 'notes' && (
        <div className="flex-1 min-h-0 flex flex-col sm:flex-row">
          {/* Note List */}
          <div className="sm:w-52 bg-[#111717] border-b sm:border-b-0 sm:border-r border-[#2b3634] flex flex-col max-h-44 sm:max-h-none">
            <div className="p-2 border-b border-[#25302e]">
              <button
                type="button"
                onClick={handleCreateNote}
                className="retro-btn !bg-[#1f4d3e] w-full py-1 text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Observation</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {[...notes]
                .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)))
                .map((note) => (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setSelectedNoteId(note.id);
                    }}
                    className={`w-full text-left p-2.5 border-b border-[#202927] cursor-pointer ${
                      activeNote?.id === note.id
                        ? 'bg-[#21332f] border-l-2 border-l-[#52b788]'
                        : 'hover:bg-[#192121]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold truncate text-[#e6f2ec]">
                        {note.title || 'Untitled Note'}
                      </span>
                      {note.pinned && <Pin className="w-3 h-3 text-[#d4a373] shrink-0" />}
                    </div>
                    <div className="text-[10px] font-mono-tech text-[#7b9086] mt-0.5">
                      Ch.{note.chapter} // {note.updatedAt}
                    </div>
                  </button>
                ))}
            </div>
          </div>

          {/* Note Editor */}
          <div className="flex-1 flex flex-col p-3 bg-[#141a1a] min-h-0">
            {!activeNote ? (
              <div className="text-xs text-[#7c9087] m-auto">Create a note to record clues.</div>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="text"
                    value={activeNote.title}
                    onChange={(e) => onUpdateNote(activeNote.id, { title: e.target.value })}
                    placeholder="Note title..."
                    className="flex-1 px-2.5 py-1 bg-[#0d1212] retro-inset text-sm font-semibold text-[#ebf5f0] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onUpdateNote(activeNote.id, { pinned: !activeNote.pinned });
                    }}
                    className={`retro-btn px-2 py-1 text-xs flex items-center gap-1 cursor-pointer ${
                      activeNote.pinned ? '!bg-[#4a3723] text-[#f5dec1]' : ''
                    }`}
                    title="Pin / Unpin note"
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                  {notes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onDeleteNote(activeNote.id);
                        setSelectedNoteId(null);
                      }}
                      className="retro-btn !bg-[#4a2121] px-2 py-1 text-xs cursor-pointer"
                      title="Delete note"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <textarea
                  value={activeNote.content}
                  onChange={(e) => onUpdateNote(activeNote.id, { content: e.target.value })}
                  placeholder="Write observations, decoded strings, timestamps, hypotheses..."
                  className="flex-1 w-full p-3 bg-[#0d1212] retro-inset font-mono-tech text-xs leading-relaxed text-[#cfe3d8] resize-none focus:outline-none"
                />
              </>
            )}
          </div>
        </div>
      )}

      {tab === 'questions' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#131919]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newQuestion.trim()) return;
              sound.playClick();
              onAddQuestion(newQuestion.trim());
              setNewQuestion('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="Track an unanswered question or lead..."
              className="flex-1 px-2.5 py-1.5 bg-[#0c1111] retro-inset text-xs text-[#dce6e0] focus:outline-none"
            />
            <button
              type="submit"
              className="retro-btn !bg-[#1f4d3e] px-3 py-1.5 text-xs cursor-pointer"
            >
              Add Lead
            </button>
          </form>

          <div className="space-y-1.5">
            {questions.map((q) => (
              <div
                key={q.id}
                className="flex items-center justify-between gap-2 p-2.5 bg-[#182020] border border-[#2b3835]"
              >
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onToggleQuestion(q.id);
                  }}
                  className="flex items-center gap-2 text-left text-xs flex-1 cursor-pointer"
                >
                  {q.resolved ? (
                    <CheckSquare className="w-4 h-4 text-[#74c69d] shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-[#d4a373] shrink-0" />
                  )}
                  <span className={q.resolved ? 'line-through text-[#7c9087]' : 'text-[#e3eee8]'}>
                    {q.text}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onDeleteQuestion(q.id);
                  }}
                  aria-label="Delete question"
                  className="text-[#8a7070] hover:text-[#e07a5f] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'evidence' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-5 bg-[#131919]">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#95d5b2] mb-2">
              Chapter {currentChapter} Objectives
            </h3>
            <div className="space-y-1.5">
              {objectives.map((obj) => (
                <div
                  key={obj.id}
                  className="flex items-center gap-2 text-xs p-2 bg-[#171f1f] border border-[#283431]"
                >
                  {obj.completed ? (
                    <CheckSquare className="w-4 h-4 text-[#74c69d] shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-[#6d8279] shrink-0" />
                  )}
                  <span className={obj.completed ? 'text-[#a5cbb8]' : 'text-[#dce6e0]'}>
                    {obj.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#d4a373] mb-2">
              Collected Evidence ({discoveredEvidenceItems.length})
            </h3>
            {discoveredEvidenceItems.length === 0 ? (
              <div className="text-xs text-[#7c9087] italic">No evidence logged yet.</div>
            ) : (
              <div className="space-y-2">
                {discoveredEvidenceItems.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-2.5 bg-[#171f1f] border border-[#2a3734] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#e7f3ec]">{ev.title}</span>
                      <span className="font-mono-tech text-[10px] text-[#88a196]">
                        CH.{ev.chapter} // {ev.timestamp}
                      </span>
                    </div>
                    <p className="text-[#a8bab1]">{ev.summary}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'decoder' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#131919]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#95d5b2]">
              Offline Forensic Decoder (Hex / Base64)
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setDecoderMode('hex')}
                className={`retro-btn px-2.5 py-1 text-xs cursor-pointer ${
                  decoderMode === 'hex' ? '!bg-[#214237] text-[#dff5ea]' : ''
                }`}
              >
                Hex &rarr; ASCII
              </button>
              <button
                type="button"
                onClick={() => setDecoderMode('base64')}
                className={`retro-btn px-2.5 py-1 text-xs cursor-pointer ${
                  decoderMode === 'base64' ? '!bg-[#214237] text-[#dff5ea]' : ''
                }`}
              >
                Base64 &rarr; Text
              </button>
            </div>
          </div>

          <textarea
            value={decoderInput}
            onChange={(e) => setDecoderInput(e.target.value)}
            placeholder={
              decoderMode === 'hex'
                ? 'Paste hexadecimal bytes (e.g., 50 52 4f 4a 45 43 54)...'
                : 'Paste Base64 string...'
            }
            rows={4}
            className="w-full p-2.5 bg-[#0c1111] retro-inset font-mono-tech text-xs text-[#dce6e0] focus:outline-none"
          />

          <div className="p-3 bg-[#0c1111] border border-[#2d3e39] font-mono-tech text-xs text-[#95d5b2] min-h-[64px] whitespace-pre-wrap break-all">
            {decoderInput.trim() ? decodeValue() : 'Decoded output will appear here.'}
          </div>
        </div>
      )}
    </div>
  );
}
