/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Minus, Plus, Zap } from 'lucide-react';
import { motion } from 'motion/react';

interface MetricBatteryProps {
  value: number; // Current level (e.g., minutes or score)
  max: number; // Capacity (e.g., 60 mins or 5 points)
  label: string;
  icon: React.ReactNode;
  color: 'amber' | 'emerald' | 'rose' | 'amber-orange' | 'sky' | 'indigo' | 'coral' | 'sun';
  unit?: string;
  subtitle?: string;
  isInverse?: boolean; // If true, lower is better (e.g., screen time)
  onIncrement?: () => void;
  onDecrement?: () => void;
  onSetDirect?: (val: number) => void;
  actionsLabel?: string;
  customControls?: React.ReactNode;
}

export default function MetricBattery({
  value,
  max,
  label,
  icon,
  color,
  unit = '',
  subtitle,
  isInverse = false,
  onIncrement,
  onDecrement,
  onSetDirect,
  actionsLabel = '',
  customControls,
}: MetricBatteryProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  
  // Decide battery charging state & health color
  let fillBg = 'bg-emerald-500';
  let glowColor = 'shadow-emerald-500/20';
  let borderCol = 'border-slate-300 dark:border-slate-700';

  if (color === 'amber') {
    fillBg = 'bg-amber-500';
    glowColor = 'shadow-amber-500/20';
  } else if (color === 'rose') {
    fillBg = 'bg-rose-500';
    glowColor = 'shadow-rose-500/20';
  } else if (color === 'amber-orange') {
    fillBg = 'bg-orange-500';
    glowColor = 'shadow-orange-500/20';
  } else if (color === 'sky') {
    fillBg = 'bg-sky-500';
    glowColor = 'shadow-sky-500/20';
  } else if (color === 'indigo') {
    fillBg = 'bg-indigo-500';
    glowColor = 'shadow-indigo-500/20';
  } else if (color === 'coral') {
    // For screw time limit: red when above target, emerald when safe
    const isExceeded = value >= max;
    fillBg = isExceeded ? 'bg-rose-500' : 'bg-emerald-500';
    glowColor = isExceeded ? 'shadow-rose-500/20' : 'shadow-emerald-500/20';
  } else if (color === 'sun') {
    fillBg = 'bg-amber-400';
    glowColor = 'shadow-amber-400/30';
  }

  // Create battery segment markers (e.g., 5 segments)
  const segments = 5;
  const completedSegments = Math.round((percentage / 100) * segments);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="p-5 bg-white rounded-3xl border border-slate-100/80 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between"
      id={`battery-card-${label.toLowerCase().replace(/\s+/g, '-')}`}
    >
      {/* Header Info */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-2xl bg-slate-50 text-slate-700 flex items-center justify-center`}>
            {icon}
          </div>
          <div>
            <h3 className="font-sans font-semibold text-slate-800 text-sm leading-tight">
              {label}
            </h3>
            {subtitle && (
              <p className="text-[11px] font-mono text-slate-400 mt-0.5 uppercase tracking-wider">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Current status value */}
        <div className="text-right">
          <span className="font-mono font-bold text-lg text-slate-800">
            {value}
          </span>
          {max > 0 && (
            <span className="font-mono text-xs text-slate-400 ml-1">
              /{max}{unit}
            </span>
          )}
        </div>
      </div>

      {/* Main Core: Battery Visual representation */}
      <div className="relative flex items-center justify-center py-5">
        <div className="relative w-full max-w-[200px] flex items-center">
          {/* Main Battery Cylinder Body */}
          <div className={`relative flex-1 h-14 bg-slate-100 rounded-2xl border-3 border-slate-200/80 p-1 flex items-center overflow-hidden shadow-inner ${borderCol}`}>
            
            {/* Background glowing layer & Level Filling block */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ type: 'spring', stiffness: 80, damping: 15 }}
              className={`absolute top-0.5 bottom-0.5 left-0.5 rounded-xl ${fillBg} opacity-85 ${glowColor} shadow-lg`}
            />

            {/* Segment separators inside the battery container to make it look "digital-analog" (the classic vertical divisions) */}
            <div className="absolute inset-0 flex justify-between px-1.5 pointer-events-none">
              {[...Array(segments - 1)].map((_, i) => (
                <div
                  key={i}
                  className="w-[2px] h-full bg-white/20 z-10"
                />
              ))}
            </div>

            {/* Lightning Zap overlay when fully charged */}
            {percentage >= 99 && (
              <motion.div
                animate={{ scale: [0.9, 1.1, 0.9] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
              >
                <Zap className="h-5 w-5 text-white fill-white/20 filter drop-shadow-md" />
              </motion.div>
            )}
          </div>

          {/* Battery Positive Terminal Tip (the classic nipple design) */}
          <div className="w-2.5 h-6 bg-slate-300 dark:bg-slate-400 rounded-r-md -ml-0.5 border-y-2 border-r-2 border-slate-300" />
        </div>
      </div>

      {/* Controller Buttons / Action Pads */}
      <div className="mt-2 flex flex-col gap-2">
        {customControls ? (
          customControls
        ) : (
          <div className="flex items-center justify-between gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
            {onDecrement && (
              <button
                type="button"
                onClick={onDecrement}
                className="p-1.5 rounded-xl bg-white hover:bg-slate-200 border border-slate-150 text-slate-600 transition-all shadow-xs flex items-center justify-center cursor-pointer active:scale-95"
                title="Decrease"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
            )}

            <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400 text-center flex-1">
              {actionsLabel || `${percentage.toFixed(0)}% Charged`}
            </span>

            {onIncrement && (
              <button
                type="button"
                onClick={onIncrement}
                className="p-1.5 rounded-xl bg-white hover:bg-slate-200 border border-slate-150 text-slate-600 transition-all shadow-xs flex items-center justify-center cursor-pointer active:scale-95"
                title="Increase"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Preset levels quick-charge list (only shown if direct setter function exists) */}
        {onSetDirect && (
          <div className="flex items-center justify-center gap-1.5 mt-1">
            {[0, 0.25, 0.5, 0.75, 1].map((pFactor) => {
              const val = Math.round(max * pFactor);
              const isActive = value === val;
              return (
                <button
                  key={pFactor}
                  type="button"
                  onClick={() => onSetDirect(val)}
                  className={`px-1.5 py-0.5 text-[9px] font-mono rounded-lg transition-all border ${
                    isActive
                      ? 'bg-slate-800 text-white border-slate-800'
                      : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {pFactor === 0 ? '0' : pFactor === 1 ? 'Full' : `${pFactor * 100}%`}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}
