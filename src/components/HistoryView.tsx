/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  History, 
  Search, 
  Trash2, 
  X, 
  Clock, 
  FolderOpen, 
  CheckCircle2, 
  Tag,
  ExternalLink
} from 'lucide-react';
import { Language, translations } from '../utils/translations';
import { HistoryItem } from '../types';
import { formatTimestamp } from '../utils/dateFormatter';

interface HistoryViewProps {
  lang: Language;
  darkMode: boolean;
  historyList: HistoryItem[];
  onClearHistory: () => void;
  onRemoveHistoryItem: (id: string) => void;
  onNavigateToTab: (tabId: string) => void;
}

export default function HistoryView({
  lang,
  darkMode,
  historyList,
  onClearHistory,
  onRemoveHistoryItem,
  onNavigateToTab,
}: HistoryViewProps) {
  const t = translations[lang];
  const [query, setQuery] = useState('');

  // Filter outputs
  const filteredList = historyList.filter(item => {
    const textSearch = query.trim().toLowerCase();
    if (!textSearch) return true;
    
    // Evaluate across both languages to capture user searches
    return (
      item.title.toLowerCase().includes(textSearch) ||
      item.titleFa.toLowerCase().includes(textSearch) ||
      item.description.toLowerCase().includes(textSearch) ||
      item.descriptionFa.toLowerCase().includes(textSearch)
    );
  });

  return (
    <div className="space-y-8 select-none" id="history-view-root">
      
      {/* Page Title */}
      <div className="mt-2 mb-6" id="history-header">
        <h2 className={`text-4xl font-sans font-extrabold tracking-tight ${darkMode ? 'text-white' : 'text-gray-950'}`}>
          {t.historyTitle}
        </h2>
      </div>

      {/* Database toolbar searching */}
      <div 
        className={`p-8 rounded-[1.5rem] border transition-all duration-200 relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-4
          ${darkMode 
            ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
            : 'bg-white border-gray-200 shadow-sm'}`}
        id="history-toolbar-banner"
      >
        <div className="relative w-full sm:max-w-md">
          <span className="absolute inset-y-0 left-3.5 flex items-center text-gray-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            id="history-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchHistory}
            className={`w-full pl-10 pr-4 py-2 rounded-lg text-xs font-semibold focus:outline-none focus:border-[#F38020] border transition-colors
              ${darkMode 
                ? 'bg-[#151619] border-[#1D1F23]/80 text-[#e2e2e5] placeholder-gray-650' 
                : 'bg-gray-50 border-gray-200 text-gray-950 placeholder-gray-400'}`}
          />
          {query && (
            <button
              id="clear-search-query-btn"
              onClick={() => setQuery('')}
              className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {historyList.length > 0 && (
          <button
            id="clear-all-history-btn"
            onClick={onClearHistory}
            className="w-full sm:w-auto px-4 py-2 text-xs font-semibold rounded-lg text-rose-500 hover:text-rose-400 border border-rose-500/25 bg-rose-500/5 hover:bg-rose-500/10 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.clearHistoryBtn}</span>
          </button>
        )}
      </div>

      {/* Chronological list layout */}
      <div className="space-y-4" id="history-logs-stack">
        {filteredList.length > 0 ? (
          filteredList.map((item) => {
            const handleItemClick = () => {
              let targetTab = 'dashboard';
              if (item.type === 'extract') {
                targetTab = 'ip-extractor';
              } else if (item.type === 'v2ray') {
                const titleLower = (item.title || '').toLowerCase();
                const titleFa = item.titleFa || '';
                if (
                  titleLower.includes('converted') || 
                  titleLower.includes('converter') || 
                  titleFa.includes('تبدیل')
                ) {
                  targetTab = 'converter';
                } else {
                  targetTab = 'v2ray-parser';
                }
              } else if (item.type === 'bulk') {
                const titleLower = (item.title || '').toLowerCase();
                const titleFa = item.titleFa || '';
                if (
                  titleLower.includes('decoded') || 
                  titleLower.includes('compile') ||
                  titleFa.includes('تجزیه') ||
                  titleFa.includes('دسته‌ای')
                ) {
                  targetTab = 'converter';
                } else {
                  targetTab = 'config-generator';
                }
              }
              onNavigateToTab(targetTab);
            };

            return (
              <div 
                key={item.id}
                onClick={handleItemClick}
                className={`p-5 rounded-[1.25rem] border transition-all duration-200 flex items-start justify-between gap-4 cursor-pointer hover:shadow-md active:scale-[0.995] group/item
                  ${darkMode 
                    ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-inner hover:border-[#F38020]/45 hover:bg-[#121316]' 
                    : 'bg-white border-gray-200 shadow-sm hover:border-[#F38020]/40 hover:bg-orange-50/5'}`}
              >
                <div className="flex items-start gap-4">
                  {/* Visual colored category badge */}
                  <div className={`w-10 h-10 rounded-lg shrink-0 flex items-center justify-center text-xs font-mono font-bold
                    ${darkMode ? 'bg-neutral-800/60' : 'bg-[#F38020]/10'}`}
                  >
                    <Tag className="w-4 h-4 text-[#F38020]" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-display font-semibold text-sm">
                        {lang === 'fa' ? item.titleFa : item.title}
                      </h4>
                      
                      {/* Activity Type tag designation */}
                      <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-extrabold select-none uppercase
                        ${item.type === 'extract' 
                          ? 'bg-[#F38020]/15 text-[#F38020]' 
                          : item.type === 'dns'
                            ? 'bg-blue-500/15 text-blue-400'
                            : item.type === 'v2ray'
                              ? 'bg-purple-500/15 text-purple-400'
                              : 'bg-emerald-500/15 text-emerald-400'}`}
                      >
                        {t.activities[item.type]}
                      </span>

                      {/* Quantity count payload tracker */}
                      {item.payloadCount !== undefined && item.payloadCount > 0 && (
                        <span className={`text-[10px] px-1.5 py-0.5 font-mono font-bold rounded
                          ${darkMode ? 'bg-neutral-800 text-[#F38020]' : 'bg-[#F38020]/10 text-[#F38020]'}`}
                        >
                          +{item.payloadCount} nodes
                        </span>
                      )}
                    </div>

                    <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {lang === 'fa' ? item.descriptionFa : item.description}
                    </p>

                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-gray-500 pt-1">
                      <Clock className="w-3 h-3" />
                      <span>{formatTimestamp(item.timestamp, lang)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-center shrink-0">
                  <span className="text-[10px] font-semibold opacity-0 group-hover/item:opacity-100 transition-opacity duration-150 pointer-events-none select-none px-2 py-1.5 rounded-lg bg-[#F38020]/10 text-[#F38020] flex items-center gap-1">
                    <span>{lang === 'fa' ? 'باز کردن ابزار' : 'Open Tool'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </span>
                  <button
                    id={`delete-history-item-${item.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveHistoryItem(item.id);
                    }}
                    className="p-1.5 rounded-lg border transition-all cursor-pointer text-gray-500 hover:text-rose-500 border-inherit hover:border-rose-500/20 hover:bg-rose-500/5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div 
            className={`p-12 text-center rounded-xl border border-dashed flex flex-col items-center justify-center space-y-3
              ${darkMode ? 'border-[#2D3034]' : 'border-gray-200'}`}
            id="history-empty-placeholder"
          >
            <FolderOpen className="w-10 h-10 text-gray-500 opacity-40" />
            <p className="text-xs text-gray-500 font-mono leading-normal">{t.noHistory}</p>
          </div>
        )}
      </div>

    </div>
  );
}
