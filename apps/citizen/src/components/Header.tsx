'use client';

import React, { useState } from 'react';
import { BrandMark } from './BrandMark';
import { useI18n } from '../lib/i18n';
import { useApp } from '../context/AppContext';
import {
  ShieldAlert,
  Wallet,
  Bell,
  Wifi,
  WifiOff,
  Globe,
  Sparkles,
  FileText
} from 'lucide-react';

interface HeaderProps {
  onOpenWallet: () => void;
  onOpenNotifications: () => void;
  onOpenReport: () => void;
  onOpenHistory: () => void;
}

export function Header({
  onOpenWallet,
  onOpenNotifications,
  onOpenReport,
  onOpenHistory
}: HeaderProps) {
  const { lang, setLang, t, formatCurrency } = useI18n();
  const { walletBalance, lowBandwidth, toggleLowBandwidth, isOnline, notifications } = useApp();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-40 bg-canvas/95 border-b border-surface-border px-3 py-2.5 transition-all">
      <div className="max-w-md mx-auto flex items-center justify-between gap-2">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <BrandMark className="h-8 w-8" />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-ink text-[15px] tracking-tight leading-none">
                Park Sense
              </span>
              <span className="text-[9px] uppercase font-semibold tracking-[0.08em] px-1 py-0.5 rounded border border-hair text-ink-muted">
                Demo
              </span>
            </div>
            <div className="text-[10px] text-ink-muted mt-0.5 truncate max-w-[150px]">
              {t.smartCityBadge}
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          {/* Low Bandwidth Toggle */}
          <button
            onClick={toggleLowBandwidth}
            title={t.lowBandwidthMode}
            className={`px-2 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
              lowBandwidth
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-surface-card text-slate-400 border border-surface-border hover:text-slate-200'
            }`}
          >
            {lowBandwidth ? <WifiOff className="w-3.5 h-3.5 text-amber-400" /> : <Wifi className="w-3.5 h-3.5 text-emerald-400" />}
            <span className="hidden xs:inline text-[11px]">{t.lowBandwidthMode}</span>
          </button>

          {/* Wallet Balance Pill */}
          <button
            onClick={onOpenWallet}
            className="px-2 py-1 rounded-lg bg-surface-card border border-surface-border hover:border-brand-saffron/50 flex items-center gap-1 text-xs font-bold text-emerald-400 transition-all"
          >
            <Wallet className="w-3.5 h-3.5 text-brand-saffron" />
            <span>{formatCurrency(walletBalance)}</span>
          </button>

          {/* History Icon */}
          <button
            onClick={onOpenHistory}
            className="p-1.5 rounded-lg bg-surface-card border border-surface-border text-slate-300 hover:text-ink transition-all"
            title={t.history}
          >
            <FileText className="w-4 h-4 text-slate-300" />
          </button>

          {/* Notification Bell with Badge */}
          <button
            onClick={onOpenNotifications}
            className="relative p-1.5 rounded-lg bg-surface-card border border-surface-border text-slate-300 hover:text-ink transition-all"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand-saffron text-white font-extrabold text-[10px] rounded-full flex items-center justify-center animate-none">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Language Toggle (EN / हिंदी) */}
          <button
            onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            className="px-2 py-1 rounded-lg bg-surface-hover border border-surface-border text-xs font-bold text-brand-saffron hover:border-brand-saffron transition-all flex items-center gap-1"
          >
            <Globe className="w-3 h-3 text-slate-400" />
            <span>{lang === 'en' ? 'हिंदी' : 'EN'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
