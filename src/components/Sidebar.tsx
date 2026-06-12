/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Binary, 
  Braces, 
  Cpu, 
  History, 
  Settings,
  ArrowLeftRight,
  Network
} from 'lucide-react';
import { translations, Language } from '../utils/translations';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

export default function Sidebar({
  currentTab,
  setCurrentTab,
  lang,
  setLang,
  darkMode,
  setDarkMode,
 }: SidebarProps) {
  const t = translations[lang];

  const menuItems = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { id: 'ip-extractor', label: t.ipExtractor, icon: Binary },
    { id: 'v2ray-parser', label: t.v2rayParser, icon: Braces },
    { id: 'converter', label: t.converterTab, icon: ArrowLeftRight },
    { id: 'config-generator', label: t.configGenerator, icon: Cpu },
    { id: 'history', label: t.history, icon: History },
  ];

  return (
    <aside 
      id="main-sidebar"
      className={`relative w-56 flex flex-col justify-between border-r shrink-0 transition-colors duration-200 z-10
        ${darkMode 
          ? 'bg-[#0B0C0E] border-[#1C1E22]/50 text-[#e2e2e5]' 
          : 'bg-[#FFFFFF] border-[#E5E7EB] text-[#1F2937]'
        }`}
    >
      {/* Top Brand Logo Container */}
      <div 
        className={`p-6 pb-5 select-none animate-fadeIn border-b transition-colors duration-200
          ${darkMode ? 'border-[#1D1F23]' : 'border-gray-100'}`} 
        id="sidebar-logo"
      >
        <div className="relative flex items-center gap-3.5 p-2 rounded-2xl transition-all duration-300 overflow-hidden group">
          {/* Soft backglow representing live connection */}
          <div className={`absolute -inset-1 bg-gradient-to-r from-[#F38020]/15 via-orange-500/0 to-[#F38020]/10 rounded-2xl blur-md opacity-75 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`} />
          
          {/* Stylized Glowing Orange Logo Emblem Stack */}
          <div className="relative shrink-0 select-none">
            {/* Pulsating back ring */}
            <div className="absolute -inset-0.5 bg-[#F38020]/25 rounded-xl blur-xs animate-pulse" />
            
            {/* Main Emblem Container */}
            <div className={`relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-[#FF953E] via-[#F38020] to-[#CF6302] text-white shadow-lg shadow-[#F38020]/20 dark:shadow-[#F38020]/5 overflow-hidden ring-2 ring-white/10 transition-transform duration-500 group-hover:scale-105`}>
              <Network className="w-5.5 h-5.5 text-white stroke-[2.25] transition-transform duration-500 group-hover:rotate-45" />
              
              {/* Internal diagonal glare highlight */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/20 pointer-events-none" />
              
              {/* Circuit board corner details */}
              <div className="absolute top-1 left-1 w-0.5 h-0.5 rounded-full bg-white/40" />
              <div className="absolute bottom-1 right-1 w-0.5 h-0.5 rounded-full bg-white/40" />
            </div>

            {/* Glowing online status anchor dot */}
            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 border
                ${darkMode ? 'border-[#0B0C0E]' : 'border-white'}`}></span>
            </span>
          </div>
          
          {/* Logo Brand Typography */}
          <div className="relative flex flex-col min-w-0">
            <h1 className="font-sans font-black tracking-tight leading-none flex items-center gap-1.5">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F38020] to-[#FF8C2B]">
                {lang === 'en' ? 'WinIP' : 'وین‌آی‌پی'}
              </span>
              <span className={`text-xs font-bold px-1.5 py-0.5 rounded font-mono uppercase bg-[#F38020]/10 tracking-widest text-[#F38020] border border-[#F38020]/15`}>
                {lang === 'en' ? 'PRO' : 'پرو'}
              </span>
            </h1>
            
            <div className="flex items-center gap-1.5 mt-2">
              <span className={`w-1 h-1 rounded-full ${darkMode ? 'bg-[#F38020]/60' : 'bg-[#F38020]'}`} />
              <span className={`text-[9px] font-mono tracking-widest uppercase font-bold truncate
                ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                {lang === 'en' ? 'Unified Hub' : 'هاب پیوسته'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Links Area */}
      <nav className="flex-1 px-4 py-2 space-y-1.5 overflow-y-auto" id="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              id={`tab-btn-${item.id}`}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full rounded-lg text-sm font-semibold transition-all relative cursor-pointer outline-none text-start
                ${isActive 
                  ? 'text-[#F38020]' 
                  : darkMode 
                    ? 'text-gray-400 hover:bg-gray-800/30 hover:text-white' 
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-950'
                }`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.875rem',
                paddingLeft: '1rem',
                paddingRight: '1rem',
                paddingTop: '0.75rem',
                paddingBottom: '0.75rem',
              }}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTabGlow"
                  className={`absolute inset-0 rounded-lg -z-10 border
                    ${darkMode 
                      ? 'bg-[#18191C] border-[#1C1E22]' 
                      : 'bg-orange-50/70 border-orange-100'}`}
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <Icon 
                className={`shrink-0 ${isActive ? 'text-[#F38020]' : 'text-inherit opacity-85'}`} 
                style={{ 
                  width: '18px', 
                  height: '18px', 
                  fontSize: '18px', 
                  lineHeight: '1' 
                }} 
              />
              <span 
                className="relative" 
                style={{ 
                  lineHeight: '1', 
                  top: lang === 'fa' ? '8.5px' : '3px' 
                }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Persistent Settings Button Area */}
      <div className="p-6 pt-2" id="sidebar-footer-cta">
        <button
          id="sidebar-settings-btn"
          onClick={() => setCurrentTab('settings')}
          className="w-full rounded-full text-xs font-bold tracking-wide border transition-all duration-150 cursor-pointer outline-none active:scale-95 border-[#F38020] bg-[#F38020]/10 text-[#F38020] hover:bg-[#F38020]/18 shadow-xs shadow-[#F38020]/5"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            paddingLeft: '1rem',
            paddingRight: '1rem',
            paddingTop: '0.75rem',
            paddingBottom: '0.75rem',
          }}
        >
          <Settings 
            className={`shrink-0 transition-transform duration-350 ${currentTab === 'settings' ? 'rotate-90' : 'hover:rotate-45'}`} 
            style={{ 
              width: '16px', 
              height: '16px', 
              fontSize: '16px', 
              lineHeight: '1' 
                }} 
              />
          <span 
            className="relative" 
            style={{ 
              lineHeight: '1', 
              top: lang === 'fa' ? '8.5px' : '3px' 
            }}
          >
            {lang === 'en' ? 'Settings' : 'تنظیمات'}
          </span>
        </button>
      </div>
    </aside>
  );
}
