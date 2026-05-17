import { create } from 'zustand';

export type ExperienceLevel = 'beginner' | 'some' | 'experienced';
export type GoalType = 'fat_loss' | 'muscle_gain' | 'recomp';

export interface Measurements {
  weightLbs?: number;
  heightInches?: number;
  waistIn?: number;
  chestIn?: number;
  hipsIn?: number;
  armsIn?: number;
  thighsIn?: number;
}

export interface Goals {
  goalType?: GoalType;
  targetWeightLbs?: number;
  targetDeadline?: string;
}

export interface ScheduleSlot {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export interface GymLocation {
  latitude: number;
  longitude: number;
  name?: string;
  radiusMeters: number;
}

interface OnboardingState {
  age: number | null;
  edScreeningPassed: boolean;
  measurements: Measurements;
  goals: Goals;
  schedule: ScheduleSlot[];
  gym: GymLocation | null;
  experience: ExperienceLevel | null;
  setAge: (age: number) => void;
  setEdScreeningPassed: (passed: boolean) => void;
  setMeasurements: (m: Measurements) => void;
  setGoals: (g: Goals) => void;
  setSchedule: (s: ScheduleSlot[]) => void;
  setGym: (g: GymLocation) => void;
  setExperience: (e: ExperienceLevel) => void;
  reset: () => void;
}

const initial = {
  age: null,
  edScreeningPassed: false,
  measurements: {},
  goals: {},
  schedule: [],
  gym: null,
  experience: null,
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
  ...initial,
  setAge: (age) => set({ age }),
  setEdScreeningPassed: (edScreeningPassed) => set({ edScreeningPassed }),
  setMeasurements: (measurements) => set({ measurements }),
  setGoals: (goals) => set({ goals }),
  setSchedule: (schedule) => set({ schedule }),
  setGym: (gym) => set({ gym }),
  setExperience: (experience) => set({ experience }),
  reset: () => set(initial),
}));
