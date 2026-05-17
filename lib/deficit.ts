export type Sex = 'male' | 'female';

export interface BMRInput {
  weightLbs: number;
  heightInches: number;
  age: number;
  sex?: Sex;
}

const LBS_TO_KG = 0.45359237;
const INCHES_TO_CM = 2.54;

/**
 * Mifflin-St Jeor BMR. Sex defaults to 'male' until the field is added in a future PR.
 */
export function calculateBMR({
  weightLbs,
  heightInches,
  age,
  sex = 'male',
}: BMRInput): number {
  const weightKg = weightLbs * LBS_TO_KG;
  const heightCm = heightInches * INCHES_TO_CM;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'female' ? base - 161 : base + 5;
}

export interface TDEEInput {
  bmr: number;
  activeCalories?: number;
  workoutCalories?: number;
}

export function calculateTDEE({
  bmr,
  activeCalories = 0,
  workoutCalories = 0,
}: TDEEInput): number {
  return bmr + activeCalories + workoutCalories;
}

export interface DeficitInput {
  tdee: number;
  caloriesIn: number;
}

export function calculateDailyDeficit({ tdee, caloriesIn }: DeficitInput): number {
  return tdee - caloriesIn;
}
