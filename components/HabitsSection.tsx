/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { DailyHabitState, UserProfile, TodoItem } from '../types';
import MetricBattery from './MetricBattery';
import { 
  Compass, Book, Globe2, Sparkles, Brain, Dumbbell, 
  Sun, Monitor, ShieldAlert, Heart, Trophy, CheckSquare, 
  Square, CheckCircle, Flame, Plus, Trash2, Edit2, Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HabitsSectionProps {
  currentDayState: DailyHabitState;
  profile: UserProfile;
  onUpdateState: (newState: Partial<DailyHabitState>) => void;
  onGrantXp: (amount: number) => void;
}

export default function HabitsSection({
  currentDayState,
  profile,
  onUpdateState,
  onGrantXp,
}: HabitsSectionProps) {
  // Local state for adding a todo item
  const [todoInput, setTodoInput] = useState('');
  
  // Local state for customizing names (3 skills, 2 hobbies)
  const [editingSkillIdx, setEditingSkillIdx] = useState<number | null>(null);
  const [skillInputs, setSkillInputs] = useState<string[]>(
    profile.skillNames || ['Coding & Dev', 'Touch Typing', 'Logic Games']
  );

  const [editingHobbyIdx, setEditingHobbyIdx] = useState<number | null>(null);
  const [hobbyInputs, setHobbyInputs] = useState<string[]>(
    profile.hobbyNames || ['Coffee Sketching', 'Audiobook Walks']
  );

  const [isEditingLangs, setIsEditingLangs] = useState(false);
  const [lang1Input, setLang1Input] = useState(profile.languagesConfig[0] || 'Language 1');
  const [lang2Input, setLang2Input] = useState(profile.languagesConfig[1] || 'Language 2');

  // Sync state values when profile changes
  useEffect(() => {
    if (profile.skillNames) {
      setSkillInputs(profile.skillNames);
    }
    if (profile.hobbyNames) {
      setHobbyInputs(profile.hobbyNames);
    }
  }, [profile]);

  // Triggered when any prayer is clicked
  const togglePrayer = (index: number) => {
    const nextPrayers = [...currentDayState.prayers];
    const prevVal = nextPrayers[index];
    nextPrayers[index] = !prevVal;
    
    onUpdateState({ prayers: nextPrayers });
    
    // Reward XP on check-in
    if (!prevVal) {
      onGrantXp(15);
    }
  };

  // Triggered when an adhkar session is clicked
  const toggleAdhkar = (index: number) => {
    const nextAdhkar = [...currentDayState.adhkar];
    const prevVal = nextAdhkar[index];
    nextAdhkar[index] = !prevVal;
    
    onUpdateState({ adhkar: nextAdhkar });
    
    if (!prevVal) {
      onGrantXp(20);
    }
  };

  // Adding a todo item
  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!todoInput.trim()) return;
    
    const newTodo: TodoItem = {
      id: Date.now().toString(),
      text: todoInput.trim(),
      completed: false
    };

    onUpdateState({ todos: [...currentDayState.todos, newTodo] });
    setTodoInput('');
  };

  // Toggle todo
  const toggleTodo = (id: string) => {
    const updatedTodos = currentDayState.todos.map(todo => {
      if (todo.id === id) {
        const nextCompleted = !todo.completed;
        if (nextCompleted) onGrantXp(10); // Reward completing task
        return { ...todo, completed: nextCompleted };
      }
      return todo;
    });
    onUpdateState({ todos: updatedTodos });
  };

  // Delete todo
  const deleteTodo = (id: string) => {
    onUpdateState({
      todos: currentDayState.todos.filter(todo => todo.id !== id)
    });
  };

  // Save Config renaming
  const handleSaveSkillConfig = (idx: number) => {
    const nextNames = [...(profile.skillNames || ['Coding & Dev', 'Touch Typing', 'Logic Games'])];
    nextNames[idx] = (skillInputs[idx] || '').trim() || `Skill ${idx + 1}`;
    profile.skillNames = nextNames;

    // Sync active names in daily state skills config
    const nextSkills = currentDayState.skills ? [...currentDayState.skills] : [];
    while (nextSkills.length < 3) {
      nextSkills.push({ name: `Skill ${nextSkills.length + 1}`, completed: false });
    }
    if (nextSkills[idx]) {
      nextSkills[idx].name = nextNames[idx];
    }
    onUpdateState({ skills: nextSkills });
    setEditingSkillIdx(null);
  };

  const handleSaveHobbyConfig = (idx: number) => {
    const nextNames = [...(profile.hobbyNames || ['Coffee Sketching', 'Audiobook Walks'])];
    nextNames[idx] = (hobbyInputs[idx] || '').trim() || `Hobby ${idx + 1}`;
    profile.hobbyNames = nextNames;

    // Sync active names in daily state hobbies config
    const nextHobbies = currentDayState.hobbies ? [...currentDayState.hobbies] : [];
    while (nextHobbies.length < 2) {
      nextHobbies.push({ name: `Hobby ${nextHobbies.length + 1}`, completed: false });
    }
    if (nextHobbies[idx]) {
      nextHobbies[idx].name = nextNames[idx];
    }
    onUpdateState({ hobbies: nextHobbies });
    setEditingHobbyIdx(null);
  };

  const handleSaveLangsConfig = () => {
    profile.languagesConfig = [
      lang1Input.trim() || 'Language 1',
      lang2Input.trim() || 'Language 2'
    ];
    // Sync active names in daily state languages config
    const nextLangs = [...currentDayState.languages];
    if (nextLangs[0]) nextLangs[0].name = profile.languagesConfig[0];
    if (nextLangs[1]) nextLangs[1].name = profile.languagesConfig[1];
    onUpdateState({ languages: nextLangs });
    setIsEditingLangs(false);
  };

  // Prayers details
  const prayerNames = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const completedPrayersCount = currentDayState.prayers.filter(Boolean).length;

  // Adhkar details
  const adhkarLabels = ['Morning Session', 'Evening Session'];
  const completedAdhkarCount = currentDayState.adhkar.filter(Boolean).length;

  // Calculate To-Do Progress
  const totalTodos = currentDayState.todos.length;
  const completedTodos = currentDayState.todos.filter(t => t.completed).length;
  const todoProgressPct = totalTodos > 0 ? (completedTodos / totalTodos) * 100 : 0;

  // Skills details
  const activeSkillsList = currentDayState.skills || [
    { name: profile.skillNames?.[0] || 'Coding & Dev', completed: false },
    { name: profile.skillNames?.[1] || 'Touch Typing', completed: false },
    { name: profile.skillNames?.[2] || 'Logic Games', completed: false }
  ];

  // Hobbies details
  const activeHobbiesList = currentDayState.hobbies || [
    { name: profile.hobbyNames?.[0] || 'Coffee Sketching', completed: false },
    { name: profile.hobbyNames?.[1] || 'Audiobook Walks', completed: false }
  ];

  // Completion toggles
  const toggleSkillCompletion = (idx: number) => {
    const nextSkills = [...activeSkillsList];
    const prevVal = nextSkills[idx]?.completed || false;
    nextSkills[idx] = { ...nextSkills[idx], completed: !prevVal };
    onUpdateState({ skills: nextSkills });
    if (!prevVal) {
      onGrantXp(15);
    }
  };

  const toggleHobbyCompletion = (idx: number) => {
    const nextHobbies = [...activeHobbiesList];
    const prevVal = nextHobbies[idx]?.completed || false;
    nextHobbies[idx] = { ...nextHobbies[idx], completed: !prevVal };
    onUpdateState({ hobbies: nextHobbies });
    if (!prevVal) {
      onGrantXp(15);
    }
  };

  // Moral Tracker Calculations
  const handleUpdateMoral = (index: number, nextScore: number) => {
    const updatedQualities = [...currentDayState.moralQualities];
    updatedQualities[index] = {
      ...updatedQualities[index],
      score: Math.min(5, Math.max(0, nextScore))
    };
    onUpdateState({ moralQualities: updatedQualities });
    onGrantXp(5); // Small moral reflection rewards
  };

  return (
    <div className="space-y-8" id="habits-section-root">
      
      {/* 4 Core Sectors Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* ROW 1 COLUMN 1: Spiritual Radiance Group */}
        <div className="p-6 bg-white rounded-3xl border border-slate-100/80 shadow-xs flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-sans font-bold text-slate-800 text-base flex items-center gap-2">
                  <Compass className="h-5 w-5 text-indigo-500" /> Spiritual Radiance
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Nurture connections, peace, and sacred reflection.
                </p>
              </div>
              <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-lg">
                Daily Core
              </span>
            </div>

            {/* 1. 5 Prayers (Interactive Checklist) */}
            <div className="p-4 bg-indigo-50/30 rounded-2xl border border-indigo-100/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wide">
                  1. Prayers Interval Checklist
                </span>
                <span className="text-xs font-mono font-semibold text-indigo-700 bg-white px-2 py-0.5 rounded-md border border-indigo-100">
                  {completedPrayersCount}/5 Prayers Complete
                </span>
              </div>
              
              <div className="grid grid-cols-5 gap-2">
                {prayerNames.map((name, idx) => {
                  const isDone = currentDayState.prayers[idx];
                  return (
                    <button
                      key={idx}
                      onClick={() => togglePrayer(idx)}
                      className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl cursor-pointer border transition-all ${
                        isDone
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/10'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      <span className="text-[9px] font-mono tracking-widest uppercase mb-1">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-sans font-bold">
                        {name}
                      </span>
                      <div className={`mt-2 h-1.5 w-1.5 rounded-full ${isDone ? 'bg-white' : 'bg-slate-300'}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Adhkar Sessions */}
            <div className="p-4 bg-teal-50/20 rounded-2xl border border-teal-100/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wide">
                  2. Adhkar Recitation Sessions
                </span>
                <span className="text-xs font-mono font-semibold text-teal-700 bg-white px-2 py-0.5 rounded-md border border-teal-100">
                  {completedAdhkarCount}/2 Daily Devotions
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                {adhkarLabels.map((lbl, idx) => {
                  const isDone = currentDayState.adhkar[idx];
                  return (
                    <button
                      key={idx}
                      onClick={() => toggleAdhkar(idx)}
                      className={`flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-all ${
                        isDone
                          ? 'bg-teal-600 text-white border-teal-600 shadow-sm shadow-teal-600/10'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-teal-300'
                      }`}
                    >
                      <span className="text-xs font-sans font-semibold">
                        {lbl}
                      </span>
                      <div className={`h-4 w-4 rounded-md flex items-center justify-center ${isDone ? 'bg-white text-teal-600' : 'border border-slate-300'}`}>
                        {isDone && <Check className="h-3.5 w-3.5 stroke-3" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Quran & Tafsir */}
            <div className="p-4 bg-emerald-50/10 rounded-2xl border border-slate-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                  <Book className="h-4 w-4" />
                </div>
                <div>
                  <span className="block text-xs font-mono font-bold text-slate-700 uppercase tracking-wide">
                    3. Quran-Tafsir Study
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Daily reading, translation, and reflecting Tafsir.
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  const nextVal = !currentDayState.quranTafsir;
                  onUpdateState({ quranTafsir: nextVal });
                  if (nextVal) onGrantXp(25); // Premium reflection rewards
                }}
                className={`py-2 px-4 rounded-xl font-mono text-xs font-bold border transition-all cursor-pointer ${
                  currentDayState.quranTafsir
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
                }`}
              >
                {currentDayState.quranTafsir ? 'COMPLETE' : 'LOG READ'}
              </button>
            </div>

          </div>
        </div>

        {/* ROW 1 COLUMN 2: Mind & To-Do Group */}
        <div className="p-6 bg-white rounded-3xl border border-slate-100/80 shadow-xs flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-sans font-bold text-slate-800 text-base flex items-center gap-2">
                  <Brain className="h-5 w-5 text-sky-500" /> Mind & Reflection Goals
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Finish tasks, languages, skills, and beloved hobbies.
                </p>
              </div>
              <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-2 py-0.5 bg-sky-50 text-sky-600 rounded-lg">
                Growth Center
              </span>
            </div>

            {/* A. Languages Config & Checklist */}
            <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wide flex items-center gap-1.5">
                  <Globe2 className="h-3.5 w-3.5 text-blue-500" /> Dual-Language Practice
                </span>
                <button
                  onClick={() => setIsEditingLangs(!isEditingLangs)}
                  className="text-[10px] text-sky-500 font-mono hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {isEditingLangs ? 'Close' : <><Edit2 className="h-2.5 w-2.5" /> Rename</>}
                </button>
              </div>

              {isEditingLangs ? (
                <div className="p-2.5 bg-white border border-slate-200 rounded-xl space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={lang1Input}
                      onChange={(e) => setLang1Input(e.target.value)}
                      placeholder="Language 1"
                      className="px-2 py-1 text-xs border border-slate-200 rounded font-sans focus:outline-hidden focus:border-sky-400"
                    />
                    <input
                      type="text"
                      value={lang2Input}
                      onChange={(e) => setLang2Input(e.target.value)}
                      placeholder="Language 2"
                      className="px-2 py-1 text-xs border border-slate-200 rounded font-sans focus:outline-hidden focus:border-sky-400"
                    />
                  </div>
                  <button
                    onClick={handleSaveLangsConfig}
                    className="w-full py-1 text-xs bg-slate-800 hover:bg-slate-700 text-white rounded font-mono font-bold cursor-pointer"
                  >
                    Confirm Names
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {currentDayState.languages.map((lang, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        const updated = [...currentDayState.languages];
                        const prevVal = updated[idx].completed;
                        updated[idx] = { ...updated[idx], completed: !prevVal };
                        onUpdateState({ languages: updated });
                        if (!prevVal) onGrantXp(15);
                      }}
                      className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all ${
                        lang.completed
                          ? 'bg-blue-50/50 border-blue-200 text-blue-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className={`h-2 w-2 rounded-full ${lang.completed ? 'bg-blue-500' : 'bg-slate-300'}`} />
                        <span className="text-xs font-sans font-bold max-w-[80px] truncate">{lang.name}</span>
                      </div>
                      <div className={`h-4 w-4 rounded-full flex items-center justify-center ${lang.completed ? 'bg-blue-600 text-white' : 'border border-slate-300'}`}>
                        {lang.completed && <Check className="h-2.5 w-2.5" />}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* B. Customized Skill and Hobby Grid */}
            <div className="space-y-4">
              
              {/* Skills Widget (3 renameable skills) */}
              <div className="p-4 bg-fuchsia-50/25 rounded-2xl border border-fuchsia-100/40 space-y-3">
                <div className="flex items-center justify-between border-b border-fuchsia-100/50 pb-2">
                  <div className="text-xs font-mono font-bold text-slate-705 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-fuchsia-500" /> Skill Boosters (3 Options)
                  </div>
                  <span className="text-[10px] font-mono text-fuchsia-600 bg-white px-2 py-0.5 rounded border border-fuchsia-100">
                    {activeSkillsList.filter(s => s.completed).length}/3 Done
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {activeSkillsList.map((skill, idx) => {
                    const isEditing = editingSkillIdx === idx;
                    return (
                      <div key={idx} className="flex items-center gap-2">
                        {isEditing ? (
                          <div className="flex items-center gap-1 w-full bg-white border border-fuchsia-200 rounded-xl p-1 shadow-2xs">
                            <input
                              type="text"
                              value={skillInputs[idx] || ''}
                              onChange={(e) => {
                                const nextVal = [...skillInputs];
                                nextVal[idx] = e.target.value;
                                setSkillInputs(nextVal);
                              }}
                              className="flex-1 px-2.5 py-1 text-xs font-sans text-slate-700 focus:outline-hidden"
                              placeholder={`Skill ${idx + 1}`}
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveSkillConfig(idx)}
                              className="p-1 text-emerald-600 hover:bg-emerald-50 rounded-lg cursor-pointer"
                              title="Save Skill Title"
                            >
                              <Check className="h-4 w-4 stroke-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 w-full justify-between p-2 bg-white rounded-xl border border-slate-150 hover:border-fuchsia-250 transition-all shadow-2xs">
                            <button
                              type="button"
                              onClick={() => toggleSkillCompletion(idx)}
                              className={`flex items-center gap-2.5 flex-1 text-left cursor-pointer`}
                            >
                              <div className={`h-4.5 w-4.5 rounded-full flex items-center justify-center ${
                                skill.completed 
                                  ? 'bg-fuchsia-600 text-white animate-pulse' 
                                  : 'border-2 border-slate-300'
                              }`}>
                                {skill.completed && <Check className="h-2.5 w-2.5 stroke-3" />}
                              </div>
                              <span className={`text-xs font-sans font-bold transition-all ${
                                skill.completed ? 'text-fuchsia-700 line-through' : 'text-slate-700'
                              }`}>
                                {skill.name}
                              </span>
                            </button>
                            
                            <button
                              type="button"
                              onClick={() => setEditingSkillIdx(idx)}
                              className="text-[10px] text-fuchsia-400 hover:text-fuchsia-600 px-1.5 py-0.5 rounded hover:bg-fuchsia-50/50 cursor-pointer"
                            >
                              Rename
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Hobbies Widget (2 renameable hobbies) */}
              <div className="p-4 bg-orange-50/20 rounded-2xl border border-orange-100/30 space-y-3">
                <div className="flex items-center justify-between border-b border-orange-100/50 pb-2">
                  <div className="text-xs font-mono font-bold text-slate-705 uppercase tracking-wider flex items-center gap-1.5">
                    <Trophy className="h-3.5 w-3.5 text-orange-500" /> Mindful Hobbies (2 Options)
                  </div>
                  <span className="text-[10px] font-mono text-orange-600 bg-white px-2 py-0.5 rounded border border-orange-100">
                    {activeHobbiesList.filter(h => h.completed).length}/2 Done
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {activeHobbiesList.map((hobby, idx) => {
                    const isEditing = editingHobbyIdx === idx;
                    return (
                      <div key={idx} className="flex items-center gap-2">
                        {isEditing ? (
                          <div className="flex items-center gap-1 w-full bg-white border border-orange-200 rounded-xl p-1 shadow-2xs">
                            <input
                              type="text"
                              value={hobbyInputs[idx] || ''}
                              onChange={(e) => {
                                const nextVal = [...hobbyInputs];
                                nextVal[idx] = e.target.value;
                                setHobbyInputs(nextVal);
                              }}
                              className="flex-1 px-2.5 py-1 text-xs font-sans text-slate-700 focus:outline-hidden"
                              placeholder={`Hobby ${idx + 1}`}
                              autoFocus
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveHobbyConfig(idx)}
                              className="p-1 text-emerald-600 hover:bg-emerald-50 rounded-lg cursor-pointer"
                              title="Save Hobby Title"
                            >
                              <Check className="h-4 w-4 stroke-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 w-full justify-between p-2 bg-white rounded-xl border border-slate-150 hover:border-orange-200 transition-all shadow-2xs">
                            <button
                              type="button"
                              onClick={() => toggleHobbyCompletion(idx)}
                              className={`flex items-center gap-2.5 flex-1 text-left cursor-pointer`}
                            >
                              <div className={`h-4.5 w-4.5 rounded-full flex items-center justify-center ${
                                hobby.completed 
                                  ? 'bg-orange-500 text-white animate-pulse' 
                                  : 'border-2 border-slate-300'
                              }`}>
                                {hobby.completed && <Check className="h-2.5 w-2.5 stroke-3" />}
                              </div>
                              <span className={`text-xs font-sans font-bold transition-all ${
                                hobby.completed ? 'text-orange-700 line-through' : 'text-slate-700'
                              }`}>
                                {hobby.name}
                              </span>
                            </button>
                            
                            <button
                              type="button"
                              onClick={() => setEditingHobbyIdx(idx)}
                              className="text-[10px] text-orange-400 hover:text-orange-600 px-1.5 py-0.5 rounded hover:bg-orange-50/50 cursor-pointer"
                            >
                              Rename
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* C. Finish To-Do List (Custom checklist) */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-widest flex items-center gap-1.5">
                  To-Do List (Gamified)
                </span>
                {totalTodos > 0 && (
                  <span className="text-[10px] font-mono font-bold text-sky-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {completedTodos}/{totalTodos} Done ({todoProgressPct.toFixed(0)}%)
                  </span>
                )}
              </div>

              {/* Todo Input form */}
              <form onSubmit={handleAddTodo} className="flex gap-2">
                <input
                  type="text"
                  value={todoInput}
                  onChange={(e) => setTodoInput(e.target.value)}
                  placeholder="Task, e.g. Organize workspace..."
                  className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-slate-700 text-xs focus:outline-hidden focus:border-sky-400"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-slate-800 text-white rounded-xl text-xs font-mono font-bold hover:bg-slate-750 flex items-center justify-center cursor-pointer active:scale-95"
                >
                  Add
                </button>
              </form>

              {/* Todo Items list */}
              <div className="max-h-[140px] overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                {currentDayState.todos.length === 0 ? (
                  <p className="text-[11px] text-slate-400 text-center py-4">
                    List empty. Daily checklist item allows you to finish your to-do target and gain massive score levels!
                  </p>
                ) : (
                  currentDayState.todos.map((todo) => (
                    <div
                      key={todo.id}
                      className="flex items-center justify-between gap-2 p-2 bg-white rounded-lg border border-slate-100/80 shadow-2xs hover:bg-slate-50/50"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTodo(todo.id)}
                        className="flex items-center gap-2 flex-1 text-left cursor-pointer"
                      >
                        {todo.completed ? (
                          <CheckSquare className="h-4 w-4 text-sky-600 shrink-0" />
                        ) : (
                          <Square className="h-4 w-4 text-slate-300 shrink-0" />
                        )}
                        <span className={`text-xs ${todo.completed ? 'line-through text-slate-400 text-slate-300' : 'text-slate-700'}`}>
                          {todo.text}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTodo(todo.id)}
                        className="text-slate-300 hover:text-rose-500 p-1 rounded hover:bg-slate-50 transition cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Checklist completion visual battery element */}
              {totalTodos > 0 && (
                <div className="pt-2">
                  <div className="w-full bg-slate-200/60 rounded-full h-1.5 overflow-hidden relative">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${todoProgressPct === 100 ? 'bg-emerald-500' : 'bg-sky-500'}`}
                      style={{ width: `${todoProgressPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

      </div>

      {/* ROW 2: Physical Battery & Screen Time & Moral Battery Group */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* PHYSICAL BATTERY 1: Workout (1 hr is full time) */}
        <MetricBattery
          value={currentDayState.workoutMins}
          max={60}
          unit="m"
          label="Workout (1 Hr Cell)"
          icon={<Dumbbell className="h-4 w-4 text-amber-500" />}
          color="amber"
          subtitle="60 Minutes Cap"
          actionsLabel={`${currentDayState.workoutMins} / 60 minutes`}
          onIncrement={() => {
            const nextVal = Math.min(60, currentDayState.workoutMins + 15);
            onUpdateState({ workoutMins: nextVal });
            if (nextVal > currentDayState.workoutMins) onGrantXp(12);
          }}
          onDecrement={() => {
            onUpdateState({ workoutMins: Math.max(0, currentDayState.workoutMins - 15) });
          }}
          onSetDirect={(val) => {
            onUpdateState({ workoutMins: val });
            onGrantXp(val === 60 ? 30 : 10);
          }}
        />

        {/* PHYSICAL BATTERY 2: Walk in the Sun (1 hr is full) */}
        <MetricBattery
          value={currentDayState.sunWalkMins}
          max={60}
          unit="m"
          label="Walk in the Sun"
          icon={<Sun className="h-4 w-4 text-yellow-500" />}
          color="sun"
          subtitle="Vitamin D Charge"
          actionsLabel={`${currentDayState.sunWalkMins} / 60 minutes`}
          onIncrement={() => {
            const nextVal = Math.min(60, currentDayState.sunWalkMins + 15);
            onUpdateState({ sunWalkMins: nextVal });
            if (nextVal > currentDayState.sunWalkMins) onGrantXp(12);
          }}
          onDecrement={() => {
            onUpdateState({ sunWalkMins: Math.max(0, currentDayState.sunWalkMins - 15) });
          }}
          onSetDirect={(val) => {
            onUpdateState({ sunWalkMins: val });
            onGrantXp(val === 60 ? 30 : 10);
          }}
        />

        {/* SCREEN TIME: Target less than 1 hr screen time battery (inverse depletion indicator) */}
        <MetricBattery
          value={currentDayState.screenTimeMins}
          max={60}
          unit="m"
          label="Screentime Buffer"
          icon={<Monitor className="h-4 w-4 text-rose-500" />}
          color="coral"
          subtitle="Target < 60 Min"
          actionsLabel={currentDayState.screenTimeMins >= 60 ? '🚨 BUFF OVERFLOW (Time up)' : 'Safe Energy Zones'}
          onIncrement={() => {
            onUpdateState({ screenTimeMins: currentDayState.screenTimeMins + 10 });
          }}
          onDecrement={() => {
            onUpdateState({ screenTimeMins: Math.max(0, currentDayState.screenTimeMins - 10) });
          }}
          customControls={
            <div className="flex gap-1.5 mt-1.5 items-center justify-between">
              <button
                type="button"
                onClick={() => onUpdateState({ screenTimeMins: Math.max(0, currentDayState.screenTimeMins - 15) })}
                className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-250 rounded text-[10px] font-sans font-semibold cursor-pointer active:scale-95"
              >
                -15m
              </button>
              
              <span className={`text-[10px] font-mono font-bold tracking-tight ${currentDayState.screenTimeMins >= 60 ? 'text-rose-500' : 'text-slate-400'}`}>
                {currentDayState.screenTimeMins >= 60 ? 'Screentime High!' : `${60 - currentDayState.screenTimeMins}m room left`}
              </span>

              <button
                type="button"
                onClick={() => {
                  onUpdateState({ screenTimeMins: currentDayState.screenTimeMins + 15 });
                  if (currentDayState.screenTimeMins + 15 >= 60) {
                    onGrantXp(-5); // Penalize excessive screen slightly to keep them honest
                  }
                }}
                className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-250 rounded text-[10px] font-sans font-semibold cursor-pointer active:scale-95"
              >
                +15m
              </button>
            </div>
          }
        />

      </div>

      {/* ROW 3: Moral Tracker Battery Style */}
      <div className="p-6 bg-white rounded-3xl border border-slate-100/80 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-6">
          <div>
            <h3 className="font-sans font-bold text-slate-800 text-base flex items-center gap-2">
              <Heart className="h-5 w-5 text-rose-500 fill-rose-500/10" /> Moral alignment Battery Grid
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Reflect daily on character integrity, patience, and kind actions. Level 1-5 charge ratings.
            </p>
          </div>
          <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest bg-amber-50 text-amber-700 px-2.5 py-1 rounded-xl shrink-0 self-start md:self-auto">
            Ethical Battery
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {currentDayState.moralQualities.map((qual, idx) => {
            const pct = (qual.score / 5) * 100;
            
            return (
              <div
                key={idx}
                className="p-4 bg-slate-50/50 hover:bg-slate-50 rounded-2xl border border-slate-100 flex flex-col justify-between space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-sans font-bold text-slate-800 leading-tight">
                      {qual.name}
                    </h4>
                    <span className="text-[9px] text-slate-400 font-mono tracking-wide block mt-0.5">
                      {qual.description}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-600 bg-white border border-slate-150 rounded px-1.5 py-0.5">
                    {qual.score}/5
                  </span>
                </div>

                {/* mini battery battery block */}
                <div className="flex items-center gap-1">
                  <div className="flex-1 h-8 bg-slate-200/70 p-0.5 rounded-lg border border-slate-200 overflow-hidden flex items-center relative">
                    <motion.div
                      className="absolute top-0.5 bottom-0.5 left-0.5 bg-amber-400 rounded-md shadow-xs shadow-amber-400/20"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ type: 'spring', stiffness: 100 }}
                    />
                    
                    {/* segments separations */}
                    <div className="absolute inset-0 flex justify-between px-2">
                      {[1,2,3,4].map((v) => (
                        <div key={v} className="w-[1.5px] h-full bg-white/25 z-10" />
                      ))}
                    </div>
                  </div>
                  <div className="w-1 h-3 bg-slate-300 rounded-r-md border-y border-r border-slate-300" />
                </div>

                {/* simple tactile adjustment pads */}
                <div className="flex justify-between items-center bg-white rounded-xl border border-slate-100 p-1">
                  <button
                    onClick={() => handleUpdateMoral(idx, qual.score - 1)}
                    disabled={qual.score <= 0}
                    className="p-1 px-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="text-[10px] uppercase font-mono text-slate-400">Charge</span>
                  <button
                    onClick={() => handleUpdateMoral(idx, qual.score + 1)}
                    disabled={qual.score >= 5}
                    className="p-1 px-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
