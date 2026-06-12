/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeftRight,
  Link2,
  Braces,
  Clipboard,
  Check,
  Trash2,
  AlertCircle,
  FileCode,
  Download,
  Terminal,
  Sparkles,
  RefreshCw,
  QrCode
} from 'lucide-react';
import { Language } from '../utils/translations';
import { parseProxyUri, buildProxyUri } from '../utils/v2ray';
import { V2RayParsedConfig } from '../types';
import { formatConfigRemarks, detectLocation } from '../utils/location';

interface ConverterViewProps {
  lang: Language;
  darkMode: boolean;
  onAddHistory?: (
    type: 'extract' | 'dns' | 'v2ray' | 'bulk',
    titleEn: string,
    titleFa: string,
    descEn: string,
    descFa: string,
    count?: number
  ) => void;
}

export default function ConverterView({
  lang,
  darkMode,
  onAddHistory
}: ConverterViewProps) {
  // Mode selection: link-to-json or json-to-link
  const [activeTab, setActiveTab] = useState<'link2json' | 'json2link'>('link2json');

  // Auto-rename configs based on location
  const [enableAutoRename, setEnableAutoRename] = useState(true);
  const [renameStyle, setRenameStyle] = useState<'flag-country-protocol' | 'original-with-flag' | 'minimal-flag-protocol' | 'keep-original' | 'manual-custom'>('flag-country-protocol');
  const [customPattern, setCustomPattern] = useState('{flag} Server {country} #{index}');

  const getFormattedRemarks = (config: { protocol: string; address: string; port: number; remarks: string; sni?: string }, index: number): string => {
    if (!enableAutoRename) {
      return config.remarks || 'V2Ray Remote';
    }

    if (renameStyle === 'manual-custom') {
      const loc = detectLocation(config.address || '', config.sni || '', config.remarks || '');
      const countryName = lang === 'en' ? loc.nameEn : loc.nameFa;
      const protocolUpper = (config.protocol || 'VLESS').toUpperCase();
      const portString = config.port ? String(config.port) : '';
      
      let outText = customPattern;
      outText = outText.replace(/\{flag\}/g, loc.flag || '🌎');
      outText = outText.replace(/\{country\}/g, countryName || '');
      outText = outText.replace(/\{protocol\}/g, protocolUpper);
      outText = outText.replace(/\{port\}/g, portString);
      outText = outText.replace(/\{index\}/g, String(index));
      outText = outText.replace(/\{original\}/g, config.remarks || 'Proxy');
      return outText.trim();
    }

    return formatConfigRemarks(config, renameStyle as any, lang);
  };

  // Tab 1 state: Link -> JSON
  const [inputLink, setInputLink] = useState('');
  const [decodedConfig, setDecodedConfig] = useState<V2RayParsedConfig | null>(null);
  const [decodedConfigsList, setDecodedConfigsList] = useState<V2RayParsedConfig[]>([]);
  const [outboundJson, setOutboundJson] = useState('{}');
  const [outboundsJsonArray, setOutboundsJsonArray] = useState('[]');
  const [tab1Copied, setTab1Copied] = useState(false);
  const [activeTab1JsonType, setActiveTab1JsonType] = useState<'outbound' | 'raw'>('outbound');
  const [tab1Error, setTab1Error] = useState<string | null>(null);

  // Tab 2 state: JSON -> Link
  const [inputJson, setInputJson] = useState('');
  const [encodedLink, setEncodedLink] = useState('');
  const [encodedLinksList, setEncodedLinksList] = useState<{ remarks: string, protocol: string, address: string, link: string }[]>([]);
  const [tab2Copied, setTab2Copied] = useState(false);
  const [tab2CopiedIndex, setTab2CopiedIndex] = useState<number | null>(null);
  const [tab2Error, setTab2Error] = useState<string | null>(null);

  // Local copy mechanism
  const handleCopyText = (text: string, flagSetter: (val: boolean) => void) => {
    navigator.clipboard.writeText(text);
    flagSetter(true);
    setTimeout(() => flagSetter(false), 2000);
  };

  const handleCopyListItemText = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setTab2CopiedIndex(index);
    setTimeout(() => setTab2CopiedIndex(null), 2000);
  };

  // Helper code generator for Standard V2Ray Core Client outbound block
  const getOutboundJsonString = (config: V2RayParsedConfig): string => {
    if (config.protocol === 'unknown') return '{}';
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

  // Run Decode Action (supports copy-pasted block of single or multiple line-by-line configuration links)
  const handleDecode = () => {
    setTab1Error(null);
    setDecodedConfig(null);
    setDecodedConfigsList([]);
    
    const lines = inputLink.split(/[\s,]+/).map(l => l.trim()).filter(l => l.length > 0);
    const validLines = lines.filter(l => l.startsWith('vmess://') || l.startsWith('vless://') || l.startsWith('trojan://'));

    if (validLines.length === 0) {
      setTab1Error(lang === 'en' ? 'Please paste a valid proxy protocol URL link first' : 'لطفاً ابتدا لینک کانفیگ معتبری را در کادر وارد کنید');
      return;
    }

    if (validLines.length === 1) {
      const link = validLines[0];
      try {
        const decoded = parseProxyUri(link);
        if (decoded && decoded.protocol !== 'unknown') {
          if (enableAutoRename) {
            decoded.remarks = getFormattedRemarks(decoded, 1);
          }
          setDecodedConfig(decoded);
          setOutboundJson(getOutboundJsonString(decoded));
          
          if (onAddHistory) {
            onAddHistory(
              'v2ray',
              `Converted proxy config to V2Ray JSON`,
              `تبدیل لینک پروتکل V2Ray به ساختار JSON`,
              `Decoded ${decoded.protocol.toUpperCase()} config for "${decoded.remarks}"`,
              `کدگشایی کانفیگ ${decoded.protocol.toUpperCase()} با عنوان "${decoded.remarks}"`,
              1
            );
          }
        } else {
          setTab1Error(lang === 'en' ? 'Decoder rejected structural query parameters. Ensure URL syntax is original.' : 'خطا در تجزیه ساختار پارامترهای آدرس؛ لطفاً قالب لینک کپی شده را بررسی کنید.');
        }
      } catch (e) {
        setTab1Error(lang === 'en' ? 'Critical decoding failure from unstable base64 strings.' : 'خطای بحرانی در دیکود کردن رشته Base64 نامعتبر.');
      }
    } else {
      // Bulk decode
      const decodedList: V2RayParsedConfig[] = [];
      const outJsonList: any[] = [];
      let failCount = 0;

      validLines.forEach((link, idx) => {
        try {
          const decoded = parseProxyUri(link);
          if (decoded && decoded.protocol !== 'unknown') {
            if (enableAutoRename) {
              decoded.remarks = getFormattedRemarks(decoded, idx + 1);
            }
            decodedList.push(decoded);
            const outStr = getOutboundJsonString(decoded);
            outJsonList.push(JSON.parse(outStr));
          } else {
            failCount++;
          }
        } catch (e) {
          failCount++;
        }
      });

      if (decodedList.length === 0) {
        setTab1Error(lang === 'en' ? 'None of the provided links could be parsed successfully.' : 'هیچ‌کدام از لینک‌های وارد شده با موفقیت تجزیه نشدند.');
        return;
      }

      setDecodedConfigsList(decodedList);
      setOutboundsJsonArray(JSON.stringify(outJsonList, null, 2));

      if (onAddHistory) {
        onAddHistory(
          'bulk',
          `Bulk decoded ${decodedList.length} proxy URIs`,
          `تجزیه و تبدیل دسته‌ای ${decodedList.length} لینک V2Ray`,
          `Decoded ${decodedList.length} proxy links to JSON config specifications.`,
          `تجزیه و تبدیل ${decodedList.length} لینک پروتکل V2Ray به اسناد کدهای ساختار یافته JSON`,
          decodedList.length
        );
      }

      if (failCount > 0) {
        setTab1Error(lang === 'en' 
          ? `Successfully parsed ${decodedList.length} servers. ${failCount} links failed.`
          : `تعداد ${decodedList.length} سرور با موفقیت تجزیه شد. ${failCount} لینک معتبر نبودند.`);
      }
    }
  };

  // Normalize single parsed JSON objects cleanly
  const parseSingleJsonToConfig = (parsedObj: any): V2RayParsedConfig => {
    const targetConfig: V2RayParsedConfig = {
      protocol: 'vless',
      id: '',
      address: '',
      port: 443,
      remarks: 'Encoded Proxy',
      network: 'tcp',
      security: 'none',
      sni: '',
      path: '',
      raw: ''
    };

    if (!parsedObj || typeof parsedObj !== 'object') return targetConfig;

    let rootRemarks = parsedObj.remarks || '';
    let mainObj = parsedObj;

    // Detect full V2Ray config containing outbounds array
    if (parsedObj.outbounds && Array.isArray(parsedObj.outbounds) && parsedObj.outbounds.length > 0) {
      const foundProxy = parsedObj.outbounds.find((o: any) => 
        o && typeof o === 'object' && 
        (o.tag === 'proxy' || ['vless', 'vmess', 'trojan'].includes(o.protocol))
      ) || parsedObj.outbounds[0];
      
      if (foundProxy) {
        mainObj = foundProxy;
      }
    }

    // 1. Client-Side outbound standard schema
    if (mainObj.protocol && (mainObj.settings || mainObj.streamSettings)) {
      targetConfig.protocol = mainObj.protocol;
      targetConfig.remarks = rootRemarks || mainObj.remarks || mainObj.tag || 'Proxy Client';
      
      const vnext = mainObj.settings?.vnext?.[0];
      const servers = mainObj.settings?.servers?.[0];
      
      if (vnext) {
        targetConfig.address = vnext.address || '';
        targetConfig.port = vnext.port || 443;
        targetConfig.id = vnext.users?.[0]?.id || '';
      } else if (servers) {
        targetConfig.address = servers.address || '';
        targetConfig.port = servers.port || 443;
        targetConfig.id = servers.password || '';
      }

      if (mainObj.streamSettings) {
        targetConfig.network = mainObj.streamSettings.network || 'tcp';
        targetConfig.security = mainObj.streamSettings.security || 'none';
        
        // Extract SNI
        if (mainObj.streamSettings.tlsSettings) {
          targetConfig.sni = mainObj.streamSettings.tlsSettings.serverName || mainObj.streamSettings.tlsSettings.sni || '';
        } else if (mainObj.streamSettings.realitySettings) {
          targetConfig.sni = mainObj.streamSettings.realitySettings.serverName || '';
        }

        // WS Settings support path and host/SNI fallback
        if (mainObj.streamSettings.wsSettings) {
          targetConfig.path = mainObj.streamSettings.wsSettings.path || '/';
          if (!targetConfig.sni) {
            targetConfig.sni = mainObj.streamSettings.wsSettings.headers?.Host || mainObj.streamSettings.wsSettings.host || '';
          }
        }
        
        // gRPC Settings support serviceName path mapping
        if (mainObj.streamSettings.grpcSettings) {
          targetConfig.path = mainObj.streamSettings.grpcSettings.serviceName || '';
        }
      }
    } 
    // 2. Direct flat config synonym mapping
    else {
      targetConfig.protocol = mainObj.protocol || mainObj.v || 'vless';
      targetConfig.remarks = mainObj.remarks || mainObj.ps || mainObj.tag || rootRemarks || 'Imported JSON';
      targetConfig.address = mainObj.address || mainObj.add || '';
      targetConfig.port = Number(mainObj.port) || 443;
      targetConfig.id = mainObj.id || mainObj.password || mainObj.uuid || '';
      targetConfig.network = mainObj.network || mainObj.net || 'tcp';
      targetConfig.security = mainObj.security || (mainObj.tls === 'tls' ? 'tls' : 'none');
      targetConfig.sni = mainObj.sni || mainObj.host || '';
      targetConfig.path = mainObj.path || '';
    }
    return targetConfig;
  };

  // Run Encode Action (Supports single JSON configs, JSON Arrays, or newline-separated JSON objects)
  const handleEncode = () => {
    setTab2Error(null);
    setEncodedLink('');
    setEncodedLinksList([]);
    
    const rawJson = inputJson.trim();
    if (!rawJson) {
      setTab2Error(lang === 'en' ? 'Enter a JSON configuration block first' : 'لطفاً ابتدا کد JSON خود را در کادر بالا وارد کنید');
      return;
    }

    try {
      let objectsToParse: any[] = [];
      
      // A. Standard JSON Array Format
      if (rawJson.startsWith('[')) {
        const parsed = JSON.parse(rawJson);
        if (Array.isArray(parsed)) {
          objectsToParse = parsed;
        } else {
          objectsToParse = [parsed];
        }
      } else {
        // B. Attempt to parse directly as a single full object
        try {
          const parsed = JSON.parse(rawJson);
          objectsToParse = [parsed];
        } catch (singleErr) {
          // C. Sequence of separate JSON lines or multiple concatenated blocks
          const regexMatches: any[] = [];
          
          // Split line by line and try JSON.parse on entries wrapping in curly brackets
          const lines = rawJson.split('\n').map(l => l.trim()).filter(l => l.startsWith('{') && l.endsWith('}'));
          if (lines.length > 0) {
            lines.forEach((line) => {
              try {
                regexMatches.push(JSON.parse(line));
              } catch(e) {}
            });
          }

          // D. Fallback regex locator for matching pairs of balanced curly braces
          if (regexMatches.length === 0) {
            const matches = rawJson.match(/\{(?:[^{}]|([^{}]*))*\}/g);
            if (matches) {
              matches.forEach((itemString) => {
                try {
                  regexMatches.push(JSON.parse(itemString));
                } catch(e){}
              });
            }
          }

          objectsToParse = regexMatches;
        }
      }

      if (objectsToParse.length === 0) {
        setTab2Error(lang === 'en' 
          ? 'Failed to parse JSON blocks. Please ensure formatting matches standard JSON object notation.' 
          : 'قالب کوتیشن یا بدنه کدهای JSON معتبر یافت نشد. شی‌ءهای مجزا را درون آرایه یا به صورت خط‌به‌خط وارد کنید.');
        return;
      }

      const resultsList: { remarks: string, protocol: string, address: string, link: string }[] = [];
      let failCount = 0;

      for (let i = 0; i < objectsToParse.length; i++) {
        const pObj = objectsToParse[i];
        if (!pObj || typeof pObj !== 'object') {
          failCount++;
          continue;
        }

        const targetConfig = parseSingleJsonToConfig(pObj);
        
        // Ensure minimal parameter checks exist
        if (!targetConfig.address || !targetConfig.id) {
          failCount++;
          continue;
        }

        if (enableAutoRename) {
          targetConfig.remarks = getFormattedRemarks(targetConfig, i + 1);
        }

        const generatedLink = buildProxyUri(targetConfig);
        if (generatedLink) {
          resultsList.push({
            remarks: targetConfig.remarks,
            protocol: targetConfig.protocol,
            address: targetConfig.address,
            link: generatedLink
          });
        } else {
          failCount++;
        }
      }

      if (resultsList.length === 0) {
        setTab2Error(lang === 'en' 
          ? 'Failed to generate any valid link. Ensure required fields (id, address) exist in each JSON object.' 
          : 'هیچ لینک مفیدی تولید نشد. متغیرهای الزامی ساختار پایه سرور شامل شناسه (id) و آدرس هاست (address) را در قطعه کدهای خود مجددا بررسی کنید.');
        return;
      }

      setEncodedLinksList(resultsList);
      if (resultsList.length === 1) {
        setEncodedLink(resultsList[0].link);
      }

      if (onAddHistory) {
        onAddHistory(
          'bulk',
          `Bulk compile JSON configs`,
          `تولید دسته‌ای ${resultsList.length} کانفیگ از JSON`,
          `Encoded ${resultsList.length} server profile links from pasted JSON blocks.`,
          `تولید ${resultsList.length} آدرس پروکسی اشتراک از کدهای استاندارد متادیتا`,
          resultsList.length
        );
      }

      if (failCount > 0) {
        setTab2Error(lang === 'en' 
          ? `Succeeded to compile ${resultsList.length} servers. Failed or ignored ${failCount} invalid objects.`
          : `تعداد ${resultsList.length} کانفیگ با موفقیت کامپایل شد. ${failCount} مورد دارای خطای ساختار بودند.`);
      }

    } catch (e) {
      setTab2Error(lang === 'en' 
        ? 'Invalid JSON syntax format. Supports brackets array matching: `[ { ... }, { ... } ]`' 
        : 'خطا در قالب کدهای JSON. مطمئن شوید قالب معتبر انفرادی یا آرایه‌ای از قطعه کدهای سرور را درون علامت کروشه آرایه قرار داده‌اید.');
    }
  };

  // Actions: file save
  const downloadCodeFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Safe JSON highlights processor
  const getHighlightedJson = (jsonStr: string): string => {
    if (!jsonStr) return '{}';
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
          cls = darkMode ? 'text-sky-450 font-mono' : 'text-sky-650 font-mono';
        }
        return `<span class="${cls}">${match}</span>`;
      }
    );
  };

  return (
    <div id="converter-view-root" className="space-y-8 select-none">
      
      {/* Title Header */}
      <div className="mt-2 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4" id="converter-header">
        <div>
          <h2 className={`text-4xl font-sans font-extrabold tracking-tight ${darkMode ? 'text-white' : 'text-gray-950'}`}>
            {lang === 'en' ? 'Bulk Converter' : 'مبدل دسته‌ای V2Ray'}
          </h2>
        </div>
        
        {/* Upper Active Selection Switch */}
        <div className={`p-1.5 rounded-full border flex items-center gap-1.5 self-start md:self-center relative
          ${darkMode ? 'bg-[#151619] border-[#1D1F23]/80' : 'bg-white border-gray-200'}`}
        >
          <button
            id="switch-link2json-tab"
            onClick={() => {
              setActiveTab('link2json');
              setTab1Error(null);
              setTab2Error(null);
            }}
            className={`px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition-all cursor-pointer flex items-center gap-2 relative z-10 select-none outline-none
              ${activeTab === 'link2json'
                ? 'text-white'
                : 'text-gray-400 hover:text-gray-250'}`}
          >
            {activeTab === 'link2json' && (
              <motion.div
                layoutId="converterActiveHorizontalGlow"
                className="absolute inset-0 rounded-full bg-[#F38020] -z-10 shadow-[0_2px_8px_rgba(243,128,32,0.25)]"
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
              />
            )}
            <Link2 className="w-4 h-4" />
            <span>{lang === 'en' ? 'Link ➔ JSON Decoder' : 'لینک به کدهای JSON'}</span>
          </button>
          <button
            id="switch-json2link-tab"
            onClick={() => {
              setActiveTab('json2link');
              setTab1Error(null);
              setTab2Error(null);
            }}
            className={`px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition-all cursor-pointer flex items-center gap-2 relative z-10 select-none outline-none
              ${activeTab === 'json2link'
                ? 'text-white'
                : 'text-gray-400 hover:text-gray-250'}`}
          >
            {activeTab === 'json2link' && (
              <motion.div
                layoutId="converterActiveHorizontalGlow"
                className="absolute inset-0 rounded-full bg-[#F38020] -z-10 shadow-[0_2px_8px_rgba(243,128,32,0.25)]"
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
              />
            )}
            <Braces className="w-4 h-4" />
            <span>{lang === 'en' ? 'JSON ➔ Link Encoder' : 'کدهای JSON به لینک'}</span>
          </button>
        </div>
      </div>

      {/* Main Panel Frame */}
      <div className="grid grid-cols-1 gap-6">

        {/* Smart Geolocation Config Renamer Setting Card */}
        <div 
          id="geo-renaming-config-card" 
          className={`p-8 rounded-[1.5rem] border flex flex-col gap-6 transition-all animate-fadeIn duration-200 relative overflow-hidden
            ${darkMode 
              ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
              : 'bg-white border-gray-200 shadow-sm'}`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4.5 h-4.5 text-[#F38020]" />
                <h4 className={`text-xs font-bold uppercase tracking-wider font-mono ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                  {lang === 'en' ? 'Smart Geolocation Config Renamer' : 'بهینه‌سازی و تفکیک نام با موقعیت سرور'}
                </h4>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 shrink-0">
              {/* Toggle Switch */}
              <div className="flex items-center gap-3">
                <label className="relative inline-flex items-center cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={enableAutoRename}
                    onChange={(e) => setEnableAutoRename(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className={`w-10 h-5.5 rounded-full peer transition-all duration-300 relative
                    ${darkMode ? 'bg-[#1E2022]' : 'bg-gray-200'}
                    peer-checked:bg-[#F38020]
                    after:content-[''] after:absolute after:top-[3px] after:left-[4px] after:bg-white after:rounded-full after:h-4.5 after:w-4.5 after:transition-all after:duration-300
                    peer-checked:after:translate-x-[18px]`} 
                  />
                  <span className={`text-xs font-bold ml-2.5 rtl:mr-2.5 font-mono ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {enableAutoRename 
                      ? (lang === 'en' ? 'Renaming: Active' : 'تغییر نام: فعال') 
                      : (lang === 'en' ? 'Renaming: Default' : 'تغییر نام: غیرفعال')}
                  </span>
                </label>
              </div>

              {/* Renaming Format Selector */}
              {enableAutoRename && (
                <div className={`flex flex-wrap items-center gap-1.5 p-1.5 rounded-full border text-[10px] uppercase font-mono tracking-wide
                  ${darkMode ? 'bg-[#16181A] border-[#1D1F23]' : 'bg-gray-50 border-gray-200'}`}
                >
                  {[
                    { style: 'flag-country-protocol', labelEn: '⚙️ Default', labelFa: '⚙️ پیش‌فرض' },
                    { style: 'manual-custom', labelEn: '✍️ Custom Name', labelFa: '✍️ نام‌گذاری دستی' }
                  ].map((col) => (
                    <button
                      key={col.style}
                      onClick={() => setRenameStyle(col.style as any)}
                      className={`px-3 py-1.5 rounded-full cursor-pointer transition-all font-bold relative z-10 select-none outline-none
                        ${renameStyle === col.style
                          ? 'text-[#F38020]'
                          : 'text-gray-400 hover:text-gray-300'}`}
                      title={lang === 'en' ? col.labelEn : col.labelFa}
                    >
                      {renameStyle === col.style && (
                        <motion.div
                          layoutId="converterRenameTabGlow"
                          className="absolute inset-0 rounded-full bg-[#F38020]/10 border border-[#F38020]/20 -z-10"
                          transition={{ type: "spring", stiffness: 350, damping: 30 }}
                        />
                      )}
                      <span>{lang === 'en' ? col.labelEn : col.labelFa}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Custom Name Template editor nested beautifully inside card */}
          {enableAutoRename && renameStyle === 'manual-custom' && (
            <div className={`mt-2 p-5 rounded-2xl border transition-all animate-fadeIn duration-200
              ${darkMode ? 'bg-[#131417]/80 border-[#1D1F23]' : 'bg-gray-50/50 border-gray-200'}`}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                <div className="md:col-span-2 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#F38020] animate-pulse" />
                    <label className={`text-xs font-bold tracking-wider uppercase block font-mono ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {lang === 'en' ? 'Define Custom Naming Pattern:' : 'الگو یا فرمت نام‌گذاری دلخواه خود را تدوین کنید:'}
                    </label>
                  </div>
                  <input
                    type="text"
                    value={customPattern}
                    onChange={(e) => setCustomPattern(e.target.value)}
                    placeholder={lang === 'en' ? 'e.g. MyServer-{index} or {flag} Node-{index}' : 'مثال: MyServer-{index} یا {flag} نود-{index}'}
                    className={`w-full px-4 py-3 text-sm font-mono rounded-xl border focus:outline-none focus:border-[#F38020] shadow-sm
                      ${darkMode 
                        ? 'bg-[#090A0C] border-[#1D1F23] text-white placeholder-gray-700' 
                        : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'}`}
                  />
                </div>

                <div className="space-y-1 flex flex-col justify-end text-[11px] font-mono leading-relaxed p-1">
                  <div className={`${darkMode ? 'text-[#F38020]/95 font-semibold' : 'text-[#d96c14] font-semibold'} mb-1`}>
                    {lang === 'en' ? '💡 Use dynamic placeholders:' : '💡 می‌توانید از متغیرهای خودکار زیر استفاده کنید:'}
                  </div>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10.5px]">
                    <div><code className="text-emerald-400">{`{flag}`}</code> : {lang === 'en' ? 'Flag' : 'پرچم'}</div>
                    <div><code className="text-emerald-400">{`{index}`}</code> : {lang === 'en' ? 'Number' : 'ردیف'}</div>
                    <div><code className="text-emerald-400">{`{country}`}</code> : {lang === 'en' ? 'Country' : 'کشور'}</div>
                    <div><code className="text-emerald-400">{`{protocol}`}</code> : {lang === 'en' ? 'Protocol' : 'پروتکل'}</div>
                    <div><code className="text-emerald-400">{`{port}`}</code> : {lang === 'en' ? 'Port' : 'پورت'}</div>
                    <div><code className="text-emerald-400">{`{original}`}</code> : {lang === 'en' ? 'Original' : 'اصلی'}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tab 1: Link ➔ JSON Decode Container */}
        {activeTab === 'link2json' && (
          <div 
            id="link2json-active-container"
            className={`p-8 rounded-[1.5rem] border transition-all duration-200 relative overflow-hidden
              ${darkMode 
                ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
                : 'bg-white border-gray-200 shadow-sm'}`}
          >
            <div className="space-y-4">
              <div>
                <label className={`text-xs font-bold tracking-wider uppercase block mb-2 font-mono ${darkMode ? 'text-[#F38020]' : 'text-[#d96c14]'}`}>
                  {lang === 'en' ? 'PASTE V2RAY PROTOCOL LINK(S) (SINGLE OR SEPARATE LINES)' : 'لینک یا لیست آدرس‌های اتصالی V2RAY را وارد کنید (انفرادی یا خط‌به‌خط)'}
                </label>
                <div className="relative">
                  <textarea
                    id="decoder-source-link-input"
                    value={inputLink}
                    onChange={(e) => setInputLink(e.target.value)}
                    placeholder={lang === 'en' 
                      ? "e.g. vless://03f27464-9a8c...#Germany\nvmess://ew0KIC...#Special_Node" 
                      : "به عنوان مثال هر لینک در یک خط قرار داده شود:\nvless://id@host:443?type=ws...#Germany\nvmess://eyJ...#Special"}
                    className={`w-full h-32 p-4 pr-12 rounded-lg text-sm font-mono border transition-all focus:outline-none focus:border-[#F38020]
                      ${darkMode 
                        ? 'bg-[#141518]/90 border-[#1D1F23]/80 text-white placeholder-gray-600' 
                        : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'}`}
                  />
                  {inputLink && (
                    <button
                      id="clear-decoder-btn"
                      onClick={() => {
                        setInputLink('');
                        setDecodedConfig(null);
                        setDecodedConfigsList([]);
                        setTab1Error(null);
                      }}
                      className="absolute top-4 right-4 p-1 rounded-full text-rose-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition-colors"
                      title={lang === 'en' ? 'Clear link input' : 'پاک کردن کادر'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Error / Alert notification banner */}
              {tab1Error && (
                <div className="flex items-center gap-2.5 p-3 rounded-lg border border-orange-500/30 bg-orange-500/5 text-[#F38020] text-xs font-medium">
                  <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                  <span>{tab1Error}</span>
                </div>
              )}

              {/* Action Decoder Trigger */}
              <button
                id="execute-decode-btn"
                onClick={handleDecode}
                className="w-full sm:w-auto px-6 py-2.5 bg-[#F38020]/10 text-[#F38020] border border-[#F38020]/20 hover:bg-[#F38020]/20 text-xs font-bold font-mono tracking-wider uppercase rounded-lg shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
              >
                <RefreshCw className="w-4 h-4 animate-hover-spin" />
                <span>{lang === 'en' ? 'Parse Connections' : 'شنود و تجزیه آدرس‌ها'}</span>
              </button>

              {/* Decoder Outputs (A: SINGLE configuration output) */}
              {decodedConfig && !decodedConfigsList.length && (
                <div className="border-t border-inherit/30 pt-6 mt-4 space-y-4 animate-fadeIn">
                  
                  {/* Summary fields */}
                  <div className={`grid grid-cols-2 lg:grid-cols-4 gap-3.5 p-4 rounded-xl border text-xs
                    ${darkMode ? 'bg-[#0E0F11] border-[#1D1F23]' : 'bg-gray-50 border-gray-150'}`}
                  >
                    <div>
                      <span className="text-gray-500 font-mono text-[10px] uppercase font-bold tracking-widest">{lang === 'en' ? 'Server Remarks' : 'نام نمایشی یا کامنت'}</span>
                      <span className="block font-bold text-[#F38020] truncate mt-0.5">{decodedConfig.remarks}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 font-mono text-[10px] uppercase font-bold tracking-widest">{lang === 'en' ? 'Server Address' : 'شناسه آی‌پی یا دامنه'}</span>
                      <span className={`block font-bold truncate mt-0.5 ${darkMode ? 'text-gray-200' : 'text-gray-900'}`}>{decodedConfig.address || 'N/A'}:{decodedConfig.port}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 font-mono text-[10px] uppercase font-bold tracking-widest">{lang === 'en' ? 'Protocol Type' : 'پروتکل ارتباطی'}</span>
                      <span className="block font-bold mt-0.5 text-blue-500 font-mono uppercase">{decodedConfig.protocol}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 font-mono text-[10px] uppercase font-bold tracking-widest">{lang === 'en' ? 'WS Socket Path' : 'مسیر وب‌سوکت'}</span>
                      <span className={`block font-mono truncate mt-0.5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{decodedConfig.path || 'N/A (Direct TCP)'}</span>
                    </div>
                  </div>

                  {/* Highlighted Standard single block */}
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-inherit/30 pb-2">
                      <div className="flex items-center gap-1.5">
                        <Terminal className="w-4.5 h-4.5 text-[#F38020]" />
                        <span className={`text-xs font-bold tracking-wide ${darkMode ? 'text-gray-300' : 'text-gray-800'}`}>
                          {lang === 'en' ? 'Generated JSON Specifications' : 'کدهای ساخت یافته استاندارد JSON'}
                        </span>
                      </div>

                      <div className={`flex items-center gap-1.5 self-start sm:self-center p-1.5 rounded-full border relative
                        ${darkMode ? 'border-[#1D1F23]' : 'border-gray-200'} bg-gray-100/40 dark:bg-[#16181A]/40`}>
                        <button
                          id="btn-switch-to-outbound"
                          onClick={() => setActiveTab1JsonType('outbound')}
                          className={`px-2.5 py-1.5 rounded-full text-[10px] font-bold font-mono tracking-wider transition-all cursor-pointer relative z-10 select-none outline-none
                            ${activeTab1JsonType === 'outbound'
                              ? 'text-[#F38020]'
                              : 'text-gray-500 hover:text-gray-400'}`}
                        >
                          {activeTab1JsonType === 'outbound' && (
                            <motion.div
                              layoutId="jsonTypeTabGlow"
                              className="absolute inset-0 rounded-full bg-[#F38020]/10 border border-[#F38020]/20 -z-10"
                              transition={{ type: "spring", stiffness: 350, damping: 30 }}
                            />
                          )}
                          {lang === 'en' ? 'V2Ray Outbound' : 'هسته ارتباطی'}
                        </button>
                        <button
                          id="btn-switch-to-raw"
                          onClick={() => setActiveTab1JsonType('raw')}
                          className={`px-2.5 py-1.5 rounded-full text-[10px] font-bold font-mono tracking-wider transition-all cursor-pointer relative z-10 select-none outline-none
                            ${activeTab1JsonType === 'raw'
                              ? 'text-[#F38020]'
                              : 'text-gray-500 hover:text-gray-400'}`}
                        >
                          {activeTab1JsonType === 'raw' && (
                            <motion.div
                              layoutId="jsonTypeTabGlow"
                              className="absolute inset-0 rounded-full bg-[#F38020]/10 border border-[#F38020]/20 -z-10"
                              transition={{ type: "spring", stiffness: 350, damping: 30 }}
                            />
                          )}
                          {lang === 'en' ? 'Flat Metadata Schema' : 'متادیتا عمومی'}
                        </button>
                      </div>
                    </div>

                    <div className="relative group/code-card select-text">
                      <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 z-10 opacity-90 group-hover/code-card:opacity-100 transition-opacity">
                        <button
                          id="copy-tab1-code"
                          onClick={() => handleCopyText(
                            activeTab1JsonType === 'outbound' ? outboundJson : JSON.stringify(decodedConfig, null, 2),
                            setTab1Copied
                          )}
                          className="p-1.5 rounded-md bg-[#1D1F23]/90 border border-[#1D1F23] hover:bg-[#202225] text-gray-300 hover:text-white transition-all cursor-pointer flex items-center justify-center min-w-[32px] h-[32px]"
                        >
                          {tab1Copied ? (
                            <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold px-1 font-mono">
                              <Check className="w-3.5 h-3.5" />
                              <span>{lang === 'en' ? 'Copied' : 'کپی شد'}</span>
                            </span>
                          ) : (
                            <Clipboard className="w-3.5 h-3.5" />
                          )}
                        </button>
                        
                        <button
                          id="download-tab1-code"
                          onClick={() => {
                            const val = activeTab1JsonType === 'outbound' ? outboundJson : JSON.stringify(decodedConfig, null, 2);
                            downloadCodeFile(val, `v2ray-decode-${Date.now()}.json`);
                          }}
                          className="p-1.5 rounded-md bg-[#1D1F23]/90 border border-[#1D1F23] hover:bg-[#202225] text-gray-300 hover:text-white transition-all cursor-pointer flex items-center justify-center w-[32px] h-[32px]"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <pre className={`overflow-x-auto text-[11px] font-mono leading-relaxed p-4 rounded-lg border max-h-[300px] overflow-y-auto cursor-text text-[#e2e2e5] bg-[#0E0F11]
                        ${darkMode ? 'border-[#1D1F23]' : 'border-gray-200'}`}
                      >
                        <code dangerouslySetInnerHTML={{ 
                          __html: getHighlightedJson(
                            activeTab1JsonType === 'outbound' ? outboundJson : JSON.stringify(decodedConfig, null, 2)
                          ) 
                        }} />
                      </pre>
                    </div>
                  </div>

                </div>
              )}

              {/* Decoder Outputs (B: BULK configs collection output) */}
              {decodedConfigsList.length > 0 && (
                <div className="border-t border-inherit/30 pt-6 mt-4 space-y-5 animate-fadeIn">
                  
                  {/* Results metrics header strip info */}
                  <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono
                    ${darkMode ? 'bg-emerald-500/5 border-emerald-500/15 text-emerald-400' : 'bg-emerald-50/40 border-emerald-250 text-emerald-700'}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>
                        {lang === 'en' 
                          ? `Parsed ${decodedConfigsList.length} Server Links successfully!` 
                          : `نتایج: تعداد ${decodedConfigsList.length} لینک پروتکل معتبر با موفقیت تفکیک و بارگذاری شد!`}
                      </span>
                    </div>

                    <button
                      id="download-all-decoded-btn"
                      onClick={() => {
                        const content = activeTab1JsonType === 'outbound' ? outboundsJsonArray : JSON.stringify(decodedConfigsList, null, 2);
                        downloadCodeFile(content, `v2ray-bulk-batch-${decodedConfigsList.length}.json`);
                      }}
                      className="px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer self-start sm:self-center"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{lang === 'en' ? 'Download Batch JSON File' : 'دانلود کل فایل آرایه‌ای'}</span>
                    </button>
                  </div>

                  {/* JSON array display space */}
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-inherit/30 pb-2">
                      <div className="flex items-center gap-1.5">
                        <Terminal className="w-4.5 h-4.5 text-[#F38020]" />
                        <span className={`text-xs font-bold tracking-wide ${darkMode ? 'text-gray-300' : 'text-gray-800'}`}>
                          {lang === 'en' ? 'Compiled Collective JSON Array representation' : 'کدهای آرایه‌ای یکدست شده JSON مَپ‌ها'}
                        </span>
                      </div>

                      <div className={`flex items-center gap-1.5 self-start sm:self-center p-1.5 rounded-full border relative
                        ${darkMode ? 'border-[#1D1F23]' : 'border-gray-200'} bg-gray-100/40 dark:bg-[#16181A]/40`}>
                        <button
                          id="btn-switch-to-outbounds-collection"
                          onClick={() => setActiveTab1JsonType('outbound')}
                          className={`px-2.5 py-1.5 rounded-full text-[10px] font-bold font-mono tracking-wider transition-all cursor-pointer relative z-10 select-none outline-none
                            ${activeTab1JsonType === 'outbound'
                              ? 'text-[#F38020]'
                              : 'text-gray-500 hover:text-gray-400'}`}
                        >
                          {activeTab1JsonType === 'outbound' && (
                            <motion.div
                              layoutId="jsonTypeBulkTabGlow"
                              className="absolute inset-0 rounded-full bg-[#F38020]/10 border border-[#F38020]/20 -z-10"
                              transition={{ type: "spring", stiffness: 350, damping: 30 }}
                            />
                          )}
                          {lang === 'en' ? 'V2Ray Outbounds Collection' : 'مجموعه هسته خروجی'}
                        </button>
                        <button
                          id="btn-switch-to-raws-collection"
                          onClick={() => setActiveTab1JsonType('raw')}
                          className={`px-2.5 py-1.5 rounded-full text-[10px] font-bold font-mono tracking-wider transition-all cursor-pointer relative z-10 select-none outline-none
                            ${activeTab1JsonType === 'raw'
                              ? 'text-[#F38020]'
                              : 'text-gray-500 hover:text-gray-400'}`}
                        >
                          {activeTab1JsonType === 'raw' && (
                            <motion.div
                              layoutId="jsonTypeBulkTabGlow"
                              className="absolute inset-0 rounded-full bg-[#F38020]/10 border border-[#F38020]/20 -z-10"
                              transition={{ type: "spring", stiffness: 350, damping: 30 }}
                            />
                          )}
                          {lang === 'en' ? 'Flat Schemas Collection' : 'مجموعه متادیتا خام'}
                        </button>
                      </div>
                    </div>

                    <div className="relative group/batch-code-card select-text">
                      <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 z-10 opacity-90 group-hover/batch-code-card:opacity-100 transition-opacity">
                        <button
                          id="copy-tab1-batch-code"
                          onClick={() => handleCopyText(
                            activeTab1JsonType === 'outbound' ? outboundsJsonArray : JSON.stringify(decodedConfigsList, null, 2),
                            setTab1Copied
                          )}
                          className="p-1.5 rounded-md bg-[#1D1F23]/90 border border-[#1D1F23] hover:bg-[#202225] text-gray-300 hover:text-white transition-all cursor-pointer flex items-center justify-center min-w-[32px] h-[32px]"
                        >
                          {tab1Copied ? (
                            <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold px-1 font-mono">
                              <Check className="w-3.5 h-3.5" />
                              <span>{lang === 'en' ? 'Copied' : 'کپی شد'}</span>
                            </span>
                          ) : (
                            <Clipboard className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      <pre className={`overflow-x-auto text-[11px] font-mono leading-relaxed p-4 rounded-lg border max-h-[350px] overflow-y-auto cursor-text text-[#e2e2e5] bg-[#0E0F11]
                        ${darkMode ? 'border-[#1D1F23]' : 'border-gray-200'}`}
                      >
                        <code dangerouslySetInnerHTML={{ 
                          __html: getHighlightedJson(
                            activeTab1JsonType === 'outbound' ? outboundsJsonArray : JSON.stringify(decodedConfigsList, null, 2)
                          ) 
                        }} />
                      </pre>
                    </div>
                  </div>

                  {/* Individual Node Items List (Detailed Breakdown) */}
                  <div className="space-y-2.5">
                    <span className={`text-[11px] font-bold tracking-wider uppercase block font-mono ${darkMode ? 'text-gray-405' : 'text-gray-500'}`}>
                      {lang === 'en' ? 'Individual Extracted Profiles Detail list' : 'جزئیات فنی پروفایل‌ها به‌صورت تفکیک شده'}
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {decodedConfigsList.map((config, idx) => (
                        <div 
                          key={idx}
                          className={`p-3.5 rounded-lg border flex flex-col justify-between gap-3 text-xs
                            ${darkMode ? 'bg-[#0E0F11] border-[#1D1F23]' : 'bg-gray-50 border-gray-200'}`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-[#F38020] truncate text-xs" title={config.remarks}>{config.remarks}</span>
                              <span className="px-2 py-0.5 rounded font-mono text-[9px] uppercase font-bold bg-[#F38020]/15 text-[#F38020]">
                                {config.protocol}
                              </span>
                            </div>
                            <div className="font-mono text-[11px] text-gray-500 truncate">
                              IP: {config.address || 'N/A'}:{config.port}
                            </div>
                            {config.path && (
                              <div className="font-mono text-[10px] text-gray-500 truncate">
                                Path: <span className="text-gray-400">{config.path}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 pt-2 border-t border-inherit/20 mt-1">
                            <button
                              id={`copy-split-outbound-${idx}`}
                              onClick={() => handleCopyListItemText(getOutboundJsonString(config), idx)}
                              className={`flex-1 py-1 px-2.5 text-[10px] font-bold font-mono tracking-wider uppercase rounded transition-all cursor-pointer border flex items-center justify-center gap-1.5
                                ${tab2CopiedIndex === idx
                                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                  : 'bg-inherit text-gray-400 hover:text-white border-inherit'}`}
                            >
                              {tab2CopiedIndex === idx ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>{lang === 'en' ? 'Copied Outbound' : 'کپی خروجی'}</span>
                                </>
                              ) : (
                                <>
                                  <Clipboard className="w-3.5 h-3.5" />
                                  <span>{lang === 'en' ? 'Copy Outbound' : 'کپی کد هسته'}</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: JSON ➔ Link Encoder Container */}
        {activeTab === 'json2link' && (
          <div 
            id="json2link-active-container"
            className={`p-8 rounded-[1.5rem] border transition-all duration-200 relative overflow-hidden
              ${darkMode 
                ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
                : 'bg-white border-gray-200 shadow-sm'}`}
          >
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className={`text-xs font-bold tracking-wider uppercase block font-mono ${darkMode ? 'text-[#F38020]' : 'text-[#d96c14]'}`}>
                    {lang === 'en' ? 'PASTE RAW JSON (SINGLE OBJECT, NESTED ARRAY OR NDJSON LINES)' : 'کدهای کلاس یا آرایه‌ای شیء JSON را در زیر وارد کنید (پیش‌نمایشِ همزمان)'}
                  </label>
                  
                  {/* Quick sample injection demo buttons */}
                  <div className="flex items-center gap-3">
                    <button
                      id="inject-single-sample-json-btn"
                      onClick={() => setInputJson(JSON.stringify({
                        protocol: "vless",
                        remarks: "Direct IP Node",
                        address: "185.122.33.91",
                        port: 80,
                        id: "eef811e5-829d-4ff5-b9f1-acddf3cc3bcf",
                        network: "ws",
                        security: "none",
                        path: "/ws-direct"
                      }, null, 2))}
                      className="text-[10px] font-extrabold text-[#F38020] hover:text-[#ff9142] uppercase font-mono tracking-wider cursor-pointer transition-colors"
                    >
                      💡 {lang === 'en' ? 'Single Object' : 'نمونه تکی'}
                    </button>
                    <span className="text-gray-600 text-xs font-mono">|</span>
                    <button
                      id="inject-array-sample-json-btn"
                      onClick={() => setInputJson(JSON.stringify([
                        {
                          protocol: "vmess",
                          remarks: "Main German Server",
                          address: "de-main.vless-proxy.top",
                          port: 443,
                          id: "ac33bba2-cc82-4112-be00-1d8fef2aacdb",
                          network: "ws",
                          security: "tls",
                          sni: "de-main.vless-proxy.top",
                          path: "/vmess-secure"
                        },
                        {
                          protocol: "vless",
                          remarks: "Amsterdam Relay Backup",
                          address: "135.88.241.112",
                          port: 8080,
                          id: "00aa11bc-99aa-8811-00aa-11ffccddeeaa",
                          network: "tcp",
                          security: "none"
                        }
                      ], null, 2))}
                      className="text-[10px] font-extrabold text-[#F38020] hover:text-[#ff9142] uppercase font-mono tracking-wider cursor-pointer transition-colors"
                    >
                      📦 {lang === 'en' ? 'Demo Array (Multiple)' : 'آرایه نمونه دسته‌ای'}
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <textarea
                    id="encoder-source-json-input"
                    value={inputJson}
                    onChange={(e) => setInputJson(e.target.value)}
                    placeholder={lang === 'en' 
                      ? '[\n  {\n    "protocol": "vless",\n    "remarks": "MyGermanyServer",\n    "address": "127.0.0.1",\n    "port": 443,\n    "id": "uuid-here"\n  },\n  {\n    "protocol": "vmess",\n    "remarks": "BackupServer",\n    "address": "1.1.1.1",\n    "port": 80,\n    "id": "uuid-here"\n  }\n]' 
                      : '[\n  {\n    "protocol": "vless",\n    "remarks": "سرور من",\n    "address": "127.0.0.1",\n    "port": 443,\n    "id": "شناسه-کاربر"\n  }\n]'}
                    className={`w-full h-48 p-4 pr-12 rounded-lg text-sm font-mono border transition-all focus:outline-none focus:border-[#F38020]
                      ${darkMode 
                        ? 'bg-[#141518]/90 border-[#1D1F23]/80 text-white placeholder-gray-600' 
                        : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'}`}
                  />
                  {inputJson && (
                    <button
                      id="clear-encoder-btn"
                      onClick={() => {
                        setInputJson('');
                        setEncodedLink('');
                        setEncodedLinksList([]);
                        setTab2Error(null);
                      }}
                      className="absolute top-4 right-4 p-1 rounded-full text-rose-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition-colors"
                      title={lang === 'en' ? 'Clear JSON input' : 'پاک کردن کادر'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Error / info messages banner */}
              {tab2Error && (
                <div className="flex items-center gap-2.5 p-3 rounded-lg border border-orange-500/30 bg-orange-500/5 text-[#F38020] text-xs font-medium font-mono">
                  <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                  <span>{tab2Error}</span>
                </div>
              )}

              {/* Action Encoder Trigger */}
              <button
                id="execute-encode-btn"
                onClick={handleEncode}
                className="w-full sm:w-auto px-6 py-2.5 bg-[#F38020]/10 text-[#F38020] border border-[#F38020]/20 hover:bg-[#F38020]/20 text-xs font-bold font-mono tracking-wider uppercase rounded-lg shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
              >
                <Sparkles className="w-4 h-4" />
                <span>{lang === 'en' ? 'Compile Shareable Link(s)' : 'تولید دسته‌ای لینک‌های پروکسی'}</span>
              </button>

              {/* Encoder Outputs (A: True SINGLE config outputs) */}
              {encodedLink && !encodedLinksList.length && (
                <div className="border-t border-inherit/30 pt-6 mt-4 space-y-3 animate-fadeIn">
                  
                  <div className="flex items-center gap-1.5">
                    <FileCode className="w-4.5 h-4.5 text-[#F38020]" />
                    <span className={`text-xs font-bold tracking-wide ${darkMode ? 'text-gray-300' : 'text-gray-800'}`}>
                      {lang === 'en' ? 'Shareable Protocol URL address link' : 'آدرس کانفیگ نهایی معتبر تولید شده'}
                    </span>
                  </div>

                  <div className="flex items-stretch gap-2">
                    <textarea
                      id="encoded-output-link-box"
                      value={encodedLink}
                      readOnly
                      onClick={(e) => {
                        const target = e.target as HTMLTextAreaElement;
                        target.select();
                      }}
                      className={`flex-1 p-3.5 rounded-lg text-xs font-mono border resize-none focus:outline-none min-h-[64px] scrollbar-thin
                        ${darkMode 
                          ? 'bg-[#0E0F11] border-[#1D1F23] text-gray-300' 
                          : 'bg-gray-50 border-gray-250 text-gray-800'}`}
                    />
                    
                    <button
                      id="copy-tab2-link-btn"
                      onClick={() => handleCopyText(encodedLink, setTab2Copied)}
                      className={`px-4 rounded-lg flex flex-col items-center justify-center gap-1.5 transition-all text-xs font-mono font-bold cursor-pointer border min-w-[76px]
                        ${darkMode 
                          ? 'bg-[#181A1C] hover:bg-[#202225] border-[#1D1F23] text-gray-300 hover:text-white' 
                          : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-700 hover:text-gray-900'}`}
                    >
                      {tab2Copied ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" />
                          <span className="text-[9px] text-emerald-400">{lang === 'en' ? 'Copied' : 'کپی شد'}</span>
                        </>
                      ) : (
                        <>
                          <Clipboard className="w-4 h-4 text-[#F38020]" />
                          <span className="text-[9px]">{lang === 'en' ? 'Copy' : 'کپی'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Encoder Outputs (B: BULK links configs lists) */}
              {encodedLinksList.length > 0 && (
                <div className="border-t border-inherit/30 pt-6 mt-4 space-y-4 animate-fadeIn">
                  
                  {/* Summary metric ribbon indicator */}
                  <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono
                    ${darkMode ? 'bg-[#0E0F11] border-[#1D1F23] text-emerald-400' : 'bg-emerald-50/20 border-emerald-100 text-emerald-700'}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                      <span>
                        {lang === 'en' 
                          ? `Succesfully generated ${encodedLinksList.length} Proxy profile link configurations!` 
                          : `موفق کلی: تعداد ${encodedLinksList.length} کانفیگ اشتراکی پروکسی معتبر با موفقیت ساخته شد!`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center">
                      <button
                        id="bulkcopy-tab2-links-btn"
                        onClick={() => handleCopyText(encodedLinksList.map(e => e.link).join('\n'), setTab2Copied)}
                        className="px-2.5 py-1.5 bg-[#F38020]/10 text-[#F38020] border border-[#F38020]/20 hover:bg-[#F38020]/20 text-[10px] font-bold rounded transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        {tab2Copied ? <Check className="w-3.5 h-3.5" /> : <Clipboard className="w-3.5 h-3.5" />}
                        <span>{tab2Copied ? (lang === 'en' ? 'Copied All' : 'همه کپی شد') : (lang === 'en' ? 'Copy All Links' : 'کپی یکجای لینک‌ها')}</span>
                      </button>
                      
                      <button
                        id="bulkdownload-tab2-links-btn"
                        onClick={() => {
                          const linksContent = encodedLinksList.map(e => e.link).join('\n');
                          downloadCodeFile(linksContent, `v2ray-bulk-links-${encodedLinksList.length}.txt`);
                        }}
                        className={`px-2.5 py-1.5 border hover:bg-inherit transition-all text-[10px] font-bold rounded flex items-center justify-center gap-1 cursor-pointer
                          ${darkMode ? 'bg-[#181A1C] border-[#1D1F23] hover:bg-[#1D1F23]/60' : 'bg-white border-gray-200 hover:bg-gray-100'}`}
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{lang === 'en' ? 'Download .TXT file' : 'دانلود فایل متنی'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Complete batch textarea box */}
                  <div className="space-y-2">
                    <label className={`text-[11px] font-mono font-bold tracking-wider uppercase block ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      {lang === 'en' ? 'Bulk raw aggregated URL lines (Perfect for importing into mobile clients)' : 'خروجی متنی کلی آدرس‌های تولید شده (مناسب برای کپی مستقیم در نرم‌افزارها)'}
                    </label>
                    <textarea
                      id="encoded-bulk-output-textbox"
                      value={encodedLinksList.map(item => item.link).join('\n')}
                      readOnly
                      onClick={(e) => {
                        const target = e.target as HTMLTextAreaElement;
                        target.select();
                      }}
                      className={`w-full h-32 p-3 font-mono text-xs border rounded-lg focus:outline-none scrollbar-thin
                        ${darkMode 
                          ? 'bg-[#0E0F11] border-[#1D1F23] text-gray-300' 
                          : 'bg-gray-50 border-gray-250 text-gray-700'}`}
                    />
                  </div>

                  {/* Single nodes list grid breakdown */}
                  <div className="space-y-2.5 pt-2">
                    <span className={`text-[11px] font-bold tracking-wider uppercase block font-mono ${darkMode ? 'text-gray-402' : 'text-gray-500'}`}>
                      {lang === 'en' ? 'Detailed Config Profiles Map' : 'مشخصات سرورهای افزوده شده به صورت مجزا'}
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {encodedLinksList.map((item, index) => (
                        <div 
                          key={index}
                          className={`p-3.5 rounded-lg border flex flex-col justify-between gap-3 text-xs
                            ${darkMode ? 'bg-[#0E0F11] border-[#1D1F23]' : 'bg-gray-50 border-gray-200'}`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-[#F38020] truncate block shrink" title={item.remarks}>{item.remarks}</span>
                              <span className="px-2 py-0.5 rounded font-mono text-[9px] uppercase font-bold bg-[#F38020]/15 text-[#F38020]">
                                {item.protocol}
                              </span>
                            </div>
                            <div className="font-mono text-gray-550 truncate mt-0.5" title={item.address}>
                              Host: {item.address}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 pt-2 border-t border-inherit/20 mt-1">
                            {/* Individual Copy Link */}
                            <button
                              id={`copy-single-link-${index}`}
                              onClick={() => handleCopyListItemText(item.link, index)}
                              className={`flex-1 py-1 px-2.5 text-[10px] font-bold font-mono tracking-wider uppercase rounded transition-all cursor-pointer border flex items-center justify-center gap-1.5
                                ${tab2CopiedIndex === index
                                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                  : 'bg-inherit text-gray-400 hover:text-white border-inherit'}`}
                            >
                              {tab2CopiedIndex === index ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>{lang === 'en' ? 'Copied' : 'کپی شد'}</span>
                                </>
                              ) : (
                                <>
                                  <Clipboard className="w-3.5 h-3.5" />
                                  <span>{lang === 'en' ? 'Copy Connection Link' : 'کپی لینک پروکسی'}</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

              {/* Custom Helpful Tip */}
              <div className={`p-4 rounded-lg flex items-start gap-3 border text-xs leading-5
                ${darkMode ? 'bg-[#0B0C0D] border-orange-500/10 text-gray-400' : 'bg-orange-50/20 border-orange-200/50 text-gray-600'}`}
              >
                <QrCode className="w-5 h-5 text-[#F38020] shrink-0 mt-0.5" />
                <div>
                  <p>
                    <strong>{lang === 'en' ? 'Pro Rule: ' : 'راهنما: '}</strong>
                    {lang === 'en' 
                      ? 'You can import raw JSON Arrays containing dozens of server entities. The analyzer will parse each and bundle valid profiles into standardized copyable lines or output files.'
                      : 'شما می‌توانید یک آرایه بزرگ کدهای متادیتا شامل ده‌ها سرور را به صورتجا وارد کنید. سیستم تک‌تک موارد را تفکیک کرده و بدون درگیری با آدرس‌های خام بقیه، خروجی‌های بهینه اتصال را فراهم می‌کند.'}
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
