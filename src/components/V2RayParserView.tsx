/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Braces, 
  Trash2, 
  QrCode, 
  Save, 
  Code, 
  Settings, 
  Link, 
  Check, 
  Download, 
  AlertTriangle,
  Play,
  Clipboard,
  X 
} from 'lucide-react';
import { Language, translations } from '../utils/translations';
import { parseProxyUri, buildProxyUri } from '../utils/v2ray';
import { V2RayParsedConfig } from '../types';

interface V2RayParserViewProps {
  lang: Language;
  darkMode: boolean;
  onAddHistory: (type: 'extract' | 'dns' | 'v2ray' | 'bulk', titleEn: string, titleFa: string, descEn: string, descFa: string, count?: number) => void;
  onSaveConfigToArchive?: (config: V2RayParsedConfig) => void;
  onShowToast?: (msg: string, type?: 'success' | 'info' | 'error' | 'warning') => void;
}

export default function V2RayParserView({
  lang,
  darkMode,
  onAddHistory,
  onSaveConfigToArchive,
  onShowToast,
}: V2RayParserViewProps) {
  const t = translations[lang];

  // Default demonstration configuration links for immediate testing
  const SAMPLE_VLESS = "vless://00f128be-7bf2-411a-85b3-d52f36f9bc68@104.21.85.122:443?type=ws&security=tls&sni=server1.winip-node.com&path=%2Fspeedtest#%D8%B3%D8%B1%D9%88%D8%B1%20%D9%81%D9%88%D9%82%20%D8%B3%D8%B1%DB%8C%D8%B9%20%D8%A2%D9%84%D9%85%D8%A7%D9%86";
  const SAMPLE_VMESS = "vmess://eyJhZGQiOiI1MS4xNTkuMTI0My4xMCIsInBvcnQiOjgwLCJpZCI6IjFhNmFlNWJjLThkNTQtNDliNy05ZjhiLTJlZDE0MDNiMTk5YiIsImFpZCI6IjAiLCJuZXQiOiJ0Y3AiLCJ0eXBlIjoibm9uZSIsImhvc3QiOiIiLCJwYXRoIjoiIiwidGxzIjoibm9uZSIsInBzIjoiV2luSVAtVk1lc3MtRGVtb25zdHJhdGlvbiJ9";
  const SAMPLE_TROJAN = "trojan://premiumPass123@172.104.92.5:443?security=tls&sni=sni.google.com#Trojan%20HighSpeed";

  const [rawUri, setRawUri] = useState('');
  const [parsedConfig, setParsedConfig] = useState<V2RayParsedConfig | null>(null);
  const [editorMode, setEditorMode] = useState<'visual' | 'json'>('visual');
  const [jsonText, setJsonText] = useState('');
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // JSON Panel structures states
  const [activeJsonTab, setActiveJsonTab] = useState<'outbound' | 'app-schema'>('outbound');
  const [copiedCodeFlag, setCopiedCodeFlag] = useState(false);

  // Helper code generator for Standard V2Ray core Client outbound
  const getOutboundJson = (config: V2RayParsedConfig | null): string => {
    if (!config || config.protocol === 'unknown') return '{}';
    const isTls = config.security === 'tls' || config.security === 'xtls';
    
    if (config.protocol === 'vmess') {
      return JSON.stringify({
        protocol: "vmess",
        settings: {
          vnext: [
            {
              address: config.address || "127.0.0.1",
              port: Number(config.port) || 443,
              users: [
                {
                  id: config.id || "00000000-0000-0000-0000-000000000000",
                  alterId: 0,
                  security: "auto",
                  level: 0
                }
              ]
            }
          ]
        },
        streamSettings: {
          network: config.network || "tcp",
          security: isTls ? "tls" : "none",
          tlsSettings: isTls ? {
            serverName: config.sni || config.address || "",
            allowInsecure: false
          } : undefined,
          wsSettings: config.network === 'ws' ? {
            path: config.path || "/",
            headers: {
              Host: config.sni || config.address || ""
            }
          } : undefined
        },
        tag: config.remarks || "proxy"
      }, null, 2);
    } else if (config.protocol === 'vless') {
      return JSON.stringify({
        protocol: "vless",
        settings: {
          vnext: [
            {
              address: config.address || "127.0.0.1",
              port: Number(config.port) || 443,
              users: [
                {
                  id: config.id || "00000000-0000-0000-0000-000000000000",
                  encryption: "none",
                  level: 0
                }
              ]
            }
          ]
        },
        streamSettings: {
          network: config.network || "tcp",
          security: isTls ? "tls" : "none",
          tlsSettings: isTls ? {
            serverName: config.sni || config.address || "",
            allowInsecure: false
          } : undefined,
          wsSettings: config.network === 'ws' ? {
            path: config.path || "/",
            headers: {
              Host: config.sni || config.address || ""
            }
          } : undefined
        },
        tag: config.remarks || "proxy"
      }, null, 2);
    } else if (config.protocol === 'trojan') {
      return JSON.stringify({
        protocol: "trojan",
        settings: {
          servers: [
            {
              address: config.address || "127.0.0.1",
              port: Number(config.port) || 443,
              password: config.id || "password",
              level: 0
            }
          ]
        },
        streamSettings: {
          network: config.network || "tcp",
          security: isTls ? "tls" : "none",
          tlsSettings: isTls ? {
            serverName: config.sni || config.address || "",
            allowInsecure: false
          } : undefined,
          wsSettings: config.network === 'ws' ? {
            path: config.path || "/",
            headers: {
              Host: config.sni || config.address || ""
            }
          } : undefined
        },
        tag: config.remarks || "proxy"
      }, null, 2);
    }
    return JSON.stringify(config, null, 2);
  };

  // Safe JSON highlights processor
  const getHighlightedJson = (jsonStr: string): string => {
    if (!jsonStr) return '';
    const escaped = jsonStr
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
      
    return escaped.replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
      (match) => {
        let cls = '';
        if (/^"/.test(match)) {
          if (/:$/.test(match)) {
            cls = darkMode ? 'text-[#F38020]/90 font-semibold' : 'text-[#F38020] font-semibold';
          } else {
            cls = darkMode ? 'text-emerald-400 font-mono font-medium' : 'text-emerald-600 font-mono font-medium';
          }
        } else if (/true|false/.test(match)) {
          cls = 'text-amber-500 font-bold';
        } else if (/null/.test(match)) {
          cls = 'text-rose-500 font-bold';
        } else {
          cls = darkMode ? 'text-sky-300 font-mono' : 'text-sky-600 font-mono';
        }
        return `<span class="${cls}">${match}</span>`;
      }
    );
  };

  // Action: Copy active JSON representation to clipboard
  const copyJsonContent = (textToCopy: string) => {
    navigator.clipboard.writeText(textToCopy);
    setCopiedCodeFlag(true);
    setTimeout(() => setCopiedCodeFlag(false), 2000);
  };

  // Action: Trigger direct download link for actively viewed JSON representation
  const handleDownloadJson = (textToDownload: string, tabName: string) => {
    const filename = tabName === 'outbound' ? 'v2ray-outbound.json' : 'app-schema-metadata.json';
    const blob = new Blob([textToDownload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Parse standard logic automatically
  const handleParse = (uriToParse: string = rawUri) => {
    const trimmed = uriToParse.trim();
    if (!trimmed) {
      setIsValid(null);
      setParsedConfig(null);
      return;
    }

    const config = parseProxyUri(trimmed);
    if (config.protocol === 'unknown') {
      setIsValid(false);
      setParsedConfig(null);
    } else {
      setIsValid(true);
      setParsedConfig(config);
      setJsonText(JSON.stringify(config, null, 2));

      onAddHistory(
        'v2ray',
        `Parsed ${config.protocol.toUpperCase()}: ${config.remarks}`,
        `تجزیه کانفیگ ${config.protocol.toUpperCase()}: ${config.remarks}`,
        `Decoded proxy config string routing to server ${config.address}`,
        `اطلاعات فنی و پارامترهای رمزنگاری سرور ${config.address} با موفقیت دکود و ویرایش شد`,
        1
      );
    }
  };

  // Run initial parse on component mount if a URI is present
  useEffect(() => {
    if (rawUri) {
      handleParse(rawUri);
    }
  }, []);

  // Update Visual Fields
  const updateField = (key: keyof V2RayParsedConfig, value: any) => {
    if (!parsedConfig) return;
    const nextConfig = { ...parsedConfig, [key]: value };
    setParsedConfig(nextConfig);
    
    // Update raw JSON preview too
    setJsonText(JSON.stringify(nextConfig, null, 2));
  };

  // Re-encode fields and overwrite RAW text box
  const applyChangesToUri = () => {
    if (!parsedConfig) return;
    const recompiledUri = buildProxyUri(parsedConfig);
    if (recompiledUri) {
      setRawUri(recompiledUri);
      setIsValid(true);
      
      // Flash copy status slightly
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 1500);

      onAddHistory(
        'v2ray',
        `Compiled ${parsedConfig.protocol.toUpperCase()}: ${parsedConfig.remarks}`,
        `کامپایل کانفیگ ${parsedConfig.protocol.toUpperCase()}: ${parsedConfig.remarks}`,
        `Reconstituted modified proxy JSON into valid cryptographic URI link`,
        `اطلاعات رمزنگاری شده کانفیگ ویرایش شده به لینک بی‌آی ارتباطی تبدیل شد`
      );
    }
  };

  // Parse from raw JSON textarea directly
  const handleApplyJsonText = () => {
    try {
      const parsed = JSON.parse(jsonText);
      if (parsed && typeof parsed === 'object') {
        setParsedConfig(parsed);
        applyChangesToUri();
      }
    } catch {
      const errMsg = lang === 'en' ? 'Malformed JSON parameters schema' : 'قالب ساختار ارسالی JSON نامعتبر است';
      if (onShowToast) onShowToast(errMsg, 'error');
      else alert(errMsg);
    }
  };

  // Copy raw URI link
  const copyRawUri = () => {
    navigator.clipboard.writeText(rawUri);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Save Config to History and bookmarks
  const saveToArchive = () => {
    if (!parsedConfig) return;
    if (onSaveConfigToArchive) {
      onSaveConfigToArchive(parsedConfig);
    }
    
    // Fallback store raw items list in localStorage directly
    try {
      const stored = localStorage.getItem('winip_saved_configs');
      const list = stored ? JSON.parse(stored) : [];
      list.push({ ...parsedConfig, id: `saved-${Date.now()}` });
      localStorage.setItem('winip_saved_configs', JSON.stringify(list));
    } catch (e) {
      console.error(e);
    }

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  return (
    <div className="space-y-8 select-none" id="v2ray-parser-root">
      
      {/* Page Title */}
      <div className="mt-2 mb-6" id="v2ray-header">
        <h2 className={`text-4xl font-sans font-extrabold tracking-tight ${darkMode ? 'text-white' : 'text-gray-950'}`}>
          {t.v2rayParserTitle}
        </h2>
      </div>



      {/* Main Parser dual screen */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 leading-relaxed" id="v2ray-dual-workspace">
        
        {/* Left card: raw URI input */}
        <div 
          className={`p-8 rounded-[1.5rem] border flex flex-col justify-between transition-all duration-200 relative overflow-hidden
            ${darkMode 
              ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
              : 'bg-white border-gray-200 shadow-sm'}`}
          id="raw-uri-card"
        >
          <div>
            <div className="flex items-center justify-between mb-3 border-b border-inherit/30 pb-3">
              <div className="flex items-center gap-3">
                <span className={`text-xs font-semibold tracking-wider font-mono ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {t.rawUriInput}
                </span>
                {rawUri && (
                  <button
                    id="clear-v2ray-btn"
                    onClick={() => {
                      setRawUri('');
                      setParsedConfig(null);
                      setIsValid(null);
                    }}
                    className="text-xs flex items-center gap-1.5 text-rose-500 hover:text-[#ff6b6b] cursor-pointer transition-colors font-mono"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.clear}</span>
                  </button>
                )}
              </div>
              
              {/* Validation Badge indicators */}
              {isValid !== null && (
                <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold flex items-center gap-1
                  ${isValid 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15' 
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/15'}`}
                >
                  {isValid ? (
                    <>
                      <Check className="w-3 h-3 text-[#1FA85C]" />
                      <span>{t.validFormat}</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3 h-3 text-rose-500" />
                      <span>{t.invalidFormat}</span>
                    </>
                  )}
                </span>
              )}
            </div>

            <textarea
              id="raw-uri-textarea"
              rows={8}
              value={rawUri}
              onChange={(e) => { setRawUri(e.target.value); setIsValid(null); }}
              placeholder={t.placeholderV2RayInput}
              className={`w-full p-4 rounded-lg font-mono text-xs border focus:outline-none focus:border-[#F38020] transition-colors resize-y leading-relaxed break-all
                ${darkMode 
                  ? 'bg-[#151619] border-[#1D1F23]/80 text-[#e2e2e5] placeholder-gray-650' 
                  : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'}`}
            />
          </div>

          <div className="mt-5 pt-4 border-t border-inherit/40 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                id="parse-raw-uri-btn"
                onClick={() => handleParse(rawUri)}
                className="px-4 py-2 text-xs font-semibold bg-[#F38020]/10 text-[#F38020] border border-[#F38020]/20 hover:bg-[#F38020]/20 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>{t.parseBtn}</span>
              </button>
              
              {rawUri && (
                <button
                  id="copy-raw-uri-btn"
                  onClick={copyRawUri}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer flex items-center gap-1
                    ${darkMode 
                      ? 'border-[#1D1F23] bg-[#141518]/90 hover:bg-[#1D1F23]/60 text-gray-300' 
                      : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'}`}
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Clipboard className="w-3.5 h-3.5" />}
                  <span>{lang === 'en' ? 'Copy URI' : 'کپی لینک'}</span>
                </button>
              )}
            </div>

            {parsedConfig && (
              <div className="flex items-center gap-2">
                <button
                  id="generate-qr-btn"
                  onClick={() => setShowQrModal(true)}
                  className={`p-2 rounded-lg border transition-all cursor-pointer
                    ${darkMode 
                      ? 'border-[#1D1F23] bg-[#141518]/90 hover:bg-[#1D1F23]/60 text-[#F38020]' 
                      : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'}`}
                  title={t.generateQr}
                >
                  <QrCode className="w-4 h-4" />
                </button>

                <button
                  id="save-archive-btn"
                  onClick={saveToArchive}
                  className={`p-2 rounded-lg border transition-all cursor-pointer
                    ${darkMode 
                      ? 'border-[#1D1F23] bg-[#141518]/90 hover:bg-[#1D1F23]/60 text-emerald-400' 
                      : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'}`}
                  title={t.saveConfig}
                >
                  {saveSuccess ? <Check className="w-4 h-4 text-emerald-500" /> : <Save className="w-4 h-4" />}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right card: visual editor with responsive input fields */}
        <div 
          className={`p-8 rounded-[1.5rem] border transition-all duration-200 relative overflow-hidden flex flex-col justify-between
            ${darkMode 
              ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
              : 'bg-white border-gray-200 shadow-sm'}`}
          id="visual-editor-card"
        >
          <div>
            <div className={`flex items-center justify-between mb-4 border-b pb-3 ${darkMode ? 'border-[#1D1F23]/60' : 'border-gray-250/50'}`}>
              <span className={`text-xs font-semibold tracking-wider font-mono ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                {t.visualEditor}
              </span>

              {/* Toggle editor view formats */}
              <div className={`flex items-center rounded-full p-1 border shrink-0
                ${darkMode ? 'bg-[#151619]/60 border-[#1D1F23]' : 'bg-gray-50 border-gray-200'}`}>
                <button
                  id="set-edit-visual"
                  onClick={() => setEditorMode('visual')}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer border relative z-10 select-none outline-none
                    ${editorMode === 'visual'
                      ? 'text-[#F38020] border-[#F38020]/20'
                      : 'border-transparent text-gray-500'}`}
                >
                  {editorMode === 'visual' && (
                    <motion.div
                      layoutId="editorModeGlow"
                      className="absolute inset-0 rounded-full bg-[#F38020]/10 border border-[#F38020]/20 -z-10"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  <Settings className="w-3 h-3 inline mr-1" />
                  <span>{lang === 'en' ? 'Forms' : 'فرم‌ها'}</span>
                </button>
                <button
                  id="set-edit-json"
                  onClick={() => setEditorMode('json')}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer border relative z-10 select-none outline-none
                    ${editorMode === 'json'
                      ? 'text-[#F38020] border-[#F38020]/20'
                      : 'border-transparent text-gray-500'}`}
                >
                  {editorMode === 'json' && (
                    <motion.div
                      layoutId="editorModeGlow"
                      className="absolute inset-0 rounded-full bg-[#F38020]/10 border border-[#F38020]/20 -z-10"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  <Code className="w-3 h-3 inline mr-1" />
                  <span>JSON</span>
                </button>
              </div>
            </div>

            {parsedConfig ? (
              editorMode === 'visual' ? (
                <div className="space-y-4" id="visual-fields-stack">
                  
                  {/* Protocol and remarks heading */}
                  <div className="flex items-center justify-between" id="visual-protocol-header">
                    <span className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 py-0.5 px-2 rounded-md">
                      {parsedConfig.protocol === 'vmess' && t.vmessProtocol}
                      {parsedConfig.protocol === 'vless' && t.vlessProtocol}
                      {parsedConfig.protocol === 'trojan' && t.trojanProtocol}
                    </span>
                  </div>

                  {/* Identification forms */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="server-ident-section">
                    
                    <div className="space-y-1">
                      <label className={`text-[11px] font-mono tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t.remarks}</label>
                      <input
                        id="field-remarks"
                        type="text"
                        value={parsedConfig.remarks}
                        onChange={(e) => updateField('remarks', e.target.value)}
                        className={`w-full px-3 py-1.5 rounded text-xs focus:outline-none focus:border-[#F38020] border transition-colors
                          ${darkMode ? 'bg-[#141518]/90 border-[#1D1F23]/80 text-white' : 'bg-gray-50 border-gray-200 text-gray-950'}`}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className={`text-[11px] font-mono tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t.address}</label>
                      <input
                        id="field-address"
                        type="text"
                        value={parsedConfig.address}
                        onChange={(e) => updateField('address', e.target.value)}
                        className={`w-full px-3 py-1.5 rounded text-xs focus:outline-none focus:border-[#F38020] border transition-colors font-mono
                          ${darkMode ? 'bg-[#141518]/90 border-[#1D1F23]/80 text-white' : 'bg-gray-50 border-gray-200 text-gray-950'}`}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className={`text-[11px] font-mono tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t.port}</label>
                      <input
                        id="field-port"
                        type="number"
                        value={parsedConfig.port}
                        onChange={(e) => updateField('port', Number(e.target.value))}
                        className={`w-full px-3 py-1.5 rounded text-xs focus:outline-none focus:border-[#F38020] border transition-colors font-mono
                          ${darkMode ? 'bg-[#141518]/90 border-[#1D1F23]/80 text-white' : 'bg-gray-50 border-gray-200 text-gray-950'}`}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className={`text-[11px] font-mono tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t.userId}</label>
                      <input
                        id="field-userId"
                        type="text"
                        value={parsedConfig.id}
                        onChange={(e) => updateField('id', e.target.value)}
                        className={`w-full px-3 py-1.5 rounded text-xs focus:outline-none focus:border-[#F38020] border transition-colors font-mono
                          ${darkMode ? 'bg-[#141518]/90 border-[#1D1F23]/80 text-white' : 'bg-gray-50 border-gray-200 text-gray-950'}`}
                      />
                    </div>

                  </div>

                  {/* Transport settings forms */}
                  <div className={`border-t pt-4 space-y-4 ${darkMode ? 'border-[#1D1F23]/60' : 'border-gray-250/50'}`} id="transport-ident-section">
                    <h4 className="text-xs font-display font-semibold uppercase tracking-wider text-[#F38020]">{t.transportSettings}</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      <div className="space-y-1">
                        <label className={`text-[11px] font-mono tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t.networknet}</label>
                        <select
                          id="field-net-select"
                          value={parsedConfig.network}
                          onChange={(e) => updateField('network', e.target.value)}
                          className={`w-full px-3 py-1.5 rounded text-xs focus:outline-none focus:border-[#F38020] border cursor-pointer transition-colors
                            ${darkMode ? 'bg-[#141518]/90 border-[#1D1F23]/80 text-white' : 'bg-gray-50 border-gray-200 text-gray-950'}`}
                        >
                          <option value="tcp">TCP</option>
                          <option value="ws">WebSocket (WS)</option>
                          <option value="grpc">gRPC</option>
                          <option value="h2">HTTP/2</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className={`text-[11px] font-mono tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t.securitytls}</label>
                        <select
                          id="field-security-select"
                          value={parsedConfig.security}
                          onChange={(e) => updateField('security', e.target.value)}
                          className={`w-full px-3 py-1.5 rounded text-xs focus:outline-none focus:border-[#F38020] border cursor-pointer transition-colors
                            ${darkMode ? 'bg-[#141518]/90 border-[#1D1F23]/80 text-white' : 'bg-gray-50 border-gray-200 text-gray-950'}`}
                        >
                          <option value="none">None</option>
                          <option value="tls">TLS</option>
                          <option value="xtls">XTLS</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className={`text-[11px] font-mono tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t.sniHost}</label>
                        <input
                          id="field-sni"
                          type="text"
                          value={parsedConfig.sni}
                          onChange={(e) => updateField('sni', e.target.value)}
                          className={`w-full px-3 py-1.5 rounded text-xs focus:outline-none focus:border-[#F38020] border transition-colors font-mono
                            ${darkMode ? 'bg-[#141518]/90 border-[#1D1F23]/80 text-white' : 'bg-gray-50 border-gray-200 text-gray-950'}`}
                        />
                      </div>

                      {parsedConfig.network === 'ws' && (
                        <div className="space-y-1">
                          <label className={`text-[11px] font-mono tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t.wsPath}</label>
                          <input
                            id="field-path"
                            type="text"
                            value={parsedConfig.path}
                            onChange={(e) => updateField('path', e.target.value)}
                            className={`w-full px-3 py-1.5 rounded text-xs focus:outline-none focus:border-[#F38020] border transition-colors font-mono
                              ${darkMode ? 'bg-[#141518]/90 border-[#1D1F23]/80 text-white' : 'bg-gray-50 border-gray-200 text-gray-950'}`}
                          />
                        </div>
                      )}

                    </div>
                  </div>

                </div>
              ) : (
                <div className="space-y-3" id="raw-json-editor-view">
                  <textarea
                    id="raw-json-editor-textarea"
                    rows={12}
                    value={jsonText}
                    onChange={(e) => setJsonText(e.target.value)}
                    className={`w-full p-4 rounded-lg font-mono text-xs border focus:outline-none focus:border-[#F38020] leading-relaxed
                      ${darkMode 
                        ? 'bg-[#141518]/90 border-[#1D1F23]/80 text-gray-300' 
                        : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                  />
                  
                  <button
                    id="apply-json-schema-btn"
                    onClick={handleApplyJsonText}
                    className="w-full py-2 bg-[#F38020]/10 hover:bg-[#F38020]/20 text-[#F38020] border border-[#F38020]/20 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    {lang === 'en' ? 'Check & Save JSON Schema' : 'بررسی و ذخیره کدهای JSON'}
                  </button>
                </div>
              )
            ) : (
              <div className="py-24 text-center text-sm font-mono text-gray-500">
                {lang === 'en' ? 'Pasted URI configurations structure goes here' : 'پارامترهای آنالیز شده سرور در این قسمت بارگذاری می‌شوند.'}
              </div>
            )}
          </div>

          {parsedConfig && editorMode === 'visual' && (
            <div className="mt-6 pt-4 border-t border-inherit/40 text-center select-none">
              <button
                id="apply-changes-uri-btn"
                onClick={applyChangesToUri}
                className="w-full py-2.5 rounded-lg text-xs font-semibold bg-[#F38020]/10 text-[#F38020] border border-[#F38020]/20 hover:bg-[#F38020]/20 transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs"
              >
                <span>{t.applyToUri}</span>
                <Check className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

      </div>

      {/* Dynamic Interactive JSON Explorer Section */}
      <div 
        id="v2ray-json-explorer-card"
        className={`p-8 rounded-[1.5rem] border transition-all duration-200 mt-6 relative overflow-hidden
          ${darkMode 
            ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
            : 'bg-white border-gray-200 shadow-sm'}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-inherit/30 pb-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#F38020]/10 flex items-center justify-center text-[#F38020]">
              <Braces className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold tracking-wide flex items-center gap-2 text-inherit">
                {lang === 'en' ? 'Core JSON Representations' : 'ساختار داده‌های استاندارد JSON'}
              </h3>
              <p className={`text-[11px] mt-0.5 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                {lang === 'en' 
                  ? 'Real-time JSON schemas for app metrics & v2ray-core outbound definitions' 
                  : 'پایگاه کدهای همزمان برای هسته ارتباطی V2Ray و ساختار متادیتای سیستم'}
              </p>
            </div>
          </div>

          {/* Interactive tab switches */}
          <div className={`flex items-center rounded-full p-1 border shrink-0 transition-colors
            ${darkMode 
              ? 'bg-[#141518]/90 border-[#1D1F23]' 
              : 'bg-gray-50 border-gray-200'}`}
          >
            <button
              id="tab-json-outbound"
              onClick={() => setActiveJsonTab('outbound')}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer flex items-center gap-1.5 border relative z-10 select-none outline-none
                ${activeJsonTab === 'outbound'
                  ? 'text-[#F38020] border-[#F38020]/20 shadow-sm'
                  : 'border-transparent text-gray-500 hover:text-gray-400'}`}
            >
              {activeJsonTab === 'outbound' && (
                <motion.div
                  layoutId="activeJsonTabGlow"
                  className="absolute inset-0 rounded-full bg-[#F38020]/10 border border-[#F38020]/20 -z-10"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <Code className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'V2Ray Outbound' : 'خروجی استاندارد هسته'}</span>
            </button>
            <button
              id="tab-json-schema"
              onClick={() => setActiveJsonTab('app-schema')}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer flex items-center gap-1.5 border relative z-10 select-none outline-none
                ${activeJsonTab === 'app-schema'
                  ? 'text-[#F38020] border-[#F38020]/20 shadow-sm'
                  : 'border-transparent text-gray-500 hover:text-gray-400'}`}
            >
              {activeJsonTab === 'app-schema' && (
                <motion.div
                  layoutId="activeJsonTabGlow"
                  className="absolute inset-0 rounded-full bg-[#F38020]/10 border border-[#F38020]/20 -z-10"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <Braces className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Metadata Schema' : 'متادیتای برنامه'}</span>
            </button>
          </div>
        </div>

        {parsedConfig ? (
          <div className="space-y-4">
            {/* Quick specifications / metadata indicators inside JSON card */}
            <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 p-3 rounded-lg border text-[11px]
              ${darkMode ? 'bg-[#0F1012]/60 border-[#1D1F23]' : 'bg-gray-50 border-gray-150'}`}
            >
              <div>
                <span className="text-gray-500 block uppercase font-mono text-[9px] font-bold tracking-widest">{lang === 'en' ? 'Protocol' : 'پروتکل'}</span>
                <span className="font-bold text-[#F38020] uppercase font-mono">{parsedConfig.protocol}</span>
              </div>
              <div>
                <span className="text-gray-500 block uppercase font-mono text-[9px] font-bold tracking-widest">{lang === 'en' ? 'Network' : 'بستر شبکه'}</span>
                <span className={`font-bold font-mono ${darkMode ? 'text-gray-300' : 'text-gray-800'}`}>{parsedConfig.network.toUpperCase()}</span>
              </div>
              <div>
                <span className="text-gray-500 block uppercase font-mono text-[9px] font-bold tracking-widest">{lang === 'en' ? 'TLS / UDP Security' : 'امنیت سوکت'}</span>
                <span className={`font-bold font-mono ${parsedConfig.security !== 'none' ? 'text-emerald-500' : 'text-amber-500'}`}>
                  {parsedConfig.security.toUpperCase()}
                </span>
              </div>
              <div>
                <span className="text-gray-500 block uppercase font-mono text-[9px] font-bold tracking-widest">{lang === 'en' ? 'SNI Routing' : 'آدرس هاست'}</span>
                <span className={`font-bold font-mono truncate block max-w-[120px] ${darkMode ? 'text-gray-300' : 'text-gray-800'}`} title={parsedConfig.sni || 'N/A'}>
                  {parsedConfig.sni || 'N/A'}
                </span>
              </div>
            </div>

            {/* Syntax highlighted container */}
            <div className="relative group/code-card select-text" id="json-syntax-code-container">
              {/* Copy & download floating icons */}
              <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 z-10 opacity-80 hover:opacity-100 transition-opacity">
                <button
                  id="copy-json-code-btn"
                  onClick={() => copyJsonContent(activeJsonTab === 'outbound' ? getOutboundJson(parsedConfig) : JSON.stringify(parsedConfig, null, 2))}
                  className="p-1.5 rounded-md bg-[#1D1F23]/85 border border-[#1D1F23] hover:bg-[#202225] text-gray-300 hover:text-white transition-all cursor-pointer flex items-center justify-center min-w-[32px] h-[32px]"
                  title={lang === 'en' ? 'Copy configuration JSON' : 'کپی کدهای JSON'}
                >
                  {copiedCodeFlag ? (
                    <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold px-1">
                      <Check className="w-3.5 h-3.5" />
                      <span>{lang === 'en' ? 'Copied' : 'کپی شد'}</span>
                    </span>
                  ) : (
                    <Clipboard className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  id="download-json-code-btn"
                  onClick={() => handleDownloadJson(activeJsonTab === 'outbound' ? getOutboundJson(parsedConfig) : JSON.stringify(parsedConfig, null, 2), activeJsonTab)}
                  className="p-1.5 rounded-md bg-[#1D1F23]/85 border border-[#1D1F23] hover:bg-[#202225] text-gray-300 hover:text-white transition-all cursor-pointer flex items-center justify-center w-[32px] h-[32px]"
                  title={lang === 'en' ? 'Download JSON file' : 'دانلود فایل JSON'}
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>

              <pre 
                className={`overflow-x-auto text-[11px] font-mono leading-relaxed p-4 rounded-lg border max-h-[350px] overflow-y-auto cursor-text text-[#e2e2e5] bg-[#0E0F11] ${darkMode ? 'border-[#1D1F23]' : 'border-gray-200'}`}
              >
                <code 
                  dangerouslySetInnerHTML={{ 
                    __html: getHighlightedJson(
                      activeJsonTab === 'outbound' 
                        ? getOutboundJson(parsedConfig) 
                        : JSON.stringify(parsedConfig, null, 2)
                    ) 
                  }} 
                />
              </pre>
            </div>
          </div>
        ) : (
          <div className={`py-12 border border-dashed rounded-lg text-center font-mono text-xs text-gray-500
            ${darkMode ? 'border-[#1D1F23]' : 'border-gray-300'}`}
          >
            {lang === 'en' 
              ? 'Please parse a valid proxy configuration link above to investigate the standard JSON structures.' 
              : 'براي مشاهده و دانلود ساختارهای استاندارد JSON، ابتدا یک لینک کانفیگ معتبر پروتکل را در بالا وارد و تجزیه کنید.'}
          </div>
        )}
      </div>

      {/* High contrast QR Code scanning Modal */}
      {showQrModal && parsedConfig && (
        <div 
          id="qr-modal-overlay"
          className="fixed inset-0 bg-neutral-950/80 backdrop-filter backdrop-blur-md flex items-center justify-center z-50 p-4 transition-all"
        >
          <div 
            id="qr-modal-body"
            className={`w-full max-w-sm p-6 rounded-2xl border flex flex-col items-center gap-5 relative
              ${darkMode ? 'bg-[#0F1012] border-[#1D1F23]' : 'bg-white border-gray-200'}`}
          >
            {/* Close modal button */}
            <button
              id="close-qr-modal-btn"
              onClick={() => setShowQrModal(false)}
              className="absolute top-4 right-4 p-1.5 hover:bg-neutral-800/20 rounded-full transition-colors cursor-pointer text-gray-400"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center w-full">
              <h3 className="font-display font-semibold text-lg">{t.qrModalTitle}</h3>
              <p className="text-xs text-gray-500 font-mono mt-1 break-all max-w-xs">{parsedConfig.remarks}</p>
            </div>

            {/* High-quality scan canvas with solid white bg frame for optimum scannability */}
            <div className="p-4 rounded-xl bg-white border border-gray-200 flex items-center justify-center shadow-[0_4px_24px_rgba(0,0,0,0.15)] select-none">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(rawUri)}`}
                alt="Proxy Configuration QR Scan"
                referrerPolicy="no-referrer"
                className="w-48 h-48 pointer-events-none"
              />
            </div>

            {/* Downloader trigger or action */}
            <div className="w-full flex flex-col gap-2">
              <a
                id="download-qr-image-cta"
                href={`https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(rawUri)}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 rounded-lg text-xs font-semibold bg-[#F38020]/10 text-[#F38020] border border-[#F38020]/20 hover:bg-[#F38020]/20 text-center inline-block cursor-pointer flex items-center justify-center"
              >
                <Download className="w-3.5 h-3.5 inline mr-1" />
                <span>{t.downloadQr}</span>
              </a>

              <button
                id="close-qr-modal-bottom-btn"
                onClick={() => setShowQrModal(false)}
                className={`w-full py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer
                  ${darkMode 
                    ? 'border-[#1D1F23] bg-[#141518]/90 hover:bg-[#1D1F23]/60 text-gray-400' 
                    : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'}`}
              >
                {t.closeBtn}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
