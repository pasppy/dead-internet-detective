import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Code2,
  Plus,
  X,
  Globe,
  Bookmark,
} from 'lucide-react';
import { WebPage, SourceInspector } from './WebPage';
import { sound } from '../../utils/sound';

export function Browser({
  pages,
  bookmarks,
  discoveredEvidence,
  onVisitPage,
  onInspectSource,
  onCollectEvidence,
}) {
  const [tabs, setTabs] = useState([
    {
      id: 'tab-1',
      history: ['nexus-systems.local'],
      index: 0,
      showSource: false,
    },
  ]);
  const [activeTabId, setActiveTabId] = useState('tab-1');
  const [addressInput, setAddressInput] = useState('nexus-systems.local');
  const [loading, setLoading] = useState(false);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];
  const currentUrl = activeTab.history[activeTab.index];
  const currentPage = pages[currentUrl] || null;

  useEffect(() => {
    if (currentUrl && pages[currentUrl]) {
      onVisitPage(currentUrl, pages[currentUrl]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUrl]);

  const navigateTab = (rawUrl, tabId = activeTab.id) => {
    const cleaned = String(rawUrl || '')
      .trim()
      .replace(/^https?:\/\//i, '')
      .replace(/\/+$/, '');
    if (!cleaned) return;

    sound.playClick();
    setLoading(true);
    setTimeout(() => setLoading(false), 180);

    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== tabId) return t;
        const nextHistory = t.history.slice(0, t.index + 1);
        if (nextHistory[nextHistory.length - 1] !== cleaned) {
          nextHistory.push(cleaned);
        }
        return {
          ...t,
          history: nextHistory,
          index: nextHistory.length - 1,
          showSource: false,
        };
      })
    );
    setAddressInput(cleaned);
    if (pages[cleaned]) {
      onVisitPage(cleaned, pages[cleaned]);
    }
  };

  const handleBack = () => {
    if (activeTab.index <= 0) return;
    sound.playClick();
    const nextIndex = activeTab.index - 1;
    const nextUrl = activeTab.history[nextIndex];
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTab.id ? { ...t, index: nextIndex, showSource: false } : t))
    );
    setAddressInput(nextUrl);
  };

  const handleForward = () => {
    if (activeTab.index >= activeTab.history.length - 1) return;
    sound.playClick();
    const nextIndex = activeTab.index + 1;
    const nextUrl = activeTab.history[nextIndex];
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTab.id ? { ...t, index: nextIndex, showSource: false } : t))
    );
    setAddressInput(nextUrl);
  };

  const handleRefresh = () => {
    sound.playClick();
    setLoading(true);
    setTimeout(() => setLoading(false), 220);
    if (pages[currentUrl]) {
      onVisitPage(currentUrl, pages[currentUrl]);
    }
  };

  const handleToggleSource = () => {
    sound.playClick();
    const nextShow = !activeTab.showSource;
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTab.id ? { ...t, showSource: nextShow } : t))
    );
    if (nextShow && currentPage) {
      onInspectSource(currentUrl, currentPage);
    }
  };

  const handleAddTab = () => {
    sound.playClick();
    const newId = `tab-${Date.now()}`;
    const defaultUrl = 'nexus-systems.local';
    setTabs((prev) => [
      ...prev,
      { id: newId, history: [defaultUrl], index: 0, showSource: false },
    ]);
    setActiveTabId(newId);
    setAddressInput(defaultUrl);
  };

  const handleCloseTab = (e, tabId) => {
    e.stopPropagation();
    if (tabs.length === 1) return;
    sound.playClick();
    const next = tabs.filter((t) => t.id !== tabId);
    setTabs(next);
    if (activeTabId === tabId) {
      const fallback = next[next.length - 1];
      setActiveTabId(fallback.id);
      setAddressInput(fallback.history[fallback.index]);
    }
  };

  const handleSwitchTab = (tab) => {
    sound.playClick();
    setActiveTabId(tab.id);
    setAddressInput(tab.history[tab.index]);
  };

  return (
    <div className="flex flex-col h-full bg-[#1a2222] text-[#dce6e0]">
      {/* Tab Strip */}
      <div className="flex items-center gap-1 px-2 pt-1.5 bg-[#121717] border-b border-[#2b3634] overflow-x-auto">
        {tabs.map((tab) => {
          const url = tab.history[tab.index];
          const pg = pages[url];
          const active = tab.id === activeTab.id;
          return (
            <div
              key={tab.id}
              onClick={() => handleSwitchTab(tab)}
              className={`group flex items-center gap-1.5 px-2.5 py-1 text-xs max-w-[175px] cursor-pointer border-t border-l border-r ${
                active
                  ? 'bg-[#222c2b] text-[#e9f5ef] border-[#455854] font-semibold'
                  : 'bg-[#171d1d] text-[#8d9e96] border-[#26302e] hover:bg-[#1d2524]'
              }`}
            >
              <Globe className="w-3 h-3 shrink-0 text-[#74c69d]" />
              <span className="truncate">{pg?.title || url}</span>
              {tabs.length > 1 && (
                <button
                  type="button"
                  aria-label="Close tab"
                  onClick={(e) => handleCloseTab(e, tab.id)}
                  className="opacity-60 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}
        <button
          type="button"
          onClick={handleAddTab}
          aria-label="New browser tab"
          className="retro-btn px-1.5 py-1 text-xs mb-0.5 cursor-pointer"
          title="New Tab"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>

      {/* Navigation Bar */}
      <div className="flex flex-wrap items-center gap-1.5 px-2 py-1.5 bg-[#1e2626] border-b border-[#0d1111]">
        <button
          type="button"
          onClick={handleBack}
          disabled={activeTab.index <= 0}
          aria-label="Back"
          className="retro-btn w-7 h-7 flex items-center justify-center cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleForward}
          disabled={activeTab.index >= activeTab.history.length - 1}
          aria-label="Forward"
          className="retro-btn w-7 h-7 flex items-center justify-center cursor-pointer"
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleRefresh}
          aria-label="Refresh"
          className="retro-btn w-7 h-7 flex items-center justify-center cursor-pointer"
        >
          <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigateTab(addressInput);
          }}
          className="flex-1 flex items-center min-w-[180px]"
        >
          <input
            type="text"
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            aria-label="Browser address bar"
            className="w-full h-7 px-2.5 bg-[#0e1313] retro-inset font-mono-tech text-xs text-[#cde0d7] focus:outline-none"
          />
        </form>

        <button
          type="button"
          onClick={handleToggleSource}
          disabled={!currentPage}
          className={`retro-btn h-7 px-2.5 flex items-center gap-1.5 text-xs cursor-pointer ${
            activeTab.showSource ? '!bg-[#21473b] text-[#b7e4c7]' : ''
          }`}
          title="Inspect HTML/JS Source Code"
        >
          <Code2 className="w-3.5 h-3.5 text-[#d4a373]" />
          <span>Inspect Source</span>
        </button>
      </div>

      {/* Bookmarks Bar */}
      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#161c1c] border-b border-[#2b3634] overflow-x-auto text-[11px]">
        <span className="flex items-center gap-1 text-[#7e9188] shrink-0 mr-1">
          <Bookmark className="w-3 h-3" />
          Archive Links:
        </span>
        {bookmarks.map((bm) => (
          <button
            key={bm.url}
            type="button"
            onClick={() => navigateTab(bm.url)}
            className={`px-2 py-0.5 border cursor-pointer shrink-0 ${
              currentUrl === bm.url
                ? 'bg-[#253b35] border-[#52b788] text-[#e1f2e9]'
                : 'bg-[#1c2424] border-[#2e3b38] text-[#a7b9b0] hover:bg-[#242f2e]'
            }`}
          >
            {bm.label}
          </button>
        ))}
      </div>

      {/* Viewport & Optional Split Source Inspector */}
      <div className="flex-1 min-h-0 flex flex-col relative">
        {loading && (
          <div className="h-1 bg-[#14201d] w-full overflow-hidden">
            <div className="h-full w-1/2 bg-[#52b788] animate-pulse" />
          </div>
        )}
        <div className={activeTab.showSource ? 'h-1/2 min-h-0' : 'h-full min-h-0'}>
          <WebPage
            page={currentPage}
            url={currentUrl}
            onNavigate={(url) => navigateTab(url)}
            onCollectEvidence={onCollectEvidence}
            discoveredEvidence={discoveredEvidence}
          />
        </div>
        {activeTab.showSource && currentPage && (
          <div className="h-1/2 min-h-0">
            <SourceInspector
              url={currentUrl}
              sourceCode={currentPage.sourceCode || '<!-- No raw source captured -->'}
              onClose={handleToggleSource}
            />
          </div>
        )}
      </div>
    </div>
  );
}
