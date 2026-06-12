/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Binary, 
  Trash2, 
  Sparkles, 
  Copy, 
  Check, 
  Download, 
  ArrowRightCircle, 
  Network 
} from 'lucide-react';
import { Language, translations } from '../utils/translations';
import { ExtractedIP } from '../types';

interface IPExtractorViewProps {
  lang: Language;
  darkMode: boolean;
  onForwardIPs: (ips: string[]) => void;
  onAddHistory: (type: 'extract' | 'dns' | 'v2ray' | 'bulk', titleEn: string, titleFa: string, descEn: string, descFa: string, count?: number) => void;
}

export default function IPExtractorView({
  lang,
  darkMode,
  onForwardIPs,
  onAddHistory,
}: IPExtractorViewProps) {
  const t = translations[lang];

  const [rawText, setRawText] = useState('');
  const [deduplicate, setDeduplicate] = useState(true);
  const [ignorePrivate, setIgnorePrivate] = useState(false);
  const [extractedIps, setExtractedIps] = useState<ExtractedIP[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'public' | 'private'>('all');
  const [copiedState, setCopiedState] = useState(false);
  const [copiedIpId, setCopiedIpId] = useState<string | null>(null);

  // Regex patterns
  const IPV4_REGEX = /\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b/g;
  const IPV6_REGEX = /\b(?:[A-Fa-f0-9]{1,4}:){7}[A-Fa-f0-9]{1,4}\b|(?:\b[A-Fa-f0-9]{1,4}:){1,7}:|:\b(?::[A-Fa-f0-9]{1,4}){1,7}\b|\b[A-Fa-f0-9]{1,4}(?::[A-Fa-f0-9]{1,4}){1,6}::\b|\b::(?:[A-Fa-f0-9]{1,4}:){1,6}[A-Fa-f0-9]{1,4}\b/g;

  // Helpers to determine IP scope
  const isPrivateIp = (ip: string, version: 'IPv4' | 'IPv6'): boolean => {
    if (version === 'IPv4') {
      const parts = ip.split('.').map(Number);
      if (parts[0] === 10) return true;
      if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
      if (parts[0] === 192 && parts[1] === 168) return true;
      if (parts[0] === 127) return true; // loopback
      if (parts[0] === 169 && parts[1] === 254) return true; // link-local
      return false;
    } else {
      const cleanIp = ip.toLowerCase();
      // local host loopback
      if (cleanIp === '::1' || cleanIp === '0:0:0:0:0:0:0:1') return true;
      // Unique Local Addresses (fc00::/7)
      if (cleanIp.startsWith('fc') || cleanIp.startsWith('fd')) return true;
      // Link Local addresses (fe80::/10)
      if (cleanIp.startsWith('fe8') || cleanIp.startsWith('fe9') || cleanIp.startsWith('fea') || cleanIp.startsWith('feb')) return true;
      return false;
    }
  };

  const handleExtract = () => {
    if (!rawText.trim()) return;

    // Collect clean matches
    const ipv4Matches = rawText.match(IPV4_REGEX) || [];
    const ipv6Matches = rawText.match(IPV6_REGEX) || [];

    const rawCollected: { ip: string; version: 'IPv4' | 'IPv6' }[] = [
      ...ipv4Matches.map(ip => ({ ip, version: 'IPv4' as const })),
      ...ipv6Matches.map(ip => ({ ip, version: 'IPv6' as const })),
    ];

    let processedList: ExtractedIP[] = [];
    const seen = new Set<string>();

    rawCollected.forEach((item, index) => {
      const isPrivate = isPrivateIp(item.ip, item.version);
      
      // Ignore private IPs if selected
      if (ignorePrivate && isPrivate) return;

      // Deduplicate if selected
      if (deduplicate) {
        if (seen.has(item.ip)) return;
        seen.add(item.ip);
      }

      processedList.push({
        id: `ip-${index}-${Date.now()}`,
        ip: item.ip,
        version: item.version,
        classification: isPrivate ? 'Private' : 'Public',
        timestamp: new Date().toLocaleTimeString(),
      });
    });

    setExtractedIps(processedList);
    setActiveFilter('all');

    // Save task history entry
    onAddHistory(
      'extract',
      'IP Extraction Processed',
      'فرآیند استخراج آدرس IP انجام شد',
      `Parsed and harvested ${processedList.length} unique IP addresses from logs`,
      `تعداد ${processedList.length} آدرس آی‌پی منحصر به فرد با موفقیت استخراج و فیلتر شدند`,
      processedList.length
    );
  };

  const triggerClear = () => {
    setRawText('');
    setExtractedIps([]);
  };

  // Filtered views calculation
  const filteredIps = extractedIps.filter(item => {
    if (activeFilter === 'public') return item.classification === 'Public';
    if (activeFilter === 'private') return item.classification === 'Private';
    return true;
  });

  const uniqueIpsCount = new Set(extractedIps.map(item => item.ip)).size;
  const ipv4Count = extractedIps.filter(item => item.version === 'IPv4').length;
  const ipv6Count = extractedIps.filter(item => item.version === 'IPv6').length;

  const ipv4Pct = extractedIps.length ? Math.round((ipv4Count / extractedIps.length) * 100) : 0;
  const ipv6Pct = extractedIps.length ? Math.round((ipv6Count / extractedIps.length) * 100) : 0;

  // Exports to Clipboard
  const handleCopyAll = () => {
    if (!filteredIps.length) return;
    const ipString = filteredIps.map(item => item.ip).join('\n');
    navigator.clipboard.writeText(ipString);
    setCopiedState(true);
    setTimeout(() => setCopiedState(false), 2000);
  };

  const handleCopySingle = (id: string, ip: string) => {
    navigator.clipboard.writeText(ip);
    setCopiedIpId(id);
    setTimeout(() => setCopiedIpId(null), 1500);
  };

  // Export to CSV
  const handleDownloadCSV = () => {
    if (!filteredIps.length) return;
    const header = 'IP Address,Version,Classification,Extracted Time\n';
    const rows = filteredIps.map(item => `"${item.ip}","${item.version}","${item.classification}","${item.timestamp}"`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `extracted_ips_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Pipe extracted addresses direct into Config Generator
  const handleForwardToBulk = () => {
    if (!filteredIps.length) return;
    const list = filteredIps.map(item => item.ip);
    onForwardIPs(list);
  };

  return (
    <div className="space-y-8 select-none" id="ip-extractor-root">
      
      {/* View Title */}
      <div className="mt-2 mb-6" id="extractor-header">
        <h2 className={`text-4xl font-sans font-extrabold tracking-tight ${darkMode ? 'text-white' : 'text-gray-950'}`}>
          {t.smartIpExtractor}
        </h2>
      </div>

      {/* Main Panel Work area */}
      <div className="grid grid-cols-1 gap-6" id="extractor-workspace">
        
        {/* Input Textarea Container */}
        <div 
          className={`p-8 rounded-[1.5rem] border transition-all duration-200 relative overflow-hidden
            ${darkMode 
              ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
              : 'bg-white border-gray-200 shadow-sm'}`}
          id="raw-text-card"
        >
          <div className="flex items-center justify-between mb-3">
            <span className={`text-xs font-semibold tracking-wider font-mono ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {t.rawDataInput}
            </span>
            {rawText && (
              <button
                id="clear-logs-btn"
                onClick={triggerClear}
                className="text-xs flex items-center gap-1.5 text-rose-500 hover:text-rose-400 cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.clear}</span>
              </button>
            )}
          </div>

          <textarea
            id="raw-text-input"
            rows={6}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={t.placeholderIpInput}
            className={`w-full p-4 rounded-lg font-mono text-sm border focus:outline-none transition-all resize-y
              ${darkMode 
                ? 'bg-[#151619] border-[#1D1F23]/80 text-[#e2e2e5] placeholder-gray-650 focus:border-[#F38020]' 
                : 'bg-gray-50 border-gray-200 text-gray-950 placeholder-gray-400 focus:border-[#F38020] focus:bg-white'}`}
          />

          {/* Settings checkboxes and Trigger */}
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-medium">
                <input
                  id="chk-deduplicate"
                  type="checkbox"
                  checked={deduplicate}
                  onChange={(e) => setDeduplicate(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-[#F38020] focus:ring-[#F38020]"
                />
                <span className={darkMode ? 'text-gray-300' : 'text-gray-700'}>{t.deduplicate}</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-medium">
                <input
                  id="chk-ignore-private"
                  type="checkbox"
                  checked={ignorePrivate}
                  onChange={(e) => setIgnorePrivate(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-[#F38020] focus:ring-[#F38020]"
                />
                <span className={darkMode ? 'text-gray-300' : 'text-gray-700'}>{t.ignorePrivate}</span>
              </label>
            </div>

            <button
              id="start-extract-btn"
              onClick={handleExtract}
              disabled={!rawText.trim()}
              className={`px-6 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer border
                ${rawText.trim()
                  ? 'bg-[#F38020]/10 text-[#F38020] border-[#F38020]/20 hover:bg-[#F38020]/20 shadow-xs'
                  : (darkMode
                      ? 'bg-neutral-800 text-neutral-500 border-neutral-700 cursor-not-allowed'
                      : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed')}`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{t.extractBtn}</span>
            </button>
          </div>
        </div>

        {/* Statistics and outputs */}
        {extractedIps.length > 0 && (
          <div className="space-y-6" id="extraction-results-section">
            
            {/* 4 Stats Grid column */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="extractor-stats-grid">
              
              <div className={`p-4.5 rounded-[1.25rem] border ${darkMode ? 'bg-[#151619] border-[#1D1F23]/60' : 'bg-gray-50/50 border-gray-200'}`}>
                <p className="text-[10px] font-mono font-bold tracking-wider text-gray-400 uppercase">{t.totalFound}</p>
                <p className="text-2xl font-bold font-mono text-inherit mt-1">{extractedIps.length}</p>
              </div>

              <div className={`p-4.5 rounded-[1.25rem] border ${darkMode ? 'bg-[#151619] border-[#1D1F23]/60' : 'bg-gray-50/50 border-gray-200'}`}>
                <p className="text-[10px] font-mono font-bold tracking-wider text-gray-400 uppercase">{t.uniqueIps}</p>
                <p className="text-2xl font-bold font-mono text-inherit mt-1">{uniqueIpsCount}</p>
              </div>

              <div className={`p-4.5 rounded-[1.25rem] border ${darkMode ? 'bg-[#151619] border-[#1D1F23]/60' : 'bg-gray-50/50 border-gray-200'}`}>
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-mono font-bold tracking-wider text-gray-400 uppercase">{t.ipv4Objects}</p>
                  <span className="text-[10px] bg-[#F38020]/15 text-[#F38020] font-mono font-bold px-1.5 rounded">{ipv4Pct}%</span>
                </div>
                <p className="text-2xl font-bold font-mono text-inherit mt-1">{ipv4Count}</p>
              </div>

              <div className={`p-4.5 rounded-[1.25rem] border ${darkMode ? 'bg-[#151619] border-[#1D1F23]/60' : 'bg-gray-50/50 border-gray-200'}`}>
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-mono font-bold tracking-wider text-gray-400 uppercase">{t.ipv6Objects}</p>
                  <span className="text-[10px] bg-purple-500/15 text-purple-400 font-mono font-bold px-1.5 rounded">{ipv6Pct}%</span>
                </div>
                <p className="text-2xl font-bold font-mono text-inherit mt-1">{ipv6Count}</p>
              </div>

            </div>

            {/* Structured IPs Table view */}
            <div 
              className={`p-8 rounded-[1.5rem] border transition-all duration-200 relative overflow-hidden
                ${darkMode 
                  ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
                  : 'bg-white border-gray-200 shadow-sm'}`}
              id="ips-table-card"
            >
              {/* Toolbar controls */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6" id="ips-table-toolbar">
                <div className={`flex items-center gap-1.5 rounded-full p-1 border shrink-0
                  ${darkMode ? 'bg-[#151619]/60 border-[#1D1F23]' : 'bg-gray-50 border-gray-200'}`}>
                  <button
                    id="filter-ips-all"
                    onClick={() => setActiveFilter('all')}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer relative z-10 select-none outline-none border
                      ${activeFilter === 'all'
                        ? 'text-[#F38020] border-[#F38020]/20'
                        : 'border-transparent text-gray-500 hover:text-inherit'}`}
                  >
                    {activeFilter === 'all' && (
                      <motion.div
                        layoutId="ipExtractorFilterActive"
                        className="absolute inset-0 rounded-full bg-[#F38020]/10 border border-[#F38020]/20 -z-10"
                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      />
                    )}
                    {t.allResults}
                  </button>

                  <button
                    id="filter-ips-public"
                    onClick={() => setActiveFilter('public')}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer relative z-10 select-none outline-none border
                      ${activeFilter === 'public'
                        ? 'text-[#F38020] border-[#F38020]/20'
                        : 'border-transparent text-gray-500 hover:text-inherit'}`}
                  >
                    {activeFilter === 'public' && (
                      <motion.div
                        layoutId="ipExtractorFilterActive"
                        className="absolute inset-0 rounded-full bg-[#F38020]/10 border border-[#F38020]/20 -z-10"
                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      />
                    )}
                    {t.publicOnly}
                  </button>

                  <button
                    id="filter-ips-private"
                    onClick={() => setActiveFilter('private')}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer relative z-10 select-none outline-none border
                      ${activeFilter === 'private'
                        ? 'text-[#F38020] border-[#F38020]/20'
                        : 'border-transparent text-gray-500 hover:text-inherit'}`}
                  >
                    {activeFilter === 'private' && (
                      <motion.div
                        layoutId="ipExtractorFilterActive"
                        className="absolute inset-0 rounded-full bg-[#F38020]/10 border border-[#F38020]/20 -z-10"
                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      />
                    )}
                    {t.privateOnly}
                  </button>
                </div>

                {/* Exporter Actions */}
                <div className="w-full sm:w-auto flex flex-wrap items-center gap-2" id="ips-table-actions">
                  <button
                    id="copy-all-ips-btn"
                    onClick={handleCopyAll}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer
                      ${darkMode 
                        ? 'border-[#1D1F23] bg-[#141518]/90 hover:bg-[#1D1F23]/60 text-gray-300' 
                        : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-800'}`}
                  >
                    {copiedState ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{t.copyAll}</span>
                  </button>

                  <button
                    id="download-csv-ips-btn"
                    onClick={handleDownloadCSV}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer
                      ${darkMode 
                        ? 'border-[#1D1F23] bg-[#141518]/90 hover:bg-[#1D1F23]/60 text-gray-300' 
                        : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-800'}`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.csvExport}</span>
                  </button>

                  <button
                    id="forward-bulk-ips-btn"
                    onClick={handleForwardToBulk}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#F38020]/15 hover:bg-[#F38020]/25 text-[#F38020] border border-[#F38020]/20 flex items-center gap-1.5 transition-all cursor-pointer"
                    title="Send these IPs addresses into generator screen"
                  >
                    <ArrowRightCircle className="w-3.5 h-3.5" />
                    <span>{t.forwardBulk}</span>
                  </button>
                </div>
              </div>

              {/* Data Table */}
              <div className={`overflow-x-auto border rounded-lg ${darkMode ? 'border-[#1D1F23]' : 'border-gray-200'}`} id="ips-table-wrap">
                <table className="w-full border-collapse" id="ips-extracted-grid-table">
                  <thead>
                    <tr className={`text-left text-xs font-bold uppercase tracking-wider select-none border-b
                      ${darkMode ? 'bg-[#141518] text-gray-400 border-[#1D1F23]' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                      <th className="p-3 text-center w-12">#</th>
                      <th className="p-3">{t.ipAddressCol}</th>
                      <th className="p-3 w-32">{t.versionCol}</th>
                      <th className="p-3 w-40">{t.classificationCol}</th>
                      <th className="p-3 w-24 text-center">{t.actionsCol}</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${darkMode ? 'divide-[#1D1F23]' : 'divide-gray-150'}`}>
                    {filteredIps.length > 0 ? (
                      filteredIps.map((record, index) => (
                        <tr 
                          key={record.id}
                          className={`hover:bg-inherit/40 transition-colors text-sm
                            ${darkMode ? 'text-[#e2e2e5]' : 'text-gray-900'}`}
                        >
                          <td className="p-3 text-center text-xs font-mono text-gray-500">{index + 1}</td>
                          <td className="p-3 font-mono text-xs select-all font-semibold break-all tracking-wider">{record.ip}</td>
                          <td className="p-3">
                            <span className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase font-bold
                              ${record.version === 'IPv4' 
                                ? 'bg-[#F38020]/10 text-[#F38020] border border-[#F38020]/15' 
                                : 'bg-purple-500/10 text-purple-400 border border-purple-500/15'}`}
                            >
                              {record.version}
                            </span>
                          </td>
                          <td className="p-3">
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded font-mono
                              ${record.classification === 'Public' 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15' 
                                : 'bg-amber-500/10 text-amber-500 border border-amber-500/15'}`}
                            >
                              {record.classification === 'Public' ? 'Public (Global)' : 'Private (RFC 1918)'}
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            <button
                              id={`copy-ip-btn-${record.id}`}
                              onClick={() => handleCopySingle(record.id, record.ip)}
                              className={`p-1.5 rounded transition-all cursor-pointer inline-flex
                                ${darkMode ? 'bg-[#1D1F21] hover:bg-[#282a2c] text-gray-400 hover:text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}
                            >
                              {copiedIpId === record.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-sm text-gray-500 font-mono">
                          {t.noIpsFound}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
