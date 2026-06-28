/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DailyHabitState, WeightEntry, UserProfile } from '../types';
import { 
  TrendingDown, Calendar, Sparkles, Award, BarChart3, 
  Flame, Monitor, Compass, ShieldCheck, PieChart, Activity
} from 'lucide-react';
import { motion } from 'motion/react';

interface AnalyticsDashboardProps {
  dailyData: Record<string, DailyHabitState>;
  weightLogs: WeightEntry[];
  profile: UserProfile;
}

// Helper to compute individual score ratio per day
const computeDayRatio = (state: DailyHabitState): number => {
  let score = 0;
  let maxPossible = 0;

  // 1. Prayers checkoff (3 pts each -> max 15)
  score += state.prayers.filter(Boolean).length * 3;
  maxPossible += 15;

  // 2. Adhkar checkoff (5 pts each -> max 10)
  score += state.adhkar.filter(Boolean).length * 5;
  maxPossible += 10;

  // 3. To-Do Checklist (max 10)
  if (state.todos.length > 0) {
    const cTodo = state.todos.filter(t => t.completed).length;
    score += (cTodo / state.todos.length) * 10;
  } else {
    score += 10;
  }
  maxPossible += 10;

  // 4. Workout 60 mins max = 15 pts
  score += Math.min(15, (state.workoutMins / 60) * 15);
  maxPossible += 15;

  // 5. Sun Walk 60 mins max = 15 pts
  score += Math.min(15, (state.sunWalkMins / 60) * 15);
  maxPossible += 15;

  // 6. Quran-Tafsir checked = 10 pts
  if (state.quranTafsir) score += 10;
  maxPossible += 10;

  // 7. Languages checklist (5 pts each -> max 10)
  score += state.languages.filter(l => l.completed).length * 5;
  maxPossible += 10;

  // 8. Skill checks = 5 pts
  if (state.learnSkill) score += 5;
  maxPossible += 5;

  // 9. Hobby checks = 5 pts
  if (state.hobby) score += 5;
  maxPossible += 5;

  // 10. Screentime buffer (max 10 - drops if exceeded 60 minutes)
  if (state.screenTimeMins <= 60) {
    score += 10;
  } else {
    const overage = state.screenTimeMins - 60;
    score += Math.max(0, 10 - Math.round(overage / 10) * 2);
  }
  maxPossible += 10;

  // 11. Moral batteries alignment (4 qualities, max score 5 each -> 20 limit)
  const moralSum = state.moralQualities.reduce((sum, q) => sum + q.score, 0);
  score += (moralSum / 20) * 15;
  maxPossible += 15;

  return maxPossible > 0 ? score / maxPossible : 0;
};

