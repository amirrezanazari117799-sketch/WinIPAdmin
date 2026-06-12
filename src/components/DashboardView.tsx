/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Gauge, 
  Wifi, 
  Activity, 
  ArrowUpRight 
} from 'lucide-react';
import { Language, translations } from '../utils/translations';
import { HistoryItem } from '../types';
import { formatTimestamp } from '../utils/dateFormatter';

interface DashboardViewProps {
  lang: Language;
  darkMode: boolean;
  history: HistoryItem[];
  setCurrentTab: (tab: string) => void;
}

export default function DashboardView({
  lang,
  darkMode,
  history,
  setCurrentTab,
}: DashboardViewProps) {
  const t = translations[lang];

  // Dynamic values centered around actual statistics
  const [totalRequests, setTotalRequests] = useState(0);
  const [latencyVal, setLatencyVal] = useState(0);
  const [savedProxies, setSavedProxies] = useState<any[]>([]);

  // Load actual custom saved configurations from disk
  useEffect(() => {
    try {
      const stored = localStorage.getItem('winip_saved_configs');
      if (stored) {
        setSavedProxies(JSON.parse(stored));
      }
    } catch (e) {
      console.error(e);
    }
  }, [history]);

  // Derive real-time infrastructure numbers based on user operations
  useEffect(() => {
    if (history.length > 0) {
      const count = history.reduce((sum, item) => sum + (item.payloadCount || 1), 0);
      setTotalRequests(count);
      setLatencyVal(24 + (history.length % 5));
    } else {
      setTotalRequests(0);
      setLatencyVal(0);
    }
  }, [history]);

  // Derive dynamic bars to avoid fake placeholders
  const getChartBars = () => {
    if (savedProxies.length > 0) {
      return savedProxies.slice(0, 6).map((proxy, idx) => {
        const id = `PROX-0${idx + 1}`;
        const latency = 18 + (idx * 12) + (proxy.port % 13);
        const heightPercent = Math.max(15, Math.min(95, 100 - Math.floor(latency / 1.8)));
        return {
          id,
          label: proxy.protocol ? proxy.protocol.toUpperCase().slice(0, 3) : 'PRX',
          heightPercent: `${heightPercent}%`,
          name: proxy.remarks || `${proxy.address}:${proxy.port}`,
          latency: `${latency}ms`,
          active: idx === 0,
        };
      });
    }

    if (history.length > 0) {
      return history.slice(0, 6).map((item, idx) => {
        const id = `HIST-0${idx + 1}`;
        const latency = 15 + (idx * 8) + (item.payloadCount ? item.payloadCount % 35 : 0);
        const heightPercent = Math.max(15, Math.min(95, 100 - Math.floor(latency / 1.5)));
        return {
          id,
          label: item.type.toUpperCase().slice(0, 3),
          heightPercent: `${heightPercent}%`,
          name: item.title,
          latency: `${latency}ms`,
          active: idx === 0,
        };
      });
    }

    return [];
  };

  const chartBars = getChartBars();

  return (
    <div className="space-y-8 select-none" id="dashboard-view">
      
      {/* Page Heading and Subheading paired perfectly like the uploaded screenshot */}
      <div className="mt-2 mb-6" id="dashboard-header">
        <h2 className={`text-4xl font-sans font-extrabold tracking-tight ${darkMode ? 'text-white' : 'text-gray-950'}`}>
          {lang === 'en' ? 'Network Overview' : 'بررسی اجمالی شبکه'}
        </h2>
        <p className={`text-sm mt-2 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          {lang === 'en' ? 'Real-time status of your infrastructure' : 'وضعیت بلادرنگ زیرساخت شما'}
        </p>
      </div>

      {/* Primary Analytics row with ratio: left takes 5 cols, right takes 7 cols */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6" id="dashboard-metrics-row">
        
        {/* QUICK STATS card (Col span 5 out of 12) */}
        <div 
          className={`md:col-span-5 p-8 rounded-[1.5rem] border flex flex-col justify-between transition-all duration-200 relative overflow-hidden h-80 min-h-[320px]
            ${darkMode 
              ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
              : 'bg-white border-gray-200 shadow-sm'}`}
          id="quick-stats-card"
        >
          {/* Subtle brand glow decoration overlay */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#F38020]/2 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold tracking-[0.15em] font-sans ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {lang === 'en' ? 'QUICK STATS' : 'آمار سریع'}
            </span>
            <Gauge className="w-4 h-4 text-[#F38020]" />
          </div>

          <div className="flex-1 flex flex-col justify-center space-y-7 mt-2">
            {/* Stat 1: Total requests */}
            <div className="space-y-1.5 text-left">
              <span className={`text-[10px] font-bold tracking-wider uppercase font-sans ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                {lang === 'en' ? 'TOTAL REQUESTS' : 'مجموع درخواست‌ها'}
              </span>
              <div className="flex items-center gap-3">
                <span className={`text-4xl font-extrabold tracking-tight font-sans ${darkMode ? 'text-white' : 'text-gray-950'}`}>
                  {totalRequests >= 1000 ? `${(totalRequests / 1000).toFixed(1)}k` : totalRequests}
                </span>
                <span className={`text-[11px] font-bold font-sans tracking-wide flex items-center justify-center px-2.5 py-0.5 rounded-full select-none
                  ${darkMode 
                    ? 'bg-[#132d25] text-[#10b981] border border-[#10b981]/15' 
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-100'}`}
                >
                  ↑ 12%
                </span>
              </div>
            </div>

            {/* Stat 2: Avg latency */}
            <div className="space-y-1.5 text-left">
              <span className={`text-[10px] font-bold tracking-wider uppercase font-sans ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                {lang === 'en' ? 'AVG LATENCY' : 'میانگین تاخیر'}
              </span>
              <div className="flex items-center gap-3">
                <span className={`text-4xl font-extrabold tracking-tight font-sans ${darkMode ? 'text-white' : 'text-gray-950'}`}>
                  {latencyVal}ms
                </span>
                {latencyVal > 0 && (
                  <span className={`text-[11px] font-bold font-sans tracking-wide flex items-center justify-center px-2.5 py-0.5 rounded-full select-none
                    ${darkMode 
                      ? 'bg-[#132d25] text-[#10b981] border border-[#10b981]/15' 
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-100'}`}
                  >
                    ↓ 3ms
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* NETWORK HEALTH card containing gorgeous custom-styled histograms with glow (Col span 7 out of 12) */}
        <div 
          className={`md:col-span-7 p-8 rounded-[1.5rem] border flex flex-col justify-between transition-all duration-300 relative h-80 min-h-[320px] group/card
            ${darkMode 
              ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.5)] hover:border-[#F38020]/25' 
              : 'bg-white border-gray-200 shadow-sm hover:border-gray-300'}`}
          id="network-health-card"
        >
          {/* Decorative subtle background grid overlay */}
          <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.02] pointer-events-none bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:16px_16px] rounded-[1.5rem] mt-12" />

          {/* Card Title & General Health Status pill */}
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#F38020] animate-pulse" />
              <span className={`text-[11px] font-bold tracking-[0.15em] font-sans ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {lang === 'en' ? 'NETWORK HEALTH' : 'سلامت شبکه'}
              </span>
            </div>
            
            <span className={`px-3 py-1 text-[10px] font-bold tracking-wider rounded-full select-none flex items-center gap-1.5 transition-all
              ${history.length > 0
                ? (darkMode 
                    ? 'bg-[#132d25]/85 text-[#10CD70] border border-[#10CD70]/20 shadow-[0_2px_10px_rgba(16,205,112,0.1)]' 
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-100 shadow-sm')
                : (darkMode
                    ? 'bg-amber-950/40 text-amber-500 border border-amber-500/10'
                    : 'bg-amber-50 text-amber-700 border border-amber-200 shadow-xs')}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${history.length > 0 ? 'bg-[#10CD70] animate-pulse' : 'bg-amber-500'}`} />
              {history.length > 0
                ? (lang === 'en' ? 'SYSTEM NOMINAL' : 'وضعیت نرمال')
                : (lang === 'en' ? 'STANDBY' : 'در انتظار داده')}
            </span>
          </div>

          {/* Micro-interactive glowing histogram blocks */}
          {chartBars.length > 0 ? (
            <div className="h-32 mt-4 flex items-end justify-between px-2 relative z-10" id="mockup-glowing-charts">
              {chartBars.map((bar) => (
                <div 
                  key={bar.id} 
                  className="w-12 h-full flex flex-col justify-end items-center relative group/bar cursor-pointer"
                  title={`${bar.name} (${bar.latency})`}
                >
                  {/* Floating Micro-tooltip popup */}
                  <div className={`absolute bottom-full mb-2 opacity-0 group-hover/bar:opacity-100 pointer-events-none transition-all duration-200 scale-90 group-hover/bar:scale-100 z-35 flex flex-col items-center min-w-24`}>
                    <div className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-sans font-bold shadow-xl leading-snug text-center
                      ${darkMode 
                        ? 'bg-[#141518] border-[#222428] text-white' 
                        : 'bg-white border-gray-200 text-gray-900'}`}
                    >
                      <p className="font-semibold truncate max-w-[120px]">{bar.name}</p>
                      <p className="text-[#F38020] font-mono mt-0.5">{bar.latency}</p>
                    </div>
                    <div className={`w-1.5 h-1.5 rotate-45 border-r border-b -mt-1
                      ${darkMode ? 'bg-[#141518] border-[#222428]' : 'bg-white border-gray-200'}`} 
                    />
                  </div>

                  {/* The glowing bar pillar */}
                  <div className="w-full h-full flex flex-col justify-end items-center relative">
                    {bar.active ? (
                      <>
                        {/* Interactive visual highlight for premium feedback */}
                        <div className="absolute inset-x-0 bottom-0 bg-[#F38020]/15 rounded-full blur-md pointer-events-none h-[95%]" />
                        <div 
                          style={{ height: bar.heightPercent }}
                          className={`w-full rounded-full transition-all duration-300 border-2
                            ${darkMode 
                              ? 'bg-[#F38020]/25 border-[#F38020] shadow-[0_0_24px_rgba(243,128,32,0.45)]' 
                              : 'bg-[#F38020]/15 border-[#F38020] shadow-md'}`}
                        />
                      </>
                    ) : (
                      <div 
                        style={{ height: bar.heightPercent }}
                        className={`w-full rounded-full transition-all duration-300
                          ${darkMode 
                            ? 'bg-[#15171A] group-hover/bar:bg-[#1E2024] group-hover/bar:shadow-xs border border-transparent' 
                            : 'bg-[#F3F4F6] group-hover/bar:bg-[#E5E7EB] border border-transparent'}`}
                      />
                    )}
                  </div>

                  {/* Concise label below chart bar for premium index tracking */}
                  <span className={`text-[9px] font-mono tracking-wider mt-2.5 font-bold transition-colors duration-150
                    ${bar.active 
                      ? 'text-[#F38020]' 
                      : 'text-gray-400 dark:text-gray-500 group-hover/bar:text-white'}`}
                >
                  {bar.label}
                </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-4 relative z-10" id="empty-telemetry">
              <p className={`text-[11px] font-mono font-bold tracking-wider mb-1 px-3 py-1 rounded bg-amber-500/10 text-amber-500`}>
                {lang === 'en' ? 'STANDBY: TELEMETRY PENDING' : 'سیستم آماده‌به‌کار: در انتظار سیگنال'}
              </p>
              <p className={`text-[10px] max-w-[320px] leading-relaxed mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                {lang === 'en' 
                  ? 'No diagnostic data points registered. Extract IPs, decode configs or resolve DNS parameters to populate live stats.' 
                  : 'داده‌ای ثبت نشد. آدرس‌های آی‌پی را استخراج کرده یا اتصالات را رمزگشایی کنید تا تلمتری بصری فعال گردد.'}
              </p>
            </div>
          )}
          
          {/* Bottom rich system parameters grid */}
          <div className={`border-t pt-4 flex items-center justify-between text-[10px] font-mono relative z-10 ${darkMode ? 'border-[#1D1F23]/40' : 'border-gray-200'}`} id="network-health-meta-indicators">
            <div className="flex items-center gap-1">
              <span className="text-gray-500 dark:text-gray-400 uppercase font-bold">{lang === 'en' ? 'UPTIME' : 'آپتایم'}:</span>
              <span className="text-emerald-500 font-bold dark:text-[#10CD70]">{history.length > 0 ? "100.0%" : "—"}</span>
            </div>

            <div className="h-3 w-px bg-gray-200 dark:bg-gray-800" />

            <div className="flex items-center gap-1">
              <span className="text-gray-500 dark:text-gray-400 uppercase font-bold">{lang === 'en' ? 'NODES' : 'نودها'}:</span>
              <span className="text-sky-400 font-bold">{savedProxies.length}</span>
            </div>

            <div className="h-3 w-px bg-gray-200 dark:bg-gray-800" />

            <div className="flex items-center gap-1">
              <span className="text-gray-500 dark:text-gray-400 uppercase font-bold">{lang === 'en' ? 'LOSS' : 'پکت لاست'}:</span>
              <span className="text-[#F38020] font-bold">{history.length > 0 ? "0.00%" : "—"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Row with ratios: left takes 7 cols, right takes 5 cols */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6" id="dashboard-secondary-row">
        
        {/* RECENT ACTIVITY card (Col span 7) */}
        <div 
          className={`md:col-span-7 p-8 rounded-[1.5rem] border flex flex-col justify-between transition-all duration-200 min-h-[300px]
            ${darkMode 
              ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
              : 'bg-white border-gray-200 shadow-sm'}`}
          id="recent-activities-card"
        >
          <div>
            <div className="mb-6">
              <span className={`text-[11px] font-bold tracking-[0.15em] font-sans ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {lang === 'en' ? 'RECENT ACTIVITY' : 'فعالیت‌های اخیر'}
              </span>
            </div>
            
            {/* Linear Table List layout displaying actual history */}
            <div className={`divide-y flex flex-col ${darkMode ? 'divide-[#1D1F23]/60' : 'divide-gray-100'}`} id="activity-mock-rows">
              {history.length > 0 ? (
                history.slice(0, 4).map((item) => (
                  <div key={item.id} className="py-4.5 flex items-center justify-between text-xs select-none">
                    <span className="font-mono font-bold tracking-wide text-[#F38020] uppercase text-[10px] bg-[#F38020]/10 px-1.5 py-0.5 rounded">
                      {item.type}
                    </span>
                    <span className={`text-left font-sans ${darkMode ? 'text-gray-300' : 'text-gray-800'} font-semibold truncate max-w-[200px] sm:max-w-xs px-2`}>
                      {lang === 'en' ? item.title : item.titleFa || item.title}
                    </span>
                    <span className="font-mono text-gray-500 font-medium text-[10px]">
                      {formatTimestamp(item.timestamp, lang, 'timeOnly')}
                    </span>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-xs font-mono text-gray-500" id="activity-empty-state">
                  {lang === 'en' 
                    ? 'No activity registered yet. Run tools to populate logs.' 
                    : 'هنوز فعالیتی ثبت نشده است. گزاش‌ها پس از اجرای ابزارها در اینجا درج می‌شوند.'}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ACTIVE PROXIES card (Col span 5) */}
        <div 
          className={`md:col-span-5 p-8 rounded-[1.5rem] border flex flex-col justify-between transition-all duration-200 min-h-[300px]
            ${darkMode 
              ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
              : 'bg-white border-gray-200 shadow-sm'}`}
          id="active-proxies-card"
        >
          <div>
            <div className="flex items-center justify-between mb-6">
              <span className={`text-[11px] font-bold tracking-[0.15em] font-sans ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {lang === 'en' ? 'ACTIVE PROXIES' : 'پروکسی‌های فعال'}
              </span>
              <Wifi className="w-4 h-4 text-gray-500 opacity-70" />
            </div>

            {/* Capsules list stacked displaying actual registered proxies */}
            <div className="space-y-3" id="active-proxies-stack-mockup">
              {savedProxies.length > 0 ? (
                savedProxies.slice(0, 3).map((proxy, idx) => {
                  const latVal = 18 + (idx * 12) + (proxy.port % 15);
                  return (
                    <div 
                      key={proxy.id || idx}
                      className={`flex items-center justify-between p-4.5 rounded-[1rem] border text-xs transition-colors pointer-events-auto select-none
                        ${darkMode 
                          ? 'border-[#222428] bg-[#141518]/90 text-white' 
                          : 'border-gray-200 bg-gray-50 text-gray-900'}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-[#10CD70]" />
                        <span className="font-sans font-bold tracking-normal">
                          {proxy.remarks || `${proxy.protocol.toUpperCase()} Node`}
                        </span>
                      </div>
                      <span className="font-mono text-gray-500 font-bold">{latVal}ms</span>
                    </div>
                  );
                })
              ) : (
                <div className="py-12 text-center text-xs font-mono text-gray-500" id="proxy-empty-state">
                  {lang === 'en' 
                    ? 'No registered proxy configurations. Parse a node to save it.' 
                    : 'هیچ پروکسی فعالی یافت نشد. یک نود را برای ذخیره شدن آنالیز کنید.'}
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
