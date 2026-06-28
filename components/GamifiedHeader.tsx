/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React from 'react';
import { UserProfile, DailyHabitState } from '../types';
import { Flame, Trophy, Volume2, VolumeX, Sparkles, CalendarDays, Key, Landmark, LogOut } from 'lucide-react';
import { motion } from 'motion/react';

interface GamifiedHeaderProps {
  profile: UserProfile;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onToggleSounds: () => void;
  // Map of date strings -> habit completion fraction [0 to 1] to draw completion indicators in the date strip selection
  completionRatios: Record<string, number>;
}

export default function GamifiedHeader({
  profile,
  selectedDate,
  onSelectDate,
  onToggleSounds,
  completionRatios,
}: GamifiedHeaderProps) {
  // Generate the past 7 days list for the date selector strip
  const dateStrip = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const isToday = i === 0;

    let dayName = d.toLocaleDateString(undefined, { weekday: 'short' });
    let dayNum = d.getDate();

    return {
      dateStr,
      dayName,
      dayNum,
      isToday,
    };
  }).reverse(); // Sort so chronologically ascending (past -> today)

  // XP Progress Calculation
  const nextLevelXp = profile.level * 300; // e.g. Level 1 needs 300xp, level 2 needs 600xp, etc.
  const xpPercentage = Math.min(100, Math.max(0, (profile.xp / nextLevelXp) * 100));

  return (
    <div className="space-y-6" id="gamified-header-root">
      
      {/* Top Banner Row */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 bg-slate-900 text-white rounded-3xl border border-slate-800 shadow-xl relative overflow-hidden">
        {/* Abstract absolute graphics */}
        <div className="absolute top-0 right-0 h-40 w-40 bg-indigo-600 rounded-full blur-3xl -z-0 opacity-15" />
        <div className="absolute bottom-0 left-10 h-28 w-28 bg-emerald-600 rounded-full blur-3xl -z-0 opacity-10" />

        <div className="flex items-center gap-4 z-10 w-full md:w-auto">
          <div className="p-3 bg-gradient-to-tr from-sky-400 to-indigo-600 text-white rounded-2xl shadow-lg ring-4 ring-slate-800">
            <Sparkles className="h-6 w-6 stroke-2 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-sans font-black text-2xl tracking-tight bg-gradient-to-r from-white via-indigo-100 to-sky-300 bg-clip-text text-transparent">
                Rafaahiya
              </h1>
              <span className="text-[9px] font-mono tracking-widest font-extrabold uppercase px-1.5 py-0.5 bg-indigo-950 text-sky-400 rounded border border-indigo-900">
                v1.2 CLIENT-CACHE
              </span>
            </div>
            <p className="text-xs text-indigo-200 mt-1">
              Your minimalist, private life-tracker & daily habit battery grid.
            </p>
          </div>
        </div>

        {/* Gamification Core Stats panel */}
        <div className="flex flex-wrap items-center gap-4 md:gap-6 w-full md:w-auto justify-between md:justify-end z-10">
          
          {/* Level Module */}
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center">
              {/* Outer circle */}
              <div className="h-12 w-12 rounded-full border-2 border-indigo-500/40 flex items-center justify-center font-mono font-black text-base text-sky-400 bg-slate-800 shadow-md">
                {profile.level}
              </div>
              <div className="absolute -top-1 -right-1 text-amber-400">
                <Trophy className="h-3.5 w-3.5 fill-amber-400/20" />
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-300">
                  LEVEL {profile.level}
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  ({profile.xp}/{nextLevelXp} XP)
                </span>
              </div>
              {/* Level XP Bar */}
              <div className="w-32 bg-slate-800 rounded-full h-1.5 overflow-hidden border border-slate-750">
                <motion.div
                  className="bg-gradient-to-r from-sky-400 to-indigo-500 h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${xpPercentage}%` }}
                  transition={{ duration: 1 }}
                />
              </div>
            </div>
          </div>

          {/* Strak Count */}
          <div className="h-11 px-4 bg-slate-850 border border-slate-800 rounded-2xl flex items-center gap-2.5 shadow-sm">
            <div className="p-1 rounded-lg bg-orange-950/40 text-orange-400">
              <Flame className="h-4.5 w-4.5 fill-orange-500/15 animate-bounce" />
            </div>
            <div>
              <span className="block text-[9px] font-mono text-slate-400 leading-none">STREAK</span>
              <span className="font-mono font-extrabold text-sm text-slate-100">
                {profile.streakDays} <span className="text-[10px] text-slate-500">Days</span>
              </span>
            </div>
          </div>

          {/* Highest record streak */}
          <div className="h-11 px-4 bg-slate-850 border border-slate-800 rounded-2xl flex items-center gap-2.5 shadow-sm">
            <div className="p-1 rounded-lg bg-indigo-950/60 text-indigo-400">
              <Trophy className="h-4 w-4" />
            </div>
            <div>
              <span className="block text-[9px] font-mono text-slate-400 leading-none">BEST RECORD</span>
              <span className="font-mono font-extrabold text-xs text-slate-200">
                {profile.maxStreakDays} <span className="text-[9px] text-slate-500">Days</span>
              </span>
            </div>
          </div>

          {/* Silent Spark Toggle button */}
          <button
            onClick={onToggleSounds}
            className={`p-2.5 rounded-2xl border transition-all cursor-pointer ${
              profile.soundsEnabled
                ? 'bg-indigo-950/40 text-indigo-300 border-indigo-900/50 hover:bg-indigo-900'
                : 'bg-slate-850 text-slate-500 border-slate-800 hover:bg-slate-800'
            }`}
            title={profile.soundsEnabled ? 'Audio cues enabled' : 'Muted mode'}
          >
            {profile.soundsEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

        </div>
      </div>

      {/* Date Strip calendar - covers 1 preceding week for tactile retrospective check-ins */}
      <div className="p-4 bg-white rounded-3xl border border-slate-100/80 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <CalendarDays className="h-4 w-4 text-slate-400" />
          <span className="text-xs font-sans font-bold text-slate-600">
            Timeline Tracking Range
          </span>
          <span className="text-[9px] font-mono text-slate-400 bg-slate-50 border border-slate-100 rounded px-1 ml-auto">
            Interactive Selector
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {dateStrip.map((item) => {
            const isSelected = selectedDate === item.dateStr;
            const completionRatio = completionRatios[item.dateStr] || 0;
            const completionPct = completionRatio * 100;

            // Compute border and circles depending on level of completion
            let borderRingCol = 'border-slate-100';
            let dotCol = 'bg-slate-300';
            if (completionRatio > 0.8) {
              borderRingCol = 'border-emerald-500/30';
              dotCol = 'bg-emerald-500';
            } else if (completionRatio > 0.4) {
              borderRingCol = 'border-sky-500/30';
              dotCol = 'bg-sky-400';
            } else if (completionRatio > 0) {
              borderRingCol = 'border-indigo-400/20';
              dotCol = 'bg-indigo-400';
            }

            return (
              <button
                key={item.dateStr}
                onClick={() => onSelectDate(item.dateStr)}
                className={`relative flex flex-col items-center justify-between py-2 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-md scale-102 z-10'
                    : 'bg-slate-50/50 text-slate-600 border-slate-150 hover:bg-slate-50'
                }`}
              >
                {/* Completion ratio visual ring wrapping */}
                <div className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full flex items-center justify-center overflow-hidden">
                  {completionRatio > 0 && (
                    <span className={`h-1.5 w-1.5 rounded-full ${dotCol}`} />
                  )}
                </div>

                <span className="text-[10px] font-mono tracking-wider mb-0.5 font-bold uppercase opacity-80">
                  {item.dayName}
                </span>
                
                <span className="font-sans font-black text-sm">
                  {item.dayNum}
                </span>

                <span className="text-[8px] font-mono mt-1 opacity-70">
                  {item.isToday ? (
                    <span className="bg-amber-400/30 text-amber-800 dark:text-amber-300 font-bold px-1 rounded">TODAY</span>
                  ) : (
                    <span>Logged</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
}
