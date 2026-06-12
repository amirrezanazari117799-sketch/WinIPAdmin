/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Settings, 
  Globe2, 
  Moon, 
  Sun, 
  Check, 
  Cpu, 
  HardDrive, 
  ShieldCheck, 
  Trash2, 
  RefreshCw, 
  Server,
  Zap
} from 'lucide-react';
import { Language } from '../utils/translations';

interface SettingsViewProps {
  lang: Language;
  setLang: (lang: Language) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  onClearAllHistory: () => void;
  totalRecordsCount: number;
  onShowToast?: (msg: string, type?: 'success' | 'info' | 'error' | 'warning') => void;
}

export default function SettingsView({
  lang,
  setLang,
  darkMode,
  setDarkMode,
  onClearAllHistory,
  totalRecordsCount,
  onShowToast,
}: SettingsViewProps) {
  // Mock customizable system preferences inside the Settings page to provide high-fidelity interaction
  const [autoDeduplicate, setAutoDeduplicate] = useState<boolean>(true);
  const [saveLocalCache, setSaveLocalCache] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Smooth fake sync handler to give active responsive state feedback
  const handleTriggerSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      const msg = lang === 'en' 
        ? 'Network configuration parameters successfully refreshed.' 
        : 'پارامترهای فنی شبکه با موفقیت همگام‌سازی و بروزرسانی گردید.';
      if (onShowToast) {
        onShowToast(msg, 'success');
      } else {
        alert(msg);
      }
    }, 1500);
  };

  return (
    <div className="space-y-8 select-none animate-fadeIn" id="settings-view-tab">
      
      {/* Title & Subtitle Section */}
      <div className="mt-2 mb-6" id="settings-view-header">
        <h2 className={`text-4xl font-sans font-extrabold tracking-tight ${darkMode ? 'text-white' : 'text-gray-950'}`}>
          {lang === 'en' ? 'System Settings' : 'تنظیمات سیستم'}
        </h2>
        <p className={`text-sm mt-2 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          {lang === 'en' ? 'Configure global variables, network parameters & local storage.' : 'پیکربندی متغیرهای عمومی، پارامترهای شبکه و حافظه محلی.'}
        </p>
         {/* Left Side: General controls layout (Spans 7 of 12) */}
        <div className="lg:col-span-7 space-y-6" id="settings-general-controls">
          
          {/* Card 1: Language & Theme Visual Group */}
          <div 
            className={`p-6.5 rounded-[1.5rem] border transition-all duration-200 relative overflow-hidden
              ${darkMode 
                ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
                : 'bg-white border-gray-200 shadow-sm'}`}
            id="settings-card-visual"
          >
            <div className="flex items-center gap-2.5 mb-5 border-b border-gray-100 dark:border-gray-800/40 pb-4">
              <Globe2 className="w-5 h-5 text-[#F38020]" />
              <h3 className={`text-base font-bold tracking-tight ${darkMode ? 'text-white' : 'text-gray-950'}`}>
                {lang === 'en' ? 'Interface & Localization' : 'بومی‌سازی و رابط کاربری'}
              </h3>
            </div>

            {/* Language toggle buttons */}
            <div className="space-y-3 mb-6">
              <label className={`text-[10px] font-bold tracking-wider uppercase block ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {lang === 'en' ? 'Select Workspace Language' : 'انتخاب زبان فضای کاری'}
              </label>
              <div className="grid grid-cols-2 gap-3.5">
                <button
                  onClick={() => setLang('en')}
                  className={`flex items-center justify-between px-5 py-3.5 rounded-full text-xs font-bold border transition-all cursor-pointer outline-none hover:scale-[1.01] active:scale-95 relative z-10 overflow-hidden
                    ${lang === 'en'
                      ? 'border-[#F38020]/20 text-[#F38020]'
                      : (darkMode 
                          ? 'border-[#222428] bg-[#141518]/90 text-gray-400 hover:text-white' 
                          : 'border-gray-200 bg-gray-50 text-gray-650 hover:bg-gray-100')}`}
                >
                  {lang === 'en' && (
                    <motion.div
                      layoutId="settingsLangTile"
                      className="absolute inset-0 bg-[#F38020]/10 -z-10 rounded-full"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  <span className="font-sans">English (EN)</span>
                  {lang === 'en' && <Check className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setLang('fa')}
                  className={`flex items-center justify-between px-5 py-3.5 rounded-full text-xs font-bold border transition-all cursor-pointer outline-none hover:scale-[1.01] active:scale-95 relative z-10 overflow-hidden
                    ${lang === 'fa'
                      ? 'border-[#F38020]/20 text-[#F38020]'
                      : (darkMode 
                          ? 'border-[#222428] bg-[#141518]/90 text-gray-400 hover:text-white' 
                          : 'border-gray-200 bg-gray-50 text-gray-650 hover:bg-gray-100')}`}
                >
                  {lang === 'fa' && (
                    <motion.div
                      layoutId="settingsLangTile"
                      className="absolute inset-0 bg-[#F38020]/10 -z-10 rounded-full"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  <span className="font-sans">فارسی (FA)</span>
                  {lang === 'fa' && <Check className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Color Appearance buttons */}
            <div className="space-y-3">
              <label className={`text-[10px] font-bold tracking-wider uppercase block ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {lang === 'en' ? 'Core Layout Appearance' : 'پوسته ظاهری کلی'}
              </label>
              <div className="grid grid-cols-2 gap-3.5">
                <button
                  onClick={() => setDarkMode(false)}
                  className={`flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-full text-xs font-bold border transition-all cursor-pointer outline-none hover:scale-[1.01] active:scale-95 relative z-10 overflow-hidden
                    ${!darkMode
                      ? 'border-[#F38020]/20 text-[#F38020]'
                      : (darkMode 
                          ? 'border-[#222428] bg-[#141518]/90 text-gray-400 hover:text-white' 
                          : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100')}`}
                >
                  {!darkMode && (
                    <motion.div
                      layoutId="settingsThemeTile"
                      className="absolute inset-0 bg-[#F38020]/10 -z-10 rounded-full"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  <Sun className="w-4 h-4" />
                  <span>{lang === 'en' ? 'Light Theme' : 'پوسته روشن'}</span>
                </button>
                <button
                  onClick={() => setDarkMode(true)}
                  className={`flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-full text-xs font-bold border transition-all cursor-pointer outline-none hover:scale-[1.01] active:scale-95 relative z-10 overflow-hidden
                    ${darkMode
                      ? 'border-[#F38020]/20 text-[#F38020]'
                      : (darkMode 
                          ? 'border-[#222428] bg-[#141518]/90 text-gray-400 hover:text-white' 
                          : 'border-gray-200 bg-gray-50 text-gray-650 hover:bg-gray-100')}`}
                >
                  {darkMode && (
                    <motion.div
                      layoutId="settingsThemeTile"
                      className="absolute inset-0 bg-[#F38020]/10 -z-10 rounded-full"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  <Moon className="w-4 h-4" />
                  <span>{lang === 'en' ? 'Dark Cosmic' : 'پوسته تاریک'}</span>
                </button>
              </div>
            </div>

          </div>

          {/* Card 2: Network Configurations */}
          <div 
            className={`p-6.5 rounded-[1.5rem] border transition-all duration-200 relative overflow-hidden
              ${darkMode 
                ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
                : 'bg-white border-gray-200 shadow-sm'}`}
            id="settings-card-network"
          >
            <div className="flex items-center gap-2.5 mb-5 border-b border-gray-100 dark:border-gray-800/40 pb-4">
              <Server className="w-5 h-5 text-[#F38020]" />
              <h3 className={`text-base font-bold tracking-tight ${darkMode ? 'text-white' : 'text-gray-950'}`}>
                {lang === 'en' ? 'Network & Parsing Preferences' : 'تنظیمات شبکه و تجزیه تحلیل'}
              </h3>
            </div>

            {/* Interactive Functional Switch Toggles */}
            <div className="space-y-4 pt-2">
              {/* Toggle 1: Auto Deduplicate IPs */}
              <div className="flex items-center justify-between">
                <div className="text-left">
                  <p className={`text-xs font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    {lang === 'en' ? 'Automatic Extractions Cleanup' : 'پاکسازی خودکار در استخراج'}
                  </p>
                  <p className={`text-[10px] ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    {lang === 'en' ? 'Deduplicate extracted logs upon receipt.' : 'تکثیرزدایی و خلاصه‌سازی خودکار آدرس‌های لاگ کپی شده.'}
                  </p>
                </div>
                <button
                  onClick={() => setAutoDeduplicate(!autoDeduplicate)}
                  className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-none
                    ${autoDeduplicate ? 'bg-[#F38020]' : 'bg-gray-300 dark:bg-gray-800'}`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out
                      ${lang === 'fa' 
                        ? (autoDeduplicate ? '-translate-x-5' : 'translate-x-0') 
                        : (autoDeduplicate ? 'translate-x-5' : 'translate-x-0')}`}
                  />
                </button>
              </div>

              {/* Toggle 2: Save cache to DB */}
              <div className="flex items-center justify-between">
                <div className="text-left">
                  <p className={`text-xs font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    {lang === 'en' ? 'System History Cache' : 'ذخیره خودکار تاریخچه'}
                  </p>
                  <p className={`text-[10px] ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    {lang === 'en' ? 'Persist operational changes to localStorage.' : 'ذخیره‌سازی اتوماتیک گزارش‌های نهایی در آرشیو محلی.'}
                  </p>
                </div>
                <button
                  onClick={() => setSaveLocalCache(!saveLocalCache)}
                  className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-none
                    ${saveLocalCache ? 'bg-[#F38020]' : 'bg-gray-300 dark:bg-gray-800'}`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out
                      ${lang === 'fa' 
                        ? (saveLocalCache ? '-translate-x-5' : 'translate-x-0') 
                        : (saveLocalCache ? 'translate-x-5' : 'translate-x-0')}`}
                  />
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* Right Side: Informational, Metadata status card (Spans 5 of 12) */}
        <div className="lg:col-span-5 space-y-6" id="settings-info-panel">
          
          {/* Card 3: Storage overview & Database metrics */}
          <div 
            className={`p-6.5 rounded-[1.5rem] border transition-all duration-200 relative overflow-hidden flex flex-col justify-between h-[320px]
              ${darkMode 
                ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
                : 'bg-white border-gray-200 shadow-sm'}`}
            id="settings-card-storage"
          >
            <div>
              <div className="flex items-center gap-2 mb-4">
                <HardDrive className="w-4 h-4 text-[#F38020]" />
                <span className={`text-[11px] font-bold tracking-[0.12em] uppercase font-sans ${darkMode ? 'text-gray-400' : 'text-gray-650'}`}>
                  {lang === 'en' ? 'LOCAL STORAGE DATABASE' : 'پایگاه داده محلی مرورگر'}
                </span>
              </div>

              <div className="py-2.5 space-y-4">
                {/* Active history items quantity */}
                <div className="text-left">
                  <p className={`text-[10px] font-bold ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                    {lang === 'en' ? 'SAVED LOG QUANTITY' : 'تعداد کل لاگ‌های ذخیره‌شده'}
                  </p>
                  <p className={`text-3xl font-extrabold tracking-tight ${darkMode ? 'text-white' : 'text-gray-950'} mt-1`}>
                    {totalRecordsCount} {lang === 'en' ? 'Records' : 'شناسه'}
                  </p>
                </div>

                {/* Estimate Cache Usage */}
                <div className="text-left">
                  <p className={`text-[10px] font-bold ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                    {lang === 'en' ? 'TOTAL BYTES WRITTEN' : 'حافظه اشغال‌شده تقریبی'}
                  </p>
                  <p className={`text-xl font-bold font-mono text-[#F38020] mt-0.5`}>
                    ~{(totalRecordsCount * 0.45).toFixed(2)} KB / 5.00 MB
                  </p>
                </div>
              </div>
            </div>

            {/* Clear Storage functional CTA */}
            <div className={`pt-4 border-t flex items-center justify-between ${darkMode ? 'border-[#1D1F23]/40' : 'border-gray-100'}`}>
              <span className={`text-[10px] font-sans ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                {lang === 'en' ? 'Clean cache completely' : 'خالی کردن کش سیستم'}
              </span>
              <button
                onClick={onClearAllHistory}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold text-red-500 bg-red-500/10 hover:bg-red-500/20 active:scale-95 transition-all outline-none cursor-pointer border border-transparent"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{lang === 'en' ? 'Flush Database' : 'پاک کردن تاریخچه'}</span>
              </button>
            </div>
          </div>

          {/* Card 4: Hardware and Build metadata status */}
          <div 
            className={`p-6.5 rounded-[1.5rem] border transition-all duration-200 relative overflow-hidden flex flex-col justify-between h-[300px]
              ${darkMode 
                ? 'bg-[#0F1012] border-[#1D1F23]/65 shadow-[0_4px_24px_rgba(0,0,0,0.4)]' 
                : 'bg-white border-gray-200 shadow-sm'}`}
            id="settings-card-system-meta"
          >
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Cpu className="w-4 h-4 text-sky-400 animate-spin-slow" />
                <span className={`text-[11px] font-bold tracking-[0.12em] uppercase font-sans ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {lang === 'en' ? 'INFRASTRUCTURE TELEMETRY' : 'تله‌متری و مشخصات سرور'}
                </span>
              </div>

              {/* Hardware specifications details list */}
              <div className="space-y-3 pt-1 text-[11px] font-mono leading-relaxed" id="hardware-meta-details">
                <div className={`flex justify-between border-b pb-2 ${darkMode ? 'border-[#1D1F23]/25' : 'border-gray-100'}`}>
                  <span className="text-gray-500 font-bold">{lang === 'en' ? 'CORE PLATFORM' : 'پلتفرم اجرایی'}</span>
                  <span className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${darkMode ? 'text-white bg-[#1D1F23]/60' : 'text-gray-800 bg-gray-100'}`}>Cloud Run Container</span>
                </div>
                <div className={`flex justify-between border-b pb-2 ${darkMode ? 'border-[#1D1F23]/25' : 'border-gray-100'}`}>
                  <span className="text-gray-500 font-bold">{lang === 'en' ? 'BUILD STATUS' : 'وضعیت کل پروژه'}</span>
                  <span className="text-emerald-500 font-bold tracking-tight">v1.2.0 (STABLE)</span>
                </div>
                <div className={`flex justify-between border-b pb-2 ${darkMode ? 'border-[#1D1F23]/25' : 'border-gray-100'}`}>
                  <span className="text-gray-500 font-bold">{lang === 'en' ? 'DEFAULT INBOUND PORT' : 'پورت پیش‌فرض'}</span>
                  <span className={`font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>3000 (HTTP)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 font-bold">{lang === 'en' ? 'LOCAL RUNTIME NODE' : 'موتور پردازشی'}</span>
                  <span className="text-sky-400 font-bold">Node.js ESV18</span>
                </div>
              </div>
            </div>

            {/* Sync System Preferences now button */}
            <div className={`pt-4 border-t ${darkMode ? 'border-[#1D1F23]/40' : 'border-gray-100'}`}>
              <button
                onClick={handleTriggerSync}
                disabled={isSyncing}
                className={`w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-bold transition-all duration-150 outline-none select-none cursor-pointer
                  ${isSyncing 
                    ? 'bg-gray-850 text-gray-500 cursor-not-allowed scale-95' 
                    : 'text-white bg-sky-500 hover:bg-sky-600 shadow-md shadow-sky-500/10 active:scale-95'}`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? (lang === 'en' ? 'Syncing...' : 'درحال هماهنگ‌سازی...') : (lang === 'en' ? 'Force Config Re-fetch' : 'بروزرسانی مستقیم کانفیگ‌ها')}</span>
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
