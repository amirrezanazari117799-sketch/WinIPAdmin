/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, 
  X, 
  Bell, 
  Globe2, 
  Search, 
  Settings, 
  ShieldCheck,
  User,
  ExternalLink,
  Sun,
  Moon,
  ChevronDown,
  Check,
  Trash2,
  CheckCheck,
  AlertTriangle,
  Info,
  ShieldAlert,
  CheckCircle2,
  BellOff
} from 'lucide-react';

import { translations, Language } from './utils/translations';
import { HistoryItem } from './types';

// Importing child operational panels
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import IPExtractorView from './components/IPExtractorView';
import V2RayParserView from './components/V2RayParserView';
import ConverterView from './components/ConverterView';
import ConfigGeneratorView from './components/ConfigGeneratorView';
import HistoryView from './components/HistoryView';
import SettingsView from './components/SettingsView';

interface AppNotification {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  titleEn: string;
  titleFa: string;
  descEn: string;
  descFa: string;
  timeEn: string;
  timeFa: string;
  read: boolean;
}

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    type: 'error',
    titleEn: 'Frankfurt Gateway Offline',
    titleFa: 'دروازه فرانکفورت قطع شد',
    descEn: 'V2Ray outbound node (185.190.140.23) is unresponsive from internal ping checks. Check provider records.',
    descFa: 'گره خروجی V2Ray به آدرس (185.190.140.23) به پینگ‌های داخلی پاسخ نمی‌دهد. رکوردهای ارائه‌دهنده را بررسی کنید.',
    timeEn: '5m ago',
    timeFa: '۵ دقیقه پیش',
    read: false,
  },
  {
    id: 'notif-2',
    type: 'warning',
    titleEn: 'Rate Limit Tripped',
    titleFa: 'محدودیت نرخ درخواست فعال شد',
    descEn: 'Block warning: Suspicious continuous requests from subnet 109.201.2.0/24 were auto-throttled.',
    descFa: 'هشدار مسدودسازی: درخواست‌های مشکوک مداوم از زیرشبکه 109.201.2.0/24 به صورت خودکار محدود شدند.',
    timeEn: '15m ago',
    timeFa: '۱۵ دقیقه پیش',
    read: false,
  },
  {
    id: 'notif-3',
    type: 'success',
    titleEn: 'Backup Synced Successfully',
    titleFa: 'پشتیبان‌گیری با موفقیت همگام‌سازی شد',
    descEn: 'All extracted IP addresses and custom configurations successfully backed up to security vault storage.',
    descFa: 'تمامی آدرس‌های آی‌پی استخراج‌شده و تنظیمات سفارشی با موفقیت در فضای ذخیره‌سازی ابری ایمن نسخه پشتیبان قرار گرفت.',
    timeEn: '1h ago',
    timeFa: '۱ ساعت پیش',
    read: true,
  },
  {
    id: 'notif-4',
    type: 'info',
    titleEn: 'GeoIP Database Upgraded',
    titleFa: 'پایگاه داده GeoIP ارتقا یافت',
    descEn: 'The weekly automated Geo-Allocation engine cache has been updated to release 2026.06.01.',
    descFa: 'کش همگام‌سازی هفتگی موتور تخصیص خودکار جغرافیایی به نسخه 2026.06.01 به‌روزرسانی شد.',
    timeEn: '4h ago',
    timeFa: '۴ ساعت پیش',
    read: true,
  }
];

