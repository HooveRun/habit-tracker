/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { WeightEntry, UserProfile } from '../types';
import { Calendar, TrendingDown, Trash2, Plus, Landmark, Scale, ChevronDown, CheckCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface WeightSectionProps {
  entries: WeightEntry[];
  profile: UserProfile;
  onAddEntry: (weight: number, notes: string, date: string) => void;
  onDeleteEntry: (id: string) => void;
  onUpdateTargetWeight: (weight: number | null) => void;
  onToggleUnit: () => void;
}

export default function WeightSection({
  entries,
  profile,
  onAddEntry,
  onDeleteEntry,
  onUpdateTargetWeight,
  onToggleUnit,
}: WeightSectionProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [weightInput, setWeightInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [dateInput, setDateInput] = useState(new Date().toISOString().split('T')[0]);
  const [targetInput, setTargetInput] = useState(profile.targetWeight?.toString() || '');
  const [isEditingTarget, setIsEditingTarget] = useState(false);

  // Sorting weight entries chronologically for trends
  const sortedEntries = [...entries].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Reverse list for showing in the logs (latest first)
  const logsList = [...entries].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const startingWeight = sortedEntries.length > 0 ? sortedEntries[0].weight : 0;
  const currentWeight = sortedEntries.length > 0 ? sortedEntries[sortedEntries.length - 1].weight : 0;
  const diff = startingWeight && currentWeight ? (currentWeight - startingWeight) : 0;

  // Compute days left for next weigh-in
  // Weight is tracked every 2 weeks (14 days). Let's calculate days since the latest log.
  let daysSinceLastLog = 0;
  let daysUntilNextLog = 14;
  let nextCheckInDateStr = '';

  if (sortedEntries.length > 0) {
    const latestLogDate = new Date(sortedEntries[sortedEntries.length - 1].date);
    const today = new Date();
    // Clear time factors
    latestLogDate.setHours(0,0,0,0);
    today.setHours(0,0,0,0);
    
    const msDiff = today.getTime() - latestLogDate.getTime();
    daysSinceLastLog = Math.floor(msDiff / (1000 * 60 * 60 * 24));
    daysUntilNextLog = Math.max(0, 14 - daysSinceLastLog);
    
    // Compute exact next check in calendar string
    const nextLogDate = new Date(latestLogDate);
    nextLogDate.setDate(nextLogDate.getDate() + 14);
    nextCheckInDateStr = nextLogDate.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } else {
    // No entries yet
    const nextLogDate = new Date();
    nextLogDate.setDate(nextLogDate.getDate() + 14);
    nextCheckInDateStr = nextLogDate.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  // Handle form submissions
  const handleAddWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(weightInput);
    if (!isNaN(w) && w > 0) {
      onAddEntry(w, notesInput, dateInput);
      setWeightInput('');
      setNotesInput('');
      setShowAddForm(false);
    }
  };

  const handleUpdateTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const tw = parseFloat(targetInput);
    if (!isNaN(tw) && tw > 0) {
      onUpdateTargetWeight(tw);
      setIsEditingTarget(false);
    } else if (targetInput === '') {
      onUpdateTargetWeight(null);
      setIsEditingTarget(false);
    }
  };

  // SVG Chart calculation parameters
  const chartHeight = 150;
  const chartWidth = 500;
  const paddingX = 40;
  const paddingY = 25;

  let sparklinePoints = '';
  let gridLines: { y: number; label: string }[] = [];
  let dotCoords: { x: number; y: number; entry: WeightEntry }[] = [];

  if (sortedEntries.length > 1) {
    const weights = sortedEntries.map((e) => e.weight);
    const maxWeight = Math.max(...weights);
    const minWeight = Math.min(...weights);
    const rangeWeight = maxWeight - minWeight === 0 ? 10 : maxWeight - minWeight;

    // Expand bounds by a small margin for padding
    const yMax = maxWeight + rangeWeight * 0.15;
    const yMin = Math.max(0, minWeight - rangeWeight * 0.15);
    const yRange = yMax - yMin;

    const times = sortedEntries.map((e) => new Date(e.date).getTime());
    const minTime = Math.min(...times);
    const maxTime = Math.max(...times);
    const rangeTime = maxTime - minTime === 0 ? 10 : maxTime - minTime;

    // Grid lines calculation
    gridLines = [
      { y: paddingY, label: yMax.toFixed(1) },
      { y: chartHeight / 2, label: (yMin + yRange / 2).toFixed(1) },
      { y: chartHeight - paddingY, label: yMin.toFixed(1) },
    ];

    // Compute coordinate mapping to visual viewport
    dotCoords = sortedEntries.map((entry) => {
      const entryTime = new Date(entry.date).getTime();
      const entryWeight = entry.weight;

      const normX = times.length > 1 ? (entryTime - minTime) / rangeTime : 0.5;
      const normY = (entryWeight - yMin) / yRange;

      const x = paddingX + normX * (chartWidth - paddingX * 2);
      const y = chartHeight - paddingY - normY * (chartHeight - paddingY * 2);

      return { x, y, entry };
    });

    sparklinePoints = dotCoords.map((coord) => `${coord.x},${coord.y}`).join(' ');
  }

  // Calculate target progress
  let targetProgressPct = 0;
  if (profile.targetWeight && startingWeight && currentWeight) {
    const totalToLose = startingWeight - profile.targetWeight;
    if (totalToLose > 0) {
      const lostSoFar = startingWeight - currentWeight;
      targetProgressPct = Math.min(100, Math.max(0, (lostSoFar / totalToLose) * 100));
    } else if (totalToLose < 0) { // Muscle gain scenario
      const gainedSoFar = currentWeight - startingWeight;
      targetProgressPct = Math.min(100, Math.max(0, (gainedSoFar / Math.abs(totalToLose)) * 100));
    } else {
      targetProgressPct = 100;
    }
  }

  return (
    <div className="space-y-6" id="weight-section-root">
      
      {/* 2-Week Progress Header Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Scheduled check-in module */}
        <div className="p-5 bg-white rounded-3xl border border-slate-100/80 shadow-xs flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 h-24 w-24 bg-sky-50 rounded-full -mr-8 -mt-8 -z-0 opacity-40" />
          <div className="z-10">
            <h4 className="text-xs font-mono text-slate-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-sky-500" /> Bi-Weekly Weigh-In
            </h4>
            <div className="mt-1">
              {daysUntilNextLog === 0 ? (
                <div className="space-y-1">
                  <span className="bg-sky-100 text-sky-800 text-[10px] px-2 py-0.5 rounded-full font-mono font-bold animate-pulse inline-block">
                    DUE TODAY
                  </span>
                  <p className="text-sm font-sans font-medium text-slate-800 mt-1">
                    Ready for your bi-weekly log!
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <span className="font-mono text-3xl font-extrabold text-slate-800">
                    {daysUntilNextLog}
                  </span>
                  <span className="font-mono text-xs text-slate-400 ml-1">days left</span>
                  <p className="text-xs text-slate-500 mt-1">
                    Scheduled: <span className="font-mono font-semibold">{nextCheckInDateStr}</span>
                  </p>
                </div>
              )}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-50 z-10">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="w-full py-1.5 px-3 rounded-2xl bg-sky-50 text-sky-600 border border-sky-100 hover:bg-sky-100 text-xs font-sans font-semibold flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" /> Log Weight
            </button>
          </div>
        </div>

        {/* Starting Vs Current */}
        <div className="p-5 bg-white rounded-3xl border border-slate-100/80 shadow-xs flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-mono text-slate-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Scale className="h-3.5 w-3.5 text-slate-400" /> Current Check-in
            </h4>
            <div className="flex items-baseline justify-between mt-1">
              <div>
                <p className="font-mono text-3xl font-extrabold text-slate-800">
                  {currentWeight ? `${currentWeight} ${profile.weightUnit}` : '--'}
                </p>
                <div className="text-[11px] text-slate-400 mt-1">
                  Started at {startingWeight ? `${startingWeight} ${profile.weightUnit}` : '--'}
                </div>
              </div>
              <button
                onClick={onToggleUnit}
                className="px-2 py-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 rounded-lg text-[10px] font-mono tracking-widest uppercase cursor-pointer"
                title="Toggle Weight Unit"
              >
                {profile.weightUnit}
              </button>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-50 text-xs text-slate-500 flex items-center justify-between">
            <span>Total logged checks:</span>
            <span className="font-mono font-bold text-slate-700">{entries.length}</span>
          </div>
        </div>

        {/* Change stats */}
        <div className="p-5 bg-white rounded-3xl border border-slate-100/80 shadow-xs flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-mono text-slate-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <TrendingDown className="h-3.5 w-3.5 text-rose-400" /> Weight Progress
            </h4>
            <div className="mt-1">
              {diff !== 0 ? (
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className={`font-mono text-3xl font-extrabold ${diff < 0 ? 'text-emerald-600' : 'text-slate-700'}`}>
                      {diff > 0 ? `+${diff.toFixed(1)}` : `${diff.toFixed(1)}`}
                    </span>
                    <span className="font-sans text-xs text-slate-400 mt-1">{profile.weightUnit}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {diff < 0 ? '👍 Downward health progression!' : 'Weight stabilized / muscle gained'}
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <span className="font-mono text-2xl font-bold text-slate-400">0.0</span>
                  <p className="text-xs text-slate-400">Keep tracking over 2-week bounds.</p>
                </div>
              )}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-50 text-xs text-slate-500 flex justify-between items-center">
            <span>Latest logs spacing:</span>
            <span className="font-mono font-bold text-slate-700">14 days preset</span>
          </div>
        </div>

        {/* Target Weight */}
        <div className="p-5 bg-white rounded-3xl border border-slate-100/80 shadow-xs flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-mono text-slate-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <CheckCircle className="h-3.5 w-3.5 text-emerald-500" /> Target Weight
            </h4>
            <div className="mt-1">
              {isEditingTarget ? (
                <form onSubmit={handleUpdateTarget} className="flex gap-1 items-center">
                  <input
                    type="number"
                    step="0.1"
                    min="30"
                    max="300"
                    value={targetInput}
                    onChange={(e) => setTargetInput(e.target.value)}
                    placeholder="70"
                    className="w-16 px-1.5 py-0.5 text-xs border border-slate-300 rounded-md font-mono"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="px-2 py-0.5 bg-slate-800 text-white text-[10px] uppercase font-mono rounded hover:bg-slate-700 cursor-pointer"
                  >
                    Set
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingTarget(false)}
                    className="text-[10px] text-slate-400 font-mono"
                  >
                    X
                  </button>
                </form>
              ) : (
                <div className="flex items-baseline justify-between">
                  <div>
                    <p className="font-mono text-3xl font-extrabold text-slate-800">
                      {profile.targetWeight ? `${profile.targetWeight} ${profile.weightUnit}` : 'Not Set'}
                    </p>
                    {profile.targetWeight && currentWeight && (
                      <p className="text-[11px] text-slate-500 mt-1">
                        {Math.abs(currentWeight - profile.targetWeight).toFixed(1)} {profile.weightUnit} to go ({targetProgressPct.toFixed(0)}% goal progress)
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      setTargetInput(profile.targetWeight?.toString() || '');
                      setIsEditingTarget(true);
                    }}
                    className="text-[10px] text-sky-500 font-mono hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-50 flex items-center gap-2">
            {profile.targetWeight ? (
              <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-emerald-500 h-1.5 rounded-full"
                  style={{ width: `${targetProgressPct}%` }}
                />
              </div>
            ) : (
              <span className="text-[10px] text-slate-400 font-mono">Define destination to unlock bar</span>
            )}
          </div>
        </div>

      </div>

      {/* Dynamic Slide down Add Weight Log Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleAddWeight} className="p-5 bg-sky-50/50 rounded-3xl border border-sky-100/50 space-y-4">
              <h3 className="text-sm font-sans font-bold text-slate-800 flex items-center gap-2">
                <Scale className="h-4 w-4 text-sky-500" /> Log Weight Check-In
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Weight ({profile.weightUnit})
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    placeholder="e.g. 74.5"
                    className="w-full px-3 py-2 bg-white rounded-2xl border border-slate-200 text-slate-800 font-mono text-sm focus:outline-hidden focus:border-sky-400"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Log Date
                  </label>
                  <input
                    type="date"
                    required
                    value={dateInput}
                    onChange={(e) => setDateInput(e.target.value)}
                    className="w-full px-3 py-2 bg-white rounded-2xl border border-slate-200 text-slate-800 font-mono text-sm focus:outline-hidden focus:border-sky-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1">
                    Journal / Notes
                  </label>
                  <input
                    type="text"
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    placeholder="e.g. After morning stretch, feeling light!"
                    className="w-full px-3 py-2 bg-white rounded-2xl border border-slate-200 text-slate-800 text-sm focus:outline-hidden focus:border-sky-400"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 text-xs font-sans">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="py-1.5 px-3 rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-1.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold cursor-pointer"
                >
                  Save Weigh-in
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SVG Trend Graph and Table Columns Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* SVG Sparkline Graph (Left Column, span 7) */}
        <div className="lg:col-span-7 p-5 bg-white rounded-3xl border border-slate-100/80 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-sans font-bold text-slate-800 text-sm mb-1">
              Bi-Weekly Trend Timeline
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Visualizes Weight swings across bi-weekly schedule check-ins.
            </p>
          </div>

          <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 flex items-center justify-center">
            {sortedEntries.length > 1 ? (
              <div className="w-full h-full relative">
                <svg
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  className="w-full h-full overflow-visible"
                >
                  {/* Grid Lines */}
                  {gridLines.map((line, idx) => (
                    <g key={idx}>
                      <line
                        x1={paddingX}
                        y1={line.y}
                        x2={chartWidth - paddingX}
                        y2={line.y}
                        stroke="#f1f5f9"
                        strokeWidth="1.5"
                      />
                      <text
                        x={paddingX - 10}
                        y={line.y + 4}
                        textAnchor="end"
                        className="text-[9px] font-mono fill-slate-400"
                      >
                        {line.label}
                      </text>
                    </g>
                  ))}

                  {/* Gradient Area under trend curve */}
                  <defs>
                    <linearGradient id="weightGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  
                  {/* Fill Area */}
                  {dotCoords.length > 1 && (
                    <path
                      d={`M ${dotCoords[0].x} ${chartHeight - paddingY} 
                          L ${dotCoords.map((c) => `${c.x} ${c.y}`).join(' L ')} 
                          L ${dotCoords[dotCoords.length - 1].x} ${chartHeight - paddingY} Z`}
                      fill="url(#weightGlow)"
                    />
                  )}

                  {/* Trend Path Line */}
                  <polyline
                    fill="none"
                    stroke="#0ea5e9"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={sparklinePoints}
                    className="drop-shadow-sm"
                  />

                  {/* Connection lines / points */}
                  {dotCoords.map((coord, idx) => (
                    <g key={idx} className="group cursor-pointer">
                      <circle
                        cx={coord.x}
                        cy={coord.y}
                        r="5"
                        className="fill-white stroke-sky-500 stroke-2 hover:r-7 transition-all duration-150"
                      />
                      {/* Floating tooltip labels on nodes */}
                      <text
                        x={coord.x}
                        y={coord.y - 10}
                        textAnchor="middle"
                        className="text-[9px] font-mono font-bold fill-slate-800 opacity-0 group-hover:opacity-100 bg-slate-900 transition-opacity duration-200 pointer-events-none"
                      >
                        {coord.entry.weight}
                      </text>
                    </g>
                  ))}
                </svg>
                {/* Labels along X axis */}
                <div className="flex justify-between px-10 mt-2">
                  <span className="text-[10px] font-mono text-slate-400">
                    {new Date(sortedEntries[0].date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                  <span className="text-[10px] font-mono text-slate-300">Bi-Weekly Record Interval</span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {new Date(sortedEntries[sortedEntries.length - 1].date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-sm text-slate-400 font-sans">
                  Need at least 2 logs to draw the trend timeline.
                </p>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="mt-3 px-3 py-1.5 bg-slate-800 text-white rounded-xl text-xs font-sans hover:bg-slate-700 transition"
                >
                  Log first entries
                </button>
              </div>
            )}
          </div>
          
          <div className="mt-4 flex gap-2 p-3 bg-indigo-50/50 rounded-2xl border border-indigo-100 text-indigo-700 text-xs text-left leading-relaxed">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              <strong>Rafaahiya Philosophy:</strong> Weight fluctuates day to day. We intentionally track every **2 weeks** to filter out standard hydration noise and keep your mind focused on healthy lifestyle habits.
            </span>
          </div>

        </div>

        {/* Weight Log Records List (Right Column, span 5) */}
        <div className="lg:col-span-5 p-5 bg-white rounded-3xl border border-slate-100/80 shadow-xs flex flex-col justify-between max-h-[360px] overflow-hidden">
          <div>
            <h3 className="font-sans font-bold text-slate-800 text-sm mb-1">
              Check-In History List
            </h3>
            <p className="text-xs text-slate-400 mb-3">
              Manage previous record cards.
            </p>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {logsList.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs">
                No weighed logs recorded yet.
              </div>
            ) : (
              logsList.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3 bg-slate-50/50 hover:bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-white border border-slate-100 text-slate-500 font-mono text-[10px] font-bold text-center">
                      {new Date(entry.date).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </div>
                    <div>
                      <p className="font-mono font-bold text-slate-700 text-sm">
                        {entry.weight} {profile.weightUnit}
                      </p>
                      {entry.notes && (
                        <p className="text-[11px] text-slate-400 italic truncate max-w-[200px]">
                          "{entry.notes}"
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <button
                    onClick={() => onDeleteEntry(entry.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                    title="Delete log"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
