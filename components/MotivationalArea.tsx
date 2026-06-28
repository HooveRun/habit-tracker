/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DailyHabitState, UserProfile } from '../types';
import { Target, Lightbulb, Calendar, RefreshCw, Star, ArrowUpRight, Zap, Coffee, RefreshCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MotivationalAreaProps {
  currentDayState: DailyHabitState;
  profile: UserProfile;
  onResetDatabase: () => void;
  onTriggerSeed: () => void;
}

export default function MotivationalArea({
  currentDayState,
  profile,
  onResetDatabase,
  onTriggerSeed,
}: MotivationalAreaProps) {
  const [quoteIndex, setQuoteIndex] = useState(0);

  const reflections = [
    { text: "He who has health has hope; and he who has hope has everything.", author: "Proverb" },
    { text: "Establish prayers at the two ends of the day and in the neighboring hours of the night.", author: "Spiritual Legacy" },
    { text: "Your body is a vehicle for your soul; treat it with discipline, respect, and sunlight.", author: "Philosopher guidelines" },
    { text: "True character is what you do when no one is watching. Power your moral batteries.", author: "Ethics guide" },
    { text: "The secret of change is to focus all of your energy, not on fighting the old, but on building the new.", author: "Socrates" },
  ];

  const triggerNextQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % reflections.length);
  };

  // Compute stats to see completed quest conditions
  const prayerCount = currentDayState.prayers.filter(Boolean).length;
  const adhkarCount = currentDayState.adhkar.filter(Boolean).length;
  const isWorkoutDone = currentDayState.workoutMins >= 60;
  const isSunWalkDone = currentDayState.sunWalkMins >= 60;
  const isScreenLimitRespected = currentDayState.screenTimeMins <= 60;
  const isQuranDone = currentDayState.quranTafsir;

  // Let's check status of 3 dynamic daily quests
  const quests = [
    {
      id: 'quest-spiritual',
      title: 'Sacred Alignment',
      desc: 'Perform all 5 prayers & study Quran-Tafsir.',
      reward: 50,
      isDone: prayerCount === 5 && isQuranDone,
    },
    {
      id: 'quest-energy',
      title: 'Solar Synergy Boost',
      desc: 'Complete 1 hour of sunshine walk and 1 hour workout.',
      reward: 45,
      isDone: isWorkoutDone && isSunWalkDone,
    },
    {
      id: 'quest-detox',
      title: 'Mindful Senses',
      desc: 'Keep screen time below 60 minutes and log adhkar sessions.',
      reward: 35,
      isDone: isScreenLimitRespected && adhkarCount >= 2,
    },
  ];

  const activeQuote = reflections[quoteIndex];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="motivation-area-root">
      
      {/* 1. Daily Quests checklist (Span 7) */}
      <div className="lg:col-span-7 p-5 bg-white rounded-3xl border border-slate-100/80 shadow-xs flex flex-col justify-between">
        <div>
          <h3 className="font-sans font-bold text-slate-800 text-sm mb-1 flex items-center gap-1.5">
            <Target className="h-4 w-4 text-indigo-500" /> Active Daily Quests
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            Special compound targets that grant premium bonus levels!
          </p>
        </div>

        <div className="space-y-3 flex-1 mb-4">
          {quests.map((quest) => (
            <div
              key={quest.id}
              className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                quest.isDone
                  ? 'bg-emerald-50/50 border-emerald-250 text-slate-700'
                  : 'bg-slate-50/50 border-slate-150 text-slate-600'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-xl mt-0.5 ${quest.isDone ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200/60 text-slate-500'}`}>
                  <Zap className="h-3.5 w-3.5" />
                </div>
                <div>
                  <h4 className={`text-xs font-sans font-bold ${quest.isDone ? 'text-emerald-800 line-through' : 'text-slate-800'}`}>
                    {quest.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    {quest.desc}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className={`inline-block font-mono text-[10px] font-bold px-2 py-0.5 rounded-lg ${
                  quest.isDone
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-white text-slate-500 border border-slate-200'
                }`}>
                  +{quest.reward} XP
                </span>
                <span className="block text-[9px] font-mono font-semibold text-slate-400 mt-1 uppercase">
                  {quest.isDone ? 'CLAIMED' : 'ACTIVE'}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Small hint block */}
        <p className="text-[10px] font-mono text-slate-400">
          * Quests trigger automatically based on the selected timeline indicators.
        </p>
      </div>

      {/* 2. Reflections Carousel & Offline Options (Span 5) */}
      <div className="lg:col-span-5 p-5 bg-white rounded-3xl border border-slate-100/80 shadow-xs flex flex-col justify-between space-y-4">
        
        {/* Quote space */}
        <div className="bg-slate-50/50 p-4.5 rounded-2xl border border-slate-150 flex-1 flex flex-col justify-between min-h-[140px]">
          <div>
            <div className="flex justify-between items-center mb-2">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              <button
                onClick={triggerNextQuote}
                className="text-[10px] font-mono font-bold text-indigo-600 hover:underline cursor-pointer"
              >
                Next Quote
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed font-sans italic">
              "{activeQuote.text}"
            </p>
          </div>
          <span className="text-[10px] font-mono text-slate-400 text-right block mt-2">
            — {activeQuote.author}
          </span>
        </div>

        {/* Offline Cache & Actions */}
        <div className="space-y-2">
          <h4 className="text-xs font-sans font-bold text-slate-700">
            Offline Cache Storage Control
          </h4>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            All your data saves privately to your localized browser cache (`localStorage`) instantly. Zero bytes go to external servers, protecting your storage.
          </p>

          <div className="grid grid-cols-2 gap-2 mt-2">
            <button
              onClick={onTriggerSeed}
              className="py-1.5 px-3 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 text-indigo-700 rounded-xl text-xs font-sans font-semibold flex items-center justify-center gap-1.5 cursor-pointer select-none"
              title="Populate demo check-ins so you see the trend line instantly."
            >
              <RefreshCw className="h-3.5 w-3.5" /> Load Mock Data
            </button>

            <button
              onClick={onResetDatabase}
              className="py-1.5 px-3 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-700 rounded-xl text-xs font-sans font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              title="Wipes local state clean."
            >
              <RefreshCcw className="h-3.5 w-3.5" /> Wipe Clean
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
