import React, { useMemo, useState } from 'react';
import { Search, Code2, AlertTriangle, FileText } from 'lucide-react';

/**
 * Syntax-highlights HTML/JS source code lines with search & comment highlighting.
 */
export function SourceInspector({ url, sourceCode = '', onClose }) {
  const [searchTerm, setSearchTerm] = useState('');
  const lines = useMemo(() => sourceCode.split('\n'), [sourceCode]);

  const matchCount = useMemo(() => {
    if (!searchTerm.trim()) return 0;
    const q = searchTerm.toLowerCase();
    return lines.filter((l) => l.toLowerCase().includes(q)).length;
  }, [lines, searchTerm]);

  const renderLine = (line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('<!--') || trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
      return <span className="text-[#d4a373] bg-[#2c2418]/70 px-0.5">{line}</span>;
    }
    if (line.includes('<!--') && line.includes('-->')) {
      const idx = line.indexOf('<!--');
      return (
        <>
          <span className="text-[#8fc1b5]">{line.slice(0, idx)}</span>
          <span className="text-[#e9c46a] bg-[#362c14] px-0.5 font-semibold">{line.slice(idx)}</span>
        </>
      );
    }
    if (/const |let |var |function |return |fetch|btoa|atob/.test(line)) {
      return <span className="text-[#95d5b2]">{line}</span>;
    }
    if (/^\s*<\/?[a-zA-Z0-9-]+/.test(line)) {
      return <span className="text-[#8ecae6]">{line}</span>;
    }
    return <span className="text-[#cdd8d3]">{line}</span>;
  };

  return (
    <div className="flex flex-col h-full bg-[#0d1212] text-[#d8e2dc] font-mono-tech text-xs border-t-2 border-[#3a4a47]">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-[#192222] border-b border-[#2c3835]">
        <div className="flex items-center gap-2">
          <Code2 className="w-3.5 h-3.5 text-[#74c69d]" />
          <span className="font-semibold text-[#b7e4c7]">SOURCE INSPECTOR:</span>
          <span className="text-[#9eb0a7] truncate max-w-[240px]">{url}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex items-center">
            <Search className="w-3 h-3 text-[#7d9188] absolute left-2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Find in source..."
              className="pl-6 pr-2 py-0.5 bg-[#0e1414] border border-[#32423f] text-xs text-[#dce6e0] focus:outline-none focus:border-[#52b788] w-40"
            />
          </div>
          {searchTerm && (
            <span className="text-[11px] text-[#9eb0a7]">{matchCount} lines</span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="retro-btn px-2 py-0.5 text-[11px] cursor-pointer"
          >
            Close Source
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-2 leading-5">
        {lines.map((line, i) => {
          const isMatch =
            searchTerm.trim() && line.toLowerCase().includes(searchTerm.toLowerCase());
          return (
            <div
              key={i}
              className={`flex gap-3 px-1 ${isMatch ? 'bg-[#2a4a3e]/60' : 'hover:bg-[#171f1f]'}`}
            >
              <span className="w-8 text-right text-[#566962] select-none shrink-0">
                {i + 1}
              </span>
              <pre className="whitespace-pre-wrap break-all m-0 font-mono-tech">
                {renderLine(line)}
              </pre>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Renders an authentic early-2000s web page from structured JSON blocks.
 */
export function WebPage({ page, url, onNavigate, onCollectEvidence, discoveredEvidence = [] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const discoveredSet = new Set(discoveredEvidence);

  if (!page) {
    const isExternal =
      url &&
      !url.startsWith('nexus-systems.local') &&
      !url.startsWith('forum.nexus-systems.local') &&
      !url.startsWith('archive.nexus-systems.local') &&
      !url.startsWith('node-04.nexus-systems.local') &&
      !url.startsWith('about:');

    return (
      <div className="p-8 bg-[#f3f4f1] text-[#1d2220] h-full overflow-auto font-sans">
        <div className="max-w-xl mx-auto border-2 border-[#8c9692] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-[#8b2626] font-bold text-lg mb-2">
            <AlertTriangle className="w-5 h-5" />
            <span>
              {isExternal
                ? '403 // EXTERNAL NETWORK DISABLED'
                : '404 // ARCHIVE SNAPSHOT NOT FOUND'}
            </span>
          </div>
          <p className="text-sm text-[#39423f] mb-4">
            {isExternal
              ? `The requested address (${url}) points outside the isolated 2009 forensic mirror. Live outbound internet access is blocked inside the investigation environment.`
              : `No cached snapshot exists in the local archive for "${url}". Check the URL spelling or inspect HTML comments and bookmarks for valid internal paths.`}
          </p>
          <div className="border-t border-[#d6dcd9] pt-3 flex gap-3 text-xs">
            <button
              type="button"
              onClick={() => onNavigate('nexus-systems.local')}
              className="px-3 py-1 bg-[#e4e9e6] border border-[#8c9692] hover:bg-[#d5ddd9] cursor-pointer font-semibold"
            >
              Return to nexus-systems.local
            </button>
          </div>
        </div>
      </div>
    );
  }

  const filterEmployee = (emp) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      emp.name.toLowerCase().includes(q) ||
      emp.username.toLowerCase().includes(q) ||
      emp.department.toLowerCase().includes(q) ||
      emp.role.toLowerCase().includes(q)
    );
  };

  return (
    <div className="retro-web-canvas h-full overflow-auto">
      {/* Classic 2000s Top Banner */}
      <div className="bg-gradient-to-r from-[#173642] via-[#214b59] to-[#173642] text-white px-4 py-3 border-b-4 border-[#c98a3d]">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-base font-bold tracking-wider font-mono-tech">
              {page.siteName || 'NEXUS SYSTEMS INC.'}
            </div>
            <div className="text-[11px] text-[#b4d1db]">
              {page.siteTagline || 'Distributed Memory & Archival Infrastructure — Est. 2001'}
            </div>
          </div>
          <div className="text-[11px] font-mono-tech bg-[#0e222a] px-2 py-1 border border-[#406d7d] text-[#a9d6e5]">
            ARCHIVE SNAPSHOT: {page.snapshotDate || '2009-11-12'}
          </div>
        </div>

        {/* Classic Navigation Bar */}
        {Array.isArray(page.navLinks) && page.navLinks.length > 0 && (
          <nav className="max-w-4xl mx-auto mt-2.5 flex flex-wrap gap-1.5 text-xs">
            {page.navLinks.map((link) => (
              <button
                key={link.url}
                type="button"
                onClick={() => onNavigate(link.url)}
                className={`px-2.5 py-1 border cursor-pointer ${
                  url === link.url
                    ? 'bg-[#f0f2ef] text-[#173642] border-[#f0f2ef] font-bold'
                    : 'bg-[#122a33] text-[#d5e8ef] border-[#3d6878] hover:bg-[#1e4351]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>
        )}
      </div>

      {/* Main Content Container */}
      <div className="max-w-4xl mx-auto p-4 md:p-6">
        <div className="bg-white border border-[#b9c2be] shadow-sm p-5">
          {page.noticeBanner && (
            <div className="mb-4 px-3 py-2 bg-[#fdf3dc] border border-[#cfa85b] text-[#5c4311] text-xs font-medium">
              {page.noticeBanner}
            </div>
          )}

          <h1 className="text-xl font-bold text-[#173642] border-b-2 border-[#d4dcd8] pb-2 mb-3">
            {page.title}
          </h1>

          {page.subtitle && (
            <p className="text-xs text-[#55635e] mb-4 font-mono-tech">{page.subtitle}</p>
          )}

          {/* Paragraphs / HTML-like content blocks */}
          {Array.isArray(page.sections) &&
            page.sections.map((sec, idx) => (
              <div key={idx} className="mb-4">
                {sec.heading && (
                  <h2 className="text-sm font-bold text-[#214b59] uppercase tracking-wide mb-1.5">
                    {sec.heading}
                  </h2>
                )}
                {sec.body && (
                  <p className="text-sm leading-relaxed text-[#252d2a] whitespace-pre-line">
                    {sec.body}
                  </p>
                )}
                {sec.code && (
                  <pre className="mt-2 p-3 bg-[#f4f6f4] border border-[#c8d1cd] font-mono-tech text-xs text-[#1f2c27] overflow-x-auto">
                    {sec.code}
                  </pre>
                )}
                {sec.link && (
                  <button
                    type="button"
                    onClick={() => onNavigate(sec.link.url)}
                    className="mt-2 inline-block text-xs font-semibold text-[#0b4f8c] underline hover:text-[#8c2d0b] cursor-pointer"
                  >
                    {sec.link.label} &raquo;
                  </button>
                )}
                {sec.evidenceId && (
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() => onCollectEvidence(sec.evidenceId)}
                      disabled={discoveredSet.has(sec.evidenceId)}
                      className={`px-2.5 py-1 text-xs border cursor-pointer inline-flex items-center gap-1.5 ${
                        discoveredSet.has(sec.evidenceId)
                          ? 'bg-[#e6f4ec] border-[#74c69d] text-[#1b4332] cursor-default'
                          : 'bg-[#edf2f7] border-[#4a6b82] text-[#173642] hover:bg-[#dce6ef]'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      {discoveredSet.has(sec.evidenceId)
                        ? 'Logged to Evidence Board'
                        : 'Log Section as Evidence'}
                    </button>
                  </div>
                )}
              </div>
            ))}

          {/* Employee Directory Table if present */}
          {Array.isArray(page.employees) && (
            <div className="mt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs font-bold text-[#214b59] uppercase">
                  Active & Cached Staff Records
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter name, username, dept..."
                  className="px-2.5 py-1 text-xs border border-[#9aa7a2] bg-[#fafbfa] focus:outline-none focus:border-[#214b59]"
                />
              </div>
              <div className="overflow-x-auto border border-[#b9c2be]">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#e4eae7] text-[#173642]">
                    <tr>
                      <th className="p-2 border-b border-[#b9c2be]">Username</th>
                      <th className="p-2 border-b border-[#b9c2be]">Name</th>
                      <th className="p-2 border-b border-[#b9c2be]">Department</th>
                      <th className="p-2 border-b border-[#b9c2be]">Title</th>
                      <th className="p-2 border-b border-[#b9c2be]">Profile</th>
                    </tr>
                  </thead>
                  <tbody>
                    {page.employees.filter(filterEmployee).map((emp) => (
                      <tr key={emp.username} className="border-b border-[#e2e7e5] hover:bg-[#f7f9f8]">
                        <td className="p-2 font-mono-tech font-semibold">{emp.username}</td>
                        <td className="p-2">{emp.name}</td>
                        <td className="p-2">{emp.department}</td>
                        <td className="p-2">{emp.role}</td>
                        <td className="p-2">
                          {emp.profileUrl ? (
                            <button
                              type="button"
                              onClick={() => onNavigate(emp.profileUrl)}
                              className="text-[#0b4f8c] underline hover:text-[#8c2d0b] cursor-pointer"
                            >
                              View Profile
                            </button>
                          ) : (
                            <span className="text-[#7e8a85] italic">{emp.status || 'Archived'}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Forum Thread Rendering */}
          {Array.isArray(page.forumPosts) && (
            <div className="mt-4 space-y-3">
              {page.forumPosts.map((post) => (
                <div key={post.id} className="border border-[#b9c2be] bg-[#fafbfa]">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-[#e6ece9] border-b border-[#c8d1cd] text-xs">
                    <span className="font-bold text-[#173642]">
                      {post.author} <span className="font-mono-tech font-normal text-[#4b5c56]">({post.handle})</span>
                    </span>
                    <span className="font-mono-tech text-[#53615c]">{post.timestamp}</span>
                  </div>
                  <div className="p-3 text-xs leading-relaxed text-[#222b28] whitespace-pre-line">
                    {post.body}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Page-level Evidence Action */}
          {page.evidenceId && (
            <div className="mt-5 pt-3 border-t border-[#d4dcd8] flex items-center justify-between">
              <span className="text-xs text-[#55635e]">
                Forensic Note: This page contains pertinent case records.
              </span>
              <button
                type="button"
                onClick={() => onCollectEvidence(page.evidenceId)}
                disabled={discoveredSet.has(page.evidenceId)}
                className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                  discoveredSet.has(page.evidenceId)
                    ? 'bg-[#e6f4ec] border-[#74c69d] text-[#1b4332] cursor-default'
                    : 'bg-[#173642] border-[#0f242c] text-white hover:bg-[#214b59]'
                }`}
              >
                {discoveredSet.has(page.evidenceId)
                  ? 'Evidence Collected'
                  : 'Collect Page as Evidence'}
              </button>
            </div>
          )}
        </div>

        {/* Classic Footer */}
        <div className="mt-4 text-center text-[11px] text-[#5f6b66] font-mono-tech">
          &copy; 2001-2009 NEXUS SYSTEMS INC. // Local Mirror Cache // Do Not Distribute
        </div>
      </div>
    </div>
  );
}
