/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface LanguageProgress {
  name: string;
  completed: boolean;
}

export interface SkillProgress {
  name: string;
  completed: boolean;
}

export interface HobbyProgress {
  name: string;
  completed: boolean;
}

export interface MoralQuality {
  name: string;
  score: number; // 0 to 5 (or 0 to 100) representing strength. We will map this to battery visual segments!
  description: string;
}

export interface DailyHabitState {
  date: string; // YYYY-MM-DD
  prayers: boolean[]; // length 5 [Fajr, Dhuhr, Asr, Maghrib, Isha]
  adhkar: boolean[]; // length 2 [Morning, Evening]
  todos: TodoItem[];
  workoutMins: number; // 0 to 60 representing battery (60 is full)
  sunWalkMins: number; // 0 to 60 representing battery (60 is full)
  quranTafsir: boolean;
  languages: LanguageProgress[]; // length 2
  skills: SkillProgress[]; // length 3
  hobbies: HobbyProgress[]; // length 2
  screenTimeMins: number; // 0+ mins (Target: < 60 mins)
  moralQualities: MoralQuality[]; // core virtues represented with energy segments
}

export interface WeightEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weight: number; // weight in kg or lbs
  notes?: string;
}

export interface UserProfile {
  level: number;
  xp: number;
  streakDays: number;
  maxStreakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  weightUnit: 'kg' | 'lbs';
  targetWeight: number | null;
  skillNames: string[]; // length 3
  hobbyNames: string[]; // length 2
  languagesConfig: string[]; // e.g. ["Spanish", "Japanese"]
  soundsEnabled: boolean;
  themePreset: string; // "lumina" | "emerald" | "nordic" | "sunset"
  // Keep deprecated ones as optional to avoid any legacy loading issues:
  skillName?: string;
  hobbyName?: string;
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  isCompleted: boolean;
}
