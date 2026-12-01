import React, { useState } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { AppSettings, WhatChangedAnalysis } from '../types';
import { getCountryFlag, TOPIC_COLORS } from '../utils/sanitize';

interface WhatChangedPanelProps {
  whatChanged: WhatChangedAnalysis | null;
  isLoading: boolean;
  onSelectCountry: (countryCode: string) => void;
  settings: AppSettings;
}

type ChangeTab = 'new' | 'escalating' | 'fading';

export const WhatChangedPanel: React.FC<WhatChangedPanelProps> = ({
  whatChanged,
  isLoading,
  onSelectCountry,
  settings,
}) => {
  const [activeTab, setActiveTab] = useState<ChangeTab>('new');
  const isDark = settings.theme === 'dark';

  if (isLoading && !whatChanged) {
    return (
      <section
        id="changes-24h"
        aria-label="What changed in 24h loading"
        className={`border border-t-2 p-5 ${
          isDark
            ? 'bg-[color:var(--wp-bg-secondary)] border-[color:var(--wp-border)] border-t-[color:var(--wp-text-primary)]'
            : 'bg-[color:var(--wp-bg-primary)] border-[color:var(--wp-border)] border-t-[color:var(--wp-text-primary)]'
        }`}
      >
        <div className="h-5 w-48 bg-stone-500/20 animate-pulse mb-4" />
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-14 bg-stone-500/10 animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  if (!whatChanged) {
    return (
      <section
        id="changes-24h"
        className={`border border-t-2 p-6 ${
          isDark
            ? 'bg-[color:var(--wp-bg-secondary)] border-[color:var(--wp-border)] border-t-[color:var(--wp-text-primary)] text-[color:var(--wp-text-muted)]'
            : 'bg-[color:var(--wp-bg-primary)] border-[color:var(--wp-border)] border-t-[color:var(--wp-text-primary)] text-[color:var(--wp-text-muted)]'
        }`}
      >
        <p className="text-sm font-mono-tabular">No data available for 24-hour comparison.</p>
      </section>
    );
  }

  const activeItems =
    activeTab === 'new'
      ? whatChanged.newItems
      : activeTab === 'escalating'
      ? whatChanged.escalatingItems
      : whatChanged.fadingItems;

  return (
    <section
      id="changes-24h"
      aria-labelledby="changes-heading"
      className={`border border-t-2 flex flex-col transition-colors duration-200 ${
        isDark
          ? 'bg-[color:var(--wp-bg-secondary)] border-[color:var(--wp-border)] border-t-[color:var(--wp-text-primary)] text-[color:var(--wp-text-primary)]'
          : 'bg-[color:var(--wp-bg-primary)] border-[color:var(--wp-border)] border-t-[color:var(--wp-text-primary)] text-[color:var(--wp-text-primary)]'
      }`}
    >
      {/* Header & Three Tabs: New, Escalating, Fading */}
      <div
        className={`p-4 border-b flex flex-wrap items-center justify-between gap-3 ${
          isDark ? 'border-[color:var(--wp-border)]' : 'border-[color:var(--wp-border)]'
        }`}
      >
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono-tabular uppercase tracking-wider text-[color:var(--wp-accent)]">
            <span>Section 06</span>
            <span aria-hidden="true">/</span>
            <span>Snapshot Comparison</span>
          </div>
          <h2
            id="changes-heading"
            className="font-editorial text-xl sm:text-2xl font-black tracking-[-0.035em] mt-0.5"
          >
            Changed in the Last 24 Hours
          </h2>
        </div>

        {/* 3 Segmented Tabs: New, Escalating, Fading */}
        <div
          role="tablist"
          aria-label="24-hour change categories"
          className={`flex items-center border ${
            isDark ? 'bg-[color:var(--wp-bg-primary)] border-[color:var(--wp-border)]' : 'bg-[color:var(--wp-bg-secondary)] border-[color:var(--wp-border)]'
          }`}
        >
          {(
            [
              { key: 'new', label: 'New' },
              { key: 'escalating', label: 'Escalating' },
              { key: 'fading', label: 'Fading' },
            ] as Array<{ key: ChangeTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`min-h-[38px] px-3.5 py-1.5 text-xs font-mono-tabular transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.key
                  ? isDark
                    ? 'bg-[color:var(--wp-text-primary)] text-[color:var(--wp-bg-primary)] font-semibold'
                    : 'bg-[color:var(--wp-text-primary)] text-[color:var(--wp-bg-primary)] font-semibold'
                  : isDark
                  ? 'text-[color:var(--wp-text-muted)] hover:text-[color:var(--wp-text-primary)]'
                  : 'text-[color:var(--wp-text-muted)] hover:text-[color:var(--wp-text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Items */}
      <div className="divide-y divide-[color:var(--wp-border)]">
        {activeItems.length === 0 ? (
          <p className={`text-sm p-6 text-center ${isDark ? 'text-[color:var(--wp-text-muted)]' : 'text-[color:var(--wp-text-muted)]'}`}>
            No data recorded in this category for the current window.
          </p>
        ) : (
          <ul className={`divide-y ${isDark ? 'divide-[color:var(--wp-border)]' : 'divide-[color:var(--wp-border)]'}`}>
            {activeItems.map((item, idx) => {
              const isDown = activeTab === 'fading' || item.deltaPct < 0;
              const absPct = Math.abs(Math.round(item.deltaPct || 18));
              const topicHex = TOPIC_COLORS[item.topic]?.hex || '#FF4D1A';

              return (
                <li
                  key={idx}
                  className="p-4 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div
                      className={`flex flex-wrap items-center gap-2 text-[11px] font-mono-tabular ${
                        isDark ? 'text-[color:var(--wp-text-muted)]' : 'text-[color:var(--wp-text-muted)]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectCountry(item.country)}
                        className="hover:text-[color:var(--wp-accent)] hover:underline cursor-pointer"
                      >
                        {getCountryFlag(item.country)} {item.country}
                      </button>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold" style={{ color: topicHex }}>
                        {item.topic}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold leading-snug">{item.title}</h3>
                    <p className={`text-xs ${isDark ? 'text-[color:var(--wp-text-muted)]' : 'text-[color:var(--wp-text-muted)]'}`}>
                      {item.detail}
                    </p>
                  </div>

                  <div
                    className={`font-mono-tabular text-xs font-bold flex items-center gap-0.5 shrink-0 pt-0.5 ${
                      isDown ? 'text-emerald-500' : 'text-rose-500'
                    }`}
                  >
                    {isDown ? (
                      <ArrowDownRight className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                    <span>
                      {isDown ? '-' : '+'}
                      {absPct}%
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {/* Unusual Country Activity & Big Market Moves */}
        <div
          className={`p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 ${
            isDark ? 'bg-[color:var(--wp-bg-primary)]/50' : 'bg-[color:var(--wp-bg-secondary)]/40'
          }`}
        >
          <div>
            <h3
              className={`text-[11px] font-mono-tabular uppercase tracking-wider font-semibold mb-2 ${
                isDark ? 'text-[color:var(--wp-text-muted)]' : 'text-[color:var(--wp-text-muted)]'
              }`}
            >
              Unusual Country Activity (24h)
            </h3>
            <ul className="space-y-1.5">
              {whatChanged.unusualCountries.slice(0, 3).map((u, i) => (
                <li
                  key={i}
                  className="flex items-baseline justify-between gap-2 text-xs"
                >
                  <div className="truncate">
                    <span className="font-semibold">{u.country}</span>
                    <span className={isDark ? 'text-[color:var(--wp-text-muted)]' : 'text-[color:var(--wp-text-muted)]'}>
                      {' '}
                      — {u.reason}
                    </span>
                  </div>
                  <span className="font-mono-tabular font-semibold text-[color:var(--wp-accent)] shrink-0 flex items-center">
                    <ArrowUpRight className="w-3.5 h-3.5" />+{Math.abs(Math.round(u.deltaPct))}%
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3
              className={`text-[11px] font-mono-tabular uppercase tracking-wider font-semibold mb-2 ${
                isDark ? 'text-[color:var(--wp-text-muted)]' : 'text-[color:var(--wp-text-muted)]'
              }`}
            >
              Largest 24h Market Moves
            </h3>
            <ul className="space-y-1.5">
              {whatChanged.marketMoves.slice(0, 3).map((m, i) => {
                const isUp = m.change24h >= 0;
                return (
                  <li
                    key={i}
                    className="flex items-center justify-between gap-2 text-xs font-mono-tabular"
                  >
                    <span>
                      <strong className="font-sans">{m.name}</strong> ({m.symbol}) · $
                      {m.price.toLocaleString()}
                    </span>
                    <span
                      className={`font-semibold flex items-center ${
                        isUp ? 'text-emerald-500' : 'text-rose-500'
                      }`}
                    >
                      {isUp ? (
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowDownRight className="w-3.5 h-3.5" />
                      )}
                      {isUp ? '+' : ''}
                      {m.change24h.toFixed(2)}%
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
