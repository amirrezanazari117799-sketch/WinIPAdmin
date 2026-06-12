/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Cpu, 
  Trash2, 
  Play, 
  Copy, 
  Check, 
  Download, 
  CheckCircle,
  HelpCircle,
  Code,
  FileText
} from 'lucide-react';
import { Language, translations } from '../utils/translations';
import { parseProxyUri, buildProxyUri, encodeB64 } from '../utils/v2ray';
import { V2RayParsedConfig } from '../types';

interface ConfigGeneratorViewProps {
  lang: Language;
  darkMode: boolean;
  forwardedIPs: string[];
  clearForwardedIPs: () => void;
  onAddHistory: (type: 'extract' | 'dns' | 'v2ray' | 'bulk', titleEn: string, titleFa: string, descEn: string, descFa: string, count?: number) => void;
  onShowToast?: (msg: string, type?: 'success' | 'info' | 'error' | 'warning') => void;
}

export default function ConfigGeneratorView({
  lang,
  darkMode,
  forwardedIPs,
  clearForwardedIPs,
  onAddHistory,
  onShowToast,
}: ConfigGeneratorViewProps) {
  const t = translations[lang];

  // Baseline config initialized to a standard template for ease of use
  const INITIAL_BASE = "vless://9925f69c-a1d8-4f01-90c1-3d5a42bc19ca@127.0.0.1:443?type=ws&security=tls&sni=my-sni.com#Template";
  
  const [baseLink, setBaseLink] = useState(INITIAL_BASE);
  const [targetHostsText, setTargetHostsText] = useState('');
  const [mapField, setMapField] = useState<'address' | 'sni'>('address');
  const [generatedConfigs, setGeneratedConfigs] = useState<string[]>([]);
  const [copiedAllState, setCopiedAllState] = useState(false);
  const [copiedIndividualIdx, setCopiedIndividualIdx] = useState<number | null>(null);

  // Auto-fill from forwarded IPs list
  useEffect(() => {
    if (forwardedIPs.length > 0) {
      setTargetHostsText(forwardedIPs.join('\n'));
      // Clear forwarding state once loaded so it is ready for next action
      clearForwardedIPs();
    }
  }, [forwardedIPs]);

  const handleGenerate = () => {
    const rawBase = baseLink.trim();
    if (!rawBase) return;

    // Parse baseline proxy
    const baseConfig = parseProxyUri(rawBase);
    if (baseConfig.protocol === 'unknown') {
      const errMsg = lang === 'en' ? 'Base URI is not in a valid format' : 'فرمت آدرس کانفیگ الگو معتبر نیست';
      if (onShowToast) onShowToast(errMsg, 'error');
      else alert(errMsg);
      return;
    }

    // Split target servers line-by-line
    const lines = targetHostsText
      .split(/[\n,]/)
      .map(h => h.trim())
      .filter(h => h.length > 0);

    if (lines.length === 0) {
      const errMsg = lang === 'en' ? 'Please supply at least one target server host IP/domain' : 'لطفاً حداقل یک آی‌پی یا دامنه به فیلدها اضافه کنید';
      if (onShowToast) onShowToast(errMsg, 'warning');
      else alert(errMsg);
      return;
    }

    const outputConfigs: string[] = [];

    lines.forEach((host, idx) => {
      // Deep clone baseline configuration parameters
      const currentConfig: V2RayParsedConfig = { ...baseConfig };
      
      if (mapField === 'address') {
        currentConfig.address = host;
        // Append host indicator onto remarks for easy reading
        currentConfig.remarks = `${baseConfig.remarks} - ${host}`;
      } else {
        currentConfig.sni = host;
        currentConfig.remarks = `${baseConfig.remarks} - SNI[${host}]`;
      }

      const encoded = buildProxyUri(currentConfig);
      if (encoded) {
        outputConfigs.push(encoded);
      }
    });

    setGeneratedConfigs(outputConfigs);

    onAddHistory(
      'bulk',
      `Bulk Generation [${lines.length} nodes]`,
      `عملیات تولید انبوه [آرشیو ${lines.length} نود]`,
      `Mapped baseline config link onto ${lines.length} target addresses`,
      `تعداد ${lines.length} کانفیگ اختصاصی با نگاشت هوشمند بر روی آدرس‌های مقصد تولید شد`,
      lines.length
    );
  };

  const handleClearTargets = () => {
    setTargetHostsText('');
    setGeneratedConfigs([]);
  };

  const handleCopyAll = () => {
    if (generatedConfigs.length === 0) return;
    const block = generatedConfigs.join('\n');
    navigator.clipboard.writeText(block);
    setCopiedAllState(true);
    setTimeout(() => setCopiedAllState(false), 2000);
  };

  const handleCopySingle = (link: string, index: number) => {
    navigator.clipboard.writeText(link);
    setCopiedIndividualIdx(index);
    setTimeout(() => setCopiedIndividualIdx(null), 1500);
  };

  // Convert all items to a safe base64 subscription block
  const handleDownloadSubscription = () => {
    if (generatedConfigs.length === 0) return;
    const plainText = generatedConfigs.join('\n');
    const base64Sub = encodeB64(plainText);

    const blob = new Blob([base64Sub], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `winip_proxy_subscription_${Date.now()}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 select-none" id="bulk-generator-root">
      
      {/* Page Title */}
      <div className="mt-2 mb-6" id="bulk-header">
        <h2 className={`text-4xl font-sans font-extrabold tracking-tight ${darkMode ? 'text-white' : 'text-gray-950'}`}>
          {t.bulkGeneratorTitle}
        </h2>
      </div>

      {/* Baseline definition and fields input panel */}
      <div className="grid grid-cols-1 gap-6" id="bulk-config-input-panel">
        
        <div 
          className={`p-8 rounded-[1.5rem] border transition-all duration-200 relative overflow-hidden
            ${darkMode 
              ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
              : 'bg-white border-gray-200 shadow-sm'}`}
          id="bulk-mapping-inputs-card"
        >
          <div className="space-y-5">
            
            {/* Input 1: Baseline proxy connection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className={`text-xs font-semibold tracking-wider font-mono ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {t.baseConfigLink}
                </label>
                {baseLink && (
                  <button
                    id="clear-base-config-btn"
                    onClick={() => setBaseLink('')}
                    className="text-xs flex items-center gap-1.5 text-rose-500 hover:text-[#ff6b6b] cursor-pointer transition-colors font-mono"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.clear}</span>
                  </button>
                )}
              </div>
              <input
                id="base-config-input"
                type="text"
                value={baseLink}
                onChange={(e) => setBaseLink(e.target.value)}
                placeholder={t.placeholderBaseConfig}
                className={`w-full px-4 py-2.5 rounded-lg font-mono text-xs border focus:outline-none focus:border-[#F38020] transition-colors break-all
                  ${darkMode 
                    ? 'bg-[#151619] border-[#1D1F23]/80 text-[#e2e2e5] placeholder-gray-650' 
                    : 'bg-gray-50 border-gray-200 text-gray-950 placeholder-gray-400'}`}
              />
            </div>

            {/* Input 2: Host targets list */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className={`text-xs font-semibold tracking-wider font-mono ${darkMode ? 'text-gray-400' : 'text-gray-550'}`}>
                  {t.targetHostList}
                </label>
                {targetHostsText && (
                  <button
                    id="clear-target-list-btn"
                    onClick={handleClearTargets}
                    className="text-xs flex items-center gap-1 text-rose-500 hover:text-rose-400 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{t.clear}</span>
                  </button>
                )}
              </div>
              <textarea
                id="target-hosts-textarea"
                rows={5}
                value={targetHostsText}
                onChange={(e) => setTargetHostsText(e.target.value)}
                placeholder={t.placeholderTargetHosts}
                className={`w-full p-4 rounded-lg font-mono text-xs border focus:outline-none focus:border-[#F38020] transition-colors resize-y
                  ${darkMode 
                    ? 'bg-[#151619] border-[#1D1F23]/80 text-[#e2e2e5] placeholder-gray-650' 
                    : 'bg-gray-50 border-gray-200 text-gray-950 placeholder-gray-400'}`}
              />
            </div>

            {/* Selector: Mapping Mode and execute */}
            <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t pt-4
              ${darkMode ? 'border-[#1D1F23]/60' : 'border-gray-200/40'}`}>
              
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <span className={`text-xs font-semibold font-mono ${darkMode ? 'text-gray-450' : 'text-gray-500'}`}>{t.mappingField}:</span>
                <div className={`flex items-center gap-1.5 rounded-full p-1 border
                  ${darkMode ? 'bg-[#151619]/60 border-[#1D1F23]' : 'bg-gray-50 border-gray-200'}`}>
                  <button
                    id="map-parameter-address"
                    onClick={() => setMapField('address')}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border relative z-10 select-none outline-none
                      ${mapField === 'address'
                        ? 'text-[#F38020] border-[#F38020]/20'
                        : 'border-transparent text-gray-500 hover:text-inherit'}`}
                  >
                    {mapField === 'address' && (
                      <motion.div
                        layoutId="mapFieldGlow"
                        className="absolute inset-0 rounded-full bg-[#F38020]/10 border border-[#F38020]/20 -z-10"
                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      />
                    )}
                    {t.mapAddress}
                  </button>
                  <button
                    id="map-parameter-sni"
                    onClick={() => setMapField('sni')}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border relative z-10 select-none outline-none
                      ${mapField === 'sni'
                        ? 'text-[#F38020] border-[#F38020]/20'
                        : 'border-transparent text-gray-500 hover:text-inherit'}`}
                  >
                    {mapField === 'sni' && (
                      <motion.div
                        layoutId="mapFieldGlow"
                        className="absolute inset-0 rounded-full bg-[#F38020]/10 border border-[#F38020]/20 -z-10"
                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      />
                    )}
                    {t.mapSni}
                  </button>
                </div>
              </div>

              <button
                id="trigger-bulk-generate-btn"
                onClick={handleGenerate}
                disabled={!baseLink.trim() || !targetHostsText.trim()}
                className={`px-6 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer border
                  ${!baseLink.trim() || !targetHostsText.trim()
                    ? (darkMode
                        ? 'bg-neutral-800 text-neutral-500 border-neutral-700 cursor-not-allowed'
                        : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed')
                    : 'bg-[#F38020]/10 text-[#F38020] border-[#F38020]/20 hover:bg-[#F38020]/20 shadow-[0_4px_12px_rgba(243,128,32,0.1)]'}`}
              >
                <Cpu className="w-4 h-4" />
                <span>{t.generateBulkBtn}</span>
              </button>

            </div>

          </div>
        </div>

      </div>

      {/* Generated output list results */}
      {generatedConfigs.length > 0 && (
        <div className="space-y-6" id="bulk-results-section">
          
          <div 
            className={`p-8 rounded-[1.5rem] border transition-all duration-200 relative overflow-hidden
              ${darkMode 
                ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
                : 'bg-white border-gray-200 shadow-sm'}`}
            id="bulk-result-actions-card"
          >
            <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-4 mb-5 gap-3
              ${darkMode ? 'border-[#1D1F23]/60' : 'border-gray-250/40'}`}>
              <div>
                <h4 className="font-display font-semibold text-base">{t.generatedConfigs}</h4>
                <p className="text-xs text-gray-500 mt-0.5">{lang === 'en' ? `Generated ${generatedConfigs.length} individual configurations` : `تعداد ${generatedConfigs.length} کانفیگ اختصاصی با موفقیت آماده شد`}</p>
              </div>

              {/* Master exports */}
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto" id="bulk-result-exports">
                <button
                  id="bulk-copy-all-btn"
                  onClick={handleCopyAll}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer
                    ${darkMode 
                      ? 'border-[#1D1F23] bg-[#141518]/90 hover:bg-[#1D1F23]/60 text-gray-300' 
                      : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-800 shadow-2xs'}`}
                >
                  {copiedAllState ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{t.copyAllConfigs}</span>
                </button>

                <button
                  id="bulk-subscription-download-btn"
                  onClick={handleDownloadSubscription}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#F38020]/15 hover:bg-[#F38020]/25 text-[#F38020] border border-[#F38020]/20 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{t.downloadSub}</span>
                </button>
              </div>
            </div>

            {/* subscription code box widget info */}
            <div className={`p-4 rounded-lg border text-xs leading-relaxed font-mono relative mb-6
              ${darkMode ? 'bg-[#141518] border-[#1D1F23] text-gray-455' : 'bg-gray-50 border-gray-200 text-gray-700'}`}
            >
              <div className="flex items-center gap-2 mb-2 text-[#F38020] font-semibold text-[11px] uppercase tracking-wider">
                <CheckCircle className="w-3.5 h-3.5 text-[#1FA85C]" />
                <span>{t.subUrlTxt} (Encrypted Base64 Subscription template)</span>
              </div>
              <p className="break-all tracking-tight font-light truncate select-all">
                {encodeB64(generatedConfigs.join('\n')).substring(0, 160)}...
              </p>
            </div>

            {/* Interactive Grid Table containing URIs */}
            <div className={`overflow-x-auto border rounded-lg ${darkMode ? 'border-[#1D1F23]' : 'border-gray-200'}`} id="bulk-generated-table-wrap">
              <table className="w-full text-xs">
                <thead>
                  <tr className={`text-left font-bold ${darkMode ? 'bg-[#141518] text-gray-400' : 'bg-gray-50 text-gray-600'}`}>
                    <th className="p-3 text-center w-12">#</th>
                    <th className="p-3">{t.bulkGeneratedList}</th>
                    <th className="p-3 w-16 text-center"></th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${darkMode ? 'divide-[#1D1F23]' : 'divide-gray-200'}`}>
                  {generatedConfigs.map((configStr, i) => (
                    <tr key={i} className={`hover:bg-inherit/40 transition-colors ${darkMode ? 'text-gray-300' : 'text-gray-950'}`}>
                      <td className="p-3 text-center text-xs font-mono text-gray-500">{i + 1}</td>
                      <td className="p-3 font-mono break-all leading-normal select-all select-none">{configStr}</td>
                      <td className="p-3 text-center">
                        <button
                          id={`copy-generated-single-${i}`}
                          onClick={() => handleCopySingle(configStr, i)}
                          className={`p-1.5 rounded transition-all cursor-pointer inline-flex
                            ${darkMode ? 'bg-[#1A1C1E] hover:bg-[#25282B] text-gray-400' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
                        >
                          {copiedIndividualIdx === i ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      )}

      {/* Helpful Empty State Banner */}
      {generatedConfigs.length === 0 && (
        <div 
          className={`p-8 rounded-xl border border-dashed text-center flex flex-col items-center justify-center space-y-3
            ${darkMode ? 'border-[#2D3034] text-gray-500' : 'border-gray-200 text-gray-400'}`}
          id="generator-empty-state"
        >
          <HelpCircle className="w-8 h-8 opacity-40 text-gray-400" />
          <p className="text-xs max-w-sm font-mono leading-normal">{t.noBulkConfigs}</p>
        </div>
      )}

    </div>
  );
}