export default function AnalyticsDashboard({
  dailyData,
  weightLogs,
  profile,
}: AnalyticsDashboardProps) {
  const [historyRange, setHistoryRange] = useState<7 | 14 | 30>(14);

  // Parse chronological records of dailyData
  const daysSorted = Object.values(dailyData).sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Apply range selection
  const daysFiltered = daysSorted.slice(-historyRange);

  // 1. Calculate General Aggregates
  const totalDaysTracked = Object.keys(dailyData).length;
  
  // Calculate average daily completion ratio
  let avgCompletionRatio = 0;
  if (daysFiltered.length > 0) {
    const totalRatio = daysFiltered.reduce((sum, d) => sum + computeDayRatio(d), 0);
    avgCompletionRatio = totalRatio / daysFiltered.length;
  }

  // Calculate habit-specific performance percentages over selected range
  let statsBreakdown = {
    prayersPct: 0,
    adhkarPct: 0,
    quranPct: 0,
    avgWorkoutMins: 0,
    avgSunWalkMins: 0,
    avgScreenMins: 0,
    langPracticeDays: 0,
    skillPracticeDays: 0,
    hobbyPracticeDays: 0,
    moralAverages: [0, 0, 0, 0], // corresponding to Kindness, Truthfulness, Gratitude, Patience
  };

  if (daysFiltered.length > 0) {
    let prayersDone = 0;
    let adhkarDone = 0;
    let quranDone = 0;
    let totalWorkout = 0;
    let totalSunWalk = 0;
    let totalScreen = 0;
    let langDone = 0;
    let skillDone = 0;
    let hobbyDone = 0;
    let moralSums = [0, 0, 0, 0];

    daysFiltered.forEach((day) => {
      prayersDone += day.prayers.filter(Boolean).length;
      adhkarDone += day.adhkar.filter(Boolean).length;
      if (day.quranTafsir) quranDone++;
      totalWorkout += day.workoutMins;
      totalSunWalk += day.sunWalkMins;
      totalScreen += day.screenTimeMins;
      langDone += day.languages.filter(l => l.completed).length;
      if (day.learnSkill) skillDone++;
      if (day.hobby) hobbyDone++;
      
      day.moralQualities.forEach((m, idx) => {
        if (idx < 4) moralSums[idx] += m.score;
      });
    });

    const divisor = daysFiltered.length;
    statsBreakdown = {
      prayersPct: (prayersDone / (divisor * 5)) * 100,
      adhkarPct: (adhkarDone / (divisor * 2)) * 100,
      quranPct: (quranDone / divisor) * 100,
      avgWorkoutMins: totalWorkout / divisor,
      avgSunWalkMins: totalSunWalk / divisor,
      avgScreenMins: totalScreen / divisor,
      langPracticeDays: (langDone / (divisor * 2)) * 100,
      skillPracticeDays: (skillDone / divisor) * 100,
      hobbyPracticeDays: (hobbyDone / divisor) * 100,
      moralAverages: moralSums.map((sum) => sum / divisor),
    };
  }

  // 2. SVG CHART: Habit Consistency Over Time (Line + Area)
  const cHeight = 200;
  const cWidth = 600;
  const padX = 50;
  const padY = 30;

  let habitPoints = '';
  let habitDots: { x: number; y: number; dateLabel: string; ratio: number }[] = [];
  
  if (daysFiltered.length > 1) {
    const rangeT = daysFiltered.map(d => new Date(d.date).getTime());
    const minT = Math.min(...rangeT);
    const maxT = Math.max(...rangeT);
    const dTime = maxT - minT === 0 ? 1 : maxT - minT;

    habitDots = daysFiltered.map((d) => {
      const t = new Date(d.date).getTime();
      const ratio = computeDayRatio(d);
      
      const normX = (t - minT) / dTime;
      const x = padX + normX * (cWidth - padX * 2);
      const y = cHeight - padY - ratio * (cHeight - padY * 2);

      return { x, y, dateLabel: d.date, ratio };
    });

    habitPoints = habitDots.map(d => `${d.x},${d.y}`).join(' ');
  }

  // 3. SVG CHART: Bi-Weekly Weight Progression
  const sortedWeights = [...weightLogs].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  let weightPoints = '';
  let weightDots: { x: number; y: number; weight: number; dateStr: string }[] = [];
  let wMin = 0;
  let wMax = 100;
  let targetY: number | null = null;

  if (sortedWeights.length > 0) {
    const weightsArr = sortedWeights.map(w => w.weight);
    const rawMin = Math.min(...weightsArr);
    const rawMax = Math.max(...weightsArr);
    
    // Bounds wrapping
    wMin = Math.max(0, rawMin - 5);
    wMax = rawMax + 5;
    const wRange = wMax - wMin === 0 ? 10 : wMax - wMin;

    const timesArr = sortedWeights.map(w => new Date(w.date).getTime());
    const minT = Math.min(...timesArr);
    const maxT = Math.max(...timesArr);
    const dTime = maxT - minT === 0 ? 1 : maxT - minT;

    weightDots = sortedWeights.map((wEntry) => {
      const t = new Date(wEntry.date).getTime();
      const normX = sortedWeights.length > 1 ? (t - minT) / dTime : 0.5;
      const normY = (wEntry.weight - wMin) / wRange;

      const x = padX + normX * (cWidth - padX * 2);
      const y = cHeight - padY - normY * (cHeight - padY * 2);

      return { x, y, weight: wEntry.weight, dateStr: wEntry.date };
    });

    weightPoints = weightDots.map(d => `${d.x},${d.y}`).join(' ');

    // target line calculation
    if (profile.targetWeight && profile.targetWeight >= wMin && profile.targetWeight <= wMax) {
      const normY = (profile.targetWeight - wMin) / wRange;
      targetY = cHeight - padY - normY * (cHeight - padY * 2);
    }
  }

  return (
    <div className="space-y-8" id="analytics-dashboard-root">
      
      {/* Header Stat strip */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Total stats */}
        <div className="p-5 bg-white rounded-3xl border border-slate-100/80 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-xs font-mono text-slate-400 font-bold uppercase tracking-wider">
              Total Logging Range
            </span>
            <span className="font-mono text-2xl font-black text-slate-800">
              {totalDaysTracked} <span className="text-xs text-slate-400">days</span>
            </span>
          </div>
        </div>

        {/* Avg completion factor */}
        <div className="p-5 bg-white rounded-3xl border border-slate-100/80 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-xs font-mono text-slate-400 font-bold uppercase tracking-wider">
              Habit Completion Rate
            </span>
            <span className="font-mono text-2xl font-black text-slate-800">
              {(avgCompletionRatio * 100).toFixed(0)}%
            </span>
          </div>
        </div>

        {/* Workout cell avg */}
        <div className="p-5 bg-white rounded-3xl border border-slate-100/80 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-500 rounded-2xl">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-xs font-mono text-slate-400 font-bold uppercase tracking-wider">
              Average Workout Duration
            </span>
            <span className="font-mono text-2xl font-black text-slate-800">
              {statsBreakdown.avgWorkoutMins.toFixed(0)} <span className="text-xs text-slate-400">mins/day</span>
            </span>
          </div>
        </div>

        {/* Screentime metric safety status */}
        <div className="p-5 bg-white rounded-3xl border border-slate-100/80 shadow-xs flex items-center gap-4">
          <div className="p-3 bg-rose-50 text-rose-500 rounded-2xl">
            <Monitor className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-xs font-mono text-slate-400 font-bold uppercase tracking-wider">
              Screentime Average Buffer
            </span>
            <span className={`font-mono text-2xl font-black ${statsBreakdown.avgScreenMins > 60 ? 'text-rose-500' : 'text-slate-800'}`}>
              {statsBreakdown.avgScreenMins.toFixed(0)} <span className="text-xs text-slate-400">mins/day</span>
            </span>
          </div>
        </div>

      </div>

      {/* Control Area: Range selection and subtitle explanation */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 bg-white rounded-3xl border border-slate-100/80 shadow-xs">
        <div>
          <h3 className="font-sans font-bold text-slate-800 text-sm flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-indigo-500" /> Historical Performance Visualizations
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Toggle timeline bounds to review your dynamic habits consistency and scheduled bi-weekly weight logs.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/60 rounded-2xl p-1 shrink-0">
          <span className="text-[10px] font-mono font-bold text-slate-400 px-2 uppercase">Range:</span>
          {([7, 14, 30] as const).map((r) => {
            const isSel = historyRange === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setHistoryRange(r)}
                className={`px-3 py-1 text-xs font-mono font-bold rounded-xl transition cursor-pointer ${
                  isSel ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {r} Days
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Row: Chart blocks side-by-side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* CHART 1: Habit consistency over time */}
        <div className="p-6 bg-white rounded-3xl border border-slate-100/80 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg uppercase tracking-wide">
                HABIT ENERGY RHYTHM
              </span>
              <span className="text-xs font-mono text-slate-400">
                Range: past {historyRange} check-ins
              </span>
            </div>
            <h4 className="font-sans font-bold text-slate-800 text-sm mt-2">
              Habits Completion Consistency Timeline
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Tracks the compound percentage of all daily battery charges. Higher curves indicate better integrity.
            </p>
          </div>

          <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 flex items-center justify-center min-h-[220px]">
            {daysFiltered.length > 1 ? (
              <div className="w-full h-full relative">
                <svg viewBox={`0 0 ${cWidth} ${cHeight}`} className="w-full h-full overflow-visible">
                  
                  {/* Grid Lines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
                    const y = cHeight - padY - pct * (cHeight - padY * 2);
                    return (
                      <g key={idx}>
                        <line x1={padX} y1={y} x2={cWidth - padX} y2={y} stroke="#f1f5f9" strokeWidth="1.5" />
                        <text x={padX - 8} y={y + 3} textAnchor="end" className="text-[9px] font-mono fill-slate-400">
                          {`${Math.round(pct * 100)}%`}
                        </text>
                      </g>
                    );
                  })}

                  {/* Gradient fill */}
                  <defs>
                    <linearGradient id="habitAreaGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Area fill */}
                  {habitDots.length > 1 && (
                    <path
                      d={`M ${habitDots[0].x} ${cHeight - padY} 
                          L ${habitDots.map(d => `${d.x} ${d.y}`).join(' L ')} 
                          L ${habitDots[habitDots.length - 1].x} ${cHeight - padY} Z`}
                      fill="url(#habitAreaGlow)"
                    />
                  )}

                  {/* Curve Line */}
                  <polyline
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={habitPoints}
                    className="drop-shadow-xs"
                  />

                  {/* Node plot markers */}
                  {habitDots.map((dot, idx) => (
                    <g key={idx} className="group cursor-pointer">
                      <circle
                        cx={dot.x}
                        cy={dot.y}
                        r="4"
                        className="fill-white stroke-indigo-600 stroke-2 hover:r-6 transition-all duration-150"
                      />
                      <text
                        x={dot.x}
                        y={dot.y - 10}
                        textAnchor="middle"
                        className="text-[9px] font-mono font-bold fill-slate-800 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"
                      >
                        {`${Math.round(dot.ratio * 100)}%`}
                      </text>
                    </g>
                  ))}
                  
                </svg>

                <div className="flex justify-between px-12 mt-2">
                  <span className="text-[9px] font-mono text-slate-400">
                    {new Date(daysFiltered[0].date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                  <span className="text-[9px] font-mono text-slate-300">Consistency Flow</span>
                  <span className="text-[9px] font-mono text-slate-400">
                    {new Date(daysFiltered[daysFiltered.length - 1].date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-slate-400 text-xs py-10">
                Log multiple days of habits to draft consistency curve. Click "Load Mock Data" in the panel footer to preview instantly!
              </p>
            )}
          </div>
        </div>

        {/* CHART 2: Bi-Weekly weight loss trend graph */}
        <div className="p-6 bg-white rounded-3xl border border-slate-100/80 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-lg uppercase tracking-wide">
                BI-WEEKLY WEIGHT LOG RANGE
              </span>
              <span className="text-xs font-mono text-slate-400">
                {weightLogs.length} logs recorded
              </span>
            </div>
            <h4 className="font-sans font-bold text-slate-800 text-sm mt-2">
              Weight Loss Progression Trend Timeline
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Tracks long-term body changes against your milestones. Every bi-weekly interval serves as a marker block.
            </p>
          </div>

          <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 flex items-center justify-center min-h-[220px]">
            {weightLogs.length > 0 ? (
              <div className="w-full h-full relative">
                <svg viewBox={`0 0 ${cWidth} ${cHeight}`} className="w-full h-full overflow-visible">
                  
                  {/* Grid Lines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((pFactor, idx) => {
                    const gridWeight = wMin + pFactor * (wMax - wMin);
                    const y = cHeight - padY - pFactor * (cHeight - padY * 2);
                    return (
                      <g key={idx}>
                        <line x1={padX} y1={y} x2={cWidth - padX} y2={y} stroke="#f1f5f9" strokeWidth="1.5" />
                        <text x={padX - 8} y={y + 3} textAnchor="end" className="text-[9px] font-mono fill-slate-400">
                          {`${gridWeight.toFixed(0)} ${profile.weightUnit}`}
                        </text>
                      </g>
                    );
                  })}

                  {/* Target weight dotted baseline line */}
                  {targetY && (
                    <g>
                      <line
                        x1={padX}
                        y1={targetY}
                        x2={cWidth - padX}
                        y2={targetY}
                        stroke="#10b981"
                        strokeDasharray="4,4"
                        strokeWidth="2"
                      />
                      <text
                        x={cWidth - padX - 80}
                        y={targetY - 5}
                        className="text-[9px] font-mono fill-emerald-600 font-bold"
                      >
                        Target: {profile.targetWeight} {profile.weightUnit}
                      </text>
                    </g>
                  )}

                  {/* Area fill for weight */}
                  <defs>
                    <linearGradient id="weightAreaGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.15" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {weightDots.length > 1 && (
                    <path
                      d={`M ${weightDots[0].x} ${cHeight - padY} 
                          L ${weightDots.map(d => `${d.x} ${d.y}`).join(' L ')} 
                          L ${weightDots[weightDots.length - 1].x} ${cHeight - padY} Z`}
                      fill="url(#weightAreaGlow)"
                    />
                  )}

                  {/* Area Line */}
                  {weightPoints && (
                    <polyline
                      fill="none"
                      stroke="#0ea5e9"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={weightPoints}
                      className="drop-shadow-xs"
                    />
                  )}

                  {/* Dot nodes */}
                  {weightDots.map((dot, idx) => (
                    <g key={idx} className="group cursor-pointer">
                      <circle
                        cx={dot.x}
                        cy={dot.y}
                        r="5"
                        className="fill-white stroke-sky-500 stroke-2 hover:r-7 transition-all duration-150"
                      />
                      <text
                        x={dot.x}
                        y={dot.y - 10}
                        textAnchor="middle"
                        className="text-[9px] font-mono font-bold fill-slate-800 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none"
                      >
                        {`${dot.weight} ${profile.weightUnit}`}
                      </text>
                    </g>
                  ))}

                </svg>

                <div className="flex justify-between px-12 mt-2">
                  <span className="text-[9px] font-mono text-slate-400">
                    {new Date(sortedWeights[0].date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                  <span className="text-[9px] font-mono text-slate-300">Bi-Weekly Logs</span>
                  <span className="text-[9px] font-mono text-slate-400">
                    {new Date(sortedWeights[sortedWeights.length - 1].date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-slate-400 text-xs py-10">
                No weigh Logs recorded. Go to the Weight tab or tap "Load Mock Data" to preview weight curves.
              </p>
            )}
          </div>
        </div>

      </div>

      {/* Breakdown Habits Battery Frequency Grid Map */}
      <div className="p-6 bg-white rounded-3xl border border-slate-100/80 shadow-xs">
        <div>
          <h3 className="font-sans font-bold text-slate-800 text-sm flex items-center gap-2">
            <Award className="h-4 w-4 text-emerald-500" /> Individual Habit Execution Consistency
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Calculates how consistently you fully charged each individual battery cell during the selection range.
          </p>
        </div>

        {daysFiltered.length === 0 ? (
          <p className="text-center text-slate-400 text-xs py-10 mt-4 bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
            Please record basic check-ins to unlock consistency metrics.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            
            {/* Prayers battery bar */}
            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-2">
              <div className="flex justify-between items-center text-xs font-sans font-bold text-slate-800">
                <span>5 prayers Checklist</span>
                <span className="font-mono text-indigo-600">{statsBreakdown.prayersPct.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${statsBreakdown.prayersPct}%` }} />
              </div>
              <p className="text-[10px] text-slate-400 font-mono text-right">Integral Daily Commitment</p>
            </div>

            {/* Adhkar battery bar */}
            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-2">
              <div className="flex justify-between items-center text-xs font-sans font-bold text-slate-800">
                <span>Daily Adhkar Devotions</span>
                <span className="font-mono text-teal-600">{statsBreakdown.adhkarPct.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div className="bg-teal-600 h-2 rounded-full" style={{ width: `${statsBreakdown.adhkarPct}%` }} />
              </div>
              <p className="text-[10px] text-slate-400 font-mono text-right">Morning & Evening Devotions</p>
            </div>

            {/* Quran and Tafsir battery bar */}
            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-2">
              <div className="flex justify-between items-center text-xs font-sans font-bold text-slate-800">
                <span>Quran-Tafsir Reflector</span>
                <span className="font-mono text-emerald-600">{statsBreakdown.quranPct.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div className="bg-emerald-600 h-2 rounded-full" style={{ width: `${statsBreakdown.quranPct}%` }} />
              </div>
              <p className="text-[10px] text-slate-400 font-mono text-right">Translation Study Habit</p>
            </div>

            {/* Workout completion bar */}
            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-2">
              <div className="flex justify-between items-center text-xs font-sans font-bold text-slate-800">
                <span>Workout (1 Hr Daily cell)</span>
                <span className="font-mono text-amber-500">
                  {((statsBreakdown.avgWorkoutMins / 60) * 100).toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-amber-500 h-2 rounded-full"
                  style={{ width: `${Math.min(100, (statsBreakdown.avgWorkoutMins / 60) * 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 font-mono text-right">
                Avg: {statsBreakdown.avgWorkoutMins.toFixed(0)}m / 60m
              </p>
            </div>

            {/* Sun Walk completion bar */}
            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-2">
              <div className="flex justify-between items-center text-xs font-sans font-bold text-slate-800">
                <span>Sunshine Vitamin D walk</span>
                <span className="font-mono text-yellow-500">
                  {((statsBreakdown.avgSunWalkMins / 60) * 100).toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-yellow-500 h-2 rounded-full"
                  style={{ width: `${Math.min(100, (statsBreakdown.avgSunWalkMins / 60) * 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 font-mono text-right">
                Avg: {statsBreakdown.avgSunWalkMins.toFixed(0)}m / 60m
              </p>
            </div>

            {/* Languages learning consistency */}
            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-2">
              <div className="flex justify-between items-center text-xs font-sans font-bold text-slate-800">
                <span>Dual Languages practice</span>
                <span className="font-mono text-blue-600">{statsBreakdown.langPracticeDays.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${statsBreakdown.langPracticeDays}%` }} />
              </div>
              <p className="text-[10px] text-slate-400 font-mono text-right">Interactive Vocabulary checkouts</p>
            </div>

            {/* Skill learning consistency */}
            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-2">
              <div className="flex justify-between items-center text-xs font-sans font-bold text-slate-800">
                <span>{profile.skillName || 'Skill study'}</span>
                <span className="font-mono text-fuchsia-600">{statsBreakdown.skillPracticeDays.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div className="bg-fuchsia-600 h-2 rounded-full" style={{ width: `${statsBreakdown.skillPracticeDays}%` }} />
              </div>
              <p className="text-[10px] text-slate-400 font-mono text-right">Learning customized study targets</p>
            </div>

            {/* Hobby consistency */}
            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-2">
              <div className="flex justify-between items-center text-xs font-sans font-bold text-slate-800">
                <span>{profile.hobbyName || 'Hobby practice'}</span>
                <span className="font-mono text-orange-600">{statsBreakdown.hobbyPracticeDays.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                <div className="bg-orange-600 h-2 rounded-full" style={{ width: `${statsBreakdown.hobbyPracticeDays}%` }} />
              </div>
              <p className="text-[10px] text-slate-400 font-mono text-right">Mindful offline balance logs</p>
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