export default function App() {
  // Global View tab router state
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  
  // Localization state (Language)
  const [lang, setLang] = useState<Language>('en');
  
  // Custom Color Theme state
  const [darkMode, setDarkMode] = useState<boolean>(true);

  // Toast dynamic notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' | 'warning' } | null>(null);

  // Confirmation overlay dialog trigger state
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);

  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Sync document body background dynamic parameters to prevent any theme mismatch bounds
  useEffect(() => {
    try {
      if (darkMode) {
        document.body.classList.add('dark');
        document.body.style.backgroundColor = '#0E0F11';
      } else {
        document.body.classList.remove('dark');
        document.body.style.backgroundColor = '#F7F8FA';
      }
    } catch (e) {
      console.error(e);
    }
  }, [darkMode]);
  
  // Piped host address array transferred from Smart IP Extractor to Multiplier Generator
  const [forwardedIPs, setForwardedIPs] = useState<string[]>([]);
  
  // Mobile drawer state
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  
  // Global History state synchronized with localStorage
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Page header search queries placeholder simulation
  const [globalSearch, setGlobalSearch] = useState<string>('');

  // Floating Settings Popover control
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);

  // Notifications State
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [notificationFilter, setNotificationFilter] = useState<'all' | 'unread'>('all');

  // Load and cache notifications from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('winip_notifications');
      if (stored) {
        setNotifications(JSON.parse(stored));
      } else {
        localStorage.setItem('winip_notifications', JSON.stringify(INITIAL_NOTIFICATIONS));
        setNotifications(INITIAL_NOTIFICATIONS);
      }
    } catch (e) {
      setNotifications(INITIAL_NOTIFICATIONS);
    }
  }, []);

  const saveNotificationsList = (nextList: AppNotification[]) => {
    setNotifications(nextList);
    try {
      localStorage.setItem('winip_notifications', JSON.stringify(nextList));
    } catch (e) {
      console.error('Failed to sync notifications:', e);
    }
  };

  // Close notifications on outside click
  useEffect(() => {
    if (!showNotifications) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('#header-notification-container')) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [showNotifications]);

  const t = translations[lang];
  const unreadCount = notifications.filter(n => !n.read).length;

  // Prime initial activity database records as empty on brand-new installs to stay fully authentic
  useEffect(() => {
    try {
      const stored = localStorage.getItem('winip_history');
      if (stored) {
        const parsed = JSON.parse(stored) as HistoryItem[];
        // Purge any residual mock/dummy items from legacy loads
        const cleaned = parsed.filter(item => item && item.id && !item.id.includes('init-') && !item.id.includes('dummy'));
        setHistory(cleaned);
        localStorage.setItem('winip_history', JSON.stringify(cleaned));
      } else {
        localStorage.setItem('winip_history', JSON.stringify([]));
        setHistory([]);
      }
    } catch (e) {
      console.error('Failed to load storage history database:', e);
    }
  }, []);

  // Sync state modifications directly back to disk (localStorage)
  const saveHistoryList = (nextList: HistoryItem[]) => {
    setHistory(nextList);
    try {
      localStorage.setItem('winip_history', JSON.stringify(nextList));
    } catch (e) {
      console.error(e);
    }
  };

  // Logging routine
  const handleAddHistory = (
    type: 'extract' | 'dns' | 'v2ray' | 'bulk',
    titleEn: string,
    titleFa: string,
    descEn: string,
    descFa: string,
    count?: number
  ) => {
    const item: HistoryItem = {
      id: `task-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type,
      title: titleEn,
      titleFa,
      description: descEn,
      descriptionFa: descFa,
      timestamp: new Date().toISOString(),
      payloadCount: count,
    };

    const updated = [item, ...history];
    saveHistoryList(updated);
  };

  const handleClearHistory = () => {
    setShowClearConfirm(true);
  };

  const handleRemoveHistoryItem = (id: string) => {
    const updated = history.filter(item => item.id !== id);
    saveHistoryList(updated);
    showToast(
      lang === 'en' ? 'Task record removed successfully.' : 'شناسه گزارش تاریخچه با موفقیت حذف گردید.',
      'info'
    );
  };

  // Pipeline helper IP list forwarded to bulk multiplying configuration page
  const handleForwardIPs = (ips: string[]) => {
    setForwardedIPs(ips);
    setCurrentTab('config-generator');
    
    // Trigger modern non-blocking layout toast
    showToast(
      lang === 'en' 
        ? `Forwarded ${ips.length} addresses safely to Bulk multiplier input` 
        : `تعداد ${ips.length} آدرس آی‌پی مقصد با موفقیت به بخش تولید انبوه منتقل شدند.`,
      'success'
    );
  };

  const clearForwardedIPs = () => {
    setForwardedIPs([]);
  };

  return (
    <div 
      id="app-root-container"
      dir={lang === 'fa' ? 'rtl' : 'ltr'} 
      className={`h-screen overflow-hidden flex font-sans transition-colors duration-250 select-none antialiased relative
        ${darkMode 
          ? 'bg-[#0E0F11] text-[#e2e2e5]' 
          : 'bg-[#F7F8FA] text-gray-950'
        }`}
    >
      {/* Ambient Premium Sunset-Glow Aura Backdrops */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {/* Principal Dynamic Orange Orb - Top Right */}
        <div className={`absolute -top-[10%] -right-[5%] w-[40%] aspect-square rounded-full transition-all duration-1000 blur-[120px] animate-pulse
          ${darkMode ? 'bg-[#F38020]/12' : 'bg-[#F38020]/6'}`} 
          style={{ animationDuration: '18s' }}
        />

        {/* Dynamic Warm Amber Glow - Bottom Left */}
        <div className={`absolute -bottom-[10%] -left-[5%] w-[30%] aspect-square rounded-full transition-all duration-1000 blur-[100px] animate-pulse
          ${darkMode ? 'bg-[#F38522]/8' : 'bg-[#F38522]/3.5'}`} 
          style={{ animationDuration: '24s' }}
        />
      </div>

      {/* 1. Global DESKTOP SIDEBAR layout */}
      <div className="hidden lg:flex relative z-10" id="desktop-sidebar-frame">
        <Sidebar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          lang={lang}
          setLang={setLang}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />
      </div>

      {/* 2. Main core operations workspace containing frame header, dashboard cards & footer references */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10" id="main-content-area">
        
        {/* Universal Top Dashboard Header operations center */}
        <header 
          id="global-panel-header"
          className={`h-16 px-6 flex items-center justify-between shrink-0 transition-all duration-200 border-b
            ${darkMode 
              ? 'bg-transparent border-transparent' 
              : 'bg-white border-gray-200'
            }`}
        >
          {/* Mobile hamburger menu toggle */}
          <div className="flex items-center gap-3 lg:hidden">
            <button
              id="mobile-drawer-hamburger-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-lg border transition-all cursor-pointer
                ${darkMode 
                  ? 'border-[#2D3034] bg-[#1d1f21] text-gray-400 hover:text-white' 
                  : 'border-gray-200 bg-white text-gray-700'}`}
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-display font-bold text-sm text-[#F38020]">WinIP Admin</span>
          </div>

          <div className="flex-1" />

          {/* Search bar simulation input container (Capsule shape to match image) */}
          <div className="hidden md:flex items-center relative w-56 mx-4" id="header-search-bar-sim">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3.5 pointer-events-none" />
            <input
              id="header-global-search"
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search"
              className={`w-full py-1.5 pl-9 pr-3.5 rounded-full text-xs font-medium focus:outline-none focus:border-[#F38020] border transition-colors
                ${darkMode 
                  ? 'bg-[#141518]/90 border-[#1D1F23] text-[#e2e2e5] placeholder-gray-500' 
                  : 'bg-gray-50 border-gray-200 text-gray-950 placeholder-gray-400'}`}
            />
          </div>

          {/* Top Actions status tray shortcuts (Matches Moon, Globe, Bell with badge exactly) */}
          <div className="flex items-center gap-2 bg-inherit" id="header-status-items">
            
            {/* Theme Toggle Button (Moon / Sun) */}
            <button
              id="header-theme-toggle"
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-full border transition-all cursor-pointer outline-none relative hover:scale-105 active:scale-95
                ${darkMode 
                  ? 'border-transparent bg-transparent text-gray-400 hover:text-white' 
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'}`}
              title={lang === 'en' ? 'Toggle Appearance' : 'تغییر پوسته کاربری'}
            >
              {darkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>
            
            {/* Language Toggle Button (Globe) */}
            <button
              id="header-language-toggle"
              onClick={() => setLang(lang === 'en' ? 'fa' : 'en')}
              className={`p-2 rounded-full border transition-all cursor-pointer outline-none hover:scale-105 active:scale-95
                ${darkMode 
                  ? 'border-transparent bg-transparent text-gray-400 hover:text-white' 
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'}`}
              title={lang === 'en' ? 'تغییر زبان به فارسی' : 'Switch context to English'}
            >
              <Globe2 className="w-4.5 h-4.5" />
            </button>

            {/* Notification Indicator Button (Bell with Red/Orange indicator dot) & Popover Panel */}
            <div className="relative" id="header-notification-container">
              <button
                id="header-notification-bell"
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-2 rounded-full border transition-all cursor-pointer outline-none hover:scale-105 active:scale-95 relative
                  ${darkMode 
                    ? 'border-transparent bg-transparent text-gray-400 hover:text-[#F38020]' 
                    : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:text-[#F38020]'}`}
                title={lang === 'en' ? 'Notifications' : 'اعلان‌ها'}
              >
                <Bell className={`w-4.5 h-4.5 transition-transform ${showNotifications ? 'rotate-12' : ''}`} />
                {/* Glowing Notification Dot */}
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F38020] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F38020]"></span>
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className={`absolute z-50 mt-2.5 w-80 sm:w-96 rounded-2xl border transition-all duration-300
                      ${lang === 'fa' ? 'left-0 origin-top-left' : 'right-0 origin-top-right'}
                      ${darkMode 
                        ? 'bg-[#101114] border-[#1D1F23]/80 shadow-[0_12px_40px_rgba(0,0,0,0.65)] text-[#e2e2e5]' 
                        : 'bg-white border-gray-200 shadow-[0_12px_40px_rgba(0,0,0,0.12)] text-gray-800'}`}
                  >
                    {/* Header */}
                    <div className={`p-4 border-b flex items-center justify-between
                      ${darkMode ? 'border-[#1D1F23]/60' : 'border-gray-150'}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-sans font-bold text-xs tracking-wider uppercase">
                          {lang === 'en' ? 'System Event Log' : 'رویدادهای کنسول سیستم'}
                        </span>
                        {unreadCount > 0 && (
                          <span className="bg-[#F38020]/10 text-[#F38020] border border-[#F38020]/20 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {unreadCount} {lang === 'en' ? 'New' : 'جدید'}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        {/* Mark all as read */}
                        {unreadCount > 0 && (
                          <button
                            onClick={() => {
                              const updated = notifications.map(n => ({ ...n, read: true }));
                              saveNotificationsList(updated);
                            }}
                            className={`p-1.5 rounded-lg hover:bg-emerald-500/10 hover:text-emerald-500 transition-colors cursor-pointer text-gray-400`}
                            title={lang === 'en' ? 'Mark all as read' : 'علامت‌گذاری همه به عنوان خوانده شده'}
                          >
                            <CheckCheck className="w-4 h-4" />
                          </button>
                        )}
                        {/* Clear all */}
                        {notifications.length > 0 && (
                          <button
                            onClick={() => saveNotificationsList([])}
                            className={`p-1.5 rounded-lg hover:bg-rose-500/10 hover:text-rose-500 transition-colors cursor-pointer text-gray-400`}
                            title={lang === 'en' ? 'Clear all logs' : 'پاک کردن تمام اعلان‌ها'}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Filter Tabs */}
                    {notifications.length > 0 && (
                      <div className={`px-2 py-1.5 flex gap-1 border-b text-[11px] font-semibold
                        ${darkMode ? 'border-[#1D1F23]/40 bg-[#141519]/40' : 'border-gray-100 bg-gray-50/50'}`}
                      >
                        <button
                          onClick={() => setNotificationFilter('all')}
                          className={`flex-1 py-1 rounded-md transition-all cursor-pointer text-center
                            ${notificationFilter === 'all'
                              ? darkMode ? 'bg-[#1D1F23] text-white' : 'bg-white shadow-xs text-[#F38020] border border-gray-200'
                              : 'text-gray-400 hover:text-gray-500'}`}
                        >
                          {lang === 'en' ? 'All Logs' : 'همه'} ({notifications.length})
                        </button>
                        <button
                          onClick={() => setNotificationFilter('unread')}
                          className={`flex-1 py-1 rounded-md transition-all cursor-pointer text-center
                            ${notificationFilter === 'unread'
                              ? darkMode ? 'bg-[#1D1F23] text-white' : 'bg-white shadow-xs text-[#F38020] border border-gray-200'
                              : 'text-gray-400 hover:text-gray-500'}`}
                        >
                          {lang === 'en' ? 'Unread' : 'خوانده نشده'} ({unreadCount})
                        </button>
                      </div>
                    )}

                    {/* Notifications list */}
                    <div className="max-h-[320px] overflow-y-auto divide-y divide-inherit">
                      {/* Filter logic */}
                      {(() => {
                        const filtered = notifications.filter(n => {
                          if (notificationFilter === 'unread') return !n.read;
                          return true;
                        });

                        if (filtered.length === 0) {
                          return (
                            <div className="p-8 text-center flex flex-col items-center justify-center text-gray-500">
                              <BellOff className="w-8 h-8 stroke-[1.5] text-gray-400 dark:text-gray-600 mb-3 animate-pulse" />
                              <span className="text-xs font-semibold">
                                {lang === 'en' ? 'Log Database Empty' : 'کنسول رویدادها خالی است'}
                              </span>
                              <span className="text-[10px] text-gray-400 mt-1">
                                {lang === 'en' ? 'All systems nominal.' : 'تمام ارتباطات سیستم در وضعیت پایدار هستند.'}
                              </span>
                            </div>
                          );
                        }

                        return filtered.map((n) => {
                          // Icon and colors mapping
                          let typeIcon = <Info className="w-3.5 h-3.5" />;
                          let accentColor = 'bg-sky-500/10 border-sky-500/20 text-sky-500';
                          let itemLeftBorder = 'border-l-sky-500';
                          let itemRightBorder = 'border-r-sky-500';

                          if (n.type === 'success') {
                            typeIcon = <CheckCircle2 className="w-3.5 h-3.5" />;
                            accentColor = 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500';
                            itemLeftBorder = 'border-l-emerald-500';
                            itemRightBorder = 'border-r-emerald-500';
                          } else if (n.type === 'warning') {
                            typeIcon = <AlertTriangle className="w-3.5 h-3.5" />;
                            accentColor = 'bg-[#F38020]/10 border-[#F38020]/20 text-[#F38020]';
                            itemLeftBorder = 'border-l-[#F38020]';
                            itemRightBorder = 'border-r-[#F38020]';
                          } else if (n.type === 'error') {
                            typeIcon = <ShieldAlert className="w-3.5 h-3.5" />;
                            accentColor = 'bg-rose-500/10 border-rose-500/20 text-rose-500';
                            itemLeftBorder = 'border-l-rose-500';
                            itemRightBorder = 'border-r-rose-500';
                          }

                          return (
                            <div
                              key={n.id}
                              onClick={() => {
                                // Click to read
                                if (!n.read) {
                                  const updated = notifications.map(item => 
                                    item.id === n.id ? { ...item, read: true } : item
                                  );
                                  saveNotificationsList(updated);
                                }
                              }}
                              className={`p-3.5 flex gap-3 transition-all hover:bg-gray-100/5 group text-start relative cursor-pointer
                                ${darkMode ? 'divide-[#1D1F23]/40' : 'divide-gray-100'}
                                ${lang === 'fa' 
                                  ? `border-r-3 ${!n.read ? `${itemRightBorder} bg-[#F38020]/5` : 'border-r-transparent'}` 
                                  : `border-l-3 ${!n.read ? `${itemLeftBorder} bg-[#F38020]/5` : 'border-l-transparent'}`
                                }`}
                            >
                              {/* Round circular tag representing type */}
                              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border mt-0.5 ${accentColor}`}>
                                {typeIcon}
                              </div>

                              <div className={`flex-1 min-w-0 ${lang === 'fa' ? 'pl-4' : 'pr-4'}`}>
                                <div className="flex items-baseline justify-between gap-1.5">
                                  <span className={`text-[11px] font-bold truncate leading-snug
                                    ${n.read ? 'text-gray-400 dark:text-gray-500' : 'text-gray-900 dark:text-gray-100'}`}
                                  >
                                    {lang === 'en' ? n.titleEn : n.titleFa}
                                  </span>
                                  <span className="text-[9px] text-gray-400 shrink-0 font-mono">
                                    {lang === 'en' ? n.timeEn : n.timeFa}
                                  </span>
                                </div>
                                <p className={`text-[10px] mt-1 leading-normal break-words h-auto
                                  ${n.read ? 'text-gray-400/85 dark:text-gray-500/85' : 'text-gray-500 dark:text-gray-400'}`}
                                >
                                  {lang === 'en' ? n.descEn : n.descFa}
                                </p>
                              </div>

                              {/* Action Overlay elements on hover */}
                              <div className={`absolute ${lang === 'fa' ? 'left-2' : 'right-2'} top-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 ${darkMode ? 'bg-[#101114]/90' : 'bg-white/95'} rounded px-1 py-0.5 shadow-sm`}>
                                {!n.read && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const updated = notifications.map(item =>
                                        item.id === n.id ? { ...item, read: true } : item
                                      );
                                      saveNotificationsList(updated);
                                    }}
                                    className="p-1 rounded text-emerald-400 hover:bg-emerald-500/10 cursor-pointer"
                                    title={lang === 'en' ? 'Mark as read' : 'علامت به عنوان خوانده شده'}
                                  >
                                    <Check className="w-3 h-3" />
                                  </button>
                                )}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const updated = notifications.filter(item => item.id !== n.id);
                                    saveNotificationsList(updated);
                                  }}
                                  className="p-1 rounded text-red-150 hover:bg-rose-500/10 cursor-pointer"
                                  title={lang === 'en' ? 'Delete event log' : 'حذف رویداد'}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>
        </header>

        {/* 3. Main content body rendering (Dynamic single page scroll frame with state preservation) */}
        <main 
          id="global-viewport-workspace"
          className="flex-1 overflow-y-auto p-6 md:p-8"
        >
          <div className="max-w-[1440px] mx-auto">
            {/* Dashboard View */}
            <motion.div 
              initial={{ opacity: 0, y: 12 }}
              animate={currentTab === 'dashboard' ? { opacity: 1, y: 0, display: 'block' } : { opacity: 0, y: 12, transitionEnd: { display: 'none' } }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <DashboardView 
                lang={lang} 
                darkMode={darkMode} 
                history={history} 
                setCurrentTab={setCurrentTab} 
              />
            </motion.div>

            {/* IP Extractor View */}
            <motion.div 
              initial={{ opacity: 0, y: 12 }}
              animate={currentTab === 'ip-extractor' ? { opacity: 1, y: 0, display: 'block' } : { opacity: 0, y: 12, transitionEnd: { display: 'none' } }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <IPExtractorView 
                lang={lang} 
                darkMode={darkMode} 
                onForwardIPs={handleForwardIPs} 
                onAddHistory={handleAddHistory} 
              />
            </motion.div>

            {/* V2Ray Parser View */}
            <motion.div 
              initial={{ opacity: 0, y: 12 }}
              animate={currentTab === 'v2ray-parser' ? { opacity: 1, y: 0, display: 'block' } : { opacity: 0, y: 12, transitionEnd: { display: 'none' } }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <V2RayParserView 
                lang={lang} 
                darkMode={darkMode} 
                onAddHistory={handleAddHistory} 
                onShowToast={showToast}
              />
            </motion.div>

            {/* Converter View */}
            <motion.div 
              initial={{ opacity: 0, y: 12 }}
              animate={currentTab === 'converter' ? { opacity: 1, y: 0, display: 'block' } : { opacity: 0, y: 12, transitionEnd: { display: 'none' } }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <ConverterView 
                lang={lang} 
                darkMode={darkMode} 
                onAddHistory={handleAddHistory} 
              />
            </motion.div>

            {/* Config Generator View */}
            <motion.div 
              initial={{ opacity: 0, y: 12 }}
              animate={currentTab === 'config-generator' ? { opacity: 1, y: 0, display: 'block' } : { opacity: 0, y: 12, transitionEnd: { display: 'none' } }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <ConfigGeneratorView 
                lang={lang} 
                darkMode={darkMode} 
                forwardedIPs={forwardedIPs}
                clearForwardedIPs={clearForwardedIPs}
                onAddHistory={handleAddHistory} 
                onShowToast={showToast}
              />
            </motion.div>

            {/* History View */}
            <motion.div 
              initial={{ opacity: 0, y: 12 }}
              animate={currentTab === 'history' ? { opacity: 1, y: 0, display: 'block' } : { opacity: 0, y: 12, transitionEnd: { display: 'none' } }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <HistoryView 
                lang={lang} 
                darkMode={darkMode} 
                historyList={history} 
                onClearHistory={handleClearHistory} 
                onRemoveHistoryItem={handleRemoveHistoryItem} 
                onNavigateToTab={setCurrentTab}
              />
            </motion.div>

            {/* Settings View */}
            <motion.div 
              initial={{ opacity: 0, y: 12 }}
              animate={currentTab === 'settings' ? { opacity: 1, y: 0, display: 'block' } : { opacity: 0, y: 12, transitionEnd: { display: 'none' } }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <SettingsView 
                lang={lang} 
                setLang={setLang}
                darkMode={darkMode} 
                setDarkMode={setDarkMode}
                onClearAllHistory={handleClearHistory}
                totalRecordsCount={history.length}
                onShowToast={showToast}
              />
            </motion.div>
          </div>
        </main>



      </div>

      {/* 4. Global MOBILE DRAWER Sidebar container */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-55 flex lg:hidden" id="mobile-sidebar-drawer-overlay">
            
            {/* Dimmed backdrop blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-neutral-950/70 backdrop-filter backdrop-blur-xs"
            />

            {/* Side drawer drawer */}
            <motion.div
              initial={{ x: lang === 'fa' ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: lang === 'fa' ? '100%' : '-100%' }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className={`relative w-56 h-full flex flex-col justify-between shadow-2xl
                ${darkMode ? 'bg-[#16181A]' : 'bg-white'}`}
            >
              {/* Close Button drawer header */}
              <button
                id="close-mobile-drawer-btn"
                onClick={() => setMobileMenuOpen(false)}
                className={`absolute top-4 ${lang === 'fa' ? 'left-4' : 'right-4'} p-1.5 rounded-lg border transition-all cursor-pointer
                  ${darkMode ? 'border-[#1D1F23] bg-[#141518]/90 text-gray-400' : 'border-gray-200 bg-white text-gray-700'}`}
              >
                <X className="w-4 h-4" />
              </button>

              <Sidebar
                currentTab={currentTab}
                setCurrentTab={(tab) => {
                  setCurrentTab(tab);
                  setMobileMenuOpen(false);
                }}
                lang={lang}
                setLang={setLang}
                darkMode={darkMode}
                setDarkMode={setDarkMode}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal for Clearing History */}
      <AnimatePresence>
        {showClearConfirm && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-4 text-left" id="clear-confirm-modal">
            {/* Dimmed backdrop blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowClearConfirm(false)}
              className="fixed inset-0 bg-neutral-950/75 backdrop-filter backdrop-blur-xs"
            />

            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className={`relative max-w-sm w-full p-6 rounded-2xl border shadow-2xl z-20
                ${darkMode ? 'bg-[#0E0F11] border-[#1D1F23] text-[#e2e2e5]' : 'bg-white border-gray-200 text-gray-950'}`}
            >
              <h3 className="text-sm font-bold uppercase tracking-wider mb-2 font-mono text-[#F38020]">
                {lang === 'en' ? 'Flush History Database' : 'پاکسازی پایگاه داده تاریخچه'}
              </h3>
              <p className={`text-xs leading-relaxed mb-6 ${darkMode ? 'text-gray-400' : 'text-gray-550'}`}>
                {lang === 'en' 
                  ? 'Are you sure you want to delete all historical logs? This action is permanent and cannot be undone.' 
                  : 'آیا از حذف دائمی تمام تاریخچه‌ها و گزارش‌های ثبت شده اطمینان دارید؟ این عمل قابل بازیابی نخواهد بود.'}
              </p>
              
              <div className="flex items-center justify-end gap-3 font-mono text-xs">
                <button 
                  onClick={() => setShowClearConfirm(false)}
                  className={`px-4 py-2 font-semibold rounded-lg border transition-all cursor-pointer outline-none hover:scale-[1.02] active:scale-95
                    ${darkMode ? 'border-[#2D3034] text-gray-400 hover:text-white hover:bg-neutral-800/55' : 'border-gray-200 text-gray-650 hover:bg-gray-100'}`}
                >
                  {lang === 'en' ? 'Cancel' : 'لغو'}
                </button>
                <button 
                  onClick={() => {
                    saveHistoryList([]);
                    setShowClearConfirm(false);
                    showToast(
                      lang === 'en' ? 'History database cleared successfully.' : 'پایگاه داده تاریخچه با موفقیت خالی شد.',
                      'success'
                    );
                  }}
                  className="px-4 py-2 font-semibold rounded-lg text-white bg-rose-500 hover:bg-rose-600 transition-colors cursor-pointer outline-none hover:scale-[1.02] active:scale-95 shadow-md shadow-rose-500/15"
                >
                  {lang === 'en' ? 'Confirm Flush' : 'تایید و حذف'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Toast Notifications Banner */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
            className={`fixed bottom-6 ${lang === 'fa' ? 'left-6' : 'right-6'} z-100 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl max-w-sm pointer-events-auto transition-all duration-200 text-left
              ${darkMode 
                ? 'bg-[#151719]/95 border-[#1D1F23] text-white shadow-black/50' 
                : 'bg-white border-gray-200 text-gray-900 shadow-gray-200/50'}`}
          >
            <div className={`w-2 h-2 rounded-full shrink-0 ${
              toast.type === 'success' ? 'bg-emerald-500' :
              toast.type === 'error' ? 'bg-rose-500' :
              toast.type === 'warning' ? 'bg-amber-500' :
              'bg-[#F38020]'
            }`} />
            <span className="text-xs font-semibold leading-relaxed tracking-wide font-sans">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
