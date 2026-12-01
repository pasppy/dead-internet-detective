import React, { useMemo, useState } from 'react';
import {
  Inbox,
  Send,
  FileEdit,
  Trash2,
  Search,
  Paperclip,
  MailOpen,
  Mail,
  CheckCircle2,
  BookmarkPlus,
} from 'lucide-react';
import { sound } from '../../utils/sound';

const FOLDERS = [
  { id: 'inbox', label: 'Inbox', icon: Inbox },
  { id: 'sent', label: 'Sent', icon: Send },
  { id: 'drafts', label: 'Drafts', icon: FileEdit },
  { id: 'trash', label: 'Recovered / Trash', icon: Trash2 },
];

export function EmailClient({
  emails = [],
  readEmails = [],
  discoveredEvidence = [],
  onReadEmail,
  onCollectEvidence,
}) {
  const [activeFolder, setActiveFolder] = useState('inbox');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(emails[0]?.id || null);
  const [openAttachment, setOpenAttachment] = useState(null);

  const readSet = useMemo(() => new Set(readEmails), [readEmails]);
  const evidenceSet = useMemo(() => new Set(discoveredEvidence), [discoveredEvidence]);

  const filteredEmails = useMemo(() => {
    const q = search.trim().toLowerCase();
    return emails
      .filter((mail) => {
        if (q) {
          return (
            mail.subject.toLowerCase().includes(q) ||
            mail.from.toLowerCase().includes(q) ||
            mail.to.toLowerCase().includes(q) ||
            mail.body.toLowerCase().includes(q) ||
            (mail.attachments || []).some((a) => a.name.toLowerCase().includes(q))
          );
        }
        return (mail.folder || 'inbox') === activeFolder;
      })
      .sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
  }, [emails, activeFolder, search]);

  const selectedEmail =
    emails.find((m) => m.id === selectedId) || filteredEmails[0] || null;

  const handleSelectEmail = (mail) => {
    sound.playClick();
    setSelectedId(mail.id);
    setOpenAttachment(null);
    onReadEmail(mail);
  };

  return (
    <div className="flex flex-col h-full bg-[#151b1b] text-[#dce6e0]">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#1c2424] border-b border-[#0d1111]">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#98d8b7]">
          <Mail className="w-4 h-4" />
          <span>NEXUSMAIL CLIENT v2.4 // ARCHIVED SPOOL</span>
        </div>
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-[#7c9087] absolute left-2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search all folders..."
            className="pl-7 pr-2.5 py-1 bg-[#0e1313] retro-inset text-xs text-[#dce6e0] w-56 focus:outline-none"
          />
        </div>
      </div>

      {/* Main 3-Pane Mail Layout */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row">
        {/* Folders Sidebar */}
        <aside className="md:w-44 bg-[#121717] border-b md:border-b-0 md:border-r border-[#2b3634] p-2 flex md:flex-col gap-1 overflow-x-auto shrink-0">
          {FOLDERS.map((folder) => {
            const Icon = folder.icon;
            const folderEmails = emails.filter((e) => (e.folder || 'inbox') === folder.id);
            const unreadCount = folderEmails.filter((e) => !readSet.has(e.id)).length;
            const active = !search && activeFolder === folder.id;
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSearch('');
                  setActiveFolder(folder.id);
                  setOpenAttachment(null);
                }}
                className={`flex items-center justify-between px-2.5 py-1.5 text-xs cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[#223933] text-[#e8f5ee] border border-[#4a7c69] font-semibold'
                    : 'text-[#9eb0a7] hover:bg-[#1b2323] border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-3.5 h-3.5 text-[#74c69d]" />
                  <span>{folder.label}</span>
                </span>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.2 bg-[#2d5e4c] text-[#dff5ea] text-[10px] font-mono-tech rounded-sm">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Message List */}
        <div className="md:w-72 border-b md:border-b-0 md:border-r border-[#2b3634] bg-[#161d1d] overflow-y-auto max-h-48 md:max-h-none shrink-0">
          {filteredEmails.length === 0 ? (
            <div className="p-4 text-xs text-[#7e9087] italic">No messages match this view.</div>
          ) : (
            filteredEmails.map((mail) => {
              const isRead = readSet.has(mail.id);
              const isSelected = selectedEmail?.id === mail.id;
              return (
                <button
                  key={mail.id}
                  type="button"
                  onClick={() => handleSelectEmail(mail)}
                  className={`w-full text-left p-2.5 border-b border-[#232d2b] cursor-pointer block ${
                    isSelected
                      ? 'bg-[#21332f] border-l-2 border-l-[#52b788]'
                      : 'hover:bg-[#1c2525]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="flex items-center gap-1.5 text-xs truncate">
                      {isRead ? (
                        <MailOpen className="w-3 h-3 text-[#6c8077] shrink-0" />
                      ) : (
                        <Mail className="w-3 h-3 text-[#74c69d] shrink-0" />
                      )}
                      <span className={isRead ? 'text-[#aab9b2]' : 'text-[#eff7f3] font-bold'}>
                        {mail.fromName || mail.from}
                      </span>
                    </span>
                    {mail.attachments?.length > 0 && (
                      <Paperclip className="w-3 h-3 text-[#d4a373] shrink-0" />
                    )}
                  </div>
                  <div
                    className={`text-xs truncate ${
                      isRead ? 'text-[#9eb0a7]' : 'text-[#ffffff] font-semibold'
                    }`}
                  >
                    {mail.subject}
                  </div>
                  <div className="text-[10px] font-mono-tech text-[#758a80] mt-0.5">
                    {mail.timestamp}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Message Detail */}
        <div className="flex-1 min-w-0 bg-[#121717] overflow-y-auto p-4">
          {!selectedEmail ? (
            <div className="h-full flex items-center justify-center text-xs text-[#73867d]">
              Select a message to inspect its contents and headers.
            </div>
          ) : (
            <div className="max-w-2xl space-y-4">
              <div className="border-b border-[#2b3634] pb-3">
                <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                  <h2 className="text-base font-bold text-[#edf5f0]">{selectedEmail.subject}</h2>
                  {selectedEmail.evidenceId && (
                    <button
                      type="button"
                      onClick={() => onCollectEvidence(selectedEmail.evidenceId)}
                      disabled={evidenceSet.has(selectedEmail.evidenceId)}
                      className={`retro-btn px-2.5 py-1 text-xs flex items-center gap-1.5 cursor-pointer ${
                        evidenceSet.has(selectedEmail.evidenceId)
                          ? '!bg-[#1c3d30] text-[#a9e3c6] cursor-default'
                          : ''
                      }`}
                    >
                      {evidenceSet.has(selectedEmail.evidenceId) ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#74c69d]" />
                          <span>Evidence Logged</span>
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="w-3.5 h-3.5 text-[#d4a373]" />
                          <span>Log Email as Evidence</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-[75px_1fr] gap-y-1 text-xs font-mono-tech bg-[#182020] p-2.5 border border-[#283432]">
                  <span className="text-[#7b8f86]">FROM:</span>
                  <span className="text-[#d8e2dc] break-all">{selectedEmail.from}</span>
                  <span className="text-[#7b8f86]">TO:</span>
                  <span className="text-[#d8e2dc] break-all">{selectedEmail.to}</span>
                  <span className="text-[#7b8f86]">DATE:</span>
                  <span className="text-[#e2be8a]">{selectedEmail.timestamp}</span>
                  {selectedEmail.headers && (
                    <>
                      <span className="text-[#7b8f86]">TRACE:</span>
                      <span className="text-[#8da399]">{selectedEmail.headers}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="text-sm leading-relaxed text-[#d7e2dc] whitespace-pre-line font-sans bg-[#161d1d] p-4 border border-[#242e2c]">
                {selectedEmail.body}
              </div>

              {/* Attachments */}
              {Array.isArray(selectedEmail.attachments) && selectedEmail.attachments.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#9db0a7]">
                    Attachments ({selectedEmail.attachments.length})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedEmail.attachments.map((att) => (
                      <button
                        key={att.name}
                        type="button"
                        onClick={() => {
                          sound.playOpen();
                          setOpenAttachment(openAttachment?.name === att.name ? null : att);
                          if (att.evidenceId) onCollectEvidence(att.evidenceId);
                        }}
                        className={`retro-btn px-3 py-1.5 text-xs flex items-center gap-2 cursor-pointer ${
                          openAttachment?.name === att.name ? '!bg-[#214237] border-[#52b788]' : ''
                        }`}
                      >
                        <Paperclip className="w-3.5 h-3.5 text-[#d4a373]" />
                        <span className="font-mono-tech">{att.name}</span>
                        <span className="text-[10px] text-[#8da198]">({att.size || '1 KB'})</span>
                      </button>
                    ))}
                  </div>

                  {openAttachment && (
                    <div className="mt-2 p-3 bg-[#0d1212] border border-[#3a4a47] font-mono-tech text-xs text-[#bce4cf] whitespace-pre-wrap">
                      <div className="text-[11px] text-[#80968c] border-b border-[#25312e] pb-1 mb-2">
                        ATTACHMENT PREVIEW: {openAttachment.name}
                      </div>
                      {openAttachment.content}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
