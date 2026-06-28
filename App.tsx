/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { DailyHabitState, WeightEntry, UserProfile } from './types';
import GamifiedHeader from './components/GamifiedHeader';
import HabitsSection from './components/HabitsSection';
import WeightSection from './components/WeightSection';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import MotivationalArea from './components/MotivationalArea';
import { Dumbbell, Scale, Sparkles, BarChart3 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Generates an isolated pristine state template for any date
const createDefaultDayState = (date: string, profile?: UserProfile): DailyHabitState => {
  const skConfig = profile?.skillNames || ['Coding & Dev', 'Touch Typing', 'Logic Games'];
  const hbConfig = profile?.hobbyNames || ['Analog Coffee Sketching', 'Audiobook Walks'];
  const lConfig = profile?.languagesConfig || ['Spanish', 'Arabic'];

  return {
    date,
    prayers: [false, false, false, false, false],
    adhkar: [false, false],
    todos: [],
    workoutMins: 0,
    sunWalkMins: 0,
    quranTafsir: false,
    languages: [
      { name: lConfig[0], completed: false },
      { name: lConfig[1], completed: false }
    ],
    skills: [
      { name: skConfig[0] || 'Skill 1', completed: false },
      { name: skConfig[1] || 'Skill 2', completed: false },
      { name: skConfig[2] || 'Skill 3', completed: false }
    ],
    hobbies: [
      { name: hbConfig[0] || 'Hobby 1', completed: false },
      { name: hbConfig[1] || 'Hobby 2', completed: false }
    ],
    screenTimeMins: 0,
    moralQualities: [
      { name: 'No Ghibah', score: 0, description: 'Avoid backbiting and talking bad behind people' },
      { name: 'No Lie', score: 0, description: 'Always be honest and avoid deception' },
      { name: 'No Curse', score: 0, description: 'Refrain from swearing and obscene words' },
      { name: 'No Malice', score: 0, description: 'Purge ill-will, anger, and envy' },
      { name: 'Forgiveness', score: 0, description: 'Show mercy and let go of grudges' },
      { name: 'Politeness', score: 0, description: 'Be soft-mannered, gentle, and respectful' },
      { name: 'Obedience', score: 0, description: 'Fulfill duties and follow good counsel' },
      { name: 'No Fitnah', score: 0, description: 'Avoid gossip and starting conflicts' }
    ]
  };
};

// Computes the completed habits ratio for a given state
const calculateDayScoreRatio = (state: DailyHabitState): number => {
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
    // Treat as complete if none specified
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

  // 8. Skill checks (3 skills, 5 pts each -> max 15 pts)
  const completedSkills = state.skills ? state.skills.filter(s => s.completed).length : 0;
  score += completedSkills * 5;
  maxPossible += 15;

  // 9. Hobby checks (2 hobbies, 5 pts each -> max 10 pts)
  const completedHobbies = state.hobbies ? state.hobbies.filter(h => h.completed).length : 0;
  score += completedHobbies * 5;
  maxPossible += 10;

  // 10. Screentime buffer (max 10 - drops if exceeded 60 minutes)
  if (state.screenTimeMins <= 60) {
    score += 10;
  } else {
    const overage = state.screenTimeMins - 60;
    score += Math.max(0, 10 - Math.round(overage / 10) * 2);
  }
  maxPossible += 10;

  // 11. Moral batteries alignment (8 qualities, max score 5 each -> 40 limit)
  const moralSum = state.moralQualities.reduce((sum, q) => sum + q.score, 0);
  score += (moralSum / 40) * 15; // 15 allocation
  maxPossible += 15;

  return maxPossible > 0 ? score / maxPossible : 0;
};

export default function App() {
  const todayStr = new Date().toISOString().split('T')[0];

  // Primary states
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [activeTab, setActiveTab ] = useState<'habits' | 'weight' | 'analytics'>('habits');
  const [dailyData, setDailyData] = useState<Record<string, DailyHabitState>>({});
  const [weightLogs, setWeightLogs] = useState<WeightEntry[]>([]);
  const [profile, setProfile] = useState<UserProfile>({
    level: 1,
    xp: 0,
    streakDays: 0,
    maxStreakDays: 0,
    lastActiveDate: '',
    weightUnit: 'kg',
    targetWeight: null,
    skillNames: ['Coding & Dev', 'Touch Typing', 'Logic Games'],
    hobbyNames: ['Coffee Sketching', 'Audiobook Walks'],
    languagesConfig: ['Spanish', 'Arabic'],
    soundsEnabled: true,
    themePreset: 'lumina',
  });

  // UI Micro-indicators
  const [floatingXp, setFloatingXp] = useState<{ id: number; amount: number; x: number; y: number }[]>([]);
  const [showLevelUpAlert, setShowLevelUpAlert] = useState(false);

  // Sound-free floating particle feedback generator
  const triggerVisualBurst = (amount: number) => {
    const id = Date.now() + Math.random();
    // Centered burst
    setFloatingXp((prev) => [...prev, {
      id,
      amount,
      x: window.outerWidth ? window.outerWidth / 2 - 40 : 150,
      y: 150
    }]);

    // Clean up particle after animation
    setTimeout(() => {
      setFloatingXp((prev) => prev.filter(p => p.id !== id));
    }, 1000);
  };

  // 1. Initial State Loading from browser LocalStorage
  useEffect(() => {
    const lData = localStorage.getItem('rafaahiya_daily_data') || localStorage.getItem('luminagoal_daily_data');
    const lWeight = localStorage.getItem('rafaahiya_weight_logs') || localStorage.getItem('luminagoal_weight_logs');
    const lProfile = localStorage.getItem('rafaahiya_profile') || localStorage.getItem('luminagoal_profile');

    if (lData) {
      try {
        setDailyData(JSON.parse(lData));
      } catch (e) {
        console.error("Failed parsing caching journals:", e);
      }
    }
    if (lWeight) {
      try {
        setWeightLogs(JSON.parse(lWeight));
      } catch (e) {
        console.error("Failed parsing weights logs:", e);
      }
    }
    if (lProfile) {
      try {
        const parsed = JSON.parse(lProfile);
        // Migration for multiple skills / hobbies
        if (!parsed.skillNames) {
          parsed.skillNames = [parsed.skillName || 'Coding & Dev', 'Touch Typing', 'Logic Games'];
        }
        if (!parsed.hobbyNames) {
          parsed.hobbyNames = [parsed.hobbyName || 'Coffee Sketching', 'Audiobook Walks'];
        }
        setProfile(parsed);
      } catch (e) {
        console.error("Failed parsing level stats:", e);
      }
    }
  }, []);

  // 2. Persists stats automatically on updates
  useEffect(() => {
    if (Object.keys(dailyData).length > 0) {
      localStorage.setItem('rafaahiya_daily_data', JSON.stringify(dailyData));
    }
  }, [dailyData]);

  useEffect(() => {
    if (weightLogs.length > 0) {
      localStorage.setItem('rafaahiya_weight_logs', JSON.stringify(weightLogs));
    } else {
      localStorage.removeItem('rafaahiya_weight_logs');
    }
  }, [weightLogs]);

  useEffect(() => {
    localStorage.setItem('rafaahiya_profile', JSON.stringify(profile));
  }, [profile]);

  // Fetch or build the habit state for the currently active selected date
  const currentDayState = dailyData[selectedDate] || createDefaultDayState(selectedDate, profile);

  // Grant reward points & compute leveling thresholds
  const handleGrantXp = (amount: number) => {
    if (amount === 0) return;
    
    setProfile(prev => {
      let nextXp = prev.xp + amount;
      let nextLevel = prev.level;
      let leveledUp = false;
      
      const threshold = nextLevel * 300;

      if (nextXp >= threshold) {
        nextXp = nextXp - threshold;
        nextLevel += 1;
        leveledUp = true;
      } else if (nextXp < 0) {
        nextXp = 0; // Safeguard bounds
      }

      if (leveledUp) {
        setShowLevelUpAlert(true);
        triggerVisualBurst(amount);
      } else {
        triggerVisualBurst(amount);
      }

      return {
        ...prev,
        xp: nextXp,
        level: nextLevel,
      };
    });
  };

  // Manage individual day data mutations
  const handleUpdateCurrentDay = (updatedFields: Partial<DailyHabitState>) => {
    setDailyData((prev) => {
      const activeState = prev[selectedDate] || createDefaultDayState(selectedDate, profile);
      const nextState = {
        ...activeState,
        ...updatedFields,
      };
      
      return {
        ...prev,
        [selectedDate]: nextState,
      };
    });
  };

  // Weight entries administration handlers
  const handleAddWeightEntry = (weight: number, notes: string, date: string) => {
    const newEntry: WeightEntry = {
      id: Date.now().toString(),
      weight,
      notes: notes.trim(),
      date,
    };
    
    setWeightLogs(prev => {
      const updated = [...prev, newEntry];
      // Sort chronologically
      return updated.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    });

    // Award major milestone XP
    handleGrantXp(80);
  };

  const handleDeleteWeightEntry = (id: string) => {
    setWeightLogs(prev => prev.filter(entry => entry.id !== id));
  };

  const handleUpdateTargetWeight = (targetWeight: number | null) => {
    setProfile(prev => ({ ...prev, targetWeight }));
    handleGrantXp(25);
  };

  const handleToggleUnit = () => {
    setProfile(prev => {
      const nextUnit = prev.weightUnit === 'kg' ? 'lbs' : 'kg';
      // Map all historic values on visual toggle to maintain compliance
      const conversionFactor = nextUnit === 'lbs' ? 2.20462 : 1 / 2.20462;
      
      setWeightLogs(prevLogs => prevLogs.map(log => ({
        ...log,
        weight: parseFloat((log.weight * conversionFactor).toFixed(1))
      })));

      return {
        ...prev,
        weightUnit: nextUnit,
        targetWeight: prev.targetWeight ? parseFloat((prev.targetWeight * conversionFactor).toFixed(1)) : null
      };
    });
  };

  // Populate interactive mock data trend for immediate inspection
  const handleTriggerMockSeed = () => {
    // Generate dates representing bi-weekly logging times
    const dToday = new Date();
    
    const d2WeeksAgo = new Date();
    d2WeeksAgo.setDate(d2WeeksAgo.getDate() - 14);

    const d4WeeksAgo = new Date();
    d4WeeksAgo.setDate(d4WeeksAgo.getDate() - 28);

    const d6WeeksAgo = new Date();
    d6WeeksAgo.setDate(d6WeeksAgo.getDate() - 42);

    const formatD = (d: Date) => d.toISOString().split('T')[0];

    // Seed logs demonstrating consistent progress toward a 72kg goal post
    const seedWeight: WeightEntry[] = [
      { id: 'mock-1', date: formatD(d6WeeksAgo), weight: 81.3, notes: 'Starting off the Rafaahiya bi-weekly program.' },
      { id: 'mock-2', date: formatD(d4WeeksAgo), weight: 79.5, notes: 'Felt lighter during morning walk, drinking teas.' },
      { id: 'mock-3', date: formatD(d2WeeksAgo), weight: 77.8, notes: 'Steady calorie burn. Workouts and sunwalk routine paying off.' },
      { id: 'mock-4', date: formatD(dToday), weight: 76.2, notes: 'Feel active! Screen time is controlled.' },
    ];

    setWeightLogs(seedWeight);

    // Populate standard habit stats across the past 7 days range so graph dots glow beautifully
    const mockJournals: Record<string, DailyHabitState> = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = formatD(d);

      mockJournals[dateStr] = {
        date: dateStr,
        // High compliance prayers and walks
        prayers: [true, i !== 2, true, true, i !== 4],
        adhkar: [true, i % 2 === 0],
        todos: [
          { id: `todo-${i}-1`, text: 'Stretch & flexibility sets', completed: true },
          { id: `todo-${i}-2`, text: 'Study languages', completed: i % 2 !== 0 },
        ],
        workoutMins: i % 3 === 0 ? 60 : 45,
        sunWalkMins: i % 2 === 0 ? 60 : 30,
        quranTafsir: i % 2 === 0,
        languages: [
          { name: profile.languagesConfig[0], completed: true },
          { name: profile.languagesConfig[1], completed: i % 2 === 0 }
        ],
        skills: [
          { name: profile.skillNames[0], completed: i % 3 !== 0 },
          { name: profile.skillNames[1], completed: i % 2 === 0 },
          { name: profile.skillNames[2], completed: i === 1 }
        ],
        hobbies: [
          { name: profile.hobbyNames[0], completed: true },
          { name: profile.hobbyNames[1], completed: i % 2 !== 0 }
        ],
        screenTimeMins: i % 2 === 0 ? 35 : 75, // Some safe days, some overages
        moralQualities: [
          { name: 'No Ghibah', score: i % 2 === 0 ? 5 : 4, description: 'Avoid backbiting and talking bad behind people' },
          { name: 'No Lie', score: 5, description: 'Always be honest and avoid deception' },
          { name: 'No Curse', score: i % 3 === 0 ? 5 : 4, description: 'Refrain from swearing and obscene words' },
          { name: 'No Malice', score: 4, description: 'Keep heart clean of anger, envy, and hatred' },
          { name: 'Forgiveness', score: i % 2 === 0 ? 5 : 4, description: 'Show mercy and forgive mistakes' },
          { name: 'Politeness', score: 5, description: 'Be soft-mannered, gentle, and respectful' },
          { name: 'Obedience', score: 5, description: 'Fulfill duties and follow good counsel' },
          { name: 'No Fitnah', score: i % 4 === 0 ? 3 : 5, description: 'Avoid gossip and starting conflicts' }
        ]
      };
    }

    setDailyData(mockJournals);

    // Grant mock Level booster
    setProfile(prev => ({
      ...prev,
      level: 3,
      xp: 130,
      streakDays: 6,
      maxStreakDays: 14,
      targetWeight: 72.0,
    }));
  };

  // Reset database wipe clean
  const handleResetDatabase = () => {
    if (window.confirm("Are you sure you want to clear your local Rafaahiya dashboard? This will completely wipe all browser cache stored for this URL, leaving your actual files untouched.")) {
      localStorage.removeItem('rafaahiya_daily_data');
      localStorage.removeItem('rafaahiya_weight_logs');
      localStorage.removeItem('rafaahiya_profile');
      localStorage.removeItem('luminagoal_daily_data');
      localStorage.removeItem('luminagoal_weight_logs');
      localStorage.removeItem('luminagoal_profile');
      
      setDailyData({});
      setWeightLogs([]);
      setProfile({
        level: 1,
        xp: 0,
        streakDays: 0,
        maxStreakDays: 0,
        lastActiveDate: '',
        weightUnit: 'kg',
        targetWeight: null,
        skillNames: ['Coding & Dev', 'Touch Typing', 'Logic Games'],
        hobbyNames: ['Coffee Sketching', 'Audiobook Walks'],
        languagesConfig: ['Spanish', 'Arabic'],
        soundsEnabled: true,
        themePreset: 'lumina',
      });
      setSelectedDate(todayStr);
      setActiveTab('habits');
    }
  };

  // Build key-value map of pre-computed daily completion ratios for past 7 days to pass to the strip calendar header
  const completionRatios: Record<string, number> = {};
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const state = dailyData[dateStr];
    if (state) {
      completionRatios[dateStr] = calculateDayScoreRatio(state);
    } else {
      completionRatios[dateStr] = 0;
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-12 space-y-8" id="rafaahiya-root-container">
      
      {/* Gamified Stat Header Strip */}
      <GamifiedHeader
        profile={profile}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        onToggleSounds={() => setProfile(prev => ({ ...prev, soundsEnabled: !prev.soundsEnabled }))}
        completionRatios={completionRatios}
      />

      {/* Floating XP Gain Visual popups */}
      <AnimatePresence>
        {floatingXp.map((fx) => (
          <motion.div
            key={fx.id}
            initial={{ opacity: 0, y: 50, scale: 0.5 }}
            animate={{ opacity: 1, y: -100, scale: 1.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="fixed inset-x-0 mx-auto w-max bg-amber-400 text-slate-950 font-black font-mono text-sm px-4 py-2 rounded-full shadow-lg z-50 flex items-center gap-1"
          >
            <Sparkles className="h-4 w-4 stroke-3 fill-slate-950/20" />
            <span>+{fx.amount} XP HARVESTED</span>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Level Up Notification Modal overlay */}
      <AnimatePresence>
        {showLevelUpAlert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-3xl p-8 max-w-sm w-full text-center border-3 border-indigo-500 shadow-2xl relative overflow-hidden space-y-6"
            >
              <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-sky-400 via-indigo-500 to-rose-400" />
              
              <div className="mx-auto w-16 h-16 bg-gradient-to-tr from-amber-400 to-orange-500 text-white rounded-2xl flex items-center justify-center text-3xl font-black rotate-6 shadow-md shadow-orange-500/20">
                ⭐
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-mono tracking-widest font-black text-indigo-600 uppercase">
                  Ascension Achieved
                </span>
                <h2 className="font-sans font-extrabold text-2xl text-slate-800">
                  Level Up!
                </h2>
                <p className="text-sm text-slate-400">
                  You have powered up your daily lifestyle battery grid and reached <strong className="text-slate-700">Level {profile.level}</strong>!
                </p>
              </div>

              <button
                onClick={() => setShowLevelUpAlert(false)}
                className="w-full py-3 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-sans font-bold text-sm rounded-2xl transition shadow-lg shadow-indigo-600/10 cursor-pointer"
              >
                Continue Charging
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* View Switch Navigation Buttons */}
      <div className="flex bg-slate-100 p-1.5 rounded-3xl w-max border border-slate-200/50" id="tab-nav-bar">
        <button
          onClick={() => setActiveTab('habits')}
          className={`px-5 py-2.5 rounded-2xl text-xs font-sans font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'habits'
              ? 'bg-white text-slate-800 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Dumbbell className="h-4 w-4" /> Habits Battery Grid
        </button>
        
        <button
          onClick={() => setActiveTab('weight')}
          className={`px-5 py-2.5 rounded-2xl text-xs font-sans font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'weight'
              ? 'bg-white text-slate-800 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Scale className="h-4 w-4" /> Bi-Weekly Weight Loss ({weightLogs.length})
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-5 py-2.5 rounded-2xl text-xs font-sans font-bold flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'analytics'
              ? 'bg-white text-slate-800 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <BarChart3 className="h-4 w-4" /> Consistency & Charts
        </button>
      </div>

      {/* Main Panel Content Area */}
      <div className="space-y-8" id="active-panel-container">
        {activeTab === 'habits' ? (
          <HabitsSection
            currentDayState={currentDayState}
            profile={profile}
            onUpdateState={handleUpdateCurrentDay}
            onGrantXp={handleGrantXp}
          />
        ) : activeTab === 'weight' ? (
          <WeightSection
            entries={weightLogs}
            profile={profile}
            onAddEntry={handleAddWeightEntry}
            onDeleteEntry={handleDeleteWeightEntry}
            onUpdateTargetWeight={handleUpdateTargetWeight}
            onToggleUnit={handleToggleUnit}
          />
        ) : (
          <AnalyticsDashboard
            dailyData={dailyData}
            weightLogs={weightLogs}
            profile={profile}
          />
        )}
      </div>

      {/* Floating Quests and Cache Options */}
      <MotivationalArea
        currentDayState={currentDayState}
        profile={profile}
        onResetDatabase={handleResetDatabase}
        onTriggerSeed={handleTriggerMockSeed}
      />

      {/* Footer copyright */}
      <footer className="text-center py-6 text-[11px] font-mono text-slate-400 border-t border-slate-100 mt-12 flex flex-col md:flex-row justify-between items-center gap-2">
        <span>© {new Date().getFullYear()} Rafaahiya Life-Tracker. All Rights Reserved.</span>
        <span>Stored strictly browser side - No data storage footprint on your native equipment.</span>
      </footer>

    </div>
  );
}
